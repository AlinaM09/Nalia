import {neurodynamicsDisplay} from './nalia-neurodynamics-i18n.mjs?v=20270101-1';
import {messageLabel,localizeNeuroRecord,localizeResearch,fieldLabel,displayValue,reportText,moduleLabel} from './nalia-neuro-localization.mjs?v=20270102-homeostasis-1';
import {PLASTICITY_VERSION,MODES as PLASTICITY_MODES,analyzePlasticity} from './nalia-neuroplasticity.mjs?v=20270102-homeostasis-1';
import {zip,xlsx,pdf,png,recoveryExportCSV} from './nalia-neuro-export.mjs?v=20270102-homeostasis-1';
import {core,interventionWindow,proteomicDynamics,degenerationOrdering} from './nalia-neurorecovery-extensions.mjs?v=20261231-1';
import {VERSION, parseCSV, summary, transcriptome, csv} from './nalia-neuro-core.mjs?v=20261231-domain-1';
import {domains,domainAnalysis} from './nalia-neuro-domain.mjs?v=20261231-domain-1';
import {loadResults,saveResults,clearResults,STORAGE_KEY} from './nalia-neuro-storage.mjs?v=20270102-homeostasis-1';
import {externalRecord} from './nalia-neuro-external.mjs?v=20270102-homeostasis-1';
const definitions = [
 ['neurodynamics','NeuroDynamics','Neurofiziologie','Neurophysiology','Analiza semnalelor electrofiziologice și a relațiilor electrobiochimice prin motorul NeuroDynamics existent.','Electrophysiological signal analysis and electrobiochemical relationships through the existing NeuroDynamics engine.','external','https://nalia-neurodynamics-jpfd.onrender.com/'],
 ['transcriptome','Transcriptome Dynamics','Expresie genică','Gene expression','Calculează log₂ fold change din medii de expresie normalizată și corectează valorile p furnizate prin metoda Benjamini–Hochberg.','Calculates log₂ fold change from normalized expression means and applies Benjamini–Hochberg correction to supplied p-values.','transcriptome'],
 ['mitochondria','NeuroBiochemistry / MitoDynamics','Biochimie neuronală','Neuronal biochemistry','Centralizează măsurători experimentale de ATP, ROS, potențial membranar mitocondrial și alți markeri cuantificabili.','Summarizes experimental ATP, ROS, mitochondrial membrane potential and other quantified markers.','summary'],
 ['inflammation','NeuroInflammation','Neuroinflamație','Neuroinflammation','Compară descriptiv măsurători ale markerilor inflamatori între grupuri experimentale.','Descriptively compares inflammatory marker measurements across experimental groups.','summary'],
 ['fate','Neuronal Fate','Destin celular','Cell fate','Analizează descriptiv măsurători ale viabilității, apoptozei și supraviețuirii neuronale.','Descriptively analyzes measurements of viability, apoptosis and neuronal survival.','summary'],
 ['nigrostriatal','Nigrostriatal Profiler','Degenerare nigrostriatală','Nigrostriatal degeneration','Centralizează măsurători experimentale nigrostriatale, precum densitatea celulară sau intensitatea semnalului TH.','Summarizes experimental nigrostriatal measurements, such as cell density or TH signal intensity.','summary'],
 ['recovery','Neuroplasticity Analytics','Neuroplasticitate neuronală','Neuronal plasticity','Analiza adaptabilității neuronale, plasticității și recuperabilității funcționale, inclusiv modelare predictivă exploratorie.','Analysis of neuronal adaptability, plasticity and functional recoverability, including exploratory predictive modelling.','summary'],
 ['behavior','NeuroBehavioral Dynamics','Fenotip comportamental','Behavioral phenotype','Analizează descriptiv endpoint-uri motorii și comportamentale, inclusiv date experimentale Danio rerio.','Descriptively analyzes motor and behavioral endpoints, including Danio rerio experimental data.','summary'],
 ['pharmacology','NeuroPharmacology','Farmacologie','Pharmacology','Acces la instrumentele farmacologice și moleculare existente în NALIA EM.','Access to existing pharmacological and molecular tools in NALIA EM.','external','nalia-predictive-studio.html'],
 ['atlas','Integrative Neurodegeneration Atlas','Integrare multiscalară','Multiscale integration','Reunește rezultatele obținute în această sesiune fără a combina artificial unități sau a calcula un scor clinic.','Collects results obtained in this session without artificially combining units or calculating a clinical score.','atlas']
];
const t=(ro,en)=>lang==='en'?en:ro;
const moduleTitles={"neurodynamics":["Dinamică neuronală","NeuroDynamics"],"transcriptome":["Dinamica transcriptomului","Transcriptome Dynamics"],"mitochondria":["Neurobiochimie și dinamică mitocondrială","NeuroBiochemistry / MitoDynamics"],"inflammation":["Neuroinflamație","NeuroInflammation"],"fate":["Destin neuronal","Neuronal Fate"],"nigrostriatal":["Profilare nigrostriatală","Nigrostriatal Profiler"],"recovery":["Analiza neuroplasticității","Neuroplasticity Analytics"],"behavior":["Dinamică neurocomportamentală","NeuroBehavioral Dynamics"],"pharmacology":["Neurofarmacologie","NeuroPharmacology"],"atlas":["Atlas integrativ al neurodegenerării","Integrative Neurodegeneration Atlas"]};
const moduleTitle=d=>t(...moduleTitles[d[0]]);
let savedLang;
try {savedLang=localStorage.getItem('nalia.locale.v1')||localStorage.getItem('nalia-neuroarchitecture-language');} catch{}
let lang=new URLSearchParams(location.search).get('lang')||savedLang||'ro';
if(!['ro','en'].includes(lang))lang='ro';
const $=s=>document.querySelector(s), content=$('#module-content'), nav=$('#module-nav'), selections=new Map();
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)};
const restored=loadResults(storage),session=restored.records;let storageOK=restored.ok;
const persist=()=>{storageOK=saveResults(storage,session);return storageOK};
let selected=definitions.some(d=>d[0]===location.hash.slice(1))?location.hash.slice(1):'neurodynamics';
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
const format=x=>x==null?'—':typeof x==='number'?new Intl.NumberFormat(lang,{maximumSignificantDigits:6}).format(x):x;
const append=(parent,...children)=>(parent.append(...children),parent);
const btn=(label,action,style='secondary')=>{const b=el('button','btn '+style,label);b.type='button';b.addEventListener('click',action);return b;};
const link=(label,href,style='primary')=>{const a=el('a','btn '+style,label);const url=new URL(href,location.href);if(url.origin===location.origin||url.origin==='https://nalia-neurodynamics-jpfd.onrender.com')url.searchParams.set('lang',lang);a.href=url.href;return a;};
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
function panel(title,body){const p=el('div','panel');append(p,el('h3','',title),el('p','',body));return p;}
const errors={domain_bounds:['Valori biologice sau număr de celule invalide.','Invalid biological values or cell counts.'],domain_denominator:['Numitorul trebuie să fie diferit de zero.','A nonzero denominator is required.'],domain_duplicate:['Observație duplicată; identificatorii trebuie să fie unici.','Duplicate observation; identifiers must be unique.'],external_format:['Format de rezultat extern incompatibil.','Unsupported external result format.'],
 empty:['Fișierul nu conține observații.','The file contains no observations.'], headers:['Antetul trebuie să conțină coloane unice.','Headers must be unique.'], schema:['Coloanele obligatorii lipsesc. Descarcă șablonul pentru formatul exact.','Required columns are missing. Download the template for the exact format.'], columns:['Numărul de coloane diferă între rânduri.','Column counts differ across rows.'], csv_quote:['Ghilimele CSV invalide.','Invalid CSV quoting.'], number:['Există o valoare numerică absentă sau invalidă. Folosește punctul zecimal.','A numeric value is missing or invalid. Use a decimal point.'], label:['Există o etichetă absentă sau prea lungă.','A label is missing or too long.'], limit:['Limita este 20.000 de observații.','The limit is 20,000 observations.'], range:['Valori în afara domeniului numeric acceptat.','Values exceed the supported numerical range.'], biological_percent:['Procentul absolut de viabilitate, supraviețuire, apoptoză sau moarte celulară trebuie să fie între 0 și 100.','Absolute viability, survival, apoptosis or cell death percentages must be between 0 and 100.'], biological_fraction:['Fracția absolută de viabilitate, supraviețuire, apoptoză sau moarte celulară trebuie să fie între 0 și 1.','Absolute viability, survival, apoptosis or cell death fractions must be between 0 and 1.'], duplicate:['Fiecare genă trebuie să apară o singură dată.','Each gene must appear only once.'], expression:['Mediile de expresie trebuie să fie strict pozitive, normalizate și comparabile.','Expression means must be strictly positive, normalized and comparable.'], pvalue:['Valorile p trebuie să fie reale, între 0 și 1.','P-values must be real numbers between 0 and 1.'], file:['Selectează un fișier CSV sau TSV de maximum 5 MB.','Select a CSV or TSV file no larger than 5 MB.'], read:['Fișierul nu a putut fi citit.','The file could not be read.']
};
const summarize=(rows)=>{const wrap=el('div','tablewrap'),table=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody'),keys=[...new Set(rows.flatMap(Object.keys))];keys.forEach(k=>hr.append(el('th','',fieldLabel(k,lang))));head.append(hr);for(const r of rows.slice(0,200)){const tr=el('tr');keys.forEach(k=>tr.append(el('td','',format(displayValue(k,r[k],lang)))));body.append(tr);}append(table,head,body);wrap.append(table);return wrap;};
function chart(rows,container,id){
 const endpoints=[...new Set(rows.map(r=>JSON.stringify([r.endpoint,r.unit])))];
 const label=el('label','muted',t('Indicator vizualizat','Displayed endpoint')+' '), select=el('select');select.setAttribute('aria-label',label.textContent.trim());
 for(const key of endpoints){const [ep,unit]=JSON.parse(key);const option=el('option','',ep+' ('+unit+')');option.value=key;select.append(option);}
 select.value=endpoints.includes(selections.get(id))?selections.get(id):endpoints[0];label.append(select);container.append(label);
 const c=el('div','chart');container.append(c);
 const draw=()=>{selections.set(id,select.value);c.replaceChildren();const a=rows.filter(r=>JSON.stringify([r.endpoint,r.unit])===select.value).slice(0,20);const low=Math.min(0,...a.map(r=>r.mean)),high=Math.max(0,...a.map(r=>r.mean)),span=high-low||1;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),height=70+36*a.length;
 const add=(tag,attrs,txt)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(txt!==undefined)n.textContent=txt;svg.append(n);return n;};
 svg.setAttribute('viewBox','0 0 760 '+height);svg.setAttribute('width','760');svg.setAttribute('height',height);svg.setAttribute('role','img');svg.setAttribute('aria-label',select.options[select.selectedIndex]?.textContent??'');svg.style.maxWidth='100%';svg.style.height='auto';
 add('rect',{width:760,height,fill:'#fffdf8'});add('text',{x:16,y:24,fill:'#333','font-family':'Times New Roman','font-size':16},select.options[select.selectedIndex]?.textContent??'');
 const x=v=>220+(v-low)/span*410;add('line',{x1:x(0),x2:x(0),y1:38,y2:height-16,stroke:'#777'});
 a.forEach((r,i)=>{const y=46+36*i;add('text',{x:12,y:y+15,fill:'#333','font-family':'Times New Roman','font-size':14},String(r.group).slice(0,30));add('rect',{x:Math.min(x(0),x(r.mean)),y,width:Math.abs(x(r.mean)-x(0)),height:20,fill:'#89996a'});add('text',{x:640,y:y+15,fill:'#333','font-family':'Times New Roman','font-size':14},format(r.mean));});c.append(svg);};
 select.addEventListener('change',draw);draw();
}
function universalExports(host,record,name,scope){
 record=localizeNeuroRecord(record,lang);
 const actions=el('div','actions');const meta={module:name,report_language:lang,version:record.schema_version??VERSION,generated_at:record.generated_at??new Date().toISOString(),method:record.method??messageLabel('Module-specific results',lang),input_count:record.input_count??null,...(record.manifest?{provenance:record.manifest}:{})};const rows=record.rows??record.modules?.flatMap(m=>m.rows.map(r=>({...r,module:m.module})))??[];const data={...record,predictions:rows};const json=()=>JSON.stringify(record,null,2);const svgText=svg=>{const c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');return new XMLSerializer().serializeToString(c);};
 for(const [ext,mime] of [['pdf','application/pdf'],['xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],['csv','text/csv;charset=utf-8'],['json','application/json'],['html','text/html;charset=utf-8'],['svg','image/svg+xml'],['png','image/png'],['zip','application/zip']]){
 const b=btn(t('Descarcă ','Download ')+ext.toUpperCase(),async()=>{try{const svg=scope.querySelector('svg');let value;const html=()=>{const doc=document.implementation.createHTMLDocument('NALIA EM — '+moduleLabel(name,lang));doc.documentElement.lang=lang;const style=doc.createElement('style');style.textContent='body{font-family:Times New Roman,serif;margin:2cm}pre{white-space:pre-wrap;overflow-wrap:anywhere}svg{max-width:100%}';doc.head.append(style);const h=doc.createElement('h1');h.textContent='NALIA EM — '+moduleLabel(name,lang);const p=doc.createElement('pre');p.textContent=reportText(record,lang);doc.body.append(h);if(svg)doc.body.append(svg.cloneNode(true));doc.body.append(p);return '<!doctype html>'+doc.documentElement.outerHTML;};
 if(ext==='pdf')value=pdf(record,meta);else if(ext==='xlsx')value=xlsx(data,meta);else if(ext==='csv')value=recoveryExportCSV(rows);else if(ext==='json')value=json();else if(ext==='html')value=html();else if(ext==='svg'||ext==='png'){if(!svg)throw Error(t('Nu există grafic SVG disponibil.','No SVG chart available.'));value=ext==='svg'?svgText(svg):await png(svg);}else{const files={'manifest.json':JSON.stringify(meta,null,2),'results.json':json(),'results.csv':recoveryExportCSV(rows),'results.xlsx':xlsx(data,meta),'report.pdf':pdf(record,meta),'report.html':html()};if(svg){files['chart.svg']=svgText(svg);files['chart.png']=await png(svg);}if(record.modules)for(const m of record.modules)files['modules/'+m.module+'.json']=JSON.stringify(m,null,2);value=zip(files);}download(name+'_results.'+ext,value,mime);status.textContent='';}catch(e){status.textContent=t('Eroare export: ','Export error: ')+messageLabel(e.message,lang);}});if(['svg','png'].includes(ext)&&!scope.querySelector('svg'))b.disabled=true;actions.append(b);}
 const status=el('p','muted');status.setAttribute('role','status');host.append(actions,status);
}
function renderResults(out,record,d){
 out.replaceChildren();if(!record)return;
 const rows=record.rows, stats=el('div','stats');
 for(const [v,label] of [[record.input_count,t('Observații importate','Imported observations')],[rows.length,t('Rânduri rezultate','Result rows')]]){const box=el('div');append(box,el('strong','',format(v)),el('span','muted',label));stats.append(box);}
 out.append(stats);
 const actions=el('div','actions');
 
 append(out,actions);
 if(d[6]==='summary'&&record.analysis_type!=='domain'&&record.analysis_type!=='longitudinal'){const graphic=el('div','panel');graphic.append(el('h3','',t('Medii pe grupuri','Group means')));chart(rows,graphic,d[0]);out.append(graphic);}
 out.append(summarize(rows));if(record.module==='neurodynamics'&&record.source_payload){
 const view=neurodynamicsDisplay(record.source_payload,lang),pr=view.provenance??{};
 const provenance=panel(t('Limitări și proveniență','Limitations and provenance'),t('Metadatele și avertismentele cunoscute ale motorului sunt afișate în limba selectată. Identificatorii și valorile originale sunt conservați.','Known engine metadata and warnings are shown in the selected language. Original identifiers and numerical values are preserved.'));
 const ul=el('ul');for(const w of view.warnings??[])ul.append(el('li','',w));provenance.append(ul);
 for(const [key,ro,en] of [['source','Sursă','Source'],['species','Specie','Species'],['protocol','Protocol','Protocol'],['notes','Note de proveniență','Provenance notes'],['sha256_csv','Amprentă CSV SHA-256','CSV SHA-256']])if(pr[key]!=null)provenance.append(el('p','note',t(ro,en)+': '+String(pr[key])));
 out.append(provenance);
 }universalExports(out,record,d[0],out);if(rows.length>200)out.append(el('p','muted',t('Primele 200 de rânduri sunt afișate; exportul conține toate rezultatele.','The first 200 rows are displayed; exports contain every result.')));
}
function analysis(d){
 const transcript=d[6]==='transcriptome', schema=transcript?'gene,control_mean,condition_mean,p_value':'group,endpoint,value,unit';
 const card=panel(t('Import și analiză','Import and analysis'),transcript?t('Importă un tabel cu o singură observație per genă, medii pozitive normalizate pe aceeași scară și valori p calculate în analiza diferențială originală.','Import a table with one observation per gene, positive normalized means on the same scale, and p-values calculated in the original differential analysis.'):t('Un rând reprezintă o măsurătoare. Definește grupul, indicatorul, valoarea și unitatea de măsură. Pentru serii temporale, include momentul observației în eticheta grupului.','One row represents a measurement. Define its group, endpoint, value and measurement unit. For time series, include the observation time in the group label.'));
 append(card,el('code','schema',schema));
 const n=el('p','note',transcript?t('Analiza utilizează medii de expresie și valori p furnizate, calculează log2 fold change și ajustează valorile q în familia de gene importată.','The analysis uses supplied expression means and p-values, calculates log2 fold change and adjusts q-values within the imported gene family.'):t('Se calculează n, media, abaterea standard eșantională (n ≥ 2), minimul și maximul, separat pe indicator, unitate și grup.','Calculates n, mean, sample standard deviation (n ≥ 2), minimum and maximum, separately by endpoint, unit and group.'));
 card.append(n);
 const domain=domains[d[0]];
 if(domain){const section=panel(t('Analiză biologică dedicată','Domain-specific analysis'),t(domain.ro,domain.en));section.append(el('code','schema',domain.schema),el('p','note',messageLabel(domain.method,lang)),btn(t('Descarcă șablon biologic CSV','Download biological CSV template'),()=>download(d[0]+'_biological_template.csv',domain.schema+'\r\n','text/csv;charset=utf-8')));card.append(section);section.append(el('p','muted',t('Formatul este detectat automat. Folosește șablonul biologic complet pentru această analiză sau șablonul descriptiv pentru măsurători generale.','Format is detected automatically. Use the complete biological template for this analysis or the descriptive template for general measurements.')));}

 if(d[0]==='fate')card.append(el('p','note',t('Pentru proporții absolute folosește un indicator precum viability, survival, apoptosis, cell death (sau echivalentul românesc), cu unitatea % (0–100) sau fraction (0–1). Pentru valori raportate la control, folosește unitatea % of control, iar pentru modificări relative precizează change în denumirea indicatorului.','For absolute proportions, use an endpoint such as viability, survival, apoptosis, cell death (or the Romanian equivalent), with unit % (0–100) or fraction (0–1). For values normalized to a control, use % of control, and for relative changes specify change in the endpoint name.')));
 const upload=el('div','upload'), input=el('input');input.type='file';input.accept='.csv,.tsv,text/csv,text/tab-separated-values';input.setAttribute('aria-label',t('Importă fișierul','Import file'));upload.append(input);card.append(upload);
 const actions=el('div','actions'), status=el('div','status'), out=el('div','results');status.setAttribute('role','status');
 const run=btn(t('Analizează datele','Analyze data'),async()=>{
  run.disabled=true;status.className='status';status.textContent=t('Se validează datele…','Validating data…');
  const current=input.files[0];try{
   if(!current||current.size>5*1024*1024||!(/\.(csv|tsv)$/i.test(current.name)))throw Error('file');
   let raw;try{raw=await current.text();}catch{throw Error('read');}
   const parsed=parseCSV(raw),dedicated=!!domain&&!['group','endpoint','value','unit'].every(k=>parsed.headers.includes(k)),rows=transcript?transcriptome(parsed):dedicated?domainAnalysis(d[0],parsed):summary(parsed);
   const record={schema_version:VERSION,module:d[0],analysis_type:dedicated?'domain':transcript?'transcriptome':'summary',method:dedicated?domain.method:transcript?'log2(condition_mean/control_mean); BH adjustment of supplied p-values':'descriptive summary per endpoint, unit and group; sample SD (n-1)',generated_at:new Date().toISOString(),input_count:parsed.rows.length,rows};
   session.set(d[0],record);persist();
   if(selected===d[0]&&out.isConnected){status.textContent=t('Analiza a fost calculată. Fișierul a rămas în browser.','Analysis computed. The file stayed in your browser.')+storageMessage();renderResults(out,record,d);}
  }catch(e){if(selected===d[0]&&out.isConnected){status.className='status error';status.textContent=t(...(errors[e.message]||errors.read))+(session.has(d[0])?' '+t('Rezultatele anterioare rămân afișate.','Previous results remain displayed.'):'');}}
  finally{run.disabled=false;}
 },'primary');
 run.disabled=true;input.addEventListener('change',()=>{run.disabled=!input.files.length;status.textContent='';});
 append(actions,run,btn(t('Descarcă șablon CSV','Download CSV template'),()=>download(d[0]+'_template.csv',schema+'\r\n','text/csv;charset=utf-8')));
 append(card,actions,status);append(content,card,el('p','muted',t('Import local, fără stocare pe server. Rezultatele calculate sunt salvate în acest browser; poți să le ștergi din atlas. Nu încărca date identificabile.','Local import, without server storage. Computed results are saved in this browser; you can delete them in the atlas. Do not import identifiable data.')),out);renderResults(out,session.get(d[0]),d);
}
function storageMessage(){return storageOK?t(' Rezultatele sunt salvate local.',' Results are saved locally.'):t(' Stocarea locală nu este disponibilă sau este plină. Exportă rezultatele înainte de reîncărcare.',' Local storage is unavailable or full. Export results before reloading.')}
let ndWindow=null,ndToken=null;
window.addEventListener('message',e=>{
 if(e.origin!=='https://nalia-neurodynamics-jpfd.onrender.com'||e.source!==ndWindow||e.data?.type!=='NALIA_NEURO_RESULT_V1'||e.data.token!==ndToken)return;
 try{const r=externalRecord('neurodynamics',e.data.payload,e.origin);session.set(r.module,r);persist();e.source.postMessage({type:'NALIA_NEURO_ACK_V1',token:ndToken,saved:storageOK},e.origin);if(selected==='neurodynamics'||selected==='atlas')render();}catch{}
});
window.addEventListener('storage',e=>{if(e.key!==STORAGE_KEY)return;const state=loadResults(storage);if(!state.ok){storageOK=false;return;}if(!storageOK)return;session.clear();for(const [id,r] of state.records)session.set(id,r);if(selected==='atlas'||selected==='pharmacology')render();});
function external(d){
 const neuro=d[0]==='neurodynamics';
 const p=panel(t('Motor existent','Existing engine'),neuro?t('NeuroDynamics oferă acces la motorul experimental de analiză electrofiziologică și transferul rezultatelor în atlas.','NeuroDynamics provides access to the experimental electrophysiology analysis engine and transfer of results to the atlas.'):t('Instrumentele predictive și farmacoinformatice sunt disponibile în laboratoarele existente. Interpretarea rămâne supusă limitărilor fiecărui model.','Predictive and pharmacoinformatics tools are available in the existing laboratories. Interpretation remains subject to each model’s limitations.'));
 const a=el('div','actions');a.append(link(neuro?t('Deschide NeuroDynamics','Open NeuroDynamics'):t('Farmacologie predictivă','Predictive pharmacology'),d[7]));
 if(neuro){const launch=a.querySelector('a');launch.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();ndToken=crypto.randomUUID();const u=new URL(launch.href);u.searchParams.set('atlas_token',ndToken);ndWindow=window.open(u.href,'_blank');if(!ndWindow){location.href=launch.href;}});}
 if(!neuro){const engine=a.querySelector('a'),u=new URL(engine.href);u.searchParams.set('atlas','1');engine.href=u.href;}
 if(!neuro)a.append(link(t('Analiză genomică și farmacoinformatică','Genomic and pharmacoinformatics analysis'),'nalia-bio-data.html','secondary'));
 p.append(a);content.append(p);
 content.append(el('p','note',neuro?t('Deschide motorul din acest modul pentru transferul automat după analiză. Păstrează această filă deschisă. Dacă transferul nu este disponibil, importă exportul JSON.','Open the engine from this module for automatic transfer after analysis. Keep this tab open. If transfer is unavailable, import the JSON export.'):t('Rezultatele farmacologice transferate de laborator sunt disponibile în atlas. Poți importa și un rezultat JSON compatibil.','Transferred pharmacology laboratory results are available in the atlas. You can also import a compatible JSON result.')));
 const inp=el('input');inp.type='file';inp.accept='.json,application/json';inp.setAttribute('aria-label',t('Importă rezultat JSON','Import JSON result'));const status=el('div','status');status.setAttribute('role','status');
 const out=el('div','results');const imp=btn(t('Importă rezultat extern','Import external result'),async()=>{try{const f=inp.files[0];if(!f||f.size>3000000)throw Error('external_format');const r=externalRecord(d[0],JSON.parse(await f.text()),'JSON import');session.set(d[0],r);persist();status.textContent=t('Rezultat importat.','Result imported.')+storageMessage();renderResults(out,r,d);}catch{status.textContent=t(...errors.external_format);}},'primary');
 content.append(inp,imp,status,out);renderResults(out,session.get(d[0]),d);
}
function atlas(){
 const p=panel(t('Rezultate salvate local','Locally saved results'),t('Rezultatele modulelor locale și externe sunt grupate după domeniu și metodă analitică.','Local and external module results are grouped by domain and analysis method.'));
 const list=el('div','atlas-list');
 if(!session.size)list.append(el('p','note',t('Nu există încă rezultate. Importă date într-un modul de analiză locală.','There are no results yet. Import data into a local analysis module.')));
 for(const [id,r] of session){const d=definitions.find(x=>x[0]===id),mode=id.startsWith('plasticity-')?PLASTICITY_MODES[id.slice(11)]:null;const a=el('a','',mode?t(mode.ro,mode.en):moduleTitle(d));a.href=mode?'#recovery':'#'+id;if(mode)a.dataset.plasticityMode=id.slice(11);append(list,append(el('div','atlas-item'),a,el('span','muted',r.rows.length+' '+t('rânduri','rows'))));}
 p.append(list);p.append(el('p','note',storageMessage()));
 const b=btn(t('Exportă atlasul JSON','Export atlas JSON'),()=>download('integrative_neurodegeneration_atlas.json',JSON.stringify(localizeNeuroRecord({schema_version:VERSION,generated_at:new Date().toISOString(),modules:[...session.values()]},lang),null,2),'application/json'),'primary');b.disabled=!session.size;p.append(append(el('div','actions'),b,btn(t('Șterge rezultatele locale','Clear local results'),()=>{if(!confirm(t('Ștergi toate rezultatele neuroarhitecturii salvate în browser?','Delete all neuroarchitecture results stored in this browser?')))return;if(clearResults(storage)){session.clear();storageOK=true;render();}else{storageOK=false;render();}})));if(session.size)universalExports(p,{schema_version:VERSION,generated_at:new Date().toISOString(),modules:[...session.values()]},'integrative_atlas',p);content.append(p);
}

/* Original AI-generated raster images with explicitly positioned bilingual annotations.
   All coordinates are percentages of the 3:2 source image. */
const illustrations = {
  "transcriptome": {
    "ro": "Secvențiere și model molecular de ARN",
    "en": "Sequencing and an RNA molecular model",
    "notes": [
      [
        18,
        12,
        22,
        32,
        "Model ARN",
        "RNA model"
      ],
      [
        74,
        7,
        67,
        24,
        "Secvențiator",
        "Sequencer"
      ],
      [
        34,
        88,
        37,
        75,
        "Microtuburi",
        "Microtubes"
      ]
    ]
  },
  "mitochondria": {
    "ro": "Reprezentarea conceptuală a structurii mitocondriale",
    "en": "Conceptual view of mitochondrial structure",
    "notes": [
      [
        22,
        8,
        27,
        22,
        "Mitocondrie",
        "Mitochondrion"
      ],
      [
        74,
        10,
        69,
        32,
        "Membrană externă",
        "Outer membrane"
      ],
      [
        38,
        88,
        45,
        54,
        "Creste mitocondriale",
        "Mitochondrial cristae"
      ]
    ]
  },
  "inflammation": {
    "ro": "Interacțiuni între celule gliale și neuroni",
    "en": "Interactions between glial cells and neurons",
    "notes": [
      [
        19,
        12,
        28,
        50,
        "Microglie activată",
        "Activated microglia"
      ],
      [
        79,
        13,
        73,
        42,
        "Corp neuronal",
        "Neuronal soma"
      ],
      [
        82,
        89,
        87,
        63,
        "Prelungire neuronală",
        "Neuronal process"
      ]
    ]
  },
  "fate": {
    "ro": "Model conceptual al modificărilor morfologice asociate apoptozei",
    "en": "Conceptual model of morphological changes associated with apoptosis",
    "notes": [
      [
        20,
        10,
        15,
        25,
        "Neuron intact",
        "Intact neuron"
      ],
      [
        76,
        12,
        60,
        48,
        "Condensare nucleară",
        "Nuclear condensation"
      ],
      [
        76,
        76,
        66,
        59,
        "Vezicule membranare",
        "Membrane blebs"
      ]
    ]
  },
  "nigrostriatal": {
    "ro": "Model orientativ al regiunilor cerebrale profunde",
    "en": "Schematic model of deep brain regions",
    "notes": [
      [
        20,
        10,
        28,
        41,
        "Regiune striatală*",
        "Striatal region*"
      ],
      [
        78,
        22,
        55,
        63,
        "Substanța neagră*",
        "Substantia nigra*"
      ],
      [
        20,
        87,
        48,
        82,
        "Trunchi cerebral",
        "Brainstem"
      ]
    ],
    "schematic": true
  },
  "behavior": {
    "ro": "Model experimental Danio rerio și monitorizarea comportamentului",
    "en": "Danio rerio experimental model and behavioral monitoring",
    "notes": [
      [
        25,
        8,
        63,
        10,
        "Cameră de monitorizare",
        "Monitoring camera"
      ],
      [
        22,
        26,
        26,
        37,
        "Danio rerio",
        "Danio rerio"
      ],
      [
        79,
        84,
        86,
        75,
        "Bazin experimental",
        "Experimental tank"
      ]
    ]
  },
  "pharmacology": {
    "ro": "Analiză moleculară și instrumente de laborator",
    "en": "Molecular analysis and laboratory equipment",
    "notes": [
      [
        45,
        12,
        48,
        41,
        "Model molecular",
        "Molecular model"
      ],
      [
        80,
        35,
        78,
        58,
        "Flacoane de probe",
        "Sample vials"
      ],
      [
        57,
        89,
        70,
        83,
        "Micropipetă",
        "Micropipette"
      ]
    ]
  },
  "atlas": {
    "ro": "Model multiscalar: anatomie, țesut și reprezentări analitice",
    "en": "Multiscale model: anatomy, tissue and analytical representations",
    "notes": [
      [
        77,
        15,
        62,
        18,
        "Model cerebral",
        "Brain model"
      ],
      [
        15,
        48,
        18,
        71,
        "Țesut neuronal",
        "Neural tissue"
      ],
      [
        80,
        85,
        81,
        75,
        "Date ilustrative*",
        "Illustrative data*"
      ]
    ],
    "schematic": true
  },
  "recovery": {
    "ro": "Model conceptual al extinderii unei prelungiri neuronale",
    "en": "Conceptual model of neuronal process outgrowth",
    "notes": [
      [
        18,
        11,
        22,
        44,
        "Corp neuronal",
        "Neuronal soma"
      ],
      [
        47,
        85,
        47,
        56,
        "Axon în regenerare",
        "Regenerating axon"
      ],
      [
        77,
        19,
        79,
        51,
        "Con de creștere",
        "Growth cone"
      ]
    ]
  },
  "neurodynamics": {
    "ro": "Montaj conceptual de electrofiziologie neuronală (patch-clamp)",
    "en": "Conceptual neuronal electrophysiology setup (patch clamp)",
    "notes": [
      [
        20,
        10,
        44,
        27,
        "Obiectiv microscopic",
        "Microscope objective"
      ],
      [
        76,
        42,
        58,
        47,
        "Microelectrod",
        "Microelectrode"
      ],
      [
        29,
        83,
        45,
        63,
        "Neuron",
        "Neuron"
      ]
    ]
  }
};
const svgNS='http://www.w3.org/2000/svg';
function visualCredit(id){
 const item=illustrations[id];return t(item.ro,item.en)+' · '+t('Sursă: NALIA EM · OpenAI ImageGen','Source: NALIA EM · OpenAI ImageGen');
}
function paintVisual(stage,id){
 const item=illustrations[id],img=el('img');img.src='assets/neuroarchitecture/'+id+'.webp';img.alt=t(item.ro,item.en);img.width=1200;img.height=800;img.decoding='async';
 const leaders=document.createElementNS(svgNS,'svg');leaders.setAttribute('class','visual-leaders');leaders.setAttribute('viewBox','0 0 100 100');leaders.setAttribute('preserveAspectRatio','none');leaders.setAttribute('aria-hidden','true');
 const labels=[];
 for(const [x,y,tx,ty,ro,en] of item.notes){
   const line=document.createElementNS(svgNS,'line'),dot=document.createElementNS(svgNS,'circle');
   for(const [k,v] of Object.entries({x1:x,y1:y,x2:tx,y2:ty}))line.setAttribute(k,String(v));
   for(const [k,v] of Object.entries({cx:tx,cy:ty,r:.65}))dot.setAttribute(k,String(v));
   leaders.append(line,dot);
   const name=el('span','visual-label',t(ro,en));name.style.left=x+'%';name.style.top=y+'%';labels.push(name);
 }
 stage.replaceChildren(img,leaders,...labels);
}
function paintDialog(d){
 $('#visual-dialog-title').textContent=moduleTitle(d);
 $('#visual-close').textContent=t('Închide','Close');
 $('#visual-dialog-caption').textContent=visualCredit(d[0]);
 paintVisual($('#visual-dialog-stage'),d[0]);
}
function updateIllustration(d){
 paintVisual($('#visual-stage'),d[0]);
 $('#visual-caption').textContent=visualCredit(d[0]);
 $('#visual-provenance').textContent=t('Proveniență','Provenance');
 $('#visual-provenance').href='nalia-neuroarchitecture-images.html?lang='+lang+'#'+d[0];
 $('#visual-open').setAttribute('aria-label',t('Mărește ilustrația adnotată','Enlarge annotated illustration'));
 $('#module-visual').hidden=false;
 if($('#visual-dialog').open)paintDialog(d);
}
$('#visual-open').addEventListener('click',()=>{paintDialog(definitions.find(d=>d[0]===selected));$('#visual-dialog').showModal();});
$('#visual-close').addEventListener('click',()=>$('#visual-dialog').close());
$('#visual-dialog').addEventListener('click',e=>{if(e.target===$('#visual-dialog'))$('#visual-dialog').close();});

function recoveryCalibrationPlot(result,host){
 host.replaceChildren();const series=result?.metrics?.raw?.bins?['raw','calibrated','platt','beta'].map(k=>[k,result.metrics[k]?.bins]):result?.calibration?.bins?[['raw',result.calibration.bins]]:[];
 if(!series.length)return;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 360 300');svg.setAttribute('role','img');svg.setAttribute('aria-label',t('Diagramă de calibrare','Reliability diagram'));svg.style.width='100%';svg.style.maxWidth='540px';
 const node=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;svg.append(e);};
 for(let i=0;i<=4;i++){const v=i/4,x=48+260*v,y=250-220*v;node('line',{x1:48,x2:308,y1:y,y2:y,stroke:'currentColor',opacity:.12});node('text',{x:40,y:y+4,'text-anchor':'end',fill:'currentColor','font-size':11},v.toFixed(2));node('text',{x,y:266,'text-anchor':'middle',fill:'currentColor','font-size':11},v.toFixed(2));}
 node('line',{x1:48,y1:250,x2:308,y2:30,stroke:'currentColor','stroke-dasharray':'5 5'});const colors=['#a36b85','#71864c','#8b7044','#526b91'];const legend=el('div');
 series.forEach(([key,bins],i)=>{if(!bins)return;const points=bins.map(b=>[b.predicted??b.meanProbability,b.observed??b.observedFrequency]).filter(p=>p.every(Number.isFinite));if(points.length>1)node('polyline',{points:points.map(p=>[48+260*p[0],250-220*p[1]].join(',')).join(' '),fill:'none',stroke:colors[i],'stroke-width':2});for(const p of points)node('circle',{cx:48+260*p[0],cy:250-220*p[1],r:4,fill:colors[i]});const label=el('span','',fieldLabel(key,lang)+'  ');label.style.color=colors[i];legend.append(label);});
 node('text',{x:178,y:290,'text-anchor':'middle',fill:'currentColor','font-size':12},t('Probabilitate estimată','Predicted probability'));node('text',{x:12,y:140,transform:'rotate(-90 12 140)','text-anchor':'middle',fill:'currentColor','font-size':12},t('Frecvență observată','Observed frequency'));host.append(svg,legend);
}

