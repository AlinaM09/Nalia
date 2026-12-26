"""Private, read-only printable questionnaire archives. No client calls or database writes."""
import base64, gzip, hashlib, html, io, json, re, tempfile, zipfile
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import unquote_to_bytes
from collections import Counter
from analytics import version_scoring
from collector import BANKS

ROOT=Path(__file__).resolve().parent
CATALOG=json.loads(gzip.decompress(base64.b64decode(b''.join(p.read_bytes() for p in sorted(ROOT.glob('questionnaire_catalog.part-*.b64'))))))
AMF_MEDIA=json.loads((ROOT/'amf_media.json').read_text())
DOMAINS=tuple(BANKS)
TITLES={"AMG":"Raționament clinic, endocrin și embriologic integrativ","AML":"Raționament biologic și analitic integrativ","AMF":"Raționament farmacologic integrativ","BFKT":"Raționament clinico-funcțional integrativ"}
DIMS={"relevance":"Relevanță","clarity":"Claritate","accuracy":"Corectitudine științifică","visual":"Adecvare vizuală"}
SCALE={1:"1 — Inadecvat",2:"2 — Revizuire majoră",3:"3 — Revizuire minoră",4:"4 — Complet adecvat"}
EXT={"image/jpeg":"jpg","image/png":"png","image/svg+xml":"svg","image/webp":"webp"}
CSS="""@page{size:A4;margin:13mm}body{font:16px/1.48 'Times New Roman',serif;color:#382f34;background:#fcfaf6;max-width:980px;margin:24px auto;padding:16px}h1,h2,h3{font-family:Georgia,serif;color:#536652}header{border-bottom:3px solid #b78e9b;margin-bottom:20px}article{background:white;border:1px solid #e1d2d3;border-radius:10px;padding:20px;margin:16px 0}figure{margin:10px 0;break-inside:avoid}figure img,figure svg{width:auto;max-width:100%;height:auto;max-height:430px;object-fit:contain;display:block;margin:auto}figure svg[role=img]{max-height:none}figcaption,.source-link,.atlas-credit{font-size:13px;color:#625b5a;overflow-wrap:anywhere}a{color:#536652}.figgrid,.atlas-grid,.molgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.figgrid figure,.atlas-cell,.molgrid>div{min-width:0}.molgrid img{max-width:180px}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #dad0cd;padding:6px;vertical-align:top}ul.options{list-style:none;padding:0}li.option{border:1px solid #dfd6d3;border-radius:6px;padding:10px;margin:6px 0;break-inside:avoid}li.chosen{background:#e4ecdf;border:2px solid #536652;font-weight:bold}.field{white-space:pre-wrap;overflow-wrap:anywhere;border-bottom:1px solid #e1d2d3;padding:6px 0}.notice{background:#f8e9df;padding:10px;border-left:3px solid #a36943}.meta{font-size:13px;overflow-wrap:anywhere}.meta dt{font-weight:bold}.meta dd{margin-bottom:3px}pre{white-space:pre-wrap;overflow-wrap:anywhere}.blank{border-bottom:1px dotted #827572;min-height:1.6em}@media print{body{background:white;padding:0;margin:0;font-size:12pt}.no-print{display:none}article{border:0;border-radius:0;padding:0;margin:0;break-before:page}h2,h3{break-after:avoid}.figgrid,.atlas-grid{grid-template-columns:repeat(2,minmax(0,1fr))}figure img{max-height:82mm}li.chosen{print-color-adjust:exact;-webkit-print-color-adjust:exact}}"""
def esc(x):
    return html.escape('' if x is None else str(x),quote=True)
def dump(obj):
    return json.dumps(obj,ensure_ascii=False,indent=2,default=str,allow_nan=False)
def sha(b):return hashlib.sha256(b).hexdigest()
def iso(x):return x.isoformat() if hasattr(x,'isoformat') else str(x)
def document(title,body):
    return '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src \'self\' data: file:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><meta name="referrer" content="no-referrer"><title>'+esc(title)+'</title><style>'+CSS+'</style></head><body><header><h1>NALIA EM</h1><h2>'+esc(title)+'</h2></header>'+body+'</body></html>'
def meta(values):
    return '<dl class="meta">'+''.join('<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>' for k,v in values.items() if v is not None)+'</dl>'
