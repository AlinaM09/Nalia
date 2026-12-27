const $=id=>document.getElementById(id),app=$('app'),dialog=document.querySelector('dialog')
const link=(url,txt)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${txt}</a>`
const images=[
 ['assets/embriologie-ro/icsi.jpg','Microinjecția intracitoplasmatică a spermatozoidului (ICSI).','Eugene Ermolovich (CRMI) · CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:ICSI.jpg','https://creativecommons.org/licenses/by-sa/3.0/'],
 ['assets/embriologie-ro/0.png','Ovocit uman în metafaza a II-a, examinat în lumină polarizată.',...credits[0]],
 ['assets/genetic/LRRK2.webp','Structura tridimensională și domeniile proteinei LRRK2.','Smith și colab. · 2022 · Fig. 2','https://doi.org/10.3389/fneur.2022.971252','https://creativecommons.org/licenses/by/4.0/'],
 ['assets/ivf-v3/zygote.png','Zigot uman în stadiul celor doi pronuclei.',...credits[1]],
 ['assets/genetic/PRKN.webp','Mecanisme celulare implicate în eliminarea mitocondriilor deteriorate.','Mouton-Liger și colab. · 2017 · Fig. 1','https://doi.org/10.3389/fnmol.2017.00120','https://creativecommons.org/licenses/by/4.0/']]
function fig(i){const [src,cap,by,url,license]=images[i];return `<figure><button id="zoom"><img src="${src}" alt="${cap}">Mărește imaginea ↗</button><figcaption>${cap}<br>${link(url,by)} · ${link(license,'Licență')}</figcaption></figure>`}
$('close').onclick=()=>dialog.close()
let v=[],stage=0,demo=false
// Explicit research route only; ordinary participant navigation cannot open hypothetical tools.
function researchMode(){return new URLSearchParams(location.search).get('mode')==='research'}
const autoSkipped=new Set()
const fields=[...common,...common,...calc].map(f=>[...f])
const steps=[[18,21],[0,1,2,3,6,7,8,4,5],[9,10,11,12,15,16,17,13,14],[19,20,22]]
const titles=['Contextul procedurii FIV','Istoricul persoanei de la care provine ovocitul','Istoricul persoanei de la care provine spermatozoidul','Clarificări din rapoartele genetice']
const optional=new Set([4,5,13,14,22])
// Only simple factual questions require a selection; all have an explicit unknown option.
const requiredFacts=new Set([18,0,1,2,9,10,11]);
const unknownValue=i=>fields[i].length-1;
const prompts=[
 'A primit această persoană un diagnostic de boală Parkinson sau o afecțiune asemănătoare?',
 'Mama sau tatăl biologic al acestei persoane a fost diagnosticat cu boala Parkinson?',
 'Mai sunt alte rude de sânge diagnosticate cu boala Parkinson?',
 'Dacă știți, la ce vârstă au început primele simptome ale celui mai tânăr caz din familie?',
 'Dacă aveți informația, ce rezultat a comunicat medicul despre testul genetic al unei rude cu Parkinson?',
 'Dacă aveți rezultatul analizei cromozomilor (cariotip), ce scrie în raport?',
 'A făcut această persoană un test ADN pentru boala Parkinson? Dacă aveți raportul, alegeți tipul testului.',
 'Dacă aveți raportul genetic, ce nume de genă apare în el?',
 'Ce rezultat este scris în raportul genetic? Nu este nevoie să îl interpretați.'
]
for(let i=0;i<18;i++)fields[i][0]=prompts[i%9]
for(const b of [0,9]){
 fields[b].splice(1,4,'Da, boala Parkinson confirmată de neurolog','Altă afecțiune cu simptome asemănătoare (sindrom parkinsonian)','Este în curs de evaluare medicală','Nu are un asemenea diagnostic cunoscut')
 fields[b+1].splice(1,6,'Nici mama, nici tatăl (istoricul ambilor este cunoscut)','Mama; tatăl nu are diagnostic cunoscut','Tatăl; mama nu are diagnostic cunoscut','Ambii','Mama; nu cunosc istoricul tatălui','Tatăl; nu cunosc istoricul mamei')
 fields[b+2].splice(1,4,'Nu cunosc alte rude afectate','Frați, surori sau copii','Bunici, unchi sau mătuși (rude de gradul II)','Rude din ambele categorii')
 fields[b+4].splice(1,6,'Medicul a confirmat o modificare genetică patogenă sau probabil patogenă','Medicul a spus că semnificația modificării este incertă','Nu a fost identificată o modificare relevantă','Rezultatul este în așteptare','Ruda afectată nu a făcut test genetic','Nu există rude afectate cunoscute')
 fields[b+5].splice(1,4,'Raportul spune că analiza cromozomilor este normală','Raportul menționează o modificare a cromozomilor','Rezultatul este în așteptare','Analiza cromozomilor nu a fost făcută')
 fields[b+6].splice(1,7,'Test pentru o modificare genetică deja cunoscută în familie','Test pentru o singură genă','Test pentru mai multe gene (panel genetic)','Test extins al ADN-ului (exom sau genom)','Alt test sau test comercial fără confirmare clinică','Testul este în curs','Nu a făcut un test ADN pentru Parkinson')
 fields[b+8].splice(1,6,'Raportul spune explicit că o copie a genei are o modificare patogenă sau probabil patogenă (heterozigot)','Raportul confirmă că modificarea genetică familială căutată nu a fost găsită','Raportul menționează două modificări sau aceeași modificare pe ambele copii ale genei','Raportul spune că semnificația modificării este incertă','Raportul este negativ, fără să precizeze dacă a fost căutată modificarea familială','Alt rezultat sau nu am raportul')
}
fields[18][0]='De la cine provin ovocitul și spermatozoidul utilizate în FIV?'
fields[19][0]='V-a confirmat medicul genetician că poate interpreta împreună ambele rapoarte genetice?'
fields[19][1]='Da, medicul a confirmat că ambele rapoarte pot fi interpretate împreună'
fields[20][0]='Numai dacă medicul a precizat explicit: care dintre situațiile de mai jos apare în concluzia genetică a cuplului?'
fields[20].splice(1,6,'LRRK2 G2019S: medicul a confirmat modificarea la o persoană și absența ei la cealaltă','Altă modificare dominantă LRRK2: confirmată la o persoană și exclusă la cealaltă','Medicul a confirmat câte o modificare patogenă recesivă în aceeași genă la ambele persoane','Altă situație sau rezultat incert','Nicio modificare genetică documentată','LRRK2 R1441G: confirmată la o persoană și exclusă la cealaltă')
fields[21][0]='Ați făcut sau intenționați să faceți testarea genetică a embrionilor?'
fields[21].splice(1,5,'Încă nu a avut loc selecția embrionilor sau nu s-a făcut testul pentru boala genetică familială (PGT-M)','Există un rezultat al testului pentru boala genetică familială (PGT-M)','Testul PGT-M este în curs sau rezultatul este neclar','A fost efectuată numai analiza numărului de cromozomi (PGT-A)','Nu am decis încă')
fields[22][0]='Pentru ce vârstă a viitorului copil, ajuns adult, doriți să vedeți datele publicate, dacă sunt aplicabile?'
function eligiblePair(v){
 return [0,1,2].includes(v[7])&&v[7]===v[16]&&[0,1,2,3].includes(v[6])&&[0,1,2,3].includes(v[15])&&[0,1].includes(v[8])&&[0,1].includes(v[17])
}
function syncSkips(){
 for(let j=0;j<23;j++){
  const z=skipValue(j,v)
  if(z!==null){v[j]=z;autoSkipped.add(j)}
  else if(autoSkipped.has(j)){v[j]=undefined;autoSkipped.delete(j)}
 }
}
function fieldGroup(i){return field(i)}
const refs=`<details><summary>Repere metodologice și bibliografie</summary><p>Modelul presupune transmitere mendeliană autozomală simplă, fără mozaicism, variante suplimentare, mutații de novo sau selecție embrionară. Datele declarate necesită verificarea rapoartelor originale în cadrul consilierii genetice.</p><p>${link('https://www.ncbi.nlm.nih.gov/books/NBK1223/','GeneReviews · Forme monogenice de boală Parkinson')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1208/','LRRK2')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1478/','PRKN')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK26472/','PINK1')}</p><p>${link('https://www.genome.gov/genetics-glossary/Karyotype','NHGRI · Cariotip')} · ${link('https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/','ASRM · Testarea genetică preimplantațională')} · ${link('https://doi.org/10.1093/brain/awae073','Brain, 2024 · Tabelul 3')}</p></details>`
function page(tag,title,body){
 app.innerHTML=`<div class="tag">${tag}</div><h1 tabindex="-1">${title}</h1>${body}`
 app.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)
 if($('zoom'))$('zoom').onclick=()=>{dialog.querySelector('img').replaceWith($('zoom').querySelector('img').cloneNode());dialog.showModal()}
}
const btn=(txt,id='next',c='primary')=>`<button id="${id}" class="${c}">${txt}</button>`
const branch=i=>i<9?'Sursa ovocitului':'Sursa spermatozoidului'
const items=i=>[...fields[i].slice(1),'Nu știu / nu am informația',omit]
const numb=x=>(Math.round(x*100+1e-9)/100).toFixed(2).replace('.',',')
function field(i){
 return `<label for="q${i}">${fields[i][0]}${requiredFacts.has(i)?'':' <small>Opțional — dacă nu știți, puteți continua fără răspuns.</small>'}</label><select autocomplete="off" id="q${i}"><option value="">Selectați răspunsul</option>${items(i).map((t,j)=>`<option value="${j}" ${v[i]===j?'selected':''}>${t}</option>`).join('')}</select>`
}
function clear(){v=[];autoSkipped.clear();demo=false;if(dialog.open)dialog.close();show(0)}
$('reset').onclick=clear
function show(n){
 stage=n
 if(!n){
 page(researchMode()?'NALIA EM · Laborator științific · Exclusiv date fictive':'NALIA EM · Studiu pilot · Previzualizare','Istoricul familial al bolii Parkinson în contextul fertilizării in vitro',`<article><div><p>Chestionarul documentează antecedentele neurologice din cele două ramuri biologice ale familiei și investigațiile genetice disponibile înaintea unei proceduri de fertilizare in vitro (FIV).</p><p>Răspundeți la câteva întrebări despre procedură, istoricul familial și analizele disponibile. Întrebările suplimentare apar numai când sunt relevante. Nu sunt necesare cunoștințe de genetică sau rapoarte medicale pentru a parcurge fișa.</p><div class="notice"><b>Versiune pentru testare cu date fictive</b><p>Folosiți un caz imaginar. Răspunsurile rămân temporar în memoria paginii și se șterg la reîncărcare. Participarea la o cercetare cu date reale este dezactivată.</p></div><nav>${btn('Începeți chestionarul')}${btn('Deschideți un raport demonstrativ','demo','')}</nav></div>${fig(0)}</article><p>Rezultatul descrie transmiterea unor variante genetice înainte de selecția embrionară. Pentru anumite variante există și estimări publicate privind manifestarea bolii la diferite vârste. Aplicabilitatea lor clinică se evaluează prin consiliere genetică.</p>${refs}`)
 $('next').onclick=()=>{demo=false;show(1)};$('demo').onclick=()=>{demo=true;autoSkipped.clear();v=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3];show(6)};return
 }
 if(n===6)return report()
 if(n===4&&!eligiblePair(v)){syncSkips();return report()}
 const ids=steps[n-1],isBranch=n===2||n===3,base=n===2?0:9
 const essential=ids.filter(i=>!optional.has(i)),extra=ids.filter(i=>optional.has(i))
 const lead=n===1?'Precizați contextul FIV. Dacă informația nu este disponibilă, alegeți „Nu știu”.':isBranch?'Răspundeți doar pe baza informațiilor cunoscute. În cazul donației, descrieți istoricul donatorului biologic, dacă este disponibil.':'Răspundeți numai dacă aveți concluzia specialistului. Puteți lăsa toate aceste câmpuri necompletate și consulta rezultatul disponibil.'
 page('NALIA EM · Etapa '+n+' din '+(n===4?4:3+(eligiblePair(v)?1:0)),titles[n-1],`<progress value="${n}" max="${n===4?4:3+(eligiblePair(v)?1:0)}" aria-label="Etapa chestionarului"></progress><p>${lead}</p><small>Date fictive · Răspunsurile rămân numai în această pagină</small><article><div>${essential.map(fieldGroup).join('')}${extra.length?'<details id="optional-info"><summary>Informații suplimentare (opțional)</summary>'+extra.map(fieldGroup).join('')+'</details>':''}<p role="alert" id="err"></p><nav>${btn('Înapoi','back','')}${btn(n===4?'Consultați rezultatul':n===3?'Continuați la rezultat':'Continuați')}</nav></div>${fig(n===1?0:n===2?1:n===3?3:2)}</article><details><summary>Explicații pentru termenii medicali</summary><p>Un test genetic molecular analizează ADN-ul. O variantă genetică este o modificare a ADN-ului; semnificația sa medicală trebuie stabilită în raportul specialistului. Cariotiparea examinează cromozomii. Dacă nu aveți raportul, alegeți „Nu știu”.</p></details>`)
 function adapt(){
  syncSkips()
  for(const i of ids){
   const el=$('q'+i),hidden=autoSkipped.has(i)
   el.hidden=hidden;el.previousElementSibling.hidden=hidden
   el.value=Number.isInteger(v[i])?String(v[i]):''
  }
  const opt=$('optional-info')
  if(opt)opt.hidden=extra.every(i=>autoSkipped.has(i))
 }
 adapt()
 for(const i of ids)$('q'+i).onchange=e=>{v[i]=e.target.value===''?undefined:+e.target.value;$('err').textContent='';adapt()}
 $('back').onclick=()=>show(n-1)
 $('next').onclick=()=>{
  for(const i of essential)if(requiredFacts.has(i)&&!autoSkipped.has(i)&&v[i]===undefined){$('err').textContent='Selectați un răspuns. Dacă nu cunoașteți informația, alegeți „Nu știu”.';$('q'+i).focus();return}
  for(const i of ids)if(!Number.isInteger(v[i]))v[i]=unknownValue(i)
  syncSkips()
  if(n===3&&!eligiblePair(v)||n===4){for(let i=0;i<23;i++)if(!Number.isInteger(v[i]))v[i]=fields[i].length;return show(6)}
  show(n+1)
 }
}
function skipValue(j,v){
 const k=j%9,base=j-k
 if(j<18){
  const [dx,f,s,onset,rel,kary,test,gene]=v.slice(base,base+8)
  const affected=dx===0||[1,2,3,4,5].includes(f)||[1,2,3].includes(s)
  if(k===3&&!affected)return dx===3&&f===0&&s===0?6:7
  if(k===4&&![1,2,3,4,5].includes(f)&&![1,2,3].includes(s))return f===0&&s===0?5:6
  if(k===7&&![0,1,2,3].includes(test))return 8
  if(k===8&&(![0,1,2,3].includes(test)||![0,1,2,3,4,5,6,7].includes(gene)))return 5
 }
 if(j===19&&!eligiblePair(v))return 4
 if(j===20&&(!eligiblePair(v)||v[19]!==0))return 6
 if(j===22&&![0,5].includes(v[20]))return 5
 return null
}

