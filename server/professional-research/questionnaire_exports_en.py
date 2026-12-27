"""English translations of the immutable catalogue; participant responses remain untouched."""
from questionnaire_exports import *
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

TEXT=json.loads((ROOT/'questionnaire_en_text.json').read_text())
VISUAL=json.loads((ROOT/'questionnaire_en_visual.json').read_text())
SVG=json.loads((ROOT/'questionnaire_en_svg.json').read_text())
TITLES_EN={"AMG":"Integrative clinical, endocrine and embryological reasoning","AML":"Integrative biological and analytical reasoning","AMF":"Integrative pharmacological reasoning","BFKT":"Integrative clinical and functional reasoning"}
NOTES={
'Nu există o potrivire verificabilă pentru versiunea și amprenta înregistrate.':'No verifiable match for the recorded version and source digest.',
'Versiunea instrumentului, stimulii și amprenta băncii de bază corespund.':'The instrument version, stimuli and base-bank digest match.',
' Mai multe instantanee ale sursei au aceiași identificatori; a fost ales cel mai recent candidat anterior salvării, după data Git. Aspectul istoric exact al sesiunii nu este confirmat.':' Multiple source snapshots share these identifiers; the latest candidate preceding the recorded submission was selected by Git date. The exact historical screen appearance is not confirmed.',
' Data instantaneului nu a putut fi confirmată anterior salvării.':' The snapshot date could not be confirmed as preceding the recorded submission.',
'neaprobat':'unapproved',
'versiune necunoscută':'unknown version',
'barem de bază aprobat':'approved base answer key',
'scorare provizorie pe versiune istorică':'provisional scoring of historical version',
'Barem neaprobat sau itemi incompatibili.':'Unapproved key or incompatible items.',
'Versiune/stimul necunoscut: scorarea blocată până la verificarea baremului.':'Unknown instrument/stimulus version: scoring is blocked pending key verification.',
'Identificatori verificați în registrul tehnic; baremul de bază se aplică separat pe versiune. Echivalența semantică și informațională a reviziilor nu este certificată; necesită confirmare documentată.':'Identifiers verified in the technical registry; the base key is applied separately by version. Semantic and informational equivalence of revisions is not certified and requires documented confirmation.',
'Barem asociat băncii de bază aprobate.':'Answer key associated with the approved base bank.',
}
META={'domain':'Domain','Sesiune':'Session','Cohortă':'Cohort','Salvare':'Recorded at','Amprentă sursă':'Source digest','Amprentă consimțământ':'Consent digest','Amprentă răspunsuri':'Response digest'}
DISCLAIMER='English translation of versioned research material, not the original language of administration or a separately validated English instrument. Original image files are retained unchanged; text embedded in source image pixels or paths may remain in its original language. English legends and editable chart/diagram labels are translated. Translated NALIA SVG diagrams retain their original numerical data and geometry; original SVG files are also retained in the ZIP. The full approved consent text is stored separately; its recorded version and digest are preserved.'
def translate_note(note):
    for ro,en in NOTES.items():note=note.replace(ro,en)
    return note
def translate_visual(fragment,strict=False):
    # Only human-readable text and accessibility attributes. Never touch links, image bytes, paths, coordinates or numbers.
    def value(raw):
        s=html.unescape(raw).strip()
        if not s:return raw
        if s in VISUAL:
            start=len(raw)-len(raw.lstrip());end=len(raw)-len(raw.rstrip())
            return raw[:start]+esc(VISUAL[s])+(raw[-end:] if end else '')
        if s.startswith('Imagine originală indisponibilă sau neconfirmată:'):
            prefix=s.split(':',1)[1].strip()
            return 'Original image unavailable or unverified: '+esc(VISUAL.get(prefix,prefix))
        if strict and re.search(r'[a-zA-ZăâîșțĂÂÎȘȚ]',s) and not re.fullmatch(r'[\d.,%+−–\-\s]+',s):
            # Source extraction deliberately excludes bare numerical/chart-symbol units.
            if re.search(r'[ăâîșțĂÂÎȘȚ]',s):raise ValueError('Unmapped visual text: '+s)
        return raw
    # Match the entire tag or text run in one pass so a text node cannot be
    # mistaken for markup and data URI/resource attributes remain untouched.
    def token(m):
        raw=m[0]
        if raw.startswith('<'):
            if raw.startswith('<!--'):return raw
            return re.sub(r'(\b(?:alt|aria-label|title)=")([^"]*)(")',lambda a:a[1]+value(a[2])+a[3],raw)
        return value(raw)
    return re.sub(r'<!--.*?-->|<[^>]+>|[^<]+',token,fragment,flags=re.S)