def current(domain):
    return max((e for e in CATALOG if e['domain']==domain),key=lambda e:e['date'])
def entry_id(e):
    return e['domain']+'-'+e['commit'][:10]+'-'+e['bank_hash'][:12]
def participant_bank(d,p,blob,received):
    candidates=[e for e in CATALOG if (e['domain'],e['instrument'],e['stimulus'],e['source_blob'])==(d,p.get('instrument'),p.get('stimulus_set'),blob)]
    if not candidates:return None,'Nu există o potrivire verificabilă pentru versiunea și amprenta înregistrate.'
    # Date of Git commit is not a deployment/session-open timestamp. Never claim screen-level identity.
    by_time=[e for e in candidates if e['first_date']<=iso(received).replace('+00:00','Z')]
    possible=by_time or candidates
    selected=max(possible,key=lambda e:e['first_date'])
    note='Versiunea instrumentului, stimulii și amprenta băncii de bază corespund.'
    if len(candidates)>1:note+=' Mai multe instantanee ale sursei au aceiași identificatori; a fost ales cel mai recent candidat anterior salvării, după data Git. Aspectul istoric exact al sesiunii nu este confirmat.'
    if not by_time:note+=' Data instantaneului nu a putut fi confirmată anterior salvării.'
    return selected,note
def expert_bank(d,p):
    choices=[e for e in CATALOG if e['domain']==d and e['instrument']==p.get('instrument') and e['bank_hash']==p.get('bank_hash')]
    return max(choices,key=lambda e:e['date']) if choices else None
class Assets:
    def __init__(self,z=None,root=ROOT):
        self.z=z;self.root=root;self.written=set();self.missing=[];self.cache={}
    def read(self,spec):
        if 'cid' in spec:
            raw=base64.b64decode(AMF_MEDIA[spec['cid']]['png_base64'],validate=True)
        else:
            p=(self.root/spec['filename']).resolve()
            if not p.is_relative_to(self.root.resolve()):raise ValueError('Asset outside root')
            raw=p.read_bytes()
        if sha(raw)!=spec['sha256']:raise ValueError('SHA mismatch')
        return raw,spec['mime']
    def route(self,uri,entry,item):
        if uri.startswith('data:'):
            prefix,data=uri.split(',',1);mime=prefix[5:].split(';',1)[0]
            if mime not in EXT:raise ValueError('Unsupported image')
            raw=base64.b64decode(data,validate=True) if ';base64' in prefix else unquote_to_bytes(data)
        else:
            spec=entry['assets'].get(uri)
            if not spec:raise ValueError('No verified historical asset')
            cachekey=spec['sha256']
            if self.z and cachekey in self.cache:return self.cache[cachekey]
            raw,mime=self.read(spec)
        if mime not in EXT:raise ValueError('Unsupported image type')
        digest=sha(raw);name='assets/'+digest+'.'+EXT[mime]
        if self.z:
            if name not in self.written:self.z.writestr(name,raw,compress_type=zipfile.ZIP_STORED);self.written.add(name)
            uri='../'+name;self.cache[digest]=uri;return uri
        return 'data:'+mime+';base64,'+base64.b64encode(raw).decode('ascii')
    def visual(self,item,entry):
        # The source fragment is generated offline from the audited Git bank, never from user payloads.
        # All image dependencies are local, either inline or archived, and always digest checked.
        def replace(m):
            tag=m.group(0);s=re.search(r'\bsrc="([^"]+)"',tag)
            if not s:return tag
            src=html.unescape(s[1])
            try:return tag[:s.start(1)]+esc(self.route(src,entry,item))+tag[s.end(1):]
            except (OSError,ValueError,KeyError) as e:
                self.missing.append(dict(bank=entry_id(entry),item=item['id'],source=src[:800],reason=str(e)))
                alt=re.search(r'\balt="([^"]*)"',tag)
                return '<div class="notice">Imagine originală indisponibilă sau neconfirmată: '+(alt[1] if alt else esc(src[:300]))+'</div>'
        visual=re.sub(r'<img\b[^>]*>',replace,item['visual_html'],flags=re.I)
        # SVGs were originally rendered one item at a time; namespace their IDs for a multi-item document.
        counter=0
        def namespace(m):
            nonlocal counter
            counter+=1;svg=m.group(0);prefix=item['id']+'-'+str(counter)+'-'
            identifiers=re.findall(r'\bid="([^"]+)"',svg)
            for old in set(identifiers):
                svg=svg.replace('id="'+old+'"','id="'+prefix+old+'"').replace('url(#'+old+')','url(#'+prefix+old+')').replace('href="#'+old+'"','href="#'+prefix+old+'"')
            return svg
        return re.sub(r'<svg\b.*?</svg>',namespace,visual,flags=re.I|re.S)