// Public report: group-level evidence first; no manual scientific inputs.
// Published epidemiological reference points, not predictions for FIV descendants.
// Community study, PMID 8710070: cumulative incidence at 75, first-degree relatives.
// Kin-cohort study, PMC2836931: all relatives of case probands (n=1330)
// and relatives of controls (n=647), ages 65 and 80. Early-onset-enriched sampling.
const familyReference={age:75,affected:2,controls:1};
const familyAgeReference=[
 {age:65,affected:1.7,affectedCI:[0.9,3.3],controls:1.1,controlsCI:[0.3,3.4]},
 {age:80,affected:5.9,affectedCI:[3.7,9.3],controls:4.1,controlsCI:[1.7,9.8]}
];
function referenceContext(e){
 if(!e.sourceKnown||e.affectedParents===2)return 'Ambele grupuri sunt prezentate pentru orientare; nu se atribuie un procent individual.';
 if(e.mode==='parent-reference')return 'Istoricul declarat face relevantă comparația cu rudele de gradul I ale persoanelor afectate; aceasta nu este o estimare pentru copil.';
 if(e.otherFamily)return 'Există cazuri în familie, dar relația de rudenie și informațiile disponibile nu permit transferarea directă a valorilor.';
 if(e.knownNoPD)return 'Nu a fost declarat un diagnostic la părinții biologici. Grupul de control este un reper comparativ, nu o confirmare a absenței riscului.';
 return 'Istoricul este incomplet. Niciunul dintre grupuri nu poate fi atribuit automat copilului.';
}
function publicEvidence(v,m){
 const sourceKnown=[0,1,2].includes(v[18]);
 const affectedParents=[v[0],v[9]].filter(x=>x===0).length;
 const knownNoPD=v[0]===3&&v[9]===3;
 const otherFamily=[0,9].some(i=>[1,2,3,4,5].includes(v[i+1])||[1,2,3].includes(v[i+2]));
 const compatible=sourceKnown&&v[21]===0&&m.prob===50&&m.gene==='LRRK2'&&v[20]===0;
 if(compatible){
  const values=cohort.map((row,i)=>({age:40+10*i,carrier:row[0],carrierCI:[row[1],row[2]],noncarrier:row[3],noncarrierCI:[row[4],row[5]],projection:(row[0]+row[3])/2}));
  return {mode:'molecular',values,affectedParents,otherFamily,selectedIndex:Number.isInteger(v[22])&&v[22]>=0&&v[22]<5?v[22]:null,transmissionOnly:v[22]===5};
 }
 return {mode:sourceKnown&&affectedParents===1?'parent-reference':'context-only',affectedParents,otherFamily,knownNoPD,sourceKnown,postSelection:v[21]!==0,transmissionOnly:eligiblePair(v)&&v[19]===0&&[0,5].includes(v[20])&&v[22]===5};
}
function publicEvidenceHTML(e){
 const study=link('https://pubmed.ncbi.nlm.nih.gov/8710070/','Studiul comunitar, 1996 (PMID 8710070)');
 const taiwan=link('https://pubmed.ncbi.nlm.nih.gov/29881310/','Cohorta populațională din Taiwan, 2018 (PMID 29881310)');
 if(e.mode==='molecular'){
  if(e.transmissionOnly)return '<div class="tag">Dovezi moleculare · Transmitere</div><h2>Transmiterea variantei familiale</h2><p>Estimarea clinică individuală a descendentului nu este disponibilă. Ați ales să consultați numai transmiterea genetică; proiecțiile de manifestare în funcție de vârstă nu sunt afișate.</p>';
  const selected=e.selectedIndex===null?null:e.values[e.selectedIndex];
  return '<div class="tag">Dovezi moleculare · Proiecție exploratorie</div><h2>'+(selected?'Proiecție de cohortă până la '+selected.age+' de ani':'Proiecții de cohortă în funcție de vârstă')+'</h2><p><b>Estimarea clinică individuală a descendentului nu este disponibilă.</b></p>'+(selected?'<div class="value">'+numb(selected.projection)+'%</div>':'<p>Nu ați indicat o vârstă; sunt prezentate reperele publicate fără a selecta arbitrar un orizont.</p>')+'<p><b>Scenariu matematic exploratoriu, înainte de selecția embrionară; nu reprezintă riscul personal al copilului.</b></p><p>În scenariul declarat, probabilitatea de moștenire a variantei LRRK2 G2019S este de 50%. Modelul combină incidența cumulativă estimată în cohorta publicată pentru purtători și nepurtători. Nu este o predicție clinică validată pentru copil.</p><div id="public-curve"></div><details><summary>Valori și metodă de calcul</summary><table><thead><tr><th>Vârsta</th><th>Purtători (IC 95%)</th><th>Nepurtători (IC 95%)</th><th>Proiecție teoretică</th></tr></thead><tbody>'+e.values.map(x=>'<tr><td>'+x.age+' ani</td><td>'+numb(x.carrier)+'% ('+x.carrierCI.map(numb).join('–')+'%)</td><td>'+numb(x.noncarrier)+'% ('+x.noncarrierCI.map(numb).join('–')+'%)</td><td>'+numb(x.projection)+'%</td></tr>').join('')+'</tbody></table><p>Formula: 0,5 × incidența la purtători + 0,5 × incidența la nepurtători. Valorile provin din modelul Weibull AFT al studiului, la valorile medii ale covariatelor; grupul nepurtător nu este o estimare universală pentru populația generală. Transferabilitatea între cohorta adultă și viitorul descendent nu a fost validată. Factorii poligenici, de mediu, selecția embrionară și evoluția medicală pot modifica riscul. Nu se calculează un interval de încredere individual din limitele celor două estimări.</p></details><p>Sursă: '+link('https://doi.org/10.1093/brain/awae073','Brain, 2024 · Tabelul 3')+'.</p>';
 }
 if(e.transmissionOnly)return '<div class="tag">Transmitere genetică</div><h2>Transmiterea variantei familiale</h2><p>Ați ales numai transmiterea genetică. Reperele de manifestare a bolii nu sunt afișate.</p>';
 const explanation=referenceContext(e);
 const cohortStudy=link('https://pmc.ncbi.nlm.nih.gov/articles/PMC2836931/','Studiul kin-cohort · PMC2836931');
 return '<div class="tag">Dovezi epidemiologice · Repere de grup</div><h2>Probabilitatea de apariție a bolii Parkinson în studiile publicate</h2>'+
 '<p>Incidența cumulativă observată până la vârsta de '+familyReference.age+' de ani:</p><div class="metric" id="population-benchmark"><div><small>Rude de gradul I ale persoanelor cu Parkinson</small><b>'+familyReference.affected+'%</b>până la 75 de ani</div><div><small>Rude de gradul I ale grupului de control</small><b>'+familyReference.controls+'%</b>până la 75 de ani</div></div>'+
 '<p><b>Repere de grup, nu procentul personal al viitorului copil.</b> '+explanation+' '+study+'.</p>'+
 '<h3>Cum variază probabilitatea cumulativă odată cu vârsta?</h3><p>Comparație dintr-un alt studiu, între rudele persoanelor cu Parkinson (eșantion cu debut precoce suprareprezentat) și rudele grupului de control. Nu este o cohortă FIV.</p><div id="epidemiology-curve"></div>'+
 '<details><summary>Valorile publicate și incertitudinea statistică</summary><table><thead><tr><th>Vârsta</th><th>Rude ale cazurilor (IC 95%)</th><th>Rude ale controalelor (IC 95%)</th></tr></thead><tbody>'+familyAgeReference.map(r=>'<tr><td>'+r.age+' ani</td><td>'+numb(r.affected)+'% ('+r.affectedCI.map(numb).join('–')+'%)</td><td>'+numb(r.controls)+'% ('+r.controlsCI.map(numb).join('–')+'%)</td></tr>').join('')+'</tbody></table><p>Valorile celor două studii sunt prezentate separat; nu sunt mediate, multiplicate sau extrapolate la descendent.</p></details><p>Sursă grafic: '+cohortStudy+'.</p>'+
 (e.mode==='parent-reference'?'<p>Într-o altă populație, descendenții persoanelor afectate au avut un risc relativ de <b>1,86</b> (IC 95% 1,63–2,11). Nu este un procent. '+taiwan+'.</p>':'')+
 '<p class="small"><b>Estimare individuală indisponibilă.</b> Datele nu permit un prognostic clinic personal validat; FIV nu primește un coeficient de risc inventat.</p>'+
 (e.postSelection?'<p>În cazul testării sau selecției embrionare, raportul laboratorului are prioritate; reperele nu descriu embrionul selectat.</p>':'');

}
function report(){
 syncSkips();for(let j=0;j<23;j++)if(!Number.isInteger(v[j]))v[j]=fields[j].length;
 const m=model(v),e=publicEvidence(v,m);
 const notes=m.notes.length?m.notes.map(t=>'<p>'+t+'</p>').join(''):'<p>Nu există alte constatări afirmative în răspunsurile disponibile.</p>';
 const image=(src,cap,credit,url,license,licenseURL)=>'<figure style="position:static;width:100%;margin:0"><img src="'+src+'" alt="'+cap+'"><figcaption>'+cap+'<br>'+link(url,credit)+' · '+(licenseURL?link(licenseURL,license):license)+'</figcaption></figure>';
 page(demo?'NALIA EM · Caz fictiv precompletat':'NALIA EM · Raport integrativ · Studiu pilot','Simulare genetică și repere de cohortă — Parkinson',`<p class="notice"><b>Raport demonstrativ pentru un caz fictiv.</b> Nu este o estimare clinică individuală, un diagnostic, un prognostic sau o recomandare privind FIV ori selectarea embrionilor.</p><div id="dash" class="plot">${publicEvidenceHTML(e)}</div>
 <div class="card"><h2>Transmitere genetică</h2><p>${m.prob&&e.sourceKnown?'<strong>'+m.prob+'%</strong> — '+(m.prob===50?'probabilitatea transmiterii variantei familiale':'probabilitatea genotipului bialelic')+' înainte de selecția embrionară.':'Nu se poate stabili o probabilitate genetică individuală din datele disponibile.'}</p><p>Transmiterea unei variante nu înseamnă automat apariția bolii. Un rezultat necunoscut nu înseamnă risc zero.</p></div>
 <div class="plot"><h2>Arbore genealogic</h2>${pedigree()}<p class="small">Simbolurile pline indică un diagnostic declarat; simbolurile cu ? indică un statut necunoscut. Romboidul reprezintă descendentul ipotetic.</p></div>
 <div class="card"><h2>Istoric familial și investigații</h2>${notes}<p>Un specialist în genetică medicală poate clarifica rezultatele moleculare și implicațiile acestora înaintea unei decizii reproductive.</p></div>
 <div class="card"><h2>Contextul FIV</h2><p>PGT-M investighează variante monogenice specifice; PGT-A evaluează numărul cromozomilor. Niciunul nu exclude toate cauzele bolii Parkinson.</p><p>${['Evaluarea de mai sus precedă selecția embrionară; nu descrie un embrion selectat.','A fost declarat un rezultat PGT-M disponibil. Numai raportul laboratorului poate stabili ce variantă a fost investigată și rezultatul pentru embrion.','PGT-M este în curs sau neconcludent. Nu se presupune un rezultat negativ.','A fost declarată selecție prin PGT-A. Aceasta nu stabilește statutul variantei monogenice familiale.','Situația testării embrionare nu este stabilită.'][v[21]]||'Situația testării embrionare este necunoscută.'}</p><div class="tiles">${image('assets/ivf-v3/zygote.png','Zigot uman, ziua 1, cu doi pronuclei.',credits[1][0],credits[1][1],'Licență',credits[1][2])}${image('assets/ivf-v3/blastocyst.jpg','Blastocist uman, ziua 5.','Ekem / RWJMS IVF Program','https://commons.wikimedia.org/wiki/File:Blastocyst%2C_day_5.JPG','Domeniu public','')}</div><p class="small">Microfotografii educaționale independente; nu reprezintă embrionul cuplului.</p></div>
 <details><summary>Răspunsurile și informațiile omise</summary>${fields.map((f,i)=>'<p><b>'+f[0]+'</b><br>'+ (i<18?branch(i)+' · ':'')+(autoSkipped.has(i)?'Omis automat':items(i)[v[i]]||'Necunoscut')+'</p>').join('')}</details>
 ${refs}<p class="notice">Versiune de cercetare cu date fictive. Nu este un dispozitiv clinic validat și nu poate fundamenta singură decizii privind selecția embrionară.</p>
 <nav>${btn('Tipăriți raportul sau salvați ca PDF','paper','')}${btn('Revizuiți răspunsurile','edit','')}${btn('Încheiați și ștergeți sesiunea','end')}</nav>
 ${researchMode()?'<details><summary>Laborator științific — exclusiv cercetare</summary><p>Parametrii sunt sintetici, nu reprezintă riscul unui cuplu și nu modifică raportul.</p>'+btn('Deschideți laboratorul științific','specialist','')+'</details>':''}`);
 if(e.mode==='molecular'&&!e.transmissionOnly)$('public-curve').innerHTML=line([[burg,e.values.map(x=>x.projection)],[ochre,e.values.map(x=>x.carrier)],[teal,e.values.map(x=>x.noncarrier)]],e.values.map(x=>x.age),e.selectedIndex,60)+'<div class="keys"><span style="--ink:'+burg+'">Proiecție teoretică NALIA EM</span><span style="--ink:'+ochre+'">Purtători în cohortă</span><span style="--ink:'+teal+'">Nepurtători în cohortă</span></div><p class="small">Axa orizontală: vârsta în ani. Segmentele unesc exclusiv reperele publicate, fără interpolare validată.</p>';
 if($('epidemiology-curve'))$('epidemiology-curve').innerHTML=line([[burg,familyAgeReference.map(r=>r.affected)],[teal,familyAgeReference.map(r=>r.controls)]],familyAgeReference.map(r=>r.age),null,8)+'<div class="keys"><span style="--ink:'+burg+'">Rude ale cazurilor</span><span style="--ink:'+teal+'">Rude ale controalelor</span></div><p class="small">Vârsta în ani. Liniile unesc numai cele două repere publicate; nu reprezintă o predicție continuă între ele. Intervalele de încredere sunt în tabel.</p>';
 $('paper').onclick=()=>window.print();$('edit').onclick=()=>show(1);$('end').onclick=clear;if(researchMode()&&$('specialist'))$('specialist').onclick=()=>specialistReport();
}