# Restrict derivative generation to the eleven audited original NALIA SVGs.
SVG_SOURCES={
"7ace278c453c91d9cd48098ceaadf689f5df20d1da6f012107bf17ffac16ec4d",
"6d9ae45abd0e936eecda62d5ff0a952acbecf71e8c5d106b9f60d89919181796",
"b3045b77a40373c437d0217072c568851d84fc51f80d162e738e9a29b7f2a21f",
"c1bd0761ee1023c4b155cf113c3248d12d8c26359f52b56ea6c0a6cd6f3eaf11",
"2277cad8f55efa5325d9341c955f1973c6b45003b2eb080f45fbbf2fc2021b72",
"91ee75ee6ff767340ae70adbb1acafaa312e10322b661925127a9e89a6ff1348",
"de33d465aed19bf0aceea66627d57428b95729edf049073ec1c26afb58647f83",
"1411cdfa4c790bd5c3e335d5062f2bc63314e39e28806d3d234115c1548b2b2c",
"aca8fc100df88533423a6acdcc7bf1d95f85d305a1ef659fd348c1ae83310d7f",
"72ee7b00fdb12648bb739486c9b09ea1501775de3fd17bb52786408dae4672fd",
"8bb204b1ff943224152917ca5f8c4050e106458e13d2e50388efac56674d8cc1",
}
class EnglishAssets(Assets):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,**kwargs);self.derivatives={}
    def route(self,uri,entry,item):
        spec=entry['assets'].get(uri)
        if not spec or spec['sha256'] not in SVG_SOURCES:return super().route(uri,entry,item)
        digest=spec['sha256']
        if digest in self.derivatives:return self.derivatives[digest]
        raw,mime=self.read(spec)
        # Keep the byte-identical originals in the archive alongside translated derivatives.
        super().route(uri,entry,item)
        def label(m):
            k=html.unescape(m[2]).strip()
            if k not in SVG:raise ValueError("Unmapped audited SVG label: "+k)
            return m[1]+esc(SVG[k])+m[3]
        translated=re.sub(r'(<(?:text|tspan|title|desc)\b[^>]*>)([^<]*)(</(?:text|tspan|title|desc)>)',label,raw.decode('utf-8'),flags=re.I).encode('utf-8')
        derived=sha(translated)
        name='assets/'+derived+'.svg'
        if self.z:
            if name not in self.written:self.z.writestr(name,translated,compress_type=zipfile.ZIP_STORED);self.written.add(name)
            result='../'+name
        else:result='data:image/svg+xml;base64,'+base64.b64encode(translated).decode('ascii')
        self.derivatives[digest]=result
        return result
    def visual(self,item,entry):
        # Translate labels before missing-image handling; preserve the verified asset bytes.
        i={**item,'visual_html':translate_visual(item['visual_html'])}
        return super().visual(i,entry).replace('Imagine originală indisponibilă sau neconfirmată:','Original image unavailable or unverified:')
def text_item(i):
    return {'id':i['id'],'title':TEXT[i['title']],'context':TEXT[i['context']],'question':TEXT[i['question']],'options':[TEXT[x] for x in i['options']]}
def document_en(title,body):
    return document(title,body).replace('<html lang="ro">','<html lang="en">',1)
def audit_for(d,e,p,keys):
    a=version_scoring(d,p.get('instrument'),p.get('stimulus_set'),keys.get(d))
    if not e:return {'scoring_allowed':False,'status':'unmatched version','reason':'No verifiable source match; scoring blocked.'}
    return {**a,'status':translate_note(a['status']),'reason':translate_note(a['reason'])}