def render(entry,kind,assets,*,payload=None,metadata=None,keys=None,note=''):
    p=payload or {};md=metadata or {};d=entry['domain'] if entry else md.get('domain','')
    title=TITLES.get(d,d)+' — '+{'blank':'Chestionar necompletat','participant':'Chestionar completat','expert_blank':'Evaluare specialist necompletată','expert':'Evaluare specialist completată'}[kind]
    h='<p class="no-print">Document de cercetare pentru arhivare. Pentru PDF, folosiți Imprimare → Salvare ca PDF în browser.</p>'
    if note:h+='<p class="notice">'+esc(note)+'</p>'
    h+=meta({**md,'Instrument':entry['instrument'] if entry else p.get('instrument'),'Set de stimuli':entry['stimulus'] if entry else p.get('stimulus_set'),'Commit sursă':entry['commit'] if entry else None,'Amprentă bancă evaluare':entry['bank_hash'] if entry else p.get('bank_hash'),'Consimțământ înregistrat':p.get('consent_given'),'Versiune consimțământ':p.get('consent_version')})
    if not entry:
        return document(title,h+'<p class="notice">Chestionarul original nu a putut fi asociat fără ambiguitate. Mai jos sunt datele originale; nu s-au reconstruit întrebări sau imagini din altă versiune.</p><pre>'+esc(dump(p))+'</pre>')
    expert=kind.startswith('expert');records=p.get('rows' if expert else 'records',[])
    by_id={r.get('id' if expert else 'item_id'):r for r in records}
    key=(keys or {}).get(d);audit=version_scoring(d,entry['instrument'],entry['stimulus'],key)
    if kind=='participant':
        h+='<p><strong>Scor:</strong> '+esc(audit['status'])+' — '+esc(audit['reason'])+'</p>'
        if audit['scoring_allowed'] and len(records)==len(entry['items']) and set(by_id)==set(i['id'] for i in entry['items']):
            h+='<p><strong>Rezultat:</strong> '+str(sum(r.get('response')==key.get(r['item_id']) for r in records))+' / '+str(len(entry['items']))+'</p>'
    if not expert:
        h+=''.join('<p>'+esc(line)+'</p>' for line in entry.get('intro',[]))
        h+='<p class="meta">Informare și consimțământ: textul integral aprobat este păstrat separat în serviciul de colectare; nu este inventat în export.</p>'
    if expert:
        h+='<p>Evaluați fiecare item independent, fără barem sau rezultatele elevilor. Nu introduceți date personale sau date de pacienți.</p>'
        h+='<p>Evaluare independentă a conținutului. Scala: 1 — Inadecvat; 2 — Revizuire majoră; 3 — Revizuire minoră; 4 — Complet adecvat.</p>'
        if kind=='expert' and records:
            ratings=[v for r in records for v in r.get('ratings',{}).values() if type(v) is int and 1<=v<=4]
            h+='<p><strong>Punctaj înregistrat:</strong> '+str(sum(ratings))+' / '+str(4*len(entry['items'])*4)+'; '+str(len(ratings))+' evaluări dimensionale.</p>'
    for n,item in enumerate(entry['items'],1):
        r=by_id.get(item['id'],{});selected=r.get('answer' if expert else 'response')
        h+='<article><h2>Întrebarea '+str(n).zfill(2)+' / '+str(len(entry['items']))+'</h2><h3>'+esc(item['title'])+'</h3><p>'+esc(item['context'])+'</p>'+assets.visual(item,entry)+'<h3>'+esc(item['question'])+'</h3><ul class="options">'
        for label,option in zip('ABCD',item['options']):
            checked=label==selected
            h+='<li class="option'+(' chosen' if checked else '')+'">'+('☒' if checked else '☐')+' '+label+'. '+esc(option)+(' — '+('Răspuns propus de specialist' if expert else 'Răspuns selectat') if checked else '')+'</li>'
        h+='</ul>'
        if expert:
            for label,value in [('Răspuns considerat corect',selected),('Justificare științifică',r.get('why')),('Sursă bibliografică (referință, DOI sau URL)',r.get('source'))]+[(title,SCALE.get(r.get('ratings',{}).get(k))) for k,title in DIMS.items()]+[('Observații / revizuiri propuse (opțional)',r.get('note'))]:
                h+='<p class="field"><strong>'+esc(label)+':</strong> '+(esc(value) if value is not None else '<span class="blank">________________________</span>')+'</p>'
        else:
            confidence=r.get('confidence_pct');rt=r.get('response_ms')
            h+='<p><strong>Încredere în răspuns (0–100%):</strong> '+(esc(confidence)+'%' if confidence is not None else '________')+'</p>'
            if kind=='participant':
                h+='<p class="meta">Timp înregistrat: '+(esc(rt)+' ms' if rt is not None else '—')+'</p>'
                if audit['scoring_allowed'] and selected in ('A','B','C','D'):
                    h+='<p class="meta">Barem: '+esc(key[item['id']])+' · '+('corect' if selected==key[item['id']] else 'incorect')+'</p>'
        h+='</article>'
    if kind=='expert':
        h+='<p>Formular de evaluare independentă. Răspunsurile și bibliografia introduse de specialist se păstrează textual, fără reformulare.</p>'
    return document(title,h)