function specialistReport(){
 if(!researchMode())return report();
 syncSkips();for(let j=0;j<23;j++)if(!Number.isInteger(v[j]))v[j]=fields[j].length
 const m=model(v)
 let genetic=m.prob?`<div class="value">${m.prob}%</div>${m.prob===50?'<p>Probabilitatea ca un embrion să moștenească varianta familială <i>LRRK2</i>. În configurația declarată, o persoană este heterozigotă, iar la cealaltă varianta este absentă. Una dintre cele două copii ale genei poartă varianta.</p>':`<p>Probabilitatea ca un embrion să moștenească două copii modificate ale genei <i>${m.gene}</i>, câte una de la fiecare persoană. Transmiterea independentă conduce la ½ × ½ = ¼. În același model, 50% dintre embrioni ar moșteni o singură copie modificată, iar 25% niciuna dintre variantele familiale.</p>`}<p>Calculul se referă la fiecare embrion înaintea selecției. Probabilitatea unei nașteri după un ciclu FIV reprezintă un rezultat distinct.</p>`:'<p><b>Calculul strict necesită clarificări; consultați rezultatele adaptive de mai sus.</b> Datele insuficiente sau neconcordante nu echivalează cu un risc nul.</p><h3>Scenarii mendeliene condiționale (înainte de selecție)</h3><p><b>50%</b> — transmiterea unei variante autozomal dominante dacă un contributor este heterozigot și celălalt nepurtător.</p><p><b>25%</b> — genotip bialelic dacă ambii contributori sunt heterozigoți pentru variante recesive patogene în aceeași genă.</p><p>Aceste procente sunt scenarii teoretice distincte, nu estimări individuale sau limite ale unui interval de încredere. Pentru probabilități condiționale suplimentare, utilizați modulul bayesian din raport.</p><ul>'+m.reasons.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
 page(demo?'Caz fictiv precompletat · Simulare':'Calculator probabilistic · Simulare','Transmitere genetică și manifestare clinică',`<div id="dash"></div><div class="card"><h2>Transmiterea înainte de selecția embrionară</h2>${genetic}</div><div class="notice"><b>Probabilitatea individuală de apariție a bolii Parkinson rămâne nedeterminată.</b> Moștenirea unei variante și apariția bolii sunt evenimente distincte. Un prognostic personal necesită dovezi clinice suplimentare și un model validat pentru populația vizată.</div><div id="experiments"></div>${m.prob?'<h2>Context molecular · '+m.gene+'</h2>'+fig(m.gene==='LRRK2'?2:4):'<h2>Context reproductiv · ICSI</h2>'+fig(0)}<h2>Istoric familial și investigații</h2><p>Antecedentele, vârsta la debut și rezultatele citogenetice orientează evaluarea de specialitate. Ele sunt descrise separat, fără ponderi numerice arbitrare.</p>${m.notes.map(t=>'<p>'+t+'</p>').join('')}<details><summary>Revizuiți răspunsurile și câmpurile omise</summary>${fields.map((f,i)=>`<p><b>${i+1} · ${i<18?branch(i):'FIV'}</b><br>${f[0]}<br><i>${skipValue(i,v)!==null?'Omis automat':items(i)[v[i]]}</i></p>`).join('')}</details>${refs}<nav>${btn('Revizuiți calculatorul','rev','')}${btn('Revizuiți chestionarul','edit','')}${btn('Încheiați și ștergeți sesiunea','end')}</nav>`)
 dashboard(m)
 adaptiveReport()
 bayesianPilot()
 integratedReference()
 penetranceLibrary()
 phenotypePilot()
 mcPilot()
 pgtPilot()
 calibrationPilot()
 // Keep all scientific tools available, but never require their inputs for the public report.
 const advanced=document.createElement('details');advanced.id='nalia-advanced';advanced.className='card';
 const summary=document.createElement('summary');summary.textContent='Detalii științifice și laborator de simulare (opțional)';advanced.append(summary);
 const intro=document.createElement('p');intro.textContent='Secțiune pentru specialiști și cercetători. Parametrii ipotetici nu modifică rezultatul fișei și nu reprezintă estimări clinice individuale.';advanced.append(intro);
 const publicResult=document.createElement('div');publicResult.className='card';
 const rows=adaptiveScenarios(v),facts=rows.flatMap(r=>[r.a,r.b].map((x,i)=>x.known?'<p><b>'+r.gene+' · '+['Sursa ovocitului','Sursa spermatozoidului'][i]+'</b>: '+x.why+'. '+(x.p[0]===.5?'Transmiterea variantei declarate de această persoană: 50%, înainte de selecție.':'Varianta familială căutată este raportată absentă.')+'</p>':'').filter(Boolean))
 publicResult.innerHTML='<h2>Ce putem stabili din informațiile disponibile?</h2>'+(facts.length?facts.join(''):'<p>Istoricul familial poate orienta evaluarea genetică, dar fără un rezultat molecular suficient nu se poate calcula o probabilitate individuală de transmitere.</p>')+'<p>Informațiile necunoscute nu sunt considerate rezultate negative. Absența unui calcul nu înseamnă absența riscului.</p>';
 $('dash').after(publicResult);
 const detailSections=[...app.querySelectorAll('section.plot')];detailSections.forEach(section=>advanced.append(section));
 const print=$('paper');if(print)app.querySelector('nav:last-child')?.prepend(print);
 advanced.append($('experiments'));
 const review=document.createElement('a');review.href='./nalia-calculator-expert-review.html';review.textContent='Evaluare independentă (specialiști)';advanced.append(review);
 const mainCard=[...app.children].find(el=>el.classList.contains('card')&&el.querySelector('h2')?.textContent==='Transmiterea înainte de selecția embrionară');
 if(mainCard&&!m.prob){
  const h3=mainCard.querySelector('h3');
  if(h3){const details=document.createElement('details'),sum=document.createElement('summary');sum.textContent='De ce nu se poate calcula? Scenarii teoretice';details.append(sum);h3.before(details);while(details.nextSibling)details.append(details.nextSibling)}
  const p=mainCard.querySelector('p');if(p)p.textContent='Probabilitatea de transmitere nu poate fi determinată din informațiile disponibile. Nu echivalează cu risc zero.'
 }
 app.querySelector('nav:last-child')?.before(advanced);
 if(!advanced.isConnected)app.append(advanced);
 $('rev').textContent='Revizuiți contextul FIV';$('rev').onclick=()=>show(1);$('edit').onclick=()=>show(2);$('end').onclick=clear
 const back=document.createElement('button');back.textContent='Înapoi la raportul cuplului';back.onclick=()=>report();app.querySelector('h1').after(back);app.querySelector('h1').textContent='Laborator științific · Scenarii experimentale';
}