function recoveryIntervalPlot(result,host){
 const rows=result?.predictions?.filter(r=>Number.isFinite(r.point)&&Number.isFinite(r.observed))??[];if(!rows.length)return;
 const page=el('div'),select=el('select');const animals=[...new Set(rows.map(r=>r.animal))];for(const a of animals){const o=el('option','',a);o.value=a;select.append(o);}const draw=()=>{page.replaceChildren();const group=rows.filter(r=>r.animal===select.value),values=group.flatMap(r=>[r.point,r.observed,r.lower,r.upper]).filter(Number.isFinite),lo=Math.min(...values),hi=Math.max(...values),span=hi-lo||1;const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),h=60+group.length*24;svg.setAttribute('viewBox','0 0 640 '+h);svg.setAttribute('role','img');svg.setAttribute('aria-label',t('Intervale predictive individuale','Individual prediction intervals'));svg.style.width='100%';const x=v=>150+450*(v-lo)/span;const add=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;svg.append(e);};group.forEach((r,i)=>{const y=24+i*24;add('text',{x:4,y:y+4,'font-size':11,fill:'currentColor'},String(r.neuron).slice(0,22));if(Number.isFinite(r.lower)&&Number.isFinite(r.upper))add('line',{x1:x(r.lower),x2:x(r.upper),y1:y,y2:y,stroke:'#71864c','stroke-width':3});add('circle',{cx:x(r.point),cy:y,r:4,fill:'#a36b85'});add('circle',{cx:x(r.observed),cy:y,r:4,fill:'none',stroke:'currentColor'});});for(let i=0;i<=4;i++){const v=lo+span*i/4;add('text',{x:x(v),y:h-12,'font-size':11,'text-anchor':'middle',fill:'currentColor'},v.toFixed(1));}page.append(svg);};select.addEventListener('change',draw);host.append(el('h3','',t('Intervale predictive individuale','Individual prediction intervals')),el('p','note',t('Roz: predicție; cerc gol: observație; olive: interval. Intervalul absent indică date insuficiente de calibrare.','Pink: prediction; open circle: observation; olive: interval. Missing interval indicates insufficient calibration data.')),select,page);draw();
}
let legacyRecoverySelected=null;
function recoveryResearch(){
 const p=panel(t('Recuperabilitate neuronală longitudinală','Longitudinal neuronal recoverability'),t('Analize exploratorii ale traiectoriilor neuronale, recuperabilității funcționale, performanței predictive și calibrării pe date experimentale armonizate.','Exploratory analyses of neuronal trajectories, functional recoverability, predictive performance and calibration using harmonized experimental data.'));
 p.id='longitudinal-neuroplasticity';
 const modes=[['predict','Predicție Ridge','Ridge prediction','animal,neuron,time,function'],['nested','Calibrare M1–M7 cu selecție internă','M1–M7 calibration with inner selection','animal,neuron,time,function,mitochondrial,inflammation,transcriptomic,proteomic,intervention_time,pharmacologic'],['components','Componente exploratorii ale incertitudinii','Exploratory uncertainty components','animal,neuron,time,function'],['recalibration','Calibrare comparativă și bootstrap','Comparative calibration and bootstrap','animal,neuron,time,function'],['uncertainty','Incertitudine și calibrare','Uncertainty and calibration','animal,neuron,time,function'],['compare','Comparație multidimensională M1–M7','Multimodal comparison M1–M7','animal,neuron,time,function,mitochondrial,inflammation,transcriptomic,proteomic,intervention_time,pharmacologic'],['window','Momente de intervenție observate','Observed intervention times','animal,arm,intervention_time,recovery'],['protein','Dinamică proteomică','Proteomic dynamics','animal,protein,time,abundance'],['order','Ordine temporală','Temporal ordering','animal,factor,time,value,threshold,direction']];
 const select=el('select');for(const m of modes){const o=el('option','',t(m[1],m[2]));o.value=m[0];select.append(o);}
 const schema=el('code','schema',modes[0][3]);const file=el('input');file.type='file';file.accept='.json,application/json';const plot=el('div');const output=el('pre');output.style.whiteSpace='pre-wrap';output.style.overflowWrap='anywhere';const fields=el('div');const cutoff=el('input'),horizon=el('input'),alpha=el('input'),threshold=el('input');alpha.value='0.1';threshold.value='50';for(const [input,ro,en] of [[cutoff,'Moment limită','Cutoff time'],[horizon,'Moment final','Target time'],[alpha,'Alfa (incertitudine)','Alpha (uncertainty)'],[threshold,'Prag recuperare (%)','Recovery threshold (%)']]){input.type='number';input.step='any';const label=el('label','',t(ro,en)+' ');label.append(input);fields.append(label);}
 let result=null,manifest=null;
 const savedInitial=session.get('recovery');if(!legacyRecoverySelected&&savedInitial?.analysis_type==='longitudinal'&&modes.some(m=>m[0]===savedInitial.manifest?.analysis))legacyRecoverySelected=savedInitial.manifest.analysis;
 if(legacyRecoverySelected&&modes.some(m=>m[0]===legacyRecoverySelected))select.value=legacyRecoverySelected;
 function restoreMode(){legacyRecoverySelected=select.value;schema.textContent=modes.find(m=>m[0]===select.value)[3];fields.hidden=!['predict','compare','uncertainty','recalibration','nested','components'].includes(select.value);alpha.parentElement.hidden=select.value!=='uncertainty';threshold.parentElement.hidden=!['uncertainty','recalibration','nested'].includes(select.value);result=null;manifest=null;plot.replaceChildren();output.textContent='';
 const saved=session.get('recovery');if(saved?.analysis_type==='longitudinal'&&saved.manifest?.analysis===select.value&&saved.research_result!=null){manifest=saved.manifest;result=saved.research_result;cutoff.value=manifest.cutoff??'';horizon.value=manifest.horizon??'';alpha.value=manifest.alpha??'0.1';threshold.value=manifest.threshold??'50';recoveryCalibrationPlot(result,plot);recoveryIntervalPlot(result,plot);output.textContent=reportText(localizeResearch(result,lang),lang);}}
 select.addEventListener('change',restoreMode);
 p.append(select,schema,el('p','note',t('Importă un fișier JSON cu o listă de obiecte și câmpurile indicate. Pentru predicție, prima observație trebuie să fie prelezională, iar ultima observație până la momentul limită postlezională. Folosește aceeași unitate temporală și funcțională.','Import a JSON array of objects with the listed fields. For prediction, the first observation must be pre-injury and the last observation up to cutoff post-injury. Use consistent time and functional units.')),file,fields,btn(t('Descarcă șablon JSON','Download JSON template'),()=>{const keys=schema.textContent.split(',');download('neuroplasticity_longitudinal_template.json',JSON.stringify([Object.fromEntries(keys.map(k=>[k,null]))],null,2),'application/json');}),btn(t('Execută analiza','Run analysis'),async()=>{try{result=null;plot.replaceChildren();if(!file.files[0])throw Error(t('Selectează fișierul','Select a file'));const source=await file.files[0].text();const rows=JSON.parse(source);manifest={analysis:select.value,version:core.version,date:new Date().toISOString(),status:'exploratory',cutoff:cutoff.value,horizon:horizon.value,alpha:alpha.value,threshold:threshold.value,observations:rows.length,sha256:globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source))),b=>b.toString(16).padStart(2,'0')).join(''):null};if(!Array.isArray(rows)||!rows.length)throw Error('Invalid JSON array');if(['predict','compare','uncertainty','recalibration','nested','components'].includes(select.value)){if(cutoff.value===''||horizon.value==='')throw Error('Missing time');result=select.value==='nested'?core.nestedCalibration(rows,Number(cutoff.value),Number(horizon.value),{threshold:Number(threshold.value)}):select.value==='components'?core.uncertaintyComponents(rows,Number(cutoff.value),Number(horizon.value)):select.value==='recalibration'?core.recalibration(rows,Number(cutoff.value),Number(horizon.value),{threshold:Number(threshold.value)}):select.value==='uncertainty'?core.uncertainty(rows,Number(cutoff.value),Number(horizon.value),{alpha:Number(alpha.value),threshold:Number(threshold.value)}):(select.value==='compare'?core.compareModels:core.predictiveValidation)(rows,Number(cutoff.value),Number(horizon.value));}else if(select.value==='window')result=interventionWindow(rows);else if(select.value==='protein')result=proteomicDynamics(rows);else result=degenerationOrdering(rows);recoveryCalibrationPlot(result,plot);recoveryIntervalPlot(result,plot);output.textContent=reportText(localizeResearch(result,lang),lang);const rr=Array.isArray(result)?result:result.predictions??[result];const flat=rr.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v!==null&&typeof v==='object'?JSON.stringify(v):v])));if(flat.length<=20000){session.set('recovery',{schema_version:VERSION,module:'recovery',analysis_type:'longitudinal',method:'Neuroplasticity Analytics '+select.value,generated_at:new Date().toISOString(),input_count:rows.length,rows:flat,research_result:result,manifest});persist();}}catch(e){output.textContent=t('Eroare: ','Error: ')+messageLabel(e.message,lang);}},'primary'),btn(t('Exportă rezultatul JSON','Export JSON result'),()=>{if(result!==null)download('neuroplasticity_longitudinal_result.json',JSON.stringify({analysis:select.value,status:'exploratory',report_language:lang,manifest,result:localizeResearch(result,lang)},null,2),'application/json');}),btn(t('Descarcă rezultate CSV','Download CSV results'),()=>{if(result!==null)download('neuroplasticity_longitudinal_results.csv',recoveryExportCSV(result),'text/csv;charset=utf-8');else output.textContent=t('Execută mai întâi analiza.','Run the analysis first.');}),btn(t('Descarcă grafic SVG','Download SVG chart'),()=>{const svg=plot.querySelector('svg');if(svg)download('neuroplasticity_longitudinal_calibration.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml');else output.textContent=t('Nu există încă un grafic disponibil.','No chart is available yet.');}),btn(t('Descarcă raport imprimabil HTML','Download printable HTML report'),()=>{if(result===null){output.textContent=t('Execută mai întâi analiza.','Run the analysis first.');return;}const doc=document.implementation.createHTMLDocument('NALIA EM — '+moduleLabel('recovery',lang));doc.documentElement.lang=lang;const style=doc.createElement('style');style.textContent='body{font-family:Times New Roman,serif;margin:2cm;color:#30352b}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:10pt}svg{max-width:100%;height:auto}';doc.head.append(style);const h=doc.createElement('h1');h.textContent='NALIA EM — '+moduleLabel('recovery',lang);const meta=doc.createElement('p');meta.textContent=reportText({analysis:select.value,version:core.version,date:new Date().toISOString(),status:'exploratory',report_language:lang},lang);const pre=doc.createElement('pre');pre.textContent=reportText(localizeResearch(result,lang),lang);doc.body.append(h,meta,plot.cloneNode(true),pre);download('neuroplasticity_longitudinal_report.html','<!doctype html>'+doc.documentElement.outerHTML,'text/html;charset=utf-8');}),... [['PDF','application/pdf','pdf'],['Excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','xlsx'],['PNG','image/png','png'],['ZIP','application/zip','zip']].map(([label,mime,ext])=>btn(t('Descarcă '+label,'Download '+label),async()=>{try{if(result===null)throw Error(t('Execută mai întâi analiza.','Run the analysis first.'));const svg=plot.querySelector('svg'),r=localizeResearch(result,lang),m={...manifest,module:'recovery',report_language:lang};let data;if(ext==='pdf')data=pdf(r,m);else if(ext==='xlsx')data=xlsx(r,m);else if(ext==='png'){if(!svg)throw Error(t('Nu există grafic.','No chart available.'));data=await png(svg);}else{const files={'manifest.json':JSON.stringify(m,null,2),'results.json':JSON.stringify(r,null,2),'results.csv':recoveryExportCSV(r),'results.xlsx':xlsx(r,m),'report.pdf':pdf(r,m)};if(svg){files['calibration.svg']=new XMLSerializer().serializeToString(svg);files['calibration.png']=await png(svg);}data=zip(files);}download('neuroplasticity_longitudinal_'+ext+'.'+ext,data,mime);}catch(e){output.textContent=t('Eroare export: ','Export error: ')+messageLabel(e.message,lang);}})),plot,output);content.append(p);restoreMode();
}