def safe_cell(v):
    if v is not None and not isinstance(v,(str,int,float,bool)):v=str(v)
    # Prevent spreadsheet formula interpretation of research-provided free text.
    if isinstance(v,str) and v.lstrip().startswith(('=','+','-','@')):return "'"+v
    return v
def workbook(rows,experts,domain):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    w=Workbook();s=w.active;s.title='Participanți';s.append(['Domeniu','Sesiune','Instrument','Stimuli','Salvare','Item','Context','Întrebare','A','B','C','D','Răspuns','Încredere (%)','Timp (ms)','Versiune consimțământ'])
    for d,cohort,sid,blob,ch,ph,when,p in rows:
        bank,_=participant_bank(d,p,blob,when);items={i['id']:i for i in bank['items']} if bank else {}
        for r in p.get('records',[]):
            i=items.get(r['item_id'],{});s.append([safe_cell(v) for v in [d,sid,p.get('instrument'),p.get('stimulus_set'),iso(when),r['item_id'],i.get('context'),i.get('question'),*(i.get('options') or [None]*4),r.get('response'),r.get('confidence_pct'),r.get('response_ms'),p.get('consent_version')]])
    s=w.create_sheet('Specialiști');s.append(['Domeniu','Cod','Instrument','Amprentă bancă','Salvare','Item','Context','Întrebare','A','B','C','D','Răspuns','Justificare','Sursă',*DIMS.values(),'Observații'])
    for d,code,when,p in experts:
        bank=expert_bank(d,p);items={i['id']:i for i in bank['items']} if bank else {}
        for r in p.get('rows',[]):
            i=items.get(r['id'],{});s.append([safe_cell(v) for v in [d,code,p.get('instrument'),p.get('bank_hash'),iso(when),r['id'],i.get('context'),i.get('question'),*(i.get('options') or [None]*4),r.get('answer'),r.get('why'),r.get('source'),*(r.get('ratings',{}).get(k) for k in DIMS),r.get('note')]])
    s=w.create_sheet('Instrumente');s.append(['Domeniu','Instrument','Stimuli','Commit','Item','Titlu','Context','Întrebare','A','B','C','D'])
    for bank in CATALOG:
        if domain!='ALL' and bank['domain']!=domain:continue
        for i in bank['items']:s.append([safe_cell(v) for v in [bank['domain'],bank['instrument'],bank['stimulus'],bank['commit'],i['id'],i['title'],i['context'],i['question'],*i['options']]])
    for sheet in w:
        sheet.freeze_panes='A2';sheet.auto_filter.ref=sheet.dimensions
        for c in sheet[1]:c.font=Font(color='FFFFFF',bold=True);c.fill=PatternFill('solid',fgColor='536652')
        for col in sheet.columns:sheet.column_dimensions[col[0].column_letter].width=26
    out=io.BytesIO();w.save(out);return out.getvalue()