function bounds(a,b){const pairs=a.flatMap(x=>b.map(y=>[(1-x)*(1-y),x*(1-y)+(1-x)*y,x*y,1-(1-x)*(1-y)]));return [0,1,2,3].map(i=>[Math.min(...pairs.map(r=>r[i])),Math.max(...pairs.map(r=>r[i]))])}

function inferBranch(v,i,g){
 const test=v[i+6],gene=v[i+7],result=v[i+8],family=v[i+4],parent=v[i+1];
 if(test<4&&gene===g&&result===0)return {p:[.5,.5],why:'Heterozigoție declarată',known:true};
 // A negative result is specific to the tested variant, not the entire gene.
 if(test<4&&gene===g&&result===1)return {p:[0,0],why:'Varianta familială testată absentă',known:true};
 return {p:[0,1],why:family===0?'Variantă raportată la o rudă; identitatea și segregarea necesită precizare':parent>0&&parent<6?'Antecedente parentale; genotipul nu este demonstrat':'Genotip necunoscut',known:false};
}
function adaptiveScenarios(v){
 const genes=['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'];
 return genes.map((gene,g)=>{
 const a=inferBranch(v,0,g),b=inferBranch(v,9,g);
 // Same gene is not proof of same variant. Keep separate unless the questionnaire explicitly confirms compatibility.
 const compatible=(g===0&&[0,1,5].includes(v[20])&&v[19]===0&&a.known&&b.known&&a.p[0]+b.p[0]===.5)||( [1,2].includes(g)&&v[20]===2&&v[19]===0&&a.p[0]===.5&&b.p[0]===.5&&a.known&&b.known);
 if(!a.known&&!b.known)return null;
 return {gene,g,a,b,compatible,range:compatible?bounds([a.p[0]],[b.p[0]]):null};
 }).filter(Boolean)
}
function adaptiveReport(){
 const fmt=n=>(100*n).toLocaleString('ro-RO',{maximumFractionDigits:2})+'%', rows=adaptiveScenarios(v);
 const section=document.createElement('section');section.className='plot';
 const branchSummary=[0,9].map((i,j)=>{
 const facts=[v[i]===0?'diagnostic Parkinson declarat':null,v[i+1]>0&&v[i+1]<6?'antecedente parentale':null,v[i+2]>0&&v[i+2]<4?'alte rude afectate':null,v[i+3]<3?'debut înainte de 50 ani':null,v[i+4]===0?'variantă patogenă raportată la rudă':null].filter(Boolean);
 return '<p><b>'+['Ovocit','Spermatozoid'][j]+':</b> '+(facts.join('; ')||'fără indicator familial afirmativ disponibil')+'.</p>'
 }).join('');
 section.innerHTML='<div class="tag">NALIA EM · Inferență adaptivă v3</div><h2>Rezultate pe baza dovezilor disponibile</h2>'+branchSummary+
 '<p>Se calculează separat fiecare variantă declarată. Lipsa unui raport nu anulează informația genetică din celălalt raport.</p>'+
 (rows.length?rows.map(r=>'<div class="card"><h3>'+r.gene+'</h3>'+[r.a,r.b].map((x,i)=>'<p>'+['Ovocit','Spermatozoid'][i]+': '+x.why+' · '+(x.known?'<b>'+fmt(x.p[0])+'</b> transmitere a variantei raportate':'statut nedeterminat')+'</p>').join('')+(r.compatible?'<p>Distribuție înainte de selecție: '+['0 copii','1 copie','2 copii'].map((l,i)=>l+' <b>'+fmt(r.range[i][0])+'</b>').join(' · ')+'</p>':'<p>Identitatea variantelor între rapoarte nu este confirmată; nu se combină automat rezultatele.</p>')+'</div>').join(''):'<p>Nu există o variantă individuală confirmată suficient pentru o estimare genetică specifică. Scenariile de mai jos rămân disponibile automat.</p>')+
 '<h3>Scenarii de sensibilitate pentru datele lipsă</h3><p>Probabilitățile de purtător 0%, 10%, 50%, 100% sunt ipoteze sintetice, nu frecvențe clinice. Se presupune o singură variantă autozomală, heterozigoție la purtători, fără mutații de novo. Pentru rapoarte diferite trebuie confirmată aceeași variantă țintă.</p><label for="scenario-gene">Varianta analizată ipotetic</label><select id="scenario-gene">'+['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'].map(g=>'<option>'+g+'</option>').join('')+'</select><label for="scenario-a">Probabilitate ipotetică de heterozigoție a persoanei de la care provine ovocitul (%)</label><input id="scenario-a" type="number" min="0" max="100" step="any"><label for="scenario-b">Probabilitate ipotetică de heterozigoție a persoanei de la care provine spermatozoidul (%)</label><input id="scenario-b" type="number" min="0" max="100" step="any"><div id="scenario-table" aria-live="polite"></div><output id="scenario-point" aria-live="polite"></output><p>Antecedentele fără confirmarea variantei nu primesc ponderi inventate. Pentru actualizare bayesiană clinică sunt necesare frecvențe și verosimilități validate pentru genă, variantă și populație.</p>';
 $('dash').after(section);
 const sel=$('scenario-gene'),a=$('scenario-a'),b=$('scenario-b');
 if(rows.length)sel.selectedIndex=rows[0].g;
 function paint(){
 const g=sel.selectedIndex,r=rows.find(x=>x.g===g),rec=[1,2,6].includes(g);
 // Only a documented compatible configuration can lock both branches to one target.
 const fixedA=r&&r.compatible?r.a.p[0]:null,fixedB=r&&r.compatible?r.b.p[0]:null;
 const A=fixedA===null?[0,.05,.25,.5]:[fixedA],B=fixedB===null?[0,.05,.25,.5]:[fixedB];
 const table=A.flatMap(x=>B.map(y=>{const z=bounds([x],[y]);return '<tr><td>'+fmt(2*x)+'</td><td>'+fmt(2*y)+'</td><td>'+fmt(z[rec?2:3][0])+'</td></tr>'})).join('');
 $('scenario-table').innerHTML='<table><thead><tr><th>Purtător — sursa ovocitului</th><th>Purtător — sursa spermatozoidului</th><th>'+ (rec?'Două alele vizate':'Cel puțin o alelă vizată')+'</th></tr></thead><tbody>'+table+'</tbody></table>';
 if(a.value===''||b.value===''||!a.checkValidity()||!b.checkValidity()){$('scenario-point').textContent='Introduceți două probabilități ipotetice pentru un scenariu particular.';return}
 const x=+a.value/200,y=+b.value/200,z=bounds([x],[y]);$('scenario-point').innerHTML='<p><b>Scenariu sintetic: '+fmt(z[rec?2:3][0])+'</b>. 0 / 1 / 2 copii: '+z.slice(0,3).map(t=>fmt(t[0])).join(' / ')+'</p>';
 }
 function reset(){const r=rows.find(x=>x.g===sel.selectedIndex);a.value=r&&r.a.known?200*r.a.p[0]:'';b.value=r&&r.b.known?200*r.b.p[0]:'';paint()}
 sel.onchange=reset;a.oninput=b.oninput=paint;reset();
}

/* Exact single-variant pedigree inference. All priors and test likelihoods below are explicit
   synthetic scenario parameters, not estimated from the Parkinson questionnaire. */