def session_data(row,keys):
    d,cohort,sid,blob,ch,ph,when,p=row
    e,note=participant_bank(d,p,blob,when)
    audit=audit_for(d,e,p,keys)
    md={META[k]:v for k,v in participant_metadata(d,cohort,sid,blob,ch,ph,when).items()}
    by={r['item_id']:r for r in p.get('records',[])}
    key=keys.get(d,{})
    items=[]
    if e:
        for i in e['items']:
            r=by.get(i['id'],{})
            score=key.get(i['id']) if audit['scoring_allowed'] else None
            items.append({**text_item(i),'response':r.get('response'),'confidence_pct':r.get('confidence_pct'),'response_ms':r.get('response_ms'),'answer_key':score,'correct':int(r['response']==score) if score and r.get('response') in ('A','B','C','D') else None})
    total=sum(i['correct'] for i in items) if items and len(by)==len(items) and all(i['correct'] is not None for i in items) else None
    return {'metadata':md,'bank':entry_id(e) if e else None,'source_commit':e['commit'] if e else None,'instrument':p.get('instrument'),'stimulus_set':p.get('stimulus_set'),'consent_given':p.get('consent_given'),'consent_version':p.get('consent_version'),'source_match_note':translate_note(note),'scoring':audit,'score':total,'maximum':len(items) if e else None,'items':items,'original_payload':p}
def render_en(entry,kind,assets,*,payload=None,metadata=None,keys=None,note=''):
    p=payload or {};md=metadata or {};keys=keys or {};d=entry['domain'] if entry else md.get('domain','')
    title=TITLES_EN.get(d,d)+' — '+('Completed questionnaire' if kind=='participant' else 'Blank questionnaire')
    h='<p class="no-print">Research archive. Print → Save as PDF for an offline copy.</p><p class="notice">'+esc(DISCLAIMER)+'</p>'
    if note:h+='<p class="notice">'+esc(translate_note(note))+'</p>'
    h+=meta({**{META.get(k,k):v for k,v in md.items()},'Instrument':entry['instrument'] if entry else p.get('instrument'),'Stimulus set':entry['stimulus'] if entry else p.get('stimulus_set'),'Source commit':entry['commit'] if entry else None,'Bank digest':entry['bank_hash'] if entry else None,'Recorded consent':p.get('consent_given'),'Consent version':p.get('consent_version')})
    if not entry:return document_en(title,h+'<p class="notice">Original questionnaire could not be verified. No substitute questions or images have been reconstructed. Original data follow.</p><pre>'+esc(dump(p))+'</pre>')
    by={r['item_id']:r for r in p.get('records',[])}
    key=keys.get(d,{})
    audit=audit_for(d,entry,p,keys)
    if kind=='participant':
        h+='<p><strong>Scoring:</strong> '+esc(audit['status'])+' — '+esc(audit['reason'])+'</p>'
        if audit['scoring_allowed'] and len(by)==len(entry['items']) and set(by)==set(i['id'] for i in entry['items']):
            h+='<p><strong>Score:</strong> '+str(sum(r.get('response')==key.get(r['item_id']) for r in p['records']))+' / '+str(len(entry['items']))+'</p>'
    h+=''.join('<p>'+esc(TEXT[line])+'</p>' for line in entry.get('intro',[]))
    for n,original in enumerate(entry['items'],1):
        i=text_item(original);r=by.get(i['id'],{});selected=r.get('response')
        visual=assets.visual(original,entry)
        if d=='AMF':visual='<div class="amf-molecules">'+visual+'</div>'
        h+='<article><h2>Question '+str(n).zfill(2)+' / '+str(len(entry['items']))+'</h2><h3>'+esc(i['title'])+'</h3><p>'+esc(i['context'])+'</p>'+visual+'<h3>'+esc(i['question'])+'</h3><ul class="options">'
        for a,o in zip('ABCD',i['options']):
            checked=a==selected
            h+='<li class="option'+(' chosen' if checked else '')+'">'+('☒' if checked else '☐')+' '+a+'. '+esc(o)+(' — Selected answer' if checked else '')+'</li>'
        h+='</ul><p><strong>Confidence (0–100%):</strong> '+(esc(r['confidence_pct'])+'%' if r.get('confidence_pct') is not None else '________')+'</p>'
        if kind=='participant':
            h+='<p class="meta">Recorded response time: '+(esc(r['response_ms'])+' ms' if r.get('response_ms') is not None else '—')+'</p>'
            if audit['scoring_allowed'] and selected in ('A','B','C','D'):
                h+='<p class="meta">Answer key: '+esc(key[i['id']])+' · '+('correct' if selected==key[i['id']] else 'incorrect')+'</p>'
        h+='</article>'
    return document_en(title,h)
