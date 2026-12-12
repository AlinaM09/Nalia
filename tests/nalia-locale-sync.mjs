import assert from 'node:assert/strict';
import {chromium,webkit,firefox} from 'playwright';
import fs from 'node:fs/promises';
const engine=process.env.NALIA_ENGINE||'chromium';
const base=process.env.NALIA_URL||'http://127.0.0.1:8765/';
const codes=['ro','en','fr','de','es','tr','ru','zh','ja'];
const browser=await ({chromium,webkit,firefox}[engine]).launch();
const context=await browser.newContext({viewport:{width:engine==='webkit'?390:1280,height:900}});
const page=await context.newPage();page.setDefaultTimeout(15000);
const report={engine,base,pages:[],failures:[],fullTranslationCertified:false,coverageScope:'Visible source-string candidates, not an exhaustive localization or linguistic review.'};
const ready=()=>page.waitForFunction(()=>window.NaliaLocale?.ready===true);
let navigation=0;
const go=async path=>{const u=new URL(path,base);u.searchParams.set('nalia-audit',String(++navigation));const r=await page.goto(u.href,{waitUntil:'domcontentloaded',timeout:45000});assert(r?.ok(),path+' HTTP '+r?.status());await ready()};
const language=()=>page.evaluate(()=>window.NaliaLocale.getPreference());
const setMain=async code=>{await page.locator('#rnLanguages [data-locale="'+code+'"]').evaluate(b=>b.click());await page.waitForFunction(l=>document.documentElement.lang===l&&window.NaliaLocale.getPreference()===l,code)};
const snapshot=()=>page.evaluate(()=>{const items=new Set();const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walk.nextNode()){const n=walk.currentNode,e=n.parentElement;if(!e||e.closest('script,style,noscript,textarea,input,#nalia-locale-control,#nalia-embedded-locale-note,[hidden],[aria-hidden=true]'))continue;const s=n.nodeValue.trim().replace(/\s+/g,' ');if(s.length<8||!/[\p{L}]/u.test(s)||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;items.add(s);}return [...items]});
const files=(await fs.readdir('.')).filter(x=>x.endsWith('.html')&&!['index.html','index (1).html'].includes(x)).sort();
try{
 await go('index.html');
 for(const code of codes){
  await setMain(code);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await language(),code,'home reload '+code);
  assert.equal(await page.locator('html').getAttribute('lang'),code);
 }
 // Check every explicitly authored main-page data-en dictionary key without executing source HTML.
 const mainSource=await fs.readFile('index.html','utf8');
 const rawKeys=[...new Set([...mainSource.matchAll(/<[^>]*\bdata-en=(?:"([^"]*)"|'([^']*)')[^>]*>/g)].map(m=>m[1]??m[2]))];
 const mainCoverage=await page.evaluate(keys=>{
  const decoder=document.createElement('textarea');
  const locales=['fr','de','es','tr','ru','zh','ja'];
  const unique=[...new Set(keys.map(key=>{decoder.innerHTML=key;return decoder.value;}))];
  const missing=unique.flatMap(key=>locales.filter(l=>!window.rnTranslationBatch?.[key]?.[l]).map(locale=>({key,locale})));
  return {keys:unique.length,missing};
 },rawKeys);
 report.mainStaticDictionary=mainCoverage;
 assert.deepEqual(mainCoverage.missing,[],'Main static data-en dictionary coverage');
 await setMain('fr');
 await go('nalia-medical-investigations.html');
 assert.equal(await language(),'fr');
 assert.equal(await page.locator('[data-filter="FIV"]').innerText(),'FIV / fertilité (16)');
 assert.equal(await page.locator('#atlas summary strong').first().innerText(),'Consultation du couple');
 // These are actual DOM assertions, not merely dictionary-presence checks.
 const atlasIntro='Două trasee: evaluarea reproductivă înainte și în timpul FIV, respectiv diagnosticul și monitorizarea bolii Parkinson. Fiecare fișă explică scopul, pregătirea pacientului, recoltarea sau examinarea, tehnologia de laborator și semnificația rezultatului.';
 const atlasSources=await page.evaluate(()=>({rows:rows.map(r=>({title:r[2],meta:[r[0],r[1],r[3]].join(' · '),details:r.slice(4,8)})),notes:clinicalNotes.slice()}));
 assert.equal(atlasSources.rows.length,28);
 assert.equal(atlasSources.notes.length,28);
 await page.locator('#nalia-page-language').selectOption('ro');
 const sourceCaptions=await page.locator('#atlas figcaption strong').allTextContents();
 assert.ok(sourceCaptions.length>=28);
 report.clinicalAtlas=[];

 for(const code of codes){
  await page.locator('#nalia-page-language').selectOption(code);
  const expected=await page.evaluate(([source,locale])=>window.NaliaLocale.lookup(source,locale),[atlasIntro,code]);
  await page.waitForFunction(value=>document.querySelector('.intro > p')?.textContent===value,expected);
  assert.equal(await page.locator('.intro > p').first().textContent(),expected);
  if(code!=='ro')assert.notEqual(expected,atlasIntro);
  const expectedAtlas=await page.evaluate(({source,code,captions})=>{const t=s=>window.NaliaLocale.lookup(s,code);return {rows:source.rows.map((r,i)=>({title:t(r.title),meta:t(r.meta),details:r.details.map(t),note:t(source.notes[i])})),captions:captions.map(t)}},{source:atlasSources,code,captions:sourceCaptions});
  const actualAtlas=await page.evaluate(()=>({rows:[...document.querySelectorAll('#atlas > details')].map(e=>({title:e.querySelector('summary strong')?.textContent.trim(),meta:e.querySelector('summary small')?.textContent.trim(),details:[...e.querySelectorAll('.step')].map(s=>[...s.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('').trim()),note:e.querySelector('.clinical-note')?.textContent.trim()})),captions:[...document.querySelectorAll('#atlas figcaption strong')].map(e=>e.textContent)}));
  assert.deepEqual(actualAtlas,expectedAtlas,code+' 28 clinical cards, 112 explanations, 28 visual notes and all rendered figure captions');
  if(code!=='ro'){
   assert.equal(expectedAtlas.rows.flatMap((r,i)=>r.details.filter((v,j)=>v===atlasSources.rows[i].details[j])).length,0,code+' missing clinical explanations');
   assert.equal(expectedAtlas.rows.filter((r,i)=>r.note===atlasSources.notes[i]).length,0,code+' missing clinical visual notes');
  }
  await page.locator('#q').fill(expectedAtlas.rows[0].details[0]);
  await page.waitForFunction(()=>document.querySelectorAll('#atlas > details').length===1);
  assert.equal(await page.locator('#atlas summary strong').textContent(),expectedAtlas.rows[0].title,code+' localized explanation search');
  await page.locator('#q').fill('');
  await page.waitForFunction(()=>document.querySelectorAll('#atlas > details').length===28);
  report.clinicalAtlas.push({locale:code,cards:28,explanations:112,visualNotes:28,renderedCaptions:sourceCaptions.length,localizedSearch:true});

 }
 await page.locator('#nalia-page-language').selectOption('fr');

 await page.locator('[data-filter="Parkinson"]').click();
 await page.waitForFunction(()=>document.querySelectorAll('#atlas details').length===12);
 assert.equal(await page.locator('#atlas summary strong').first().innerText(),'Consultation neurologique et examen moteur');
 await page.locator('#nalia-page-language').selectOption('ro');
 await page.waitForFunction(()=>document.querySelector('#atlas summary strong')?.textContent==='Consultație neurologică și examen motor');
 // Test preference transfer, reversibility and original instrument safety for every page and locale.
 for(const file of files){
  const rec={file,locales:[],errors:[]};const onError=e=>rec.errors.push(String(e));page.on('pageerror',onError);
  try{
   await go(file);
   const original=await page.evaluate(()=>document.documentElement.lang);
   assert.equal(original,'ro',file+' source-language metadata');
   const protectedPage=await page.evaluate(()=>window.NaliaLocale.protectedInstrument);
   const before=protectedPage?await page.locator('main').textContent().catch(()=>null):null;
   await page.locator('#nalia-page-language').selectOption('ro');
   const source=new Set(await snapshot());rec.sourceStrings=source.size;rec.protectedInstrument=protectedPage;rec.reviewCandidates={};
   for(const code of codes){
    await page.locator('#nalia-page-language').selectOption(code);
    await page.waitForFunction(l=>window.NaliaLocale.getPreference()===l&&document.documentElement.dataset.naliaLocale===l,code);
    assert.equal(await page.locator('#nalia-page-language').inputValue(),code);
    assert.equal(await page.locator('#nalia-locale-control [role=status]').isVisible(),code!=='ro');
    if(protectedPage&&before!==null)assert.equal(await page.locator('main').textContent(),before,'Instrument text unchanged '+file);
    if(code!=='ro'&&!protectedPage){const current=await snapshot();const unchanged=current.filter(x=>source.has(x));rec.reviewCandidates[code]={count:unchanged.length,examples:unchanged.slice(0,50)};}
    rec.locales.push(code);
   }
   await page.reload({waitUntil:'domcontentloaded'});await ready();assert.equal(await language(),'ja');
   assert.equal(await page.locator('#nalia-page-language').inputValue(),'ja');
   await page.locator('#nalia-page-language').selectOption('ro');
  }catch(e){report.failures.push({file,error:String(e)})}finally{page.off('pageerror',onError);report.pages.push(rec);}
 }
 await go('index.html');assert.equal(await language(),'ro');
 await setMain('de');await go('nalia-research-data.html');assert.equal(await language(),'de');
 assert.equal(await page.getByRole('button',{name:'Importieren',exact:true}).count(),1);
 const dataIntro='Analiza reproductibilă a seturilor de date proprii, cu selecția variabilelor și calculul indicatorilor numerici în browser.';
 for(const code of codes){
  await page.locator('#nalia-page-language').selectOption(code);
  const expected=await page.evaluate(([source,locale])=>window.NaliaLocale.lookup(source,locale),[dataIntro,code]);
  await page.waitForFunction(value=>document.querySelector('main > h1 + p')?.textContent===value,expected);
  assert.equal(await page.locator('main > h1 + p').textContent(),expected);
  if(code!=='ro')assert.notEqual(expected,dataIntro);
 }
 await page.locator('#nalia-page-language').selectOption('de');

 await page.locator('#nalia-page-language').selectOption('en');
 await page.getByRole('button',{name:'Import',exact:true}).waitFor();
 // Check numeric invariance, visible interpretation, and unmodified imported column labels.
 await page.locator('#file').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from('Analiză,Reference\n1,2\n2,4\n3,6\n')});
 await page.locator('#sep').selectOption({label:'Comma'}).catch(()=>{});
 await page.locator('#load').click();
 await page.locator('#run').waitFor();
 await page.waitForFunction(()=>!document.getElementById('run').disabled);
 assert.equal(await page.locator('#a option').first().textContent(),'Analiză');
 await page.locator('#method').selectOption('describe');
 await page.locator('#run').click();
 await page.locator('#interpretation').waitFor();
 const values=await page.locator('#results td').allTextContents();
 for(const code of codes){
  await page.locator('#nalia-page-language').selectOption(code);
  assert.equal(await page.locator('#a option').first().textContent(),'Analiză','User column name remains unchanged');
  assert.deepEqual(await page.locator('#results td').allTextContents(),values,'Displayed numerical results remain unchanged');
  const expectedStatus=await page.evaluate(l=>window.NaliaLocale.format('{n} observații · {p} variabile. Previzualizare: primele 5 rânduri.',{n:3,p:2},l),code);
  assert.equal(await page.locator('#status').textContent(),expectedStatus,code+' import status');
  const expectedHint=await page.evaluate(l=>window.NaliaLocale.lookup('Rezumat numeric, deviație standard de eșantion și quartile.',l),code);
  assert.equal(await page.locator('#hint').textContent(),expectedHint,code+' method hint');
  const guide=await page.evaluate(l=>['purpose','columns','check','read','limit','example'].map(k=>window.NaliaLocale.lookup(NaliaAdvisor.methods.describe[k],l)),code);
  assert.deepEqual(await page.locator('#advisor-method-guide dd').allTextContents(),guide,code+' advisor guide');
  const structural=await page.evaluate(l=>window.NaliaLocale.format('{eligible} rânduri numeric eligibile din {total}; {excluded} incomplete.',{eligible:3,total:3,excluded:0},l)+' '+window.NaliaLocale.lookup('Verificare structurală, nu confirmare a ipotezelor statistice.',l),code);
  assert.equal(await page.locator('#advisor-structural').textContent(),structural,code+' localized advisor diagnostics');

  const label=await page.evaluate(l=>window.NaliaLocale.lookup('Media',l),code);
  assert.ok((await page.locator('#results th').allTextContents()).includes(label),code+' dynamic statistic label');
  const chart=await page.evaluate(l=>window.NaliaLocale.lookup('Distribuție – rezumat numeric',l),code);
  assert.equal(await page.locator('#figure svg').getAttribute('aria-label'),chart,code+' chart title');
  assert.match(await page.locator('#interpretation').textContent(),/Analiză/);
 }
 await page.locator('#nalia-page-language').selectOption('en');
 assert.match(await page.locator('#interpretation').textContent(),/For Analiză, n = 3, mean = 2/);

 // Legal page: verify the translated document text and immutable attribution links.
 await go('nalia-legal-transparency.html');
 await page.locator('#nalia-page-language').selectOption('ro');
 const legalSources=["← NALIA — Acasă","Transparență juridică și utilizare responsabilă","Informare preliminară · 12 decembrie 2026","Document de transparență pentru versiunea educațională și de cercetare. Politica definitivă de confidențialitate și condițiile contractuale necesită confirmarea identității operatorului, a fluxurilor efective și a datelor de contact. Acest document nu reprezintă o certificare juridică.","1. Materiale multimedia","Materialele terților rămân supuse drepturilor și licențelor proprii. Atribuirile din module și","registrul atlasului clinic","documentează sursele. Afișarea publică nu conferă o licență asupra întregii platforme sau asupra tuturor imaginilor. Materialele cu drepturi neclarificate trebuie examinate înainte de redistribuire.","Atribuiri — embriologie","Registrul de import documentează cinci fișiere originale; identitatea binară și eventualele adaptări rămân de confirmat. Creditele nu echivalează cu o autorizare generală a tuturor materialelor.",". Licența declarată la sursa originală a fost verificată; orice adaptare trebuie identificată, iar obligația ShareAlike se aplică unde este relevantă.","Public domain (medical imaging)",". Statut declarat de Wikimedia; jurisdicția și confidențialitatea imaginii medicale necesită verificare separată.","Public domain (US government work)",". NIH BIOART-000420; Courtesy of NIAID.","Inventarul nominal al fișierelor multimedia și stadiul verificării drepturilor","Registrul extins al surselor multimedia","Auditul static din 12 decembrie 2026 a documentat apariții ale imaginilor încorporate și referințe grafice externe în opt fișiere.","Registrul extins de proveniență și licențe","păstrează deciziile pentru fiecare apariție. Creditele următoare reproduc informațiile de la sursele identificate; reutilizarea rămâne condiționată de verificarea identității imaginii, modificărilor și drepturilor terților, după caz.","Surse cu statut de licență documentat","Condițiile sursei","— Gray's Anatomy, historical plate; Public Domain Mark","— CDC / Amanda Mills (2011); CDC PHIL public domain reuse statement with credit conditions.","În demonstrația AML, imaginile externe cu verificare incompletă sunt consultabile prin link la sursă, fără încărcarea lor automată în galeria de stimuli. Această modificare necesită reverificarea echivalenței stimulilor înaintea oricărei colectări reale.","2. Date și modele predictive","Sursele experimentale și modelele NALIA se supun unor condiții distincte. Datele ChEMBL sunt supuse CC BY-SA 3.0; drepturile datelor TDC și ale modelelor derivate se verifică separat. Pachetele experimentale private nu sunt destinate redistribuirii publice fără autorizare. Rezultatele predictive sunt destinate cercetării și necesită validare independentă înainte de utilizarea clinică.","Inventarul de drepturi diferențiază datele de antrenare, ponderile modelelor și rezultatele statistice. Distribuirea publică a pachetelor experimentale rămâne supusă autorizării specifice fiecărui set de date și model.","3. Software","Bibliotecile externe își păstrează licențele și notificările de copyright.","Registrul tehnic și juridic","identifică dependențele directe cunoscute și verificările rămase.","4. Confidențialitate","GitHub Pages înregistrează adresele IP ale vizitatorilor în scopuri de securitate. Încărcarea unor imagini, biblioteci sau date din surse externe poate transmite furnizorilor date tehnice precum adresa IP și informații despre browser. Consultă","politica GitHub",". Unele instrumente analitice procesează fișiere în browser, iar studioul predictiv local poate utiliza un serviciu local. Nu presupune că toate modulele au același flux de date.","Până la confirmarea cadrului de prelucrare, utilizează în demonstrațiile publice exclusiv date sintetice sau anonimizate ireversibil. Nu introduce date identificabile ale pacienților, participanților, informații genetice identificabile sau documente medicale.","Pseudonimizarea nu este echivalentă cu anonimizarea. Pentru cercetarea cu participanți sunt necesare informarea specifică, temeiurile juridice aplicabile, măsurile de securitate și aprobările relevante. Drepturile persoanelor vizate sunt prevăzute în","; autoritatea națională este","Serviciul de cercetare de test este configurat pentru date sintetice; acordul demonstrativ nu este un consimțământ de cercetare aprobat. Pentru exercitarea drepturilor, este necesar un canal privat confirmat. Nu transmite solicitări confidențiale prin GitHub Issues.","5. Utilizare responsabilă","NALIA oferă instrumente educaționale și de cercetare. Verifică rezultatele și limitările metodologice. Nu utiliza predicțiile ca bază pentru diagnostic, tratament sau decizii reproductive individuale. Utilizează numai date și materiale pentru care ai drepturile necesare. Drepturile legale imperative rămân neafectate.","6. Proprietate intelectuală","Drepturile asupra contribuțiilor originale eligibile aparțin titularilor lor legitimi. Datele, metodele, materialele terților și contribuțiile asistate de AI trebuie diferențiate de expresia originală protejabilă. Accesul la repository nu constituie o licență generală de reutilizare; licențele terților rămân aplicabile.","7. Sesizări și permisiuni","Pentru semnalarea unei probleme neconfidențiale, indică pagina și materialul exact în","registrul de probleme GitHub",", dacă este disponibil. Acesta este public: nu publica date personale, documente medicale sau dovezi confidențiale. Canalul privat dedicat urmează să fie confirmat de operator. O sesizare credibilă trebuie examinată, iar materialul disputat poate fi restricționat până la clarificare. Permisiunea scrisă a titularului trebuie obținută când licența nu acoperă reutilizarea dorită.","Documentația etapizată a verificărilor și a condițiilor de lansare"];
 const legalTitle="NALIA — Transparență juridică și utilizare responsabilă";
 const legalSnapshot=()=>page.evaluate(()=>{const walk=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);const values=[];while(walk.nextNode()){const value=walk.currentNode.nodeValue.trim();if(value)values.push(value);}return values;});
 const legalOriginal=await legalSnapshot();
 const legalIndices=legalSources.map(source=>legalOriginal.indexOf(source));
 assert.ok(legalIndices.every(i=>i>=0),'All legal source segments rendered');
 const legalLinks=await page.locator('main a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
 for(const code of codes){
  await page.locator('#nalia-page-language').selectOption(code);
  const expected=await page.evaluate(([keys,l])=>keys.map(k=>window.NaliaLocale.lookup(k,l)),[legalSources,code]);
  const actual=await legalSnapshot();
  assert.deepEqual(legalIndices.map(i=>actual[i]),expected,code+' legal text');
  const expectedTitle=await page.evaluate(([s,l])=>window.NaliaLocale.lookup(s,l),[legalTitle,code]);
  assert.equal(await page.title(),expectedTitle,code+' legal document title');
  assert.deepEqual(await page.locator('main a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),legalLinks,code+' immutable source links');
 }
 report.legalText={segments:legalSources.length,locales:codes.length};
 await page.locator('#nalia-page-language').selectOption('en');
 await go('molecular-lab.html');
 await page.locator('#nalia-page-language').selectOption('ro');
 await page.locator('#scenario').selectOption('snca');
 await page.locator('#time').evaluate(e=>{e.value='100';e.dispatchEvent(new Event('input',{bubbles:true}))});
 const molecularSnapshot=()=>page.evaluate(()=>({scenario:document.getElementById('scenario').value,time:document.getElementById('time').value,numbers:['mS','mA','mR','mF','timeLabel'].map(id=>document.getElementById(id)?.textContent)}));
 const modelBefore=await molecularSnapshot();
 const romanianInterpretation=await page.locator('#interpretation').textContent();
 for(const code of codes){
  await page.locator('#nalia-page-language').selectOption(code);
  assert.deepEqual(await molecularSnapshot(),modelBefore,code+' molecular experiment invariant');
  const actual=await page.locator('#interpretation').textContent();
  if(code==='ro')assert.equal(actual,romanianInterpretation);
  else assert.notEqual(actual,romanianInterpretation,code+' molecular interpretation localized');
  const expectedInterpretation=await page.evaluate(l=>{const q=series[idx],b=baseline[idx];const template='La t = {time} u.a., agregatele sunt {aggregates} față de {referenceAggregates} în referință; indicele sinaptic este {synaptic}% față de {referenceSynaptic}%. Diferențele reflectă exclusiv ipotezele modelului, nu efecte clinice măsurate.';const values={time:q.t.toFixed(1),aggregates:q.A.toFixed(2),referenceAggregates:b.A.toFixed(2),synaptic:(q.F*100).toFixed(1),referenceSynaptic:(b.F*100).toFixed(1)};const translation=window.NaliaLocale.lookup(template,l);const placeholders=[...translation.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();return {text:translation.replace(/\{(\w+)\}/g,(_,k)=>values[k]),placeholders,keys:Object.keys(values).sort()};},code);
  assert.deepEqual(expectedInterpretation.placeholders,expectedInterpretation.keys,code+' preserves every model variable exactly once');
  assert.equal(actual,expectedInterpretation.text,code+' correct association of model and reference values');
  assert.deepEqual(actual.match(/\d+(?:\.\d+)?/g).sort(),romanianInterpretation.match(/\d+(?:\.\d+)?/g).sort(),code+' molecular numeric invariance regardless of grammatical order');
 }
 await page.locator('#nalia-page-language').selectOption('en');
 await go('index.html');assert.equal(await language(),'en');assert.equal(await page.locator('html').getAttribute('lang'),'en');
 // Embedded atlas inherits the choice without modifying its source-language metadata.
 await setMain('es');
 await page.locator('#tab-tests').evaluate(b=>b.click());
 const frame=page.frameLocator('#nalia-medical-atlas-frame');
 await frame.locator('[data-filter="FIV"]').waitFor({state:'visible'});
 await frame.locator('html[data-nalia-locale="es"]').waitFor({state:'attached'});
 assert.equal(await frame.locator('[data-filter="FIV"]').innerText(),'FIV / fertilidad (16)');
 await setMain('ro');
 await frame.locator('html[data-nalia-locale="ro"]').waitFor({state:'attached'});
 assert.equal(await frame.locator('[data-filter="FIV"]').innerText(),'FIV / fertilitate (16)');
}catch(e){report.failures.push({scope:'global',error:String(e)})}finally{
 await fs.writeFile('nalia-locale-sync-'+engine+'.json',JSON.stringify(report,null,2));
 await browser.close();
}
console.log(JSON.stringify({engine,pages:report.pages.length,checks:report.pages.reduce((s,p)=>s+p.locales.length,0),failures:report.failures,scope:'locale propagation and selected labels only; not full translation or psychometric equivalence'}));
assert.equal(report.pages.length,files.length);
assert.deepEqual(report.failures,[]);
if(process.env.NALIA_REQUIRE_FULL_LOCALIZATION==='1')assert.equal(report.fullTranslationCertified,true,'Full localization must be independently reviewed before release.');