function pedigreePosterior(q,observations){
 if(!Number.isFinite(q)||q<0||q>1)throw Error('Frecvență alelică invalidă');
 const prior=[(1-q)**2,2*q*(1-q),q*q],sum=[0,0,0];let evidence=0;
 for(let f=0;f<3;f++)for(let m=0;m<3;m++){
 const a=f/2,b=m/2,c=[(1-a)*(1-b),a*(1-b)+(1-a)*b,a*b];
 for(let k=0;k<3;k++){
 const w=prior[f]*prior[m]*c[k]*observations[0][f]*observations[1][m]*observations[2][k];
 sum[k]+=w;evidence+=w;
 }}
 return evidence>0?sum.map(x=>x/evidence):null;
}
function predictiveCross(a,b){
 const t=d=>d[1]/2+d[2];const x=t(a),y=t(b);
 return [(1-x)*(1-y),x*(1-y)+(1-x)*y,x*y];
}
function conditionalNegative(p,se,sp){
 const den=p*(1-se)+(1-p)*sp;
 return den>0?p*(1-se)/den:null;
}
function bayesianPilot(){
 const section=document.createElement('section');section.className='plot';
 const names=['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'];
 section.innerHTML='<div class="tag">NALIA EM · Laborator bayesian v4</div><h2>Inferență genealogică și PGT-M</h2><p>Simulare de cercetare pentru aceeași variantă autozomală în ambele ramuri. Modelul marginalizează genotipurile necunoscute ale bunicilor și ale contributorilor. Istoricul clinic nu identifică singur o variantă. Frecvența alelică și parametrii de testare sunt ipoteze explicite, nu estimări clinice.</p><label for="bp-gene">Genă</label><select id="bp-gene">'+names.map(g=>'<option>'+g+'</option>').join('')+'</select><label for="bp-q">Frecvență alelică ipotetică la fondatori (%)</label><input id="bp-q" type="number" min="0" max="100" step="any" value="1"><small>Valoarea inițială de 1% este exclusiv demonstrativă.</small><div class="tiles">'+[0,1].map((j)=>'<fieldset><legend>'+['Ramura ovocitului','Ramura spermatozoidului'][j]+'</legend>'+['Tată biologic','Mamă biologică','Contributor'].map((l,k)=>'<label for="bp-'+j+'-'+k+'">'+l+'</label><select id="bp-'+j+'-'+k+'"><option value="">Necunoscut / neconfirmat</option><option value="0">0 copii ale variantei țintă</option><option value="1">1 copie confirmată</option><option value="2">2 copii confirmate</option></select>').join('')+'</fieldset>').join('')+'</div><p id="bp-context"></p><label for="bp-se">Sensibilitate PGT-M ipotetică (%)</label><input id="bp-se" type="number" min="0" max="100" step="any"><label for="bp-sp">Specificitate PGT-M ipotetică (%)</label><input id="bp-sp" type="number" min="0" max="100" step="any"><div id="bp-result" aria-live="polite"></div><p class="small">Metodologie: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC2274007/" target="_blank" rel="noopener">BayesMendel</a> · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1867463/" target="_blank" rel="noopener">Bayesian risk assessment</a> · <a href="https://www.ncbi.nlm.nih.gov/books/NBK1223/" target="_blank" rel="noopener">GeneReviews</a>. Implementare independentă, fără coeficienți importați din oncologie.</p>';
 $('experiments').before(section);
 const gene=$('bp-gene'),q=$('bp-q'),se=$('bp-se'),sp=$('bp-sp'),result=$('bp-result'),fmt=x=>(100*x).toLocaleString('ro-RO',{maximumFractionDigits:4})+'%';
 const rows=adaptiveScenarios(v);if(rows.length)gene.selectedIndex=rows[0].g;
 function reset(){
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)$('bp-'+j+'-'+k).value='';
 const r=rows.find(x=>x.g===gene.selectedIndex);
 if(r&&r.compatible){$('bp-0-2').value=String(2*r.a.p[0]);$('bp-1-2').value=String(2*r.b.p[0]);}
 $('bp-context').textContent=r&&r.compatible?'Genotipurile compatibile au fost preluate din fișă.':'Confirmați explicit genotipurile pentru aceeași variantă; fișa nu demonstrează compatibilitatea moleculară.';
 paint();
 }
 const read=j=>[0,1,2].map(k=>{const val=$('bp-'+j+'-'+k).value;return val===''?[1,1,1]:[0,1,2].map(i=>i===+val?1:0)});
 function paint(){
 if(q.value===''||!q.checkValidity()){result.textContent='Introduceți o frecvență alelică validă.';return}
 const a=pedigreePosterior(+q.value/100,read(0)),b=pedigreePosterior(+q.value/100,read(1));
 if(!a||!b){result.textContent='Ipotezele și genotipurile sunt incompatibile; revizuiți intrările.';return}
 const d=predictiveCross(a,b),rec=[1,2,6].includes(gene.selectedIndex),target=rec?d[2]:d[1]+d[2];
 let html='<h3>Rezultat condițional al scenariului</h3><table><thead><tr><th>Copii ale variantei</th><th>Ovocit: contributor</th><th>Spermatozoid: contributor</th><th>Descendent</th></tr></thead><tbody>'+d.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(a[i])+'</td><td>'+fmt(b[i])+'</td><td>'+fmt(x)+'</td></tr>').join('')+'</tbody></table><p><b>'+fmt(target)+'</b> · '+(rec?'două copii':'cel puțin o copie')+' înainte de selecție. Nu reprezintă riscul clinic total de Parkinson.</p>';
 const p=+q.value/100,grid=[p/10,p,Math.min(1,p*10)];
 html+='<h3>Sensibilitate la frecvența alelică</h3><table><tr><th>Frecvență ipotetică</th><th>Categoria genetică țintă</th></tr>'+grid.map(z=>{const aa=pedigreePosterior(z,read(0)),bb=pedigreePosterior(z,read(1));if(!aa||!bb)return '<tr><td>'+fmt(z)+'</td><td>Incompatibil</td></tr>';const t=predictiveCross(aa,bb);return '<tr><td>'+fmt(z)+'</td><td>'+fmt(rec?t[2]:t[1]+t[2])+'</td></tr>'}).join('')+'</table>';
 if(se.value!==''&&sp.value!==''&&se.checkValidity()&&sp.checkValidity()){const x=conditionalNegative(target,+se.value/100,+sp.value/100);html+='<h3>PGT-M: scenariu binar după un rezultat negativ</h3><p>Probabilitate reziduală a categoriei țintă: <b>'+(x===null?'nedeterminată':fmt(x))+'</b>. Parametrii sunt ipotetici; raportul laboratorului are prioritate.</p>'}
 result.innerHTML=html;
 }
 gene.onchange=reset;section.querySelectorAll('input,select').forEach(e=>{if(e!==gene)e.addEventListener('input',paint)});reset();
}


function cohortProjection(p,row){
 if(!Number.isFinite(p)||p<0||p>1||!row||row.length!==6)return null;
 return [p*row[0]+(1-p)*row[3],p*row[1]+(1-p)*row[4],p*row[2]+(1-p)*row[5]];
}

const naliaGeneLibrary=Object.freeze([
 ...['LRRK2','SNCA','VPS35','RAB32'].map(g=>({g,mode:'AD',limit:g==='RAB32'?'p.Ser71Arg; penetranță redusă':'Interpretare specifică variantei'})),
 ...['PRKN','PINK1','PARK7','ATP13A2','DNAJC6','FBXO7','PLA2G6','SYNJ1','VPS13C'].map(g=>({g,mode:'AR',limit:'Confirmare bialelică și fază moleculară'})),
 {g:'RAB39B',mode:'XL',limit:'Necesită model separat legat de X'},
 {g:'GBA1',mode:'Susceptibilitate',limit:'Penetranță dependentă de variantă și cohortă'}
]);
function referenceFor(v,r){
 if(!r||!r.compatible||r.g!==0)return null;
 if(v[20]===0)return {variant:'LRRK2 G2019S',source:'https://doi.org/10.1093/brain/awae073',type:'mix',ages:[40,50,60,70,80],rows:cohort};
 if(v[20]===5)return {variant:'LRRK2 R1441G',source:'https://pubmed.ncbi.nlm.nih.gov/20721916/',type:'carrier',ages:[65,80],rows:[12.5,83.4]};
 return null;
}
function integratedReference(){
 const rows=adaptiveScenarios(v),r=rows.find(x=>x.g===0&&x.compatible),section=document.createElement('section');section.className='plot';
 const fmt=x=>x.toLocaleString('ro-RO',{maximumFractionDigits:2})+'%';
 const ref=referenceFor(v,r),age=v[22]<5?40+10*v[22]:null;
 let html='<div class="tag">NALIA EM · Integrare v6</div><h2>Rezultatul integrat al chestionarului</h2>';
 if(ref){
 const p=r.range[3][0];html+='<p>Transmiterea '+ref.variant+' înainte de selecție: <b>'+fmt(100*p)+'</b>.</p>';
 if(ref.type==='mix'){
 html+='<p>Proiecție exploratorie de cohortă, presupunând transferabilitatea incidențelor publicate către descendentul ipotetic. Nu este prognostic individual.</p><table><thead><tr><th>Vârsta</th><th>Proiecție condițională</th><th>Limite ponderate</th></tr></thead><tbody>'+ref.rows.map((row,i)=>{const a=cohortProjection(p,row);return '<tr><td>'+ref.ages[i]+(age===ref.ages[i]?' (selectată)':'')+'</td><td><b>'+fmt(a[0])+'</b></td><td>'+fmt(a[1])+' – '+fmt(a[2])+'</td></tr>'}).join('')+'</tbody></table><p>Limitele ponderate nu sunt intervale de încredere individuale.</p>';
 }else{
 html+='<p>Estimări de penetranță la purtători din familii basce; nu sunt disponibile aici date comparabile pentru nepurtători. Se afișează numai componenta condițională P(purtător) × P(boală | purtător), nu riscul total.</p><table><tr><th>Vârsta</th><th>Penetranța purtătorilor</th><th>Componenta condițională</th></tr>'+ref.rows.map((x,i)=>'<tr><td>'+ref.ages[i]+'</td><td>'+fmt(x)+'</td><td>'+fmt(p*x)+'</td></tr>').join('')+'</table>';
 }
 html+='<p>Sursă: <a href="'+ref.source+'" target="_blank" rel="noopener">'+ref.variant+'</a>.</p>';
 if(v[21]!==0)html+='<p>Estimările precedă selecția embrionară; nu descriu embrionul selectat prin PGT.</p>';
 }else html+='<p>Nu există o curbă empirică eligibilă pentru configurația declarată. Rezultatele genetice parțiale și scenariile bayesiene rămân disponibile; nu se atribuie un risc clinic artificial.</p>';
 html+='<details><summary>Bibliotecă de referință — 15 gene</summary><p>Catalog de mecanisme genetice, nu bază de date de variante clasificate clinic. Numai variantele cu dovezi numerice eligibile activează proiecțiile. <a href="https://www.ncbi.nlm.nih.gov/books/NBK1223/" target="_blank" rel="noopener">GeneReviews</a>.</p><table><tr><th>Genă</th><th>Model</th><th>Limită</th></tr>'+naliaGeneLibrary.map(x=>'<tr><td>'+x.g+'</td><td>'+x.mode+'</td><td>'+x.limit+'</td></tr>').join('')+'</table></details>';
 html+='<details><summary>Trasabilitatea celor 23 de răspunsuri</summary><table><tr><th>Item</th><th>Rol în model</th><th>Răspuns</th></tr>'+fields.map((f,i)=>{const role=i<18?['Fenotip descriptiv','Genealogie descriptivă','Genealogie descriptivă','Debut descriptiv','Dovadă familială necuantificată','Citogenetică separată','Eligibilitate moleculară','Selectarea genei','Transmitere condițională'][i%9]:['Sursa biologică','Compatibilitate rapoarte','Selectarea variantei','Context pre/post-selecție','Orizont de consultare'][i-18];return '<tr><td>'+(i+1)+'</td><td>'+role+'</td><td>'+ (skipValue(i,v)!==null?'Omis automat':items(i)[v[i]]||'Necunoscut')+'</td></tr>'}).join('')+'</table></details><p>Versiune de cercetare: calibrare și validare externă neefectuate.</p>';
 section.innerHTML=html;$('dash').before(section);
}