/* Neuroplasticity Analytics: separate results per analysis; the legacy longitudinal recovery entry is preserved. */
function plasticityPlot(record,host){
 const mode=record.analysis_type.replace('plasticity-',''),metric=PLASTICITY_MODES[mode].metric;
 const all=record.rows.filter(r=>Number.isFinite(r[metric]));
 const rows=all.slice(0,40);if(!rows.length){host.append(el('p','note',t('Nu există valori finite pentru grafic.','No finite values to plot.')));return}
 const vals=rows.flatMap(r=>mode==='prediction'?[r[metric],r.observed_restoration_pct,r.lower_90_group_pct,r.upper_90_group_pct]:[r[metric]]).filter(Number.isFinite);
 const lo=Math.min(0,...vals),hi=Math.max(0,...vals),span=hi-lo||1,w=720,h=74+rows.length*25,ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('role','img');svg.setAttribute('aria-label',fieldLabel(metric,lang));svg.style.width='100%';
 const x=v=>200+490*(v-lo)/span,add=(tag,attrs,txt)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));if(txt!==undefined)a.textContent=txt;svg.append(a);};
 add('line',{x1:x(0),x2:x(0),y1:25,y2:h-37,stroke:'#888','stroke-dasharray':'3 3'});
 rows.forEach((r,i)=>{const y=35+i*25,label=[r.group_id,r.unit_id,r.marker??displayValue('metric',r.metric,lang)].filter(Boolean).join(' / ');add('text',{x:5,y:y+4,'font-size':11,fill:'#30352b'},label.length>29?label.slice(0,26)+'…':label);
   if(mode==='prediction'){if(Number.isFinite(r.lower_90_group_pct)&&Number.isFinite(r.upper_90_group_pct))add('line',{x1:x(r.lower_90_group_pct),x2:x(r.upper_90_group_pct),y1:y,y2:y,stroke:'#79845f','stroke-width':3});add('circle',{cx:x(r[metric]),cy:y,r:4,fill:'#bd8291'});add('circle',{cx:x(r.observed_restoration_pct),cy:y,r:4,fill:'white',stroke:'#30352b','stroke-width':1.5});}
   else add('rect',{x:Math.min(x(0),x(r[metric])),y:y-5,width:Math.max(1,Math.abs(x(r[metric])-x(0))),height:10,fill:'#bd8291'});
 });
 for(let i=0;i<5;i++){const v=lo+span*i/4;add('text',{x:x(v),y:h-15,'font-size':10,'text-anchor':'middle',fill:'#30352b'},Number(v.toPrecision(4)).toString())}
 host.append(el('h3','',fieldLabel(metric,lang)));if(mode==='prediction')host.append(el('p','note',t('Roz: estimare; cerc alb: observație; olive: interval predictiv de grup.','Pink: prediction; open circle: observation; olive: group prediction interval.')));host.append(svg);if(all.length>40)host.append(el('p','muted',t('Graficul afișează primele 40 de rezultate; exporturile includ toate rezultatele.','The chart shows the first 40 results; exports include every result.')));
}
const plasticityVisuals={"synaptic":["Plasticitate sinaptică: vezicule, fantă sinaptică și densitate relativă a receptorilor AMPA","Synaptic plasticity: vesicles, synaptic cleft and relative AMPA receptor abundance"],"intrinsic":["Relația frecvență–curent (F–I) înainte și după modificarea excitabilității","Frequency–current (F–I) relation before and after a change in excitability"],"homeostatic":["Activitatea rețelei neuronale pe matrice de microelectrozi: referință, perturbare și urmărire","Neuronal network activity on a microelectrode array: baseline, perturbation and follow-up"],"structural":["Remodelare structurală: corp neuronal, ramificarea dendritelor și spinii dendritici","Structural remodeling: neuronal soma, dendritic branching and dendritic spines"],"molecular":["Model al semnalizării moleculare neuronale: ligand, receptor membranar, proteine de semnalizare și nucleu","Model of neuronal molecular signaling: ligand, membrane receptor, signaling proteins and nucleus"],"prediction":["Modelare predictivă: biomarkeri preintervenție, partiții independente și evaluare la urmărire","Predictive modelling: pre-intervention biomarkers, independent partitions and follow-up evaluation"]};
const realisticPlasticityVisuals=new Set(['synaptic','homeostatic','structural','molecular']);
let plasticitySelected='synaptic';
function plasticityResearch(){
 const p=panel(t('Analize dedicate de neuroplasticitate','Dedicated neuroplasticity analyses'),t('Șapte funcții exploratorii distincte. Date pereche, identitatea unității biologice și proveniența trebuie documentate.','Seven distinct exploratory functions. Document paired data, biological-unit identity and provenance.'));
 p.id='plasticity-analytics';const select=el('select');select.id='plasticity-mode';select.setAttribute('aria-label',t('Funcție de neuroplasticitate','Neuroplasticity function'));
 for(const [id,m] of Object.entries(PLASTICITY_MODES)){const o=el('option','',t(m.ro,m.en));o.value=id;select.append(o)}select.value=plasticitySelected;
 const visual=el('figure','plasticity-visual');visual.id='plasticity-visual';visual.style.cssText='max-width:620px;margin:12px auto 16px;text-align:center;padding:10px;border:1px solid #e2d0c4;border-radius:12px;background:#fffdf9';
 const visualImage=el('img');visualImage.width=720;visualImage.height=420;visualImage.decoding='async';visualImage.style.cssText='display:block;width:100%;height:auto;border-radius:8px';
 const visualCaption=el('figcaption');visualCaption.style.cssText='font-size:.84rem;line-height:1.45;margin:7px 4px;color:#705b51';visual.append(visualImage,visualCaption);
 const schema=el('code','schema'),note=el('p','note'),form=el('div'),file=el('input');file.id='plasticity-file';file.type='file';file.accept='.csv,.tsv,.json,text/csv,application/json';file.setAttribute('aria-label',t('Fișier de neuroplasticitate','Neuroplasticity file'));
 const origin=el('select');origin.setAttribute('aria-label',t('Originea datelor','Data origin'));
 for(const [id,ro,en] of [['','Selectează originea','Select origin'],['experimental','Experimentale (declarate)','Experimental (declared)'],['synthetic','Sintetice','Synthetic'],['digitized','Digitizate (estimări)','Digitized (estimates)']]){const e=el('option','',t(ro,en));e.value=id;origin.append(e)}
 const source=el('input');source.type='text';source.maxLength=500;source.placeholder=t('DOI, identificator sau protocol','DOI, identifier or protocol');source.setAttribute('aria-label',t('Sursă și proveniență','Source and provenance'));
 const status=el('p','plasticity-status'),out=el('div','results');status.setAttribute('role','status');
 const check=el('input');check.type='checkbox';const label=el('label');label.append(check,document.createTextNode(t(' Confirm că măsurătorile sunt comparabile și corelate cu aceeași unitate biologică; pentru predicție, grupurile și predictorii au fost definiți înaintea evaluării.',' I confirm comparable measurements linked to the same biological unit; for prediction, groups and predictors were defined before evaluation.')));
 const protocolConfirm=el('input');protocolConfirm.type='checkbox';const protocolLabel=el('label');protocolLabel.append(protocolConfirm,document.createTextNode(t(' Confirm protocolul MEA/PTX și cele două ferestre de 36 binuri; datele nu includ urmărirea.',' I confirm the MEA/PTX protocol and both 36-bin windows; data exclude follow-up.')));
 const template=()=>download('neuroplasticity_'+select.value+'_template.csv',PLASTICITY_MODES[select.value].schema+'\r\n','text/csv;charset=utf-8');
 const refresh=()=>{const mode=select.value,m=PLASTICITY_MODES[mode],visualMode=mode==='homeostatic_prediction'?'homeostatic':mode,v=plasticityVisuals[visualMode];const realistic=realisticPlasticityVisuals.has(visualMode);visualImage.src='assets/neuroarchitecture/'+visualMode+(realistic?'-realistic-'+lang+'.webp':'-'+lang+'.svg');visualImage.width=realistic?1200:720;visualImage.height=realistic?800:420;visualImage.alt=t(...v);visualCaption.textContent=t(...v)+' · '+(realistic?t('Sursă: NALIA EM · OpenAI ImageGen','Source: NALIA EM · OpenAI ImageGen'):t('Sursă: NALIA EM · schemă originală','Source: NALIA EM · original diagram'));protocolLabel.hidden=mode!=='homeostatic_prediction';schema.textContent=m.schema;note.textContent=t(m.roNote,m.enNote);out.replaceChildren();status.textContent='';const saved=session.get('plasticity-'+select.value);if(saved)show(saved)};
 function show(record){out.replaceChildren();out.append(el('p','note',t('Rezultate exploratorii. Origine: ','Exploratory results. Origin: ')+displayValue('origin',record.manifest.origin,lang)+' · '+record.manifest.source));plasticityPlot(record,out);out.append(summarize(record.rows));if(record.rows.length>200)out.append(el('p','muted',t('Tabel: primele 200 rânduri. Export: toate rezultatele.','Table: first 200 rows. Export: all results.')));
  const meta=el('pre');meta.style.whiteSpace='pre-wrap';meta.style.overflowWrap='anywhere';meta.textContent=reportText(localizeResearch({summary:record.research_result.summary,model:record.research_result.model,limitations:record.research_result.limitations,manifest:record.manifest},lang),lang);out.append(meta);universalExports(out,record,'neuroplasticity_'+record.research_result.analysis,out);
 }
 const run=btn(t('Execută analiza de neuroplasticitate','Run neuroplasticity analysis'),async()=>{const mode=select.value,input=file.files[0],originValue=origin.value,sourceValue=source.value.trim(),confirmed=check.checked,protocolConfirmed=protocolConfirm.checked;run.disabled=true;status.textContent='';try{
   if(!input||input.size>5*1024*1024)throw Error(t('Selectează un fișier de maximum 5 MB.','Select a file up to 5 MB.'));
   if(mode==='homeostatic_prediction'&&!protocolConfirmed)throw Error(t('Confirmă protocolul MEA/PTX și ferestrele de măsurare.','Confirm the MEA/PTX protocol and measurement windows.'));
   if(!originValue||!sourceValue||!confirmed)throw Error(t('Completează originea, sursa și confirmarea metodologică.','Complete origin, source and methodological confirmation.'));
   if(['prediction','homeostatic_prediction'].includes(mode)&&originValue==='digitized')throw Error(t('Estimările agregate digitizate nu sunt adecvate predicției neuronale individuale.','Digitized aggregate estimates are not suitable for individual neuronal prediction.'));
   const raw=await input.text(),rows=input.name.toLowerCase().endsWith('.json')?JSON.parse(raw):parseCSV(raw).rows;
   const result=analyzePlasticity(mode,rows),now=new Date().toISOString();
   const sha256=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),b=>b.toString(16).padStart(2,'0')).join(''):null;
   const record={schema_version:VERSION,module:'plasticity-'+mode,analysis_type:'plasticity-'+mode,method:'Neuroplasticity Analytics '+mode,generated_at:now,input_count:result.input_count,rows:result.rows,research_result:result,manifest:{analysis:mode,version:PLASTICITY_VERSION,origin:originValue,source:sourceValue,sha256,observations:result.input_count,status:'exploratory',generated_at:now}};
   session.set(record.module,record);const saved=persist();if(select.value===mode){show(record);status.textContent=saved?t('Analiză calculată și salvată în atlas.','Analysis computed and saved in atlas.'):t('Analiză calculată; stocarea locală a eșuat. Descarcă rezultatele.','Analysis computed; local saving failed. Download the results.');}
 }catch(e){if(select.value===mode)status.textContent=t('Eroare: ','Error: ')+messageLabel(e.message,lang);}finally{run.disabled=false}},'primary');
 select.addEventListener('change',()=>{plasticitySelected=select.value;check.checked=false;protocolConfirm.checked=false;refresh()});form.append(select,visual,schema,note,file,origin,source,label,protocolLabel,append(el('div','actions'),btn(t('Descarcă șablon de neuroplasticitate CSV','Download neuroplasticity CSV template'),template),run),status,out);
 p.append(form);content.append(p);refresh();
}