def dataset_en(rows,keys):
    return [session_data(r,keys) for r in rows]
def workbook_en(rows,keys):
    w=Workbook();s=w.active;s.title='Participants'
    s.append(['Domain','Session','Instrument','Stimuli','Recorded at','Item','Title','Context','Question','A','B','C','D','Response','Confidence (%)','Time (ms)','Answer key','Correct (0/1)','Scoring status','Source match'])
    scores=w.create_sheet('Scores');scores.append(['Domain','Session','Score','Maximum','Scoring status','Source match'])
    for a in dataset_en(rows,keys):
        m=a['metadata'];d=m['Domain'];sid=m['Session']
        scores.append([safe_cell(v) for v in [d,sid,a['score'],a['maximum'],a['scoring']['status'],a['source_match_note']]])
        for i in a['items']:
            s.append([safe_cell(v) for v in [d,sid,a['instrument'],a['stimulus_set'],m['Recorded at'],i['id'],i['title'],i['context'],i['question'],*i['options'],i['response'],i['confidence_pct'],i['response_ms'],i['answer_key'],i['correct'],a['scoring']['status'],a['source_match_note']]])
    for sheet in w:
        sheet.freeze_panes='A2';sheet.auto_filter.ref=sheet.dimensions
        for c in sheet[1]:c.font=Font(color='FFFFFF',bold=True);c.fill=PatternFill('solid',fgColor='536652')
        for col in sheet.columns:sheet.column_dimensions[col[0].column_letter].width=28
    out=io.BytesIO();w.save(out);return out.getvalue()
def export_zip_en(rows,domain,keys,root=ROOT):
    rows,_=select_domain(rows,[],domain);handle=tempfile.TemporaryFile();index=[];counts=Counter()
    try:
        with zipfile.ZipFile(handle,'w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
            assets=EnglishAssets(z,root)
            for row in rows:
                d,cohort,sid,blob,ch,ph,when,p=row;counts[d]+=1;e,note=participant_bank(d,p,blob,when)
                path='completed/'+d+'-'+str(counts[d]).zfill(3)+'.html';before=len(assets.missing)
                z.writestr(path,render_en(e,'participant',assets,payload=p,metadata=participant_metadata(d,cohort,sid,blob,ch,ph,when),keys=keys,note=note))
                index.append(dict(path=path,domain=d,bank=entry_id(e) if e else None,missing_images=len(assets.missing)-before,source_match_note=translate_note(note)))
            z.writestr('data-en.json',dump(dataset_en(rows,keys)))
            z.writestr('data-original.json',dump(raw_dataset(rows,[])))
            z.writestr('data-en.xlsx',workbook_en(rows,keys))
            z.writestr('approved-keys.json',dump({'approved_keys':{d:k for d,k in keys.items() if domain=='ALL' or d==domain},'note':'Historical-version scoring remains provisional according to the version audit.'}))
            z.writestr('inventory.json',dump(dict(documents=index,missing_images=assets.missing,participants=len(rows),generated_at=datetime.now(timezone.utc).isoformat())))
            links=''.join('<li><a href="'+esc(e['path'])+'">'+esc(e['path'])+'</a> · '+(str(e['missing_images'])+' unavailable or unverified images' if e['bank'] else 'unmatched version')+'</li>' for e in index)
            z.writestr('index.html',document_en('Confidential English participant archive','<p>Extract the entire ZIP into one folder and open this index. Each document can be printed as PDF. No forms submit data.</p><p>Completed questionnaires: '+str(len(rows))+'</p><p class="notice">'+esc(DISCLAIMER)+' Historical source ambiguity and unavailable images are recorded in inventory.json. SHA256SUMS covers every archive member except the manifest itself.</p><ul>'+links+'</ul>'))
            z.writestr('SHA256SUMS',archive_manifest(z))
        handle.seek(0);return handle
    except Exception:handle.close();raise