const penetranceRegistryV7=Object.freeze([
 {gene:'LRRK2',variant:'p.Gly2019Ser (G2019S)',cohort:'Brain 2024; cohort model',source:'https://doi.org/10.1093/brain/awae073',points:cohort.map((r,i)=>[40+10*i,r[0],r[1],r[2]])},
 {gene:'LRRK2',variant:'p.Gly2019Ser (G2019S)',cohort:'Ashkenazi Jewish kin-cohort, 2015',source:'https://pubmed.ncbi.nlm.nih.gov/26062626/',points:[[80,26,18,36]]},
 {gene:'LRRK2',variant:'p.Gly2019Ser (G2019S)',cohort:'Two online databases, 2025; GeneReviews summary',source:'https://www.ncbi.nlm.nih.gov/books/NBK1208/',points:[[80,24,null,null]]},
 {gene:'LRRK2',variant:'p.Arg1441Gly (R1441G)',cohort:'Basque families, 2010',source:'https://doi.org/10.1002/mds.23278',points:[[65,12.5,null,null],[80,83.4,null,null]]},
 {gene:'LRRK2',variant:'p.Arg1441Cys (R1441C)',cohort:'Primarily familial, Haugarvoll 2008; GeneReviews summary',source:'https://www.ncbi.nlm.nih.gov/books/NBK1208/',points:[[75,95,null,null]]},
 {gene:'LRRK2',variant:'p.Ile2020Thr (I2020T)',cohort:'Single family, Funayama 2002; GeneReviews summary',source:'https://www.ncbi.nlm.nih.gov/books/NBK1208/',points:[[70,70,null,null]]},
 ...[
 ['p.Glu365Lys (E326K)',[[.0055,.0007,.041],[.021,.0079,.055],[.062,.029,.13],[.28,.15,.53],[1.13,.65,1.90]]],
 ['p.Thr408Met (T369M)',[[.006,.0007,.041],[.018,.007,.047],[.038,.016,.086],[.23,.12,.42],[.84,.48,1.50]]],
 ['p.Asn409Ser (N370S)',[[.017,.0025,.10],[.034,.014,.082],[.09,.046,.18],[.44,.24,.80],[1.90,1.10,3.30]]],
 ['p.Leu483Pro (L444P)',[[.033,.0016,.65],[.20,.055,.74],[.48,.16,1.4],[1.40,.55,3.60],[5.42,2.30,13.00]]]
 ].map(([variant,rows])=>({gene:'GBA1',variant,cohort:'Italian population prevalence-based estimation, 2020; not longitudinal incidence',source:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7670574/',points:rows.map((r,i)=>[35+10*i,...r])}))
]);
function registryPoint(index,age){
 const r=penetranceRegistryV7[index];return r?r.points.find(p=>p[0]===age)||null:null;
}

function variantKey(input){
 const x=String(input||'').trim().toUpperCase().replace(/\s+/g,'').replace(/^P\./,'');
 const aliases=[['G2019S','GLY2019SER'],['R1441G','ARG1441GLY'],['R1441C','ARG1441CYS'],['I2020T','ILE2020THR'],['E326K','E365K','GLU365LYS'],['T369M','T408M','THR408MET'],['N370S','N409S','ASN409SER'],['L444P','L483P','LEU483PRO']];
 return aliases.find(a=>a.includes(x))?.[0]||null;
}
function registryMatches(gene,variant){
 const key=variantKey(variant);if(!key)return [];
 return penetranceRegistryV7.map((r,i)=>({r,i})).filter(({r})=>r.gene===gene&&variantKey(r.variant.match(/\(([^)]+)\)/)?.[1])===key).map(x=>x.i);
}
function penGraph(series){
 const W=720,H=310,L=65,R=22,T=20,B=55,pts=series.flatMap(s=>s.points);
 const lo=Math.min(...pts.map(p=>p[0])),hi=Math.max(...pts.map(p=>p[0]));
 const ymax=Math.max(...pts.map(p=>p[3]??p[1]),.001),top=Math.ceil(ymax/(10**Math.floor(Math.log10(ymax))))*10**Math.floor(Math.log10(ymax));
 const x=a=>L+(W-L-R)*(hi===lo?.5:(a-lo)/(hi-lo)),y=p=>H-B-(H-B-T)*p/top;
 const fmt=p=>p.toLocaleString('ro-RO',{maximumFractionDigits:4})+'%';
 const palette=['#873953','#376e9a','#43866f','#b87637'];
 const ages=[...new Set(pts.map(p=>p[0]))].sort((a,b)=>a-b);
 return '<figure style="position:static;background:#fff;padding:12px"><svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img" aria-label="Estimări publicate pe vârstă, procente">'+Array.from({length:5},(_,i)=>{let p=top*i/4;return '<path d="M'+L+' '+y(p)+'H'+(W-R)+'" stroke="#e4dadd"/><text x="'+(L-7)+'" y="'+(y(p)+4)+'" text-anchor="end" font-size="12">'+fmt(p)+'</text>'}).join('')+ages.map(a=>'<text x="'+x(a)+'" y="'+(H-B+19)+'" text-anchor="middle" font-size="12">'+a+'</text>').join('')+'<text x="'+(W/2)+'" y="'+(H-9)+'" text-anchor="middle" font-size="13">Vârsta (ani)</text>'+series.map((r,i)=>{const c=palette[i%palette.length];return '<polyline fill="none" stroke="'+c+'" stroke-width="2.5" points="'+r.points.map(p=>x(p[0])+','+y(p[1])).join(' ')+'"/>'+r.points.map(p=>'<g>'+ (p[2]==null?'':'<path d="M'+x(p[0])+' '+y(p[2])+'V'+y(p[3])+'" stroke="'+c+'" opacity=".65"/>')+'<circle cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="5" fill="'+c+'" tabindex="0" aria-label="'+r.variant+', '+p[0]+' ani: '+fmt(p[1])+'"><title>'+r.variant+' · '+p[0]+' ani · '+fmt(p[1])+(p[2]==null?'':' · limite '+fmt(p[2])+' – '+fmt(p[3]))+'</title></circle></g>').join('')}).join('')+'</svg><figcaption>'+series.map((r,i)=>'<span style="display:inline-block;margin:4px 12px;color:'+palette[i%palette.length]+'">● '+r.variant+'</span>').join('')+'<br>Segmentele conectează numai reperele raportate; nu reprezintă interpolare validată.</figcaption></figure>';
}
function penetranceLibrary(){
 const section=document.createElement('section');section.className='plot';
 const genes=['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'];
 section.innerHTML='<div class="tag">NALIA EM · Penetranță v8</div><h2>Bibliotecă numerică de referință</h2><p>Seriile sunt separate pe variantă, metodă și cohortă. Nu reprezintă predicții individuale.</p><div class="tiles">'+[0,9].map((j,i)=>'<div><label for="pen-variant-'+i+'">Variantă moleculară declarată – '+(i?'spermatozoid':'ovocit')+'</label><input id="pen-variant-'+i+'" type="text" autocomplete="off" placeholder="ex. G2019S sau p.Gly2019Ser"><small>Genă din fișă: '+(genes[v[j+7]]||'neprecizată')+'. Introduceți numai o variantă din scenariul fictiv.</small></div>').join('')+'</div><div id="pen-match" aria-live="polite"></div><label for="pen-reg">Serie bibliografică</label><select id="pen-reg"><option value="">Selectați o serie de referință</option>'+penetranceRegistryV7.map((r,i)=>'<option value="'+i+'">'+r.gene+' '+r.variant+' — '+r.cohort+'</option>').join('')+'</select><div id="pen-reg-result"></div><h3>Comparație GBA1 – aceeași metodă și populație</h3><div id="pen-comparison"></div>';
 $('experiments').before(section);
 const sel=$('pen-reg'),out=$('pen-reg-result'),fmt=x=>x==null?'—':x.toLocaleString('ro-RO',{maximumFractionDigits:4})+'%';
 const fields2=[$('pen-variant-0'),$('pen-variant-1')];
 const r=adaptiveScenarios(v).find(x=>x.g===0&&x.compatible);
 if(r&&[0,5].includes(v[20]))fields2.forEach((f,i)=>{if((i?r.b:r.a).p[0]===.5)f.value=v[20]===0?'G2019S':'R1441G'});
 function paint(){if(sel.value===''){out.innerHTML='<p>Nicio serie selectată. Nu se presupune automat o variantă necunoscută.</p>';return}const r=penetranceRegistryV7[+sel.value];out.innerHTML='<p>'+r.cohort+'</p>'+penGraph([r])+'<table><thead><tr><th>Vârsta</th><th>Estimare</th><th>Limite din registru</th></tr></thead><tbody>'+r.points.map(([age,p,l,u])=>'<tr><td>'+age+'</td><td>'+fmt(p)+'</td><td>'+(l==null?'Nedisponibile':fmt(l)+' – '+fmt(u))+'</td></tr>').join('')+'</tbody></table><p><a href="'+r.source+'" target="_blank" rel="noopener">Sursa bibliografică</a></p>'}
 function match(){const hits=fields2.map((f,i)=>registryMatches(genes[v[i*9+7]],f.value));const all=[...new Set(hits.flat())];$('pen-match').textContent=hits.map((h,i)=>(i?'Spermatozoid':'Ovocit')+': '+(h.length?h.length+' serii identificate; consultați cohorta relevantă': 'variantă nespecificată sau absentă din registru')).join(' · ');sel.value=all.length===1?String(all[0]):'';if(all.length>1){$('pen-match').textContent+=' · Mai multe serii: selectați explicit cohorta; nu se atribuie arbitrar una.'}paint()}
 fields2.forEach(f=>f.oninput=match);sel.onchange=paint;
 $('pen-comparison').innerHTML=penGraph(penetranceRegistryV7.filter(r=>r.gene==='GBA1'))+'<p class="small">Estimări bazate pe prevalență, nu incidență longitudinală. Valori preluate din registrul existent; verificarea bibliografică a transcrierii rămâne necesară.</p>';match();
}

function phenotypeLikelihood(status,age,risks){
 if(status==='unknown')return [1,1,1];
 if(!Number.isFinite(age)||age<0||age>120||!['affected','unaffected'].includes(status)||risks.length!==3||risks.some(x=>!Number.isFinite(x)||x<0||x>1))return null;
 return risks.map(x=>status==='affected'?x:1-x);
}
function phenotypeObservation(genotype,status,age,risks){
 const l=phenotypeLikelihood(status,age,risks);if(!l)return null;
 return l.map((x,i)=>genotype===''||+genotype===i?x:0);
}
function phenotypePilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML='<div class="tag">NALIA EM · Fenotipuri v9</div><h2>Inferență genealogică cu fenotipuri</h2><p>Scenariu experimental pentru o singură variantă autozomală. Pentru fiecare persoană, indicați statutul până la vârsta de observație și trei probabilități cumulative ipotetice de manifestare la acea vârstă, pentru 0, 1 și 2 copii. Un diagnostic declarat nu demonstrează genotipul. Nu sunt aplicate automat ponderi clinice neverificate.</p><label for="ph-q">Frecvență alelică ipotetică (%)</label><input id="ph-q" type="number" min="0" max="100" step="any" value="1"><small>1% este doar o ipoteză demonstrativă.</small><div class="tiles">'+[0,1].map(j=>'<fieldset><legend>'+['Ramura ovocitului','Ramura spermatozoidului'][j]+'</legend>'+['Tată biologic','Mamă biologică','Contributor'].map((l,k)=>{const id='ph-'+j+'-'+k;return '<h3>'+l+'</h3><label for="'+id+'-g">Genotip al variantei țintă</label><select id="'+id+'-g"><option value="">Necunoscut</option><option value="0">0 copii</option><option value="1">1 copie</option><option value="2">2 copii</option></select><label for="'+id+'-s">Fenotip la vârsta observației</label><select id="'+id+'-s"><option value="unknown">Necunoscut</option><option value="affected">Afectat până la vârsta indicată</option><option value="unaffected">Neafectat până la vârsta indicată</option></select><label for="'+id+'-a">Vârsta observației (ani)</label><input id="'+id+'-a" type="number" min="0" max="120" step="1">'+[0,1,2].map(n=>'<label for="'+id+'-r'+n+'">P(manifestare până la vârsta indicată | '+n+' copii), %</label><input id="'+id+'-r'+n+'" type="number" min="0" max="100" step="any">').join('')}).join('')+'</fieldset>').join('')+'</div><p id="ph-note"></p><div id="ph-out" aria-live="polite"></div><p class="small">Metodologie: verosimilitate cumulativă pentru statutul observat la vârstă, nu densitate a vârstei exacte de debut. Se presupun independența condițională a fenotipurilor dat fiind genotipul și fondatori neînrudiți. Nu se introduc suplimentar scoruri pentru aceleași antecedente. Rudele colaterale și factorii de mediu nu sunt cuantificați în acest model.</p>';
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString('ro-RO',{maximumFractionDigits:4})+'%',out=$('ph-out'),q=$('ph-q');
 let auto=0;for(let j=0;j<2;j++){const i=j*9,dx=v[i],parents=v[i+1];if(dx===0){$('ph-'+j+'-2-s').value='affected';auto++}if([2,3,5].includes(parents)){$('ph-'+j+'-0-s').value='affected';auto++}if([1,3,4].includes(parents)){$('ph-'+j+'-1-s').value='affected';auto++}}
 $('ph-note').textContent=auto+' fenotipuri afirmative preluate din chestionar; completați vârstele individuale și ipotezele. Absența unui diagnostic cunoscut nu a fost echivalată cu neafectarea confirmată.';
 const read=(j,usePhen)=>[0,1,2].map(k=>{const id='ph-'+j+'-'+k,g=$(id+'-g').value,status=usePhen?$(id+'-s').value:'unknown';if(status==='unknown')return phenotypeObservation(g,status,0,[0,0,0]);const a=$(id+'-a'),rs=[0,1,2].map(n=>$(id+'-r'+n));if([a,...rs].some(e=>e.value===''||!e.checkValidity()))return null;return phenotypeObservation(g,status,+a.value,rs.map(e=>+e.value/100))});
 function paint(){if(q.value===''||!q.checkValidity()){out.textContent='Introduceți o frecvență validă.';return}const prior=+q.value/100,base=[0,1].map(j=>pedigreePosterior(prior,read(j,false))),obs=[0,1].map(j=>read(j,true));if(obs.some(r=>r.some(x=>x===null))){out.textContent='Completați vârsta și cele trei probabilități pentru fiecare fenotip selectat; calculul genetic independent rămâne disponibil în raport.';return}const post=obs.map(o=>pedigreePosterior(prior,o));if([...base,...post].some(x=>!x)){out.textContent='Dovezi incompatibile cu ipotezele scenariului.';return}const before=predictiveCross(...base),after=predictiveCross(...post);out.innerHTML='<h3>Efectul includerii fenotipurilor</h3><table><tr><th>Copii ale variantei la descendent</th><th>Numai genotipuri</th><th>Cu fenotipuri</th></tr>'+after.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(before[i])+'</td><td><b>'+fmt(x)+'</b></td></tr>').join('')+'</table><p>Rezultatele reprezintă distribuții genetice condiționate de ipotezele sintetice, nu riscul clinic de Parkinson.</p>'}
 section.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',paint));paint();
}