def export_zip(rows,experts,domain,keys,root=ROOT):
    if domain not in (*DOMAINS,'ALL'):raise ValueError('Unknown domain')
    rows=[r for r in rows if domain=='ALL' or r[0]==domain];experts=[r for r in experts if domain=='ALL' or r[0]==domain]
    handle=tempfile.TemporaryFile();index=[];raw=[];counts=Counter()
    try:
        with zipfile.ZipFile(handle,'w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
            assets=Assets(z,root)
            def add(path,entry,kind,**kwargs):
                before=len(assets.missing);content=render(entry,kind,assets,**kwargs)
                z.writestr(path,content);index.append(dict(path=path,domain=entry['domain'] if entry else kwargs['metadata']['domain'],kind=kind,bank=entry_id(entry) if entry else None,missing_images=len(assets.missing)-before))
            for e in CATALOG:
                if domain!='ALL' and e['domain']!=domain:continue
                add('originale/'+entry_id(e)+'.html',e,'blank',note='Instantaneu original din sursa versionată. Fără răspunsuri și fără barem afișat.')
            for d in DOMAINS:
                if domain!='ALL' and d!=domain:continue
                e=current(d);add('specialisti/'+d+'-necompletat.html',e,'expert_blank')
            for d,cohort,sid,blob,ch,ph,when,p in rows:
                counts[d]+=1;e,note=participant_bank(d,p,blob,when)
                md={'domain':d,'Sesiune':sid,'Cohortă':cohort,'Salvare':iso(when),'Amprentă sursă':blob,'Amprentă consimțământ':ch,'Amprentă răspunsuri':ph}
                add('completate/'+d+'-'+str(counts[d]).zfill(3)+'.html',e,'participant',metadata=md,payload=p,keys=keys,note=note)
                raw.append(dict(metadata=md,payload=p))
            for n,(d,code,when,p) in enumerate(experts,1):
                e=expert_bank(d,p);md={'domain':d,'Cod specialist':code,'Salvare':iso(when)}
                add('specialisti/'+d+'-completat-'+str(n).zfill(3)+'.html',e,'expert',metadata=md,payload=p,note='Amprenta băncii corespunde evaluării.' if e else 'Amprenta băncii nu corespunde niciunui instantaneu recuperat.')
                raw.append(dict(metadata=md,payload=p))
            z.writestr('date-originale.json',dump(raw))
            z.writestr('bareme.json',dump({'approved_keys':{d:k for d,k in keys.items() if domain=='ALL' or d==domain},'note':'Barem de bază aprobat; aplicarea la reviziile istorice este provizorie conform auditului versiunii.'}))
            z.writestr('inventar.json',dump(dict(documents=index,missing_images=assets.missing,generated_at=datetime.now(timezone.utc).isoformat(),participants=len(rows),experts=len(experts))))
            z.writestr('date-analiza.xlsx',workbook(rows,experts,domain))
            links=''.join('<li><a href="'+esc(e['path'])+'">'+esc(e['path'])+'</a> · '+('versiune neasociată' if not e['bank'] else str(e['missing_images'])+' imagini neconfirmate')+'</li>' for e in index)
            z.writestr('index.html',document('Arhivă integrală confidențială','<p>Extrageți toate fișierele ZIP în același director, apoi deschideți acest index. Pentru PDF: deschideți un chestionar, apoi Imprimare → Salvare ca PDF. Niciun formular nu transmite date.</p><p>Participanți: '+str(len(rows))+' sesiuni · Specialiști: '+str(len(experts))+' evaluări.</p><p class="notice">Conținut istoric reconstituit din sursele versionate, nu capturi pixel-identice ale ecranelor. Textul integral al consimțământului privat nu este inclus; versiunea și amprenta salvate sunt păstrate. Imaginile fără dovadă de integritate sunt marcate explicit. Datele originale nu se modifică.</p><ul>'+links+'</ul>'))
        handle.seek(0);return handle
    except Exception:handle.close();raise