function render(){
 document.documentElement.lang=lang;document.documentElement.dataset.naliaLocale=lang;try{localStorage.setItem('nalia.locale.v1',lang)}catch{};document.querySelectorAll('header a[href]').forEach(a=>{const url=new URL(a.href,location.href);if(url.origin===location.origin){url.searchParams.set('lang',lang);a.href=url.href}});document.querySelector('header nav').setAttribute('aria-label',t('Navigare','Navigation'));nav.setAttribute('aria-label',t('Module','Modules'));document.querySelector('.languages').setAttribute('aria-label',t('Limbă','Language'));document.title='NALIA EM | '+t('Neuroarhitectură integrativă','Integrative Neuroarchitecture');
 document.querySelectorAll('[data-ro][data-en]').forEach(x=>x.textContent=x.dataset[lang]);
 document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 nav.replaceChildren();for(const d of definitions){const a=el('a');a.href='#'+d[0];if(d[0]===selected)a.setAttribute('aria-current','page');append(a,el('span','',moduleTitle(d)),el('span','','›'));nav.append(a);}
 const d=definitions.find(x=>x[0]===selected);$('#category').textContent=t(d[2],d[3]);$('#module-title').textContent=moduleTitle(d);$('#module-description').textContent=t(d[4],d[5]);content.replaceChildren();updateIllustration(d);
 if(d[6]==='external')external(d);else if(d[6]==='atlas')atlas();else {analysis(d);if(d[0]==='recovery'){recoveryResearch();plasticityResearch();}}
}
function route(id){if(!definitions.some(x=>x[0]===id)||selected===id)return;selected=id;render();$('#module-title').focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches)$('#workspace').scrollIntoView({block:'start'});}
function followModule(e){const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const id=a.hash.slice(1);if(!definitions.some(x=>x[0]===id))return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);route(id);if(a.dataset.plasticityMode){const field=$('#plasticity-mode');if(field){field.value=a.dataset.plasticityMode;field.dispatchEvent(new Event('change'));$('#plasticity-analytics')?.scrollIntoView({block:'start'});}}}
nav.addEventListener('click',followModule);
content.addEventListener('click',followModule);
const syncRoute=()=>route(definitions.some(x=>x[0]===location.hash.slice(1))?location.hash.slice(1):'neurodynamics');
window.addEventListener('hashchange',syncRoute);
window.addEventListener('popstate',syncRoute);
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.lang;try{localStorage.setItem('nalia-neuroarchitecture-language',lang);localStorage.setItem('nalia.locale.v1',lang);}catch{}const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();}));
render();