function naliaMC(a,b,n,seed){
 if(![a,b].every(d=>Array.isArray(d)&&d.length===3&&d.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&Math.abs(d.reduce((u,v)=>u+v,0)-1)<1e-8)||!Number.isInteger(n)||n<1||n>1000000||!Number.isInteger(seed))throw Error('Parametri Monte Carlo invalizi');
 let state=seed>>>0;
 const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 const sample=d=>{const u=rand();return u<d[0]?0:u<d[0]+d[1]?1:2};
 const counts=[0,0,0],trace=[],checkpoints=[100,1000,10000,n].filter((x,i,z)=>x<=n&&z.indexOf(x)===i).sort((a,b)=>a-b);
 for(let i=1;i<=n;i++){const x=sample(a),y=sample(b);counts[Number(rand()<x/2)+Number(rand()<y/2)]++;if(checkpoints.includes(i))trace.push({n:i,p:counts.map(c=>c/i)})}
 return {n,seed,counts,p:counts.map(c=>c/n),trace};
}
function mcWilson(k,n){
 const p=k/n,z=1.959963984540054,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-h),Math.min(1,c+h)];
}
function mcPilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML='<div class="tag">NALIA EM · Monte Carlo v10</div><h2>Simulare reproductibilă a transmiterii</h2><p>Simularea folosește posteriorii actuali ai celor doi contributori din laboratorul fenotipic. Dacă fenotipurile sunt incomplete, folosește distribuțiile genetice ale laboratorului bayesian, cu indicarea explicită a sursei. Se simulează genotipurile și segregarea fiecărui gamet. Incertitudinea Monte Carlo nu este incertitudine clinică sau a parametrilor.</p><label for="mc-n">Număr de replicări</label><select id="mc-n"><option>10000</option><option selected>100000</option><option>500000</option></select><label for="mc-seed">Sămânță reproductibilă</label><input id="mc-seed" type="number" min="0" max="4294967295" step="1" value="20261213"><button id="mc-run" type="button">Rulează simularea</button><div id="mc-out" aria-live="polite"></div>';
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString('ro-RO',{maximumFractionDigits:5})+'%';
 function input(){
 const ph=$('ph-q'),q=$('bp-q');
 if(ph&&ph.value!==''&&ph.checkValidity()){
 const obs=[0,1].map(j=>[0,1,2].map(k=>{const id='ph-'+j+'-'+k,g=$(id+'-g').value,st=$(id+'-s').value;if(st==='unknown')return phenotypeObservation(g,st,0,[]);const a=$(id+'-a'),rs=[0,1,2].map(i=>$(id+'-r'+i));if([a,...rs].some(e=>e.value===''||!e.checkValidity()))return null;return phenotypeObservation(g,st,+a.value,rs.map(e=>+e.value/100))}));
 if(obs.every(d=>d.every(x=>x!==null))){const p=obs.map(d=>pedigreePosterior(+ph.value/100,d));if(p.some(x=>!x))throw Error('Dovezi fenotipice incompatibile.');return {p,source:'Laborator fenotipic experimental',rec:false,mode:'Distribuție de 0, 1, 2 copii; gena nu este specificată în laboratorul fenotipic.'}}
 }
 if(!q||q.value===''||!q.checkValidity())throw Error('Completați frecvența din laboratorul bayesian.');
 const p=[0,1].map(j=>pedigreePosterior(+q.value/100,[0,1,2].map(k=>{const x=$('bp-'+j+'-'+k).value;return x===''?[1,1,1]:[0,1,2].map(i=>i===+x?1:0)})));
 if(p.some(x=>!x))throw Error('Dovezi genetice incompatibile.');
 return {p,source:'Laborator bayesian genetic (fenotipuri indisponibile)',rec:[1,2,6].includes($('bp-gene').selectedIndex),mode:'Genă: '+$('bp-gene').selectedOptions[0].textContent};
 }
 function run(){try{const seed=$('mc-seed'),n=+$('mc-n').value;if(seed.value===''||!seed.checkValidity())throw Error('Sămânță invalidă.');const {p,source,mode}=input(),exact=predictiveCross(...p),sim=naliaMC(...p,n,+seed.value);
 $('mc-out').innerHTML='<p><b>'+source+'</b> · '+mode+' · n='+n.toLocaleString('ro-RO')+' · seed='+sim.seed+'</p><table><thead><tr><th>Copii</th><th>Exact</th><th>Simulat</th><th>Diferență absolută</th><th>IC Wilson 95% (simulare)</th></tr></thead><tbody>'+sim.p.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(exact[i])+'</td><td>'+fmt(x)+'</td><td>'+ (100*Math.abs(x-exact[i])).toFixed(5)+' pp</td><td>'+mcWilson(sim.counts[i],n).map(fmt).join(' – ')+'</td></tr>').join('')+'</tbody></table><h3>Convergență</h3><table><tr><th>Replicări</th><th>0 copii</th><th>1 copie</th><th>2 copii</th></tr>'+sim.trace.map(t=>'<tr><td>'+t.n+'</td>'+t.p.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+'</table><p>Intervalele Wilson descriu exclusiv eroarea de eșantionare a simulatorului. Parametrii biologici sunt considerați fixați. Rezultatul nu reprezintă risc clinic validat.</p>';
 }catch(e){$('mc-out').textContent=e.message}}
 $('mc-run').onclick=run;run();
}


function pgtUpdate(d,matrix,outcome){
 if(!Array.isArray(d)||d.length!==3||d.some(x=>!Number.isFinite(x)||x<0||x>1)||Math.abs(d.reduce((a,b)=>a+b,0)-1)>1e-8||!Array.isArray(matrix)||matrix.length!==3||matrix.some(row=>!Array.isArray(row)||row.length!==3||row.some(x=>!Number.isFinite(x)||x<0||x>1)||Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-8)||![0,1,2].includes(outcome))throw Error('Distribuție sau matrice invalidă');
 const w=d.map((p,g)=>p*matrix[g][outcome]),e=w.reduce((a,b)=>a+b,0);
 return {evidence:e,posterior:e>0?w.map(x=>x/e):null};
}
function pgtPilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML='<div class="tag">NALIA EM · PGT-M v11</div><h2>Distribuția genetică înainte și după testarea embrionară</h2><p>Simulare pentru aceeași variantă autozomală. Utilizează distribuția genetică exactă din laboratorul bayesian v4 (nu posteriorul fenotipic fără genă specificată). Matricea testului este ipotetică; raportul laboratorului clinic are prioritate.</p><label for="pgt11-mode">Categoria țintă</label><select id="pgt11-mode"><option value="any">Cel puțin o copie</option><option value="two">Două copii</option></select><label for="pgt11-se">Sensibilitate condiționată de rezultat concludent (%)</label><input id="pgt11-se" type="number" min="0" max="100" step="any"><label for="pgt11-sp">Specificitate condiționată de rezultat concludent (%)</label><input id="pgt11-sp" type="number" min="0" max="100" step="any"><label for="pgt11-u0">Rezultat neconcludent în afara categoriei țintă (%)</label><input id="pgt11-u0" type="number" min="0" max="100" step="any"><label for="pgt11-u1">Rezultat neconcludent în categoria țintă (%)</label><input id="pgt11-u1" type="number" min="0" max="100" step="any"><label for="pgt11-result">Rezultat ipotetic</label><select id="pgt11-result"><option value="0">Negativ pentru categoria țintă</option><option value="1">Pozitiv pentru categoria țintă</option><option value="2">Neconcludent</option></select><div id="pgt11-out" aria-live="polite"></div><p class="small">Nu modelează aneuploidia, mozaicismul, viabilitatea sau succesul FIV. Un rezultat neconcludent poate modifica posteriorul numai dacă probabilitatea de neconcludență diferă între categorii. Model binar simplificat, nu interpretare a raportului PGT-M real.</p>';
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString('ro-RO',{maximumFractionDigits:4})+'%';
 function paint(){const out=$('pgt11-out');try{
 const q=$('bp-q');if(q.value===''||!q.checkValidity())throw Error('Completați frecvența alelică din laboratorul bayesian.');
 const parents=[0,1].map(j=>pedigreePosterior(+q.value/100,[0,1,2].map(k=>{const x=$('bp-'+j+'-'+k).value;return x===''?[1,1,1]:[0,1,2].map(i=>i===+x?1:0)})));
 if(parents.some(x=>!x))throw Error('Dovezi genetice incompatibile.');
 const d=predictiveCross(...parents),target=g=>$('pgt11-mode').value==='two'?g===2:g>0;
 const before=d.reduce((a,p,g)=>a+(target(g)?p:0),0),els=['se','sp','u0','u1'].map(x=>$('pgt11-'+x));
 if(els.some(e=>e.value===''||!e.checkValidity())){out.textContent='Probabilitatea înainte de test: '+fmt(before)+'. Completați cei patru parametri ipotetici pentru actualizare.';return}
 const [se,sp,u0,u1]=els.map(e=>+e.value/100);
 const matrix=[0,1,2].map(g=>target(g)?[(1-u1)*(1-se),(1-u1)*se,u1]:[(1-u0)*sp,(1-u0)*(1-sp),u0]);
 const res=pgtUpdate(d,matrix,+$('pgt11-result').value);
 if(!res.posterior){out.textContent='Rezultatul selectat are probabilitate zero în scenariul specificat; posteriorul nu este definit.';return}
 const after=res.posterior.reduce((a,p,g)=>a+(target(g)?p:0),0);
 out.innerHTML='<p>Genă selectată în laboratorul bayesian: '+$('bp-gene').selectedOptions[0].textContent+'</p><p>Probabilitatea rezultatului de test selectat: '+fmt(res.evidence)+'</p><table><tr><th>Copii ale variantei</th><th>Înainte de test</th><th>După test</th></tr>'+d.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(x)+'</td><td>'+fmt(res.posterior[i])+'</td></tr>').join('')+'</table><h3>Categoria genetică țintă</h3>'+[[before,'Înainte de test','#ad7188'],[after,'După test','#72958b']].map(([p,label,c])=>'<p>'+label+' · <b>'+fmt(p)+'</b></p><div style="background:#eee5e6;height:12px;border-radius:6px;overflow:hidden"><div style="height:100%;width:'+(100*p)+'%;background:'+c+'"></div></div>').join('')+'<p>Probabilități genetice condiționale, nu riscul de manifestare a bolii.</p>';
 }catch(e){out.textContent=e.message}}
 const sync=()=>{$('pgt11-mode').value=[1,2,6].includes($('bp-gene').selectedIndex)?'two':'any';paint()};
 section.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',paint));
 $('bp-gene').addEventListener('change',sync);$('bp-q').addEventListener('input',paint);
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)$('bp-'+j+'-'+k).addEventListener('input',paint);
 sync();
}


function calibrationMetrics(rows){
 if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Number.isFinite(r.p)||r.p<0||r.p>1||![0,1].includes(r.y)))throw Error('Date invalide');
 const n=rows.length,mean=f=>rows.reduce((a,r)=>a+f(r),0)/n,expected=mean(r=>r.p),observed=mean(r=>r.y),eps=1e-12;
 const brier=mean(r=>(r.p-r.y)**2),logLoss=mean(r=>{const p=Math.max(eps,Math.min(1-eps,r.p));return -r.y*Math.log(p)-(1-r.y)*Math.log(1-p)});
 const sorted=[...rows].sort((a,b)=>a.p-b.p);let rankSum=0;
 for(let i=0;i<n;){let j=i+1;while(j<n&&sorted[j].p===sorted[i].p)j++;const rank=(i+1+j)/2;for(let k=i;k<j;k++)rankSum+=rank*sorted[k].y;i=j}
 const cases=rows.reduce((s,r)=>s+r.y,0),controls=n-cases,auc=cases&&controls?(rankSum-cases*(cases+1)/2)/(cases*controls):null;
 const bins=Array.from({length:10},(_,i)=>({i,n:0,p:0,y:0}));for(const r of rows){const b=bins[Math.min(9,Math.floor(r.p*10))];b.n++;b.p+=r.p;b.y+=r.y}
 return {n,cases,expected,observed,brier,logLoss,auc,oe:expected>0?observed/expected:null,bins:bins.filter(b=>b.n).map(b=>({...b,p:b.p/b.n,y:b.y/b.n}))};
}

function calibrationFit(rows,offset=false){
 if(!rows.length||rows.some(r=>!(r.p>0&&r.p<1))||!rows.some(r=>r.y===1)||!rows.some(r=>r.y===0))return null;
 const x=rows.map(r=>Math.log(r.p/(1-r.p))),y=rows.map(r=>r.y);
 if(!offset&&Math.max(...x.slice(0,100000))===Math.min(...x.slice(0,100000)))return null;
 let a=0,b=1;const sig=z=>z>=0?1/(1+Math.exp(-z)):Math.exp(z)/(1+Math.exp(z));
 for(let it=0;it<100;it++){let u=0,v=0,w=0,h=0,k=0;for(let i=0;i<x.length;i++){const p=sig(a+b*x[i]),e=y[i]-p,t=p*(1-p);u+=e;v+=e*x[i];w+=t;h+=t*x[i];k+=t*x[i]*x[i]}
 const det=w*k-h*h;if(w<1e-10||(!offset&&det<1e-10))return null;
 const da=offset?u/w:(k*u-h*v)/det,db=offset?0:(w*v-h*u)/det;
 const scale=Math.max(1,Math.abs(da)/2,Math.abs(db)/2);a+=da/scale;b+=db/scale;
 if(!Number.isFinite(a+b)||Math.abs(a)>50||Math.abs(b)>50)return null;
 if(Math.max(Math.abs(da),Math.abs(db))<1e-8)return {intercept:a,slope:b};
 }return null;
}
function calibrationBootstrap(rows,n=200,seed=20261213){
 if(rows.length>5000||rows.length<2)throw Error('Bootstrap interactiv: 2–5000 observații independente.');
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const keys=['brier','auc','oe'],samples=Object.fromEntries(keys.map(k=>[k,[]]));
 for(let i=0;i<n;i++){const m=calibrationMetrics(Array.from({length:rows.length},()=>rows[Math.floor(rand()*rows.length)]));for(const k of keys)if(Number.isFinite(m[k]))samples[k].push(m[k])}
 return Object.fromEntries(keys.map(k=>{const a=samples[k].sort((x,y)=>x-y);return [k,{valid:a.length,ci:a.length?[a[Math.floor(.025*(a.length-1))],a[Math.ceil(.975*(a.length-1))]]:null}]}));
}
function calibrationAdvanced(rows){
 const a=calibrationFit(rows,true),b=calibrationFit(rows,false),fmt=x=>x==null?'Nedefinit':x.toLocaleString('ro-RO',{maximumFractionDigits:5});
 let html='<h3>Regresie logistică de calibrare</h3><table><tr><th>Indicator</th><th>Valoare</th></tr><tr><td>Intercept cu pantă fixată la 1</td><td>'+fmt(a?.intercept)+'</td></tr><tr><td>Pantă cu intercept liber</td><td>'+fmt(b?.slope)+'</td></tr><tr><td>Intercept comun estimat</td><td>'+fmt(b?.intercept)+'</td></tr></table><p>Rezultatele nedefinite pot indica predicții 0/1, lipsa ambelor clase, predictor constant, separare sau neconvergență. Nu se impută coeficienți.</p>';
 if(rows.length>=2&&rows.length<=5000){const boot=calibrationBootstrap(rows);html+='<h3>Bootstrap percentilic · 200 replicări</h3><table><tr><th>Indicator</th><th>IC exploratoriu 95%</th><th>Replicări valide</th></tr>'+Object.entries(boot).map(([k,r])=>'<tr><td>'+k+'</td><td>'+(r.ci?r.ci.map(fmt).join(' – '):'Nedefinit')+'</td><td>'+r.valid+'</td></tr>').join('')+'</table><p>Presupune observații independente, model fixat și absența cenzurării. Nu corectează optimismul dezvoltării modelului. 200 replicări sunt demonstrative.</p>'}
 return html;
}

function calibrationPilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML='<div class="tag">NALIA EM · Calibrare v13</div><h2>Evaluarea probabilităților pe rezultate observate</h2><p>Exclusiv date sintetice în această interfață pilot. Nu introduceți date de pacienți. Fiecare rând reprezintă o predicție fixată anterior evaluării și un rezultat binar observat la același orizont temporal. Nu utilizați date cenzurate în acest evaluator simplu.</p><label for="cal-data">CSV sintetic, coloane p,y (p între 0 și 1; y=0 sau 1)</label><textarea id="cal-data" rows="8" style="width:100%" spellcheck="false"></textarea><p><button id="cal-example" type="button">Încarcă exemplu sintetic</button> <button id="cal-run" type="button">Evaluează</button></p><div id="cal-out" aria-live="polite"></div><p>Evaluarea nu ajustează modelul și nu dovedește calibrare clinică. Interceptul și panta sunt estimate prin regresie logistică; datele longitudinale cenzurate necesită un evaluator separat.</p>';
 $('experiments').before(section);
 const fmt=x=>x==null?'Nedefinit':x.toLocaleString('ro-RO',{maximumFractionDigits:5});
 function run(){try{const lines=$('cal-data').value.trim().split(/\r?\n/);if(lines[0].trim()!=='p,y')throw Error('Antetul trebuie să fie p,y');if(lines.length>100001)throw Error('Maximum 100000 de rânduri');const rows=lines.slice(1).map(l=>{const a=l.split(',').map(x=>x.trim());if(a.length!==2||a.some(x=>x===''||!/^\d+(\.\d+)?$/.test(x)))throw Error('Rând invalid');return {p:+a[0],y:+a[1]}});const m=calibrationMetrics(rows);
 const x=p=>50+330*p,y=p=>360-330*p;
 $('cal-out').innerHTML='<p><b>N='+m.n+'; evenimente='+m.cases+'</b></p><table><tr><th>Indicator</th><th>Valoare</th></tr>'+[['Brier Score',m.brier],['Log Loss',m.logLoss],['AUROC',m.auc],['Frecvență observată',m.observed],['Probabilitate medie',m.expected],['Observat / așteptat',m.oe]].map(([l,z])=>'<tr><td>'+l+'</td><td>'+fmt(z)+'</td></tr>').join('')+'</table><h3>Diagramă de calibrare</h3><svg viewBox="0 0 430 410" style="width:100%;max-width:520px" role="img" aria-label="Probabilități medii prezise și proporții observate"><path d="M50 30V360H380 M50 360L380 30" fill="none" stroke="#99878c" stroke-dasharray="4 4"/>'+[0,.25,.5,.75,1].map(t=>'<text x="'+x(t)+'" y="380" text-anchor="middle" font-size="12">'+t+'</text><text x="44" y="'+(y(t)+4)+'" text-anchor="end" font-size="12">'+t+'</text>').join('')+m.bins.map(b=>'<circle cx="'+x(b.p)+'" cy="'+y(b.y)+'" r="6" fill="#873953" tabindex="0"><title>n='+b.n+'; prezis='+fmt(b.p)+'; observat='+fmt(b.y)+'</title></circle>').join('')+'<text x="215" y="404" text-anchor="middle" font-size="13">Probabilitate prezisă</text><text transform="translate(12 195) rotate(-90)" text-anchor="middle" font-size="13">Proporție observată</text></svg><table><tr><th>Interval</th><th>N</th><th>Prezis</th><th>Observat</th></tr>'+m.bins.map(b=>'<tr><td>'+b.i/10+'–'+(b.i+1)/10+'</td><td>'+b.n+'</td><td>'+fmt(b.p)+'</td><td>'+fmt(b.y)+'</td></tr>').join('')+'</table>';
 $('cal-out').insertAdjacentHTML('beforeend',calibrationAdvanced(rows));
 }catch(e){$('cal-out').textContent=e.message}}
 $('cal-example').onclick=()=>{$('cal-data').value='p,y\n'+[.1,.3,.5,.7,.9].flatMap(p=>Array.from({length:100},(_,i)=>p+','+Number(i<Math.round(p*100)))).join('\n');run()};$('cal-run').onclick=run;
}

addEventListener('pagehide',clear)
show(0)
// Dedicated research entry: use the existing fictional demonstration, never participant data.
if(researchMode() && new URLSearchParams(location.search).get('start')==='calculator'){
 $('demo').click();
 specialistReport();
}
