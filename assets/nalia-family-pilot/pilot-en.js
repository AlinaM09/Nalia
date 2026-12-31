const $=id=>document.getElementById(id),app=$('app'),dialog=document.querySelector('dialog')
const link=(url,txt)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${txt}</a>`
const images=[
 ['assets/embriologie-ro/icsi.jpg',"Intracytoplasmic sperm injection (ICSI).",'Eugene Ermolovich (CRMI) · CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:ICSI.jpg','https://creativecommons.org/licenses/by-sa/3.0/'],
 ['assets/embriologie-ro/0.png',"Human oocyte at metaphase II, examined under polarised light.",...credits[0]],
 ['assets/genetic/LRRK2.webp',"Three-dimensional structure and domains of the LRRK2 protein.","Smith et al. · 2022 · Fig. 2",'https://doi.org/10.3389/fneur.2022.971252','https://creativecommons.org/licenses/by/4.0/'],
 ['assets/ivf-v3/zygote.png',"Human zygote at the two-pronuclear stage.",...credits[1]],
 ['assets/genetic/PRKN.webp',"Cellular mechanisms involved in removal of damaged mitochondria.","Mouton-Liger et al. · 2017 · Fig. 1",'https://doi.org/10.3389/fnmol.2017.00120','https://creativecommons.org/licenses/by/4.0/']]
function fig(i){const [src,cap,by,url,license]=images[i];return `<figure><button id="zoom"><img src="${src}" alt="${cap}">Enlarge image ↗</button><figcaption>${cap}<br>${link(url,by)} · ${link(license,"Licence")}</figcaption></figure>`}
$('close').onclick=()=>dialog.close()
let v=[],stage=0,demo=false
// Explicit research route only; ordinary participant navigation cannot open hypothetical tools.
function researchMode(){return new URLSearchParams(location.search).get('mode')==='research'}
const autoSkipped=new Set()
const fields=[...common,...common,...calc].map(f=>[...f])
const steps=[[18,21],[0,1,2,3,6,7,8,4,5],[9,10,11,12,15,16,17,13,14],[19,20,22]]
const titles=["IVF procedure context","History of the oocyte contributor","History of the sperm contributor","Clarifications from genetic reports"]
const optional=new Set([4,5,13,14,22])
// Only simple factual questions require a selection; all have an explicit unknown option.
const requiredFacts=new Set([18,0,1,2,9,10,11]);
const unknownValue=i=>fields[i].length-1;
const prompts=[
 "Has this person received a diagnosis of Parkinson disease or a similar condition?",
 "Has this person's biological mother or father been diagnosed with Parkinson disease?",
 "Are there any other blood relatives diagnosed with Parkinson disease?",
 "If you know, at what age did the earliest symptoms begin in the youngest affected family member?",
 "If available, what result did the doctor communicate about an affected relative's genetic test?",
 "If you have the chromosome analysis (karyotype) result, what does the report say?",
 "Has this person had a DNA test for Parkinson disease? If you have the report, select the test type.",
 "If you have the genetic report, what gene name appears in it?",
 "What result is written in the genetic report? You do not need to interpret it."
]
for(let i=0;i<18;i++)fields[i][0]=prompts[i%9]
for(const b of [0,9]){
 fields[b].splice(1,4,"Yes, Parkinson disease confirmed by a neurologist","Another condition with similar symptoms (parkinsonian syndrome)","Currently undergoing medical assessment","Has no such known diagnosis")
 fields[b+1].splice(1,6,"Neither mother nor father (both histories are known)","Mother; father has no known diagnosis","Father; mother has no known diagnosis","Both","Mother; I do not know the father's history","Father; I do not know the mother's history")
 fields[b+2].splice(1,4,"I do not know of other affected relatives","Brothers, sisters or children","Grandparents, uncles or aunts (second-degree relatives)","Relatives in both categories")
 fields[b+4].splice(1,6,"The doctor confirmed a pathogenic or likely pathogenic genetic alteration","The doctor said the significance of the alteration was uncertain","No relevant alteration was identified","Result pending","The affected relative has not had genetic testing","There are no known affected relatives")
 fields[b+5].splice(1,4,"The report says the chromosome analysis is normal","The report mentions a chromosomal alteration","Result pending","The chromosome analysis has not been performed")
 fields[b+6].splice(1,7,"Test for a genetic alteration already known in the family","Single-gene test","Multigene test (genetic panel)","Extended DNA test (exome or genome)","Other test or commercial test without clinical confirmation","Testing ongoing","Has not had a DNA test for Parkinson disease")
 fields[b+8].splice(1,6,"The report explicitly states that one copy of the gene has a pathogenic or likely pathogenic alteration (heterozygous)","The report confirms that the tested familial genetic alteration was not found","The report mentions two alterations or the same alteration on both copies of the gene","The report says the significance of the alteration is uncertain","The report is negative without specifying whether the familial alteration was tested","Other result or I do not have the report")
}
fields[18][0]="Who provides the oocyte and spermatozoon used in IVF?"
fields[19][0]="Has the clinical geneticist confirmed that both genetic reports can be interpreted together?"
fields[19][1]="Yes, the doctor confirmed that both reports can be interpreted together"
fields[20][0]="Only if the doctor explicitly stated it: which of the following situations appears in the couple's genetic conclusion?"
fields[20].splice(1,6,"LRRK2 G2019S: the doctor confirmed the alteration in one person and its absence in the other","Other dominant LRRK2 alteration: confirmed in one person and excluded in the other","The doctor confirmed one pathogenic recessive alteration in the same gene in each person","Other situation or uncertain result","No documented genetic alteration","LRRK2 R1441G: confirmed in one person and excluded in the other")
fields[21][0]="Have you had or do you intend to have genetic testing of embryos?"
fields[21].splice(1,5,"Embryo selection has not yet occurred or testing for the familial genetic condition (PGT-M) has not been performed","A test result for the familial genetic condition (PGT-M) is available","PGT-M testing is ongoing or the result is unclear","Only chromosome number analysis (PGT-A) has been performed","We have not decided yet")
fields[22][0]="At what age of the future adult child would you like to view published data, if applicable?"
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
const refs=`<details><summary>Methodological references and bibliography</summary><p>The model assumes simple autosomal Mendelian inheritance, without mosaicism, additional variants, de novo mutations or embryo selection. Reported data require verification of original reports during genetic counselling.</p><p>${link('https://www.ncbi.nlm.nih.gov/books/NBK1223/',"GeneReviews · Monogenic forms of Parkinson disease")} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1208/','LRRK2')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1478/','PRKN')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK26472/','PINK1')}</p><p>${link('https://www.genome.gov/genetics-glossary/Karyotype',"NHGRI · Karyotype")} · ${link('https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/',"ASRM · Preimplantation genetic testing")} · ${link('https://doi.org/10.1093/brain/awae073',"Brain, 2024 · Table 3")}</p></details>`
function page(tag,title,body){
 app.innerHTML=`<div class="tag">${tag}</div><h1 tabindex="-1">${title}</h1>${body}`
 app.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)
 if($('zoom'))$('zoom').onclick=()=>{dialog.querySelector('img').replaceWith($('zoom').querySelector('img').cloneNode());dialog.showModal()}
}
const btn=(txt,id='next',c='primary')=>`<button id="${id}" class="${c}">${txt}</button>`
const branch=i=>i<9?"Oocyte source":"Sperm source"
const items=i=>[...fields[i].slice(1),"I do not know / do not have the information",omit]
const numb=x=>(Math.round(x*100+1e-9)/100).toFixed(2)
function field(i){
 return `<label for="q${i}">${fields[i][0]}${requiredFacts.has(i)?'':" <small>Optional — if you do not know, you may continue without answering.</small>"}</label><select autocomplete="off" id="q${i}"><option value="">Select an answer</option>${items(i).map((t,j)=>`<option value="${j}" ${v[i]===j?'selected':''}>${t}</option>`).join('')}</select>`
}
function clear(){v=[];autoSkipped.clear();demo=false;if(dialog.open)dialog.close();show(0)}
$('reset').onclick=clear
function show(n){
 stage=n
 if(!n){
 page(researchMode()?"NALIA EM · Scientific laboratory · Fictional data only":"NALIA EM · Pilot study · Preview","Family history of Parkinson disease in the context of in vitro fertilisation",`<article><div><p>The questionnaire documents neurological history in the two biological family branches and genetic investigations available before an in vitro fertilisation (IVF) procedure.</p><p>Answer a few questions about the procedure, family history and available tests. Additional questions appear only when relevant. Genetic knowledge or medical reports are not required to complete the questionnaire.</p><div class="notice"><b>Fictional-data testing version</b><p>Use an imaginary case. Responses remain temporarily in page memory and are cleared on reload. Participation in research using real data is disabled.</p></div><nav>${btn("Start questionnaire")}${btn("Open a demonstration report",'demo','')}</nav></div>${fig(0)}</article><p>The result describes transmission of genetic variants before embryo selection. For certain variants, published estimates of disease manifestation at different ages are also available. Their clinical applicability is assessed through genetic counselling.</p>${refs}`)
 $('next').onclick=()=>{demo=false;show(1)};$('demo').onclick=()=>{demo=true;autoSkipped.clear();v=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3];show(6)};return
 }
 if(n===6)return report()
 if(n===4&&!eligiblePair(v)){syncSkips();return report()}
 const ids=steps[n-1],isBranch=n===2||n===3,base=n===2?0:9
 const essential=ids.filter(i=>!optional.has(i)),extra=ids.filter(i=>optional.has(i))
 const lead=n===1?"Specify the IVF context. If information is unavailable, choose “I do not know”.":isBranch?"Answer only on the basis of known information. In the case of donation, describe the biological donor's history, if available.":"Answer only if you have the specialist's conclusion. You may leave all these fields blank and consult the available result."
 page("NALIA EM · Stage "+n+" of "+(n===4?4:3+(eligiblePair(v)?1:0)),titles[n-1],`<progress value="${n}" max="${n===4?4:3+(eligiblePair(v)?1:0)}" aria-label="Questionnaire stage"></progress><p>${lead}</p><small>Fictional data · Responses remain only on this page</small><article><div>${essential.map(fieldGroup).join('')}${extra.length?"<details id=\"optional-info\"><summary>Additional information (optional)</summary>"+extra.map(fieldGroup).join('')+'</details>':''}<p role="alert" id="err"></p><nav>${btn("Back",'back','')}${btn(n===4?"View result":n===3?"Continue to result":"Continue")}</nav></div>${fig(n===1?0:n===2?1:n===3?3:2)}</article><details><summary>Explanation of medical terms</summary><p>A molecular genetic test analyses DNA. A genetic variant is an alteration in DNA; its medical significance must be established in the specialist's report. Karyotyping examines chromosomes. If you do not have the report, choose “I do not know”.</p></details>`)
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
  for(const i of essential)if(requiredFacts.has(i)&&!autoSkipped.has(i)&&v[i]===undefined){$('err').textContent="Select an answer. If you do not know the information, choose “I do not know”.";$('q'+i).focus();return}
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
 if(!e.sourceKnown||e.affectedParents===2)return "Both groups are presented for context; no individual percentage is assigned.";
 if(e.mode==='parent-reference')return "The reported history makes comparison with first-degree relatives of affected individuals relevant; this is not an estimate for the child.";
 if(e.otherFamily)return "There are cases in the family, but the relationship and available information do not permit direct transfer of the values.";
 if(e.knownNoPD)return "No diagnosis has been reported in biological parents. The control group is a comparative reference, not confirmation of absence of risk.";
 return "The history is incomplete. Neither group can automatically be assigned to the child.";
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
 const study=link('https://pubmed.ncbi.nlm.nih.gov/8710070/',"Community study, 1996 (PMID 8710070)");
 const taiwan=link('https://pubmed.ncbi.nlm.nih.gov/29881310/',"Taiwan population cohort, 2018 (PMID 29881310)");
 if(e.mode==='molecular'){
  if(e.transmissionOnly)return "<div class=\"tag\">Molecular evidence · Transmission</div><h2>Transmission of the familial variant</h2><p>An individual clinical estimate for the offspring is unavailable. You chose to consult only genetic transmission; age-specific manifestation projections are not displayed.</p>";
  const selected=e.selectedIndex===null?null:e.values[e.selectedIndex];
  return "<div class=\"tag\">Molecular evidence · Exploratory projection</div><h2>"+(selected?"Cohort projection by age "+selected.age+" years":"Age-specific cohort projections")+"</h2><p><b>An individual clinical estimate for the offspring is unavailable.</b></p>"+(selected?'<div class="value">'+numb(selected.projection)+'%</div>':"<p>You did not specify an age; the published reference points are presented without arbitrarily selecting a horizon.</p>")+"<p><b>Exploratory mathematical scenario before embryo selection; it does not represent the child's personal risk.</b></p><p>In the reported scenario, the probability of inheriting the LRRK2 G2019S variant is 50%. The model combines estimated cumulative incidence in the published cohort for carriers and non-carriers. It is not a validated clinical prediction for the child.</p><div id=\"public-curve\"></div><details><summary>Values and calculation method</summary><table><thead><tr><th>Age</th><th>Carriers (95% CI)</th><th>Non-carriers (95% CI)</th><th>Theoretical projection</th></tr></thead><tbody>"+e.values.map(x=>'<tr><td>'+x.age+" years</td><td>"+numb(x.carrier)+'% ('+x.carrierCI.map(numb).join('–')+'%)</td><td>'+numb(x.noncarrier)+'% ('+x.noncarrierCI.map(numb).join('–')+'%)</td><td>'+numb(x.projection)+'%</td></tr>').join('')+"</tbody></table><p>Formula: 0.5 × incidence in carriers + 0.5 × incidence in non-carriers. Values come from the study's Weibull AFT model at mean covariate values; the non-carrier group is not a universal estimate for the general population. Transferability from the adult cohort to the future offspring has not been validated. Polygenic and environmental factors, embryo selection and medical developments may alter risk. An individual confidence interval is not calculated from the limits of the two estimates.</p></details><p>Source: "+link('https://doi.org/10.1093/brain/awae073',"Brain, 2024 · Table 3")+'.</p>';
 }
 if(e.transmissionOnly)return "<div class=\"tag\">Genetic transmission</div><h2>Transmission of the familial variant</h2><p>You chose genetic transmission only. Disease manifestation reference points are not displayed.</p>";
 const explanation=referenceContext(e);
 const cohortStudy=link('https://pmc.ncbi.nlm.nih.gov/articles/PMC2836931/',"Kin-cohort study · PMC2836931");
 return "<div class=\"tag\">Epidemiological evidence · Group reference points</div><h2>Probability of Parkinson disease occurrence in published studies</h2>"+
 "<p>Observed cumulative incidence by age "+familyReference.age+" years:</p><div class=\"metric\" id=\"population-benchmark\"><div><small>First-degree relatives of people with Parkinson disease</small><b>"+familyReference.affected+"%</b>by age 75</div><div><small>First-degree relatives of the control group</small><b>"+familyReference.controls+"%</b>by age 75</div></div>"+
 "<p><b>Group reference points, not the future child's personal percentage.</b> "+explanation+' '+study+'.</p>'+
 "<h3>How does cumulative probability vary with age?</h3><p>Comparison from another study, between relatives of people with Parkinson disease (early-onset-enriched sample) and relatives of the control group. This is not an IVF cohort.</p><div id=\"epidemiology-curve\"></div>"+
 "<details><summary>Published values and statistical uncertainty</summary><table><thead><tr><th>Age</th><th>Relatives of cases (95% CI)</th><th>Relatives of controls (95% CI)</th></tr></thead><tbody>"+familyAgeReference.map(r=>'<tr><td>'+r.age+" years</td><td>"+numb(r.affected)+'% ('+r.affectedCI.map(numb).join('–')+'%)</td><td>'+numb(r.controls)+'% ('+r.controlsCI.map(numb).join('–')+'%)</td></tr>').join('')+"</tbody></table><p>Values from the two studies are presented separately; they are not averaged, multiplied or extrapolated to offspring.</p></details><p>Chart source: "+cohortStudy+'.</p>'+
 (e.mode==='parent-reference'?"<p>In another population, offspring of affected individuals had a relative risk of <b>1.86</b> (95% CI 1.63–2.11). This is not a percentage. "+taiwan+'.</p>':'')+
 "<p class=\"small\"><b>Individual estimate unavailable.</b> The data do not permit a validated personal clinical prognosis; IVF is not assigned an invented risk coefficient.</p>"+
 (e.postSelection?"<p>For embryo testing or selection, the laboratory report takes precedence; the reference points do not describe the selected embryo.</p>":'');

}
function report(){
 syncSkips();for(let j=0;j<23;j++)if(!Number.isInteger(v[j]))v[j]=fields[j].length;
 const m=model(v),e=publicEvidence(v,m);
 const notes=m.notes.length?m.notes.map(t=>'<p>'+t+'</p>').join(''):"<p>There are no other affirmative findings in the available responses.</p>";
 const image=(src,cap,credit,url,license,licenseURL)=>'<figure style="position:static;width:100%;margin:0"><img src="'+src+'" alt="'+cap+'"><figcaption>'+cap+'<br>'+link(url,credit)+' · '+(licenseURL?link(licenseURL,license):license)+'</figcaption></figure>';
 page(demo?"NALIA EM · Prefilled fictional case":"NALIA EM · Integrative report · Pilot study","Genetic simulation and cohort references — Parkinson disease",`<p class="notice"><b>Demonstration report for a fictional case.</b> This is not an individual clinical estimate, diagnosis, prognosis or recommendation concerning IVF or embryo selection.</p><div id="dash" class="plot">${publicEvidenceHTML(e)}</div>
 <div class="card"><h2>Genetic transmission</h2><p>${m.prob&&e.sourceKnown?'<strong>'+m.prob+'%</strong> — '+(m.prob===50?"probability of transmission of the familial variant":"probability of a biallelic genotype")+" before embryo selection.":"An individual genetic probability cannot be established from the available data."}</p><p>Transmission of a variant does not automatically mean onset of disease. An unknown result does not mean zero risk.</p></div>
 <div class="plot"><h2>Pedigree</h2>${pedigree()}<p class="small">Filled symbols indicate a reported diagnosis; symbols with ? indicate unknown status. The diamond represents hypothetical offspring.</p></div>
 <div class="card"><h2>Family history and investigations</h2>${notes}<p>A medical genetics specialist can clarify molecular results and their implications before a reproductive decision.</p></div>
 <div class="card"><h2>IVF context</h2><p>PGT-M investigates specific monogenic variants; PGT-A assesses chromosome number. Neither excludes all causes of Parkinson disease.</p><p>${["The above assessment precedes embryo selection; it does not describe a selected embryo.","An available PGT-M result was reported. Only the laboratory report can establish which variant was investigated and the result for the embryo.","PGT-M is ongoing or inconclusive. A negative result is not assumed.","Selection by PGT-A was reported. This does not establish the status of the familial monogenic variant.","The embryo testing status has not been established."][v[21]]||"Embryo testing status is unknown."}</p><div class="tiles">${image('assets/ivf-v3/zygote.png',"Human zygote, day 1, with two pronuclei.",credits[1][0],credits[1][1],"Licence",credits[1][2])}${image('assets/ivf-v3/blastocyst.jpg',"Human blastocyst, day 5.",'Ekem / RWJMS IVF Program','https://commons.wikimedia.org/wiki/File:Blastocyst%2C_day_5.JPG',"Public domain",'')}</div><p class="small">Independent educational micrographs; they do not represent the couple's embryo.</p></div>
 <details><summary>Responses and omitted information</summary>${fields.map((f,i)=>'<p><b>'+f[0]+'</b><br>'+ (i<18?branch(i)+' · ':'')+(autoSkipped.has(i)?"Automatically omitted":items(i)[v[i]]||"Unknown")+'</p>').join('')}</details>
 ${refs}<p class="notice">Research version with fictional data. This is not a validated clinical device and cannot independently support decisions about embryo selection.</p>
 <nav>${btn("Print report or save as PDF",'paper','')}${btn("Review responses",'edit','')}${btn("Finish and clear session",'end')}</nav>
 ${researchMode()?"<details><summary>Scientific laboratory — research only</summary><p>Parameters are synthetic, do not represent a couple's risk and do not alter the report.</p>"+btn("Open scientific laboratory",'specialist','')+'</details>':''}`);
 if(e.mode==='molecular'&&!e.transmissionOnly)$('public-curve').innerHTML=line([[burg,e.values.map(x=>x.projection)],[ochre,e.values.map(x=>x.carrier)],[teal,e.values.map(x=>x.noncarrier)]],e.values.map(x=>x.age),e.selectedIndex,60)+'<div class="keys"><span style="--ink:'+burg+"\">NALIA EM theoretical projection</span><span style=\"--ink:"+ochre+"\">Carriers in the cohort</span><span style=\"--ink:"+teal+"\">Non-carriers in the cohort</span></div><p class=\"small\">Horizontal axis: age in years. Segments connect only published reference points, without validated interpolation.</p>";
 if($('epidemiology-curve'))$('epidemiology-curve').innerHTML=line([[burg,familyAgeReference.map(r=>r.affected)],[teal,familyAgeReference.map(r=>r.controls)]],familyAgeReference.map(r=>r.age),null,8)+'<div class="keys"><span style="--ink:'+burg+"\">Relatives of cases</span><span style=\"--ink:"+teal+"\">Relatives of controls</span></div><p class=\"small\">Age in years. Lines connect only the two published reference points; they do not represent a continuous prediction between them. Confidence intervals are in the table.</p>";
 $('paper').onclick=()=>window.print();$('edit').onclick=()=>show(1);$('end').onclick=clear;if(researchMode()&&$('specialist'))$('specialist').onclick=()=>specialistReport();
}

function specialistReport(){
 if(!researchMode())return report();
 syncSkips();for(let j=0;j<23;j++)if(!Number.isInteger(v[j]))v[j]=fields[j].length
 const m=model(v)
 let genetic=m.prob?`<div class="value">${m.prob}%</div>${m.prob===50?"<p>Probability that an embryo inherits the familial variant <i>LRRK2</i>. In the reported configuration, one person is heterozygous and the variant is absent in the other. One of the two gene copies carries the variant.</p>":`<p>Probability that an embryo inherits two altered copies of the gene <i>${m.gene}</i>, one from each person. Independent transmission gives ½ × ½ = ¼. In the same model, 50% of embryos would inherit one altered copy and 25% neither familial variant.</p>`}<p>The calculation applies to each embryo before selection. The probability of live birth after an IVF cycle is a distinct outcome.</p>`:"<p><b>The strict calculation requires clarification; consult the adaptive results above.</b> Insufficient or inconsistent data do not equate to zero risk.</p><h3>Conditional Mendelian scenarios (before selection)</h3><p><b>50%</b> — transmission of an autosomal dominant variant if one contributor is heterozygous and the other a non-carrier.</p><p><b>25%</b> — biallelic genotype if both contributors are heterozygous for pathogenic recessive variants in the same gene.</p><p>These percentages are distinct theoretical scenarios, not individual estimates or confidence interval limits. For additional conditional probabilities, use the Bayesian module in the report.</p><ul>"+m.reasons.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
 page(demo?"Prefilled fictional case · Simulation":"Probability calculator · Simulation","Genetic transmission and clinical manifestation",`<div id="dash"></div><div class="card"><h2>Transmission before embryo selection</h2>${genetic}</div><div class="notice"><b>The individual probability of developing Parkinson disease remains undetermined.</b> Inheritance of a variant and disease onset are distinct events. A personal prognosis requires additional clinical evidence and a model validated for the target population.</div><div id="experiments"></div>${m.prob?"<h2>Molecular context · "+m.gene+'</h2>'+fig(m.gene==='LRRK2'?2:4):"<h2>Reproductive context · ICSI</h2>"+fig(0)}<h2>Family history and investigations</h2><p>History, age at onset and cytogenetic results guide specialist assessment. They are described separately without arbitrary numerical weights.</p>${m.notes.map(t=>'<p>'+t+'</p>').join('')}<details><summary>Review responses and omitted fields</summary>${fields.map((f,i)=>`<p><b>${i+1} · ${i<18?branch(i):"IVF"}</b><br>${f[0]}<br><i>${skipValue(i,v)!==null?"Automatically omitted":items(i)[v[i]]}</i></p>`).join('')}</details>${refs}<nav>${btn("Review calculator",'rev','')}${btn("Review questionnaire",'edit','')}${btn("Finish and clear session",'end')}</nav>`)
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
 const summary=document.createElement('summary');summary.textContent="Scientific details and simulation laboratory (optional)";advanced.append(summary);
 const intro=document.createElement('p');intro.textContent="Section for specialists and researchers. Hypothetical parameters do not alter the questionnaire's result and are not individual clinical estimates.";advanced.append(intro);
 const publicResult=document.createElement('div');publicResult.className='card';
 const rows=adaptiveScenarios(v),facts=rows.flatMap(r=>[r.a,r.b].map((x,i)=>x.known?'<p><b>'+r.gene+' · '+["Oocyte source","Sperm source"][i]+'</b>: '+x.why+'. '+(x.p[0]===.5?"Transmission of the variant reported for this person: 50%, before selection.":"The tested familial variant is reported absent.")+'</p>':'').filter(Boolean))
 publicResult.innerHTML="<h2>What can be established from the available information?</h2>"+(facts.length?facts.join(''):"<p>Family history can guide genetic assessment, but without a sufficient molecular result, an individual transmission probability cannot be calculated.</p>")+"<p>Unknown information is not considered a negative result. Absence of calculation does not mean absence of risk.</p>";
 $('dash').after(publicResult);
 const detailSections=[...app.querySelectorAll('section.plot')];detailSections.forEach(section=>advanced.append(section));
 const print=$('paper');if(print)app.querySelector('nav:last-child')?.prepend(print);
 advanced.append($('experiments'));
 const review=document.createElement('a');review.href='./nalia-calculator-expert-review-en.html';review.textContent="Independent assessment (specialists)";advanced.append(review);
 const mainCard=[...app.children].find(el=>el.classList.contains('card')&&el.querySelector('h2')?.textContent==="Transmission before embryo selection");
 if(mainCard&&!m.prob){
  const h3=mainCard.querySelector('h3');
  if(h3){const details=document.createElement('details'),sum=document.createElement('summary');sum.textContent="Why is calculation unavailable? Theoretical scenarios";details.append(sum);h3.before(details);while(details.nextSibling)details.append(details.nextSibling)}
  const p=mainCard.querySelector('p');if(p)p.textContent="Transmission probability cannot be determined from the available information. This does not equate to zero risk."
 }
 app.querySelector('nav:last-child')?.before(advanced);
 if(!advanced.isConnected)app.append(advanced);
 $('rev').textContent="Review IVF context";$('rev').onclick=()=>show(1);$('edit').onclick=()=>show(2);$('end').onclick=clear
 const back=document.createElement('button');back.textContent="Back to couple's report";back.onclick=()=>report();app.querySelector('h1').after(back);app.querySelector('h1').textContent="Scientific laboratory · Experimental scenarios";
}

function bounds(a,b){const pairs=a.flatMap(x=>b.map(y=>[(1-x)*(1-y),x*(1-y)+(1-x)*y,x*y,1-(1-x)*(1-y)]));return [0,1,2,3].map(i=>[Math.min(...pairs.map(r=>r[i])),Math.max(...pairs.map(r=>r[i]))])}

function inferBranch(v,i,g){
 const test=v[i+6],gene=v[i+7],result=v[i+8],family=v[i+4],parent=v[i+1];
 if(test<4&&gene===g&&result===0)return {p:[.5,.5],why:"Reported heterozygosity",known:true};
 // A negative result is specific to the tested variant, not the entire gene.
 if(test<4&&gene===g&&result===1)return {p:[0,0],why:"Tested familial variant absent",known:true};
 return {p:[0,1],why:family===0?"Variant reported in a relative; identity and segregation require clarification":parent>0&&parent<6?"Parental history; genotype not demonstrated":"Unknown genotype",known:false};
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
 const fmt=n=>(100*n).toLocaleString("en-GB",{maximumFractionDigits:2})+'%', rows=adaptiveScenarios(v);
 const section=document.createElement('section');section.className='plot';
 const branchSummary=[0,9].map((i,j)=>{
 const facts=[v[i]===0?"reported Parkinson diagnosis":null,v[i+1]>0&&v[i+1]<6?"parental history":null,v[i+2]>0&&v[i+2]<4?"other affected relatives":null,v[i+3]<3?"onset before age 50":null,v[i+4]===0?"pathogenic variant reported in a relative":null].filter(Boolean);
 return '<p><b>'+["Oocyte","Spermatozoon"][j]+':</b> '+(facts.join('; ')||"no available affirmative family indicator")+'.</p>'
 }).join('');
 section.innerHTML="<div class=\"tag\">NALIA EM · Adaptive inference v3</div><h2>Results based on available evidence</h2>"+branchSummary+
 "<p>Each reported variant is calculated separately. Absence of one report does not negate genetic information from the other report.</p>"+
 (rows.length?rows.map(r=>'<div class="card"><h3>'+r.gene+'</h3>'+[r.a,r.b].map((x,i)=>'<p>'+["Oocyte","Spermatozoon"][i]+': '+x.why+' · '+(x.known?'<b>'+fmt(x.p[0])+"</b> transmission of the reported variant":"undetermined status")+'</p>').join('')+(r.compatible?"<p>Distribution before selection: "+["0 copies","1 copy","2 copies"].map((l,i)=>l+' <b>'+fmt(r.range[i][0])+'</b>').join(' · ')+'</p>':"<p>Variant identity across reports has not been confirmed; results are not automatically combined.</p>")+'</div>').join(''):"<p>No individual variant is sufficiently confirmed for a specific genetic estimate. The scenarios below remain available automatically.</p>")+
 "<h3>Sensitivity scenarios for missing data</h3><p>Carrier probabilities of 0%, 10%, 50%, 100% are synthetic assumptions, not clinical frequencies. A single autosomal variant, heterozygosity in carriers and no de novo mutations are assumed. For different reports, the same target variant must be confirmed.</p><label for=\"scenario-gene\">Hypothetically analysed variant</label><select id=\"scenario-gene\">"+['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'].map(g=>'<option>'+g+'</option>').join('')+"</select><label for=\"scenario-a\">Hypothetical probability of heterozygosity of the oocyte contributor (%)</label><input id=\"scenario-a\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"scenario-b\">Hypothetical probability of heterozygosity of the sperm contributor (%)</label><input id=\"scenario-b\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><div id=\"scenario-table\" aria-live=\"polite\"></div><output id=\"scenario-point\" aria-live=\"polite\"></output><p>History without variant confirmation is not assigned invented weights. Clinical Bayesian updating requires validated frequencies and likelihoods for gene, variant and population.</p>";
 $('dash').after(section);
 const sel=$('scenario-gene'),a=$('scenario-a'),b=$('scenario-b');
 if(rows.length)sel.selectedIndex=rows[0].g;
 function paint(){
 const g=sel.selectedIndex,r=rows.find(x=>x.g===g),rec=[1,2,6].includes(g);
 // Only a documented compatible configuration can lock both branches to one target.
 const fixedA=r&&r.compatible?r.a.p[0]:null,fixedB=r&&r.compatible?r.b.p[0]:null;
 const A=fixedA===null?[0,.05,.25,.5]:[fixedA],B=fixedB===null?[0,.05,.25,.5]:[fixedB];
 const table=A.flatMap(x=>B.map(y=>{const z=bounds([x],[y]);return '<tr><td>'+fmt(2*x)+'</td><td>'+fmt(2*y)+'</td><td>'+fmt(z[rec?2:3][0])+'</td></tr>'})).join('');
 $('scenario-table').innerHTML="<table><thead><tr><th>Carrier — oocyte source</th><th>Carrier — sperm source</th><th>"+ (rec?"Two target alleles":"At least one target allele")+'</th></tr></thead><tbody>'+table+'</tbody></table>';
 if(a.value===''||b.value===''||!a.checkValidity()||!b.checkValidity()){$('scenario-point').textContent="Enter two hypothetical probabilities for a specific scenario.";return}
 const x=+a.value/200,y=+b.value/200,z=bounds([x],[y]);$('scenario-point').innerHTML="<p><b>Synthetic scenario: "+fmt(z[rec?2:3][0])+"</b>. 0 / 1 / 2 copies: "+z.slice(0,3).map(t=>fmt(t[0])).join(' / ')+'</p>';
 }
 function reset(){const r=rows.find(x=>x.g===sel.selectedIndex);a.value=r&&r.a.known?200*r.a.p[0]:'';b.value=r&&r.b.known?200*r.b.p[0]:'';paint()}
 sel.onchange=reset;a.oninput=b.oninput=paint;reset();
}

/* Exact single-variant pedigree inference. All priors and test likelihoods below are explicit
   synthetic scenario parameters, not estimated from the Parkinson questionnaire. */
function pedigreePosterior(q,observations){
 if(!Number.isFinite(q)||q<0||q>1)throw Error("Invalid allele frequency");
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
 section.innerHTML="<div class=\"tag\">NALIA EM · Bayesian laboratory v4</div><h2>Pedigree inference and PGT-M</h2><p>Research simulation for the same autosomal variant in both branches. The model marginalises unknown genotypes of grandparents and contributors. Clinical history alone does not identify a variant. Allele frequency and test parameters are explicit assumptions, not clinical estimates.</p><label for=\"bp-gene\">Gene</label><select id=\"bp-gene\">"+names.map(g=>'<option>'+g+'</option>').join('')+"</select><label for=\"bp-q\">Hypothetical founder allele frequency (%)</label><input id=\"bp-q\" type=\"number\" min=\"0\" max=\"100\" step=\"any\" value=\"1\"><small>The initial value of 1% is demonstrative only.</small><div class=\"tiles\">"+[0,1].map((j)=>'<fieldset><legend>'+["Oocyte branch","Sperm branch"][j]+'</legend>'+["Biological father","Biological mother",'Contributor'].map((l,k)=>'<label for="bp-'+j+'-'+k+'">'+l+'</label><select id="bp-'+j+'-'+k+"\"><option value=\"\">Unknown / unconfirmed</option><option value=\"0\">0 copies of the target variant</option><option value=\"1\">1 confirmed copy</option><option value=\"2\">2 copies confirmed</option></select>").join('')+'</fieldset>').join('')+"</div><p id=\"bp-context\"></p><label for=\"bp-se\">Hypothetical PGT-M sensitivity (%)</label><input id=\"bp-se\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"bp-sp\">Hypothetical PGT-M specificity (%)</label><input id=\"bp-sp\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><div id=\"bp-result\" aria-live=\"polite\"></div><p class=\"small\">Methodology: <a href=\"https://pmc.ncbi.nlm.nih.gov/articles/PMC2274007/\" target=\"_blank\" rel=\"noopener\">BayesMendel</a> · <a href=\"https://pmc.ncbi.nlm.nih.gov/articles/PMC1867463/\" target=\"_blank\" rel=\"noopener\">Bayesian risk assessment</a> · <a href=\"https://www.ncbi.nlm.nih.gov/books/NBK1223/\" target=\"_blank\" rel=\"noopener\">GeneReviews</a>. Independent implementation, without coefficients imported from oncology.</p>";
 $('experiments').before(section);
 const gene=$('bp-gene'),q=$('bp-q'),se=$('bp-se'),sp=$('bp-sp'),result=$('bp-result'),fmt=x=>(100*x).toLocaleString("en-GB",{maximumFractionDigits:4})+'%';
 const rows=adaptiveScenarios(v);if(rows.length)gene.selectedIndex=rows[0].g;
 function reset(){
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)$('bp-'+j+'-'+k).value='';
 const r=rows.find(x=>x.g===gene.selectedIndex);
 if(r&&r.compatible){$('bp-0-2').value=String(2*r.a.p[0]);$('bp-1-2').value=String(2*r.b.p[0]);}
 $('bp-context').textContent=r&&r.compatible?"Compatible genotypes were taken from the questionnaire.":"Explicitly confirm genotypes for the same variant; the questionnaire does not demonstrate molecular compatibility.";
 paint();
 }
 const read=j=>[0,1,2].map(k=>{const val=$('bp-'+j+'-'+k).value;return val===''?[1,1,1]:[0,1,2].map(i=>i===+val?1:0)});
 function paint(){
 if(q.value===''||!q.checkValidity()){result.textContent="Enter a valid allele frequency.";return}
 const a=pedigreePosterior(+q.value/100,read(0)),b=pedigreePosterior(+q.value/100,read(1));
 if(!a||!b){result.textContent="Assumptions and genotypes are incompatible; review inputs.";return}
 const d=predictiveCross(a,b),rec=[1,2,6].includes(gene.selectedIndex),target=rec?d[2]:d[1]+d[2];
 let html="<h3>Conditional scenario result</h3><table><thead><tr><th>Variant copies</th><th>Oocyte: contributor</th><th>Sperm: contributor</th><th>Offspring</th></tr></thead><tbody>"+d.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(a[i])+'</td><td>'+fmt(b[i])+'</td><td>'+fmt(x)+'</td></tr>').join('')+'</tbody></table><p><b>'+fmt(target)+'</b> · '+(rec?"two copies":"at least one copy")+" before selection. It does not represent overall clinical risk of Parkinson disease.</p>";
 const p=+q.value/100,grid=[p/10,p,Math.min(1,p*10)];
 html+="<h3>Sensitivity to allele frequency</h3><table><tr><th>Hypothetical frequency</th><th>Target genetic category</th></tr>"+grid.map(z=>{const aa=pedigreePosterior(z,read(0)),bb=pedigreePosterior(z,read(1));if(!aa||!bb)return '<tr><td>'+fmt(z)+"</td><td>Incompatible</td></tr>";const t=predictiveCross(aa,bb);return '<tr><td>'+fmt(z)+'</td><td>'+fmt(rec?t[2]:t[1]+t[2])+'</td></tr>'}).join('')+'</table>';
 if(se.value!==''&&sp.value!==''&&se.checkValidity()&&sp.checkValidity()){const x=conditionalNegative(target,+se.value/100,+sp.value/100);html+="<h3>PGT-M: binary scenario after a negative result</h3><p>Residual probability of the target category: <b>"+(x===null?"undetermined":fmt(x))+"</b>. Parameters are hypothetical; the laboratory report takes precedence.</p>"}
 result.innerHTML=html;
 }
 gene.onchange=reset;section.querySelectorAll('input,select').forEach(e=>{if(e!==gene)e.addEventListener('input',paint)});reset();
}


function cohortProjection(p,row){
 if(!Number.isFinite(p)||p<0||p>1||!row||row.length!==6)return null;
 return [p*row[0]+(1-p)*row[3],p*row[1]+(1-p)*row[4],p*row[2]+(1-p)*row[5]];
}

const naliaGeneLibrary=Object.freeze([
 ...['LRRK2','SNCA','VPS35','RAB32'].map(g=>({g,mode:'AD',limit:g==='RAB32'?"p.Ser71Arg; reduced penetrance":"Variant-specific interpretation"})),
 ...['PRKN','PINK1','PARK7','ATP13A2','DNAJC6','FBXO7','PLA2G6','SYNJ1','VPS13C'].map(g=>({g,mode:'AR',limit:"Biallelic confirmation and molecular phase"})),
 {g:'RAB39B',mode:'XL',limit:"Requires a separate X-linked model"},
 {g:'GBA1',mode:"Susceptibility",limit:"Penetrance dependent on variant and cohort"}
]);
function referenceFor(v,r){
 if(!r||!r.compatible||r.g!==0)return null;
 if(v[20]===0)return {variant:'LRRK2 G2019S',source:'https://doi.org/10.1093/brain/awae073',type:'mix',ages:[40,50,60,70,80],rows:cohort};
 if(v[20]===5)return {variant:'LRRK2 R1441G',source:'https://pubmed.ncbi.nlm.nih.gov/20721916/',type:'carrier',ages:[65,80],rows:[12.5,83.4]};
 return null;
}
function integratedReference(){
 const rows=adaptiveScenarios(v),r=rows.find(x=>x.g===0&&x.compatible),section=document.createElement('section');section.className='plot';
 const fmt=x=>x.toLocaleString("en-GB",{maximumFractionDigits:2})+'%';
 const ref=referenceFor(v,r),age=v[22]<5?40+10*v[22]:null;
 let html="<div class=\"tag\">NALIA EM · Integration v6</div><h2>Integrated questionnaire result</h2>";
 if(ref){
 const p=r.range[3][0];html+="<p>Transmission "+ref.variant+" before selection: <b>"+fmt(100*p)+'</b>.</p>';
 if(ref.type==='mix'){
 html+="<p>Exploratory cohort projection assuming transferability of published incidences to the hypothetical offspring. Not an individual prognosis.</p><table><thead><tr><th>Age</th><th>Conditional projection</th><th>Weighted limits</th></tr></thead><tbody>"+ref.rows.map((row,i)=>{const a=cohortProjection(p,row);return '<tr><td>'+ref.ages[i]+(age===ref.ages[i]?" (selected)":'')+'</td><td><b>'+fmt(a[0])+'</b></td><td>'+fmt(a[1])+' – '+fmt(a[2])+'</td></tr>'}).join('')+"</tbody></table><p>Weighted limits are not individual confidence intervals.</p>";
 }else{
 html+="<p>Penetrance estimates in carriers from Basque families; comparable non-carrier data are not available here. Only the conditional component P(carrier) × P(disease | carrier) is displayed, not total risk.</p><table><tr><th>Age</th><th>Carrier penetrance</th><th>Conditional component</th></tr>"+ref.rows.map((x,i)=>'<tr><td>'+ref.ages[i]+'</td><td>'+fmt(x)+'</td><td>'+fmt(p*x)+'</td></tr>').join('')+'</table>';
 }
 html+="<p>Source: <a href=\""+ref.source+'" target="_blank" rel="noopener">'+ref.variant+'</a>.</p>';
 if(v[21]!==0)html+="<p>Estimates precede embryo selection; they do not describe the embryo selected by PGT.</p>";
 }else html+="<p>No empirical curve is eligible for the reported configuration. Partial genetic results and Bayesian scenarios remain available; an artificial clinical risk is not assigned.</p>";
 html+="<details><summary>Reference library — 15 genes</summary><p>Catalogue of genetic mechanisms, not a database of clinically classified variants. Only variants with eligible numerical evidence activate projections. <a href=\"https://www.ncbi.nlm.nih.gov/books/NBK1223/\" target=\"_blank\" rel=\"noopener\">GeneReviews</a>.</p><table><tr><th>Gene</th><th>Model</th><th>Limitation</th></tr>"+naliaGeneLibrary.map(x=>'<tr><td>'+x.g+'</td><td>'+x.mode+'</td><td>'+x.limit+'</td></tr>').join('')+'</table></details>';
 html+="<details><summary>Traceability of the 23 responses</summary><table><tr><th>Item</th><th>Role in the model</th><th>Response</th></tr>"+fields.map((f,i)=>{const role=i<18?["Descriptive phenotype","Descriptive pedigree","Descriptive pedigree","Descriptive onset","Unquantified family evidence","Separate cytogenetics","Molecular eligibility","Gene selection","Conditional transmission"][i%9]:["Biological source","Report compatibility","Variant selection","Pre/post-selection context","Consultation horizon"][i-18];return '<tr><td>'+(i+1)+'</td><td>'+role+'</td><td>'+ (skipValue(i,v)!==null?"Automatically omitted":items(i)[v[i]]||"Unknown")+'</td></tr>'}).join('')+"</table></details><p>Research version: calibration and external validation not performed.</p>";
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
 const fmt=p=>p.toLocaleString("en-GB",{maximumFractionDigits:4})+'%';
 const palette=['#873953','#376e9a','#43866f','#b87637'];
 const ages=[...new Set(pts.map(p=>p[0]))].sort((a,b)=>a-b);
 return '<figure style="position:static;background:#fff;padding:12px"><svg viewBox="0 0 '+W+' '+H+"\" style=\"width:100%;height:auto\" role=\"img\" aria-label=\"Published age-specific estimates, percentages\">"+Array.from({length:5},(_,i)=>{let p=top*i/4;return '<path d="M'+L+' '+y(p)+'H'+(W-R)+'" stroke="#e4dadd"/><text x="'+(L-7)+'" y="'+(y(p)+4)+'" text-anchor="end" font-size="12">'+fmt(p)+'</text>'}).join('')+ages.map(a=>'<text x="'+x(a)+'" y="'+(H-B+19)+'" text-anchor="middle" font-size="12">'+a+'</text>').join('')+'<text x="'+(W/2)+'" y="'+(H-9)+"\" text-anchor=\"middle\" font-size=\"13\">Age (years)</text>"+series.map((r,i)=>{const c=palette[i%palette.length];return '<polyline fill="none" stroke="'+c+'" stroke-width="2.5" points="'+r.points.map(p=>x(p[0])+','+y(p[1])).join(' ')+'"/>'+r.points.map(p=>'<g>'+ (p[2]==null?'':'<path d="M'+x(p[0])+' '+y(p[2])+'V'+y(p[3])+'" stroke="'+c+'" opacity=".65"/>')+'<circle cx="'+x(p[0])+'" cy="'+y(p[1])+'" r="5" fill="'+c+'" tabindex="0" aria-label="'+r.variant+', '+p[0]+" years: "+fmt(p[1])+'"><title>'+r.variant+' · '+p[0]+" years · "+fmt(p[1])+(p[2]==null?'':" · limits "+fmt(p[2])+' – '+fmt(p[3]))+'</title></circle></g>').join('')}).join('')+'</svg><figcaption>'+series.map((r,i)=>'<span style="display:inline-block;margin:4px 12px;color:'+palette[i%palette.length]+'">● '+r.variant+'</span>').join('')+"<br>Segments connect only reported reference points; they do not constitute validated interpolation.</figcaption></figure>";
}
function penetranceLibrary(){
 const section=document.createElement('section');section.className='plot';
 const genes=['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'];
 section.innerHTML="<div class=\"tag\">NALIA EM · Penetrance v8</div><h2>Numerical reference library</h2><p>Series are separated by variant, method and cohort. They do not represent individual predictions.</p><div class=\"tiles\">"+[0,9].map((j,i)=>'<div><label for="pen-variant-'+i+"\">Reported molecular variant – "+(i?"sperm":"oocyte")+'</label><input id="pen-variant-'+i+"\" type=\"text\" autocomplete=\"off\" placeholder=\"e.g. G2019S or p.Gly2019Ser\"><small>Gene from questionnaire: "+(genes[v[j+7]]||"unspecified")+". Enter only a variant from the fictional scenario.</small></div>").join('')+"</div><div id=\"pen-match\" aria-live=\"polite\"></div><label for=\"pen-reg\">Bibliographic series</label><select id=\"pen-reg\"><option value=\"\">Select a reference series</option>"+penetranceRegistryV7.map((r,i)=>'<option value="'+i+'">'+r.gene+' '+r.variant+' — '+r.cohort+'</option>').join('')+"</select><div id=\"pen-reg-result\"></div><h3>GBA1 comparison – same method and population</h3><div id=\"pen-comparison\"></div>";
 $('experiments').before(section);
 const sel=$('pen-reg'),out=$('pen-reg-result'),fmt=x=>x==null?'—':x.toLocaleString("en-GB",{maximumFractionDigits:4})+'%';
 const fields2=[$('pen-variant-0'),$('pen-variant-1')];
 const r=adaptiveScenarios(v).find(x=>x.g===0&&x.compatible);
 if(r&&[0,5].includes(v[20]))fields2.forEach((f,i)=>{if((i?r.b:r.a).p[0]===.5)f.value=v[20]===0?'G2019S':'R1441G'});
 function paint(){if(sel.value===''){out.innerHTML="<p>No series selected. An unknown variant is not automatically assumed.</p>";return}const r=penetranceRegistryV7[+sel.value];out.innerHTML='<p>'+r.cohort+'</p>'+penGraph([r])+"<table><thead><tr><th>Age</th><th>Estimate</th><th>Registry limits</th></tr></thead><tbody>"+r.points.map(([age,p,l,u])=>'<tr><td>'+age+'</td><td>'+fmt(p)+'</td><td>'+(l==null?"Unavailable":fmt(l)+' – '+fmt(u))+'</td></tr>').join('')+'</tbody></table><p><a href="'+r.source+"\" target=\"_blank\" rel=\"noopener\">Bibliographic source</a></p>"}
 function match(){const hits=fields2.map((f,i)=>registryMatches(genes[v[i*9+7]],f.value));const all=[...new Set(hits.flat())];$('pen-match').textContent=hits.map((h,i)=>(i?"Spermatozoon":"Oocyte")+': '+(h.length?h.length+" series identified; consult the relevant cohort": "variant unspecified or absent from registry")).join(' · ');sel.value=all.length===1?String(all[0]):'';if(all.length>1){$('pen-match').textContent+=" · Multiple series: explicitly select the cohort; none is assigned arbitrarily."}paint()}
 fields2.forEach(f=>f.oninput=match);sel.onchange=paint;
 $('pen-comparison').innerHTML=penGraph(penetranceRegistryV7.filter(r=>r.gene==='GBA1'))+"<p class=\"small\">Estimates based on prevalence, not longitudinal incidence. Values taken from the existing registry; bibliographic verification of transcription remains necessary.</p>";match();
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
 section.innerHTML="<div class=\"tag\">NALIA EM · Phenotypes v9</div><h2>Pedigree inference with phenotypes</h2><p>Experimental scenario for a single autosomal variant. For each person, indicate status by age of observation and three hypothetical cumulative manifestation probabilities at that age, for 0, 1 and 2 copies. A reported diagnosis does not demonstrate genotype. Unverified clinical weights are not applied automatically.</p><label for=\"ph-q\">Hypothetical allele frequency (%)</label><input id=\"ph-q\" type=\"number\" min=\"0\" max=\"100\" step=\"any\" value=\"1\"><small>1% is only a demonstrative assumption.</small><div class=\"tiles\">"+[0,1].map(j=>'<fieldset><legend>'+["Oocyte branch","Sperm branch"][j]+'</legend>'+["Biological father","Biological mother",'Contributor'].map((l,k)=>{const id='ph-'+j+'-'+k;return '<h3>'+l+'</h3><label for="'+id+"-g\">Target variant genotype</label><select id=\""+id+"-g\"><option value=\"\">Unknown</option><option value=\"0\">0 copies</option><option value=\"1\">1 copy</option><option value=\"2\">2 copies</option></select><label for=\""+id+"-s\">Phenotype at age of observation</label><select id=\""+id+"-s\"><option value=\"unknown\">Unknown</option><option value=\"affected\">Affected by the indicated age</option><option value=\"unaffected\">Unaffected by the indicated age</option></select><label for=\""+id+"-a\">Age of observation (years)</label><input id=\""+id+'-a" type="number" min="0" max="120" step="1">'+[0,1,2].map(n=>'<label for="'+id+'-r'+n+"\">P(manifestation by the indicated age | "+n+(n===1?" copy":" copies")+"), %</label><input id=\""+id+'-r'+n+'" type="number" min="0" max="100" step="any">').join('')}).join('')+'</fieldset>').join('')+"</div><p id=\"ph-note\"></p><div id=\"ph-out\" aria-live=\"polite\"></div><p class=\"small\">Methodology: cumulative likelihood for observed status at age, not density of exact age at onset. Conditional independence of phenotypes given genotype and unrelated founders are assumed. No additional scores are introduced for the same history. Collateral relatives and environmental factors are not quantified in this model.</p>";
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString("en-GB",{maximumFractionDigits:4})+'%',out=$('ph-out'),q=$('ph-q');
 let auto=0;for(let j=0;j<2;j++){const i=j*9,dx=v[i],parents=v[i+1];if(dx===0){$('ph-'+j+'-2-s').value='affected';auto++}if([2,3,5].includes(parents)){$('ph-'+j+'-0-s').value='affected';auto++}if([1,3,4].includes(parents)){$('ph-'+j+'-1-s').value='affected';auto++}}
 $('ph-note').textContent=auto+" affirmative phenotypes taken from the questionnaire; complete individual ages and assumptions. Absence of a known diagnosis was not equated with confirmed unaffected status.";
 const read=(j,usePhen)=>[0,1,2].map(k=>{const id='ph-'+j+'-'+k,g=$(id+'-g').value,status=usePhen?$(id+'-s').value:'unknown';if(status==='unknown')return phenotypeObservation(g,status,0,[0,0,0]);const a=$(id+'-a'),rs=[0,1,2].map(n=>$(id+'-r'+n));if([a,...rs].some(e=>e.value===''||!e.checkValidity()))return null;return phenotypeObservation(g,status,+a.value,rs.map(e=>+e.value/100))});
 function paint(){if(q.value===''||!q.checkValidity()){out.textContent="Enter a valid frequency.";return}const prior=+q.value/100,base=[0,1].map(j=>pedigreePosterior(prior,read(j,false))),obs=[0,1].map(j=>read(j,true));if(obs.some(r=>r.some(x=>x===null))){out.textContent="Complete the age and three probabilities for each selected phenotype; independent genetic calculation remains available in the report.";return}const post=obs.map(o=>pedigreePosterior(prior,o));if([...base,...post].some(x=>!x)){out.textContent="Evidence incompatible with scenario assumptions.";return}const before=predictiveCross(...base),after=predictiveCross(...post);out.innerHTML="<h3>Effect of including phenotypes</h3><table><tr><th>Variant copies in offspring</th><th>Genotypes only</th><th>With phenotypes</th></tr>"+after.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(before[i])+'</td><td><b>'+fmt(x)+'</b></td></tr>').join('')+"</table><p>Results represent genetic distributions conditional on synthetic assumptions, not clinical risk of Parkinson disease.</p>"}
 section.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',paint));paint();
}


function naliaMC(a,b,n,seed){
 if(![a,b].every(d=>Array.isArray(d)&&d.length===3&&d.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&Math.abs(d.reduce((u,v)=>u+v,0)-1)<1e-8)||!Number.isInteger(n)||n<1||n>1000000||!Number.isInteger(seed))throw Error("Invalid Monte Carlo parameters");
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
 section.innerHTML="<div class=\"tag\">NALIA EM · Monte Carlo v10</div><h2>Reproducible transmission simulation</h2><p>The simulation uses the current posteriors of both contributors from the phenotype laboratory. If phenotypes are incomplete, it uses genetic distributions from the Bayesian laboratory, with explicit source identification. Genotypes and segregation of each gamete are simulated. Monte Carlo uncertainty is not clinical or parameter uncertainty.</p><label for=\"mc-n\">Number of replications</label><select id=\"mc-n\"><option>10000</option><option selected>100000</option><option>500000</option></select><label for=\"mc-seed\">Reproducible seed</label><input id=\"mc-seed\" type=\"number\" min=\"0\" max=\"4294967295\" step=\"1\" value=\"20261213\"><button id=\"mc-run\" type=\"button\">Run simulation</button><div id=\"mc-out\" aria-live=\"polite\"></div>";
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString("en-GB",{maximumFractionDigits:5})+'%';
 function input(){
 const ph=$('ph-q'),q=$('bp-q');
 if(ph&&ph.value!==''&&ph.checkValidity()){
 const obs=[0,1].map(j=>[0,1,2].map(k=>{const id='ph-'+j+'-'+k,g=$(id+'-g').value,st=$(id+'-s').value;if(st==='unknown')return phenotypeObservation(g,st,0,[]);const a=$(id+'-a'),rs=[0,1,2].map(i=>$(id+'-r'+i));if([a,...rs].some(e=>e.value===''||!e.checkValidity()))return null;return phenotypeObservation(g,st,+a.value,rs.map(e=>+e.value/100))}));
 if(obs.every(d=>d.every(x=>x!==null))){const p=obs.map(d=>pedigreePosterior(+ph.value/100,d));if(p.some(x=>!x))throw Error("Incompatible phenotype evidence.");return {p,source:"Experimental phenotype laboratory",rec:false,mode:"Distribution of 0, 1, 2 copies; gene is not specified in the phenotype laboratory."}}
 }
 if(!q||q.value===''||!q.checkValidity())throw Error("Complete the frequency in the Bayesian laboratory.");
 const p=[0,1].map(j=>pedigreePosterior(+q.value/100,[0,1,2].map(k=>{const x=$('bp-'+j+'-'+k).value;return x===''?[1,1,1]:[0,1,2].map(i=>i===+x?1:0)})));
 if(p.some(x=>!x))throw Error("Incompatible genetic evidence.");
 return {p,source:"Genetic Bayesian laboratory (phenotypes unavailable)",rec:[1,2,6].includes($('bp-gene').selectedIndex),mode:"Gene: "+$('bp-gene').selectedOptions[0].textContent};
 }
 function run(){try{const seed=$('mc-seed'),n=+$('mc-n').value;if(seed.value===''||!seed.checkValidity())throw Error("Invalid seed.");const {p,source,mode}=input(),exact=predictiveCross(...p),sim=naliaMC(...p,n,+seed.value);
 $('mc-out').innerHTML='<p><b>'+source+'</b> · '+mode+' · n='+n.toLocaleString("en-GB")+' · seed='+sim.seed+"</p><table><thead><tr><th>Copies</th><th>Exact</th><th>Simulated</th><th>Absolute difference</th><th>95% Wilson CI (simulation)</th></tr></thead><tbody>"+sim.p.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(exact[i])+'</td><td>'+fmt(x)+'</td><td>'+ (100*Math.abs(x-exact[i])).toFixed(5)+' pp</td><td>'+mcWilson(sim.counts[i],n).map(fmt).join(' – ')+'</td></tr>').join('')+"</tbody></table><h3>Convergence</h3><table><tr><th>Replications</th><th>0 copies</th><th>1 copy</th><th>2 copies</th></tr>"+sim.trace.map(t=>'<tr><td>'+t.n+'</td>'+t.p.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+"</table><p>Wilson intervals describe only sampling error of the simulator. Biological parameters are assumed fixed. The result does not represent validated clinical risk.</p>";
 }catch(e){$('mc-out').textContent=e.message}}
 $('mc-run').onclick=run;run();
}


function pgtUpdate(d,matrix,outcome){
 if(!Array.isArray(d)||d.length!==3||d.some(x=>!Number.isFinite(x)||x<0||x>1)||Math.abs(d.reduce((a,b)=>a+b,0)-1)>1e-8||!Array.isArray(matrix)||matrix.length!==3||matrix.some(row=>!Array.isArray(row)||row.length!==3||row.some(x=>!Number.isFinite(x)||x<0||x>1)||Math.abs(row.reduce((a,b)=>a+b,0)-1)>1e-8)||![0,1,2].includes(outcome))throw Error("Invalid distribution or matrix");
 const w=d.map((p,g)=>p*matrix[g][outcome]),e=w.reduce((a,b)=>a+b,0);
 return {evidence:e,posterior:e>0?w.map(x=>x/e):null};
}
function pgtPilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML="<div class=\"tag\">NALIA EM · PGT-M v11</div><h2>Genetic distribution before and after embryo testing</h2><p>Simulation for the same autosomal variant. Uses the exact genetic distribution from Bayesian laboratory v4 (not the phenotype posterior without a specified gene). The test matrix is hypothetical; the clinical laboratory report takes precedence.</p><label for=\"pgt11-mode\">Target category</label><select id=\"pgt11-mode\"><option value=\"any\">At least one copy</option><option value=\"two\">Two copies</option></select><label for=\"pgt11-se\">Sensitivity conditional on a conclusive result (%)</label><input id=\"pgt11-se\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"pgt11-sp\">Specificity conditional on a conclusive result (%)</label><input id=\"pgt11-sp\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"pgt11-u0\">Inconclusive result outside the target category (%)</label><input id=\"pgt11-u0\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"pgt11-u1\">Inconclusive result in the target category (%)</label><input id=\"pgt11-u1\" type=\"number\" min=\"0\" max=\"100\" step=\"any\"><label for=\"pgt11-result\">Hypothetical result</label><select id=\"pgt11-result\"><option value=\"0\">Negative for target category</option><option value=\"1\">Positive for target category</option><option value=\"2\">Inconclusive</option></select><div id=\"pgt11-out\" aria-live=\"polite\"></div><p class=\"small\">Does not model aneuploidy, mosaicism, viability or IVF success. An inconclusive result may alter the posterior only if the probability of inconclusiveness differs between categories. Simplified binary model, not interpretation of a real PGT-M report.</p>";
 $('experiments').before(section);
 const fmt=x=>(100*x).toLocaleString("en-GB",{maximumFractionDigits:4})+'%';
 function paint(){const out=$('pgt11-out');try{
 const q=$('bp-q');if(q.value===''||!q.checkValidity())throw Error("Complete the allele frequency in the Bayesian laboratory.");
 const parents=[0,1].map(j=>pedigreePosterior(+q.value/100,[0,1,2].map(k=>{const x=$('bp-'+j+'-'+k).value;return x===''?[1,1,1]:[0,1,2].map(i=>i===+x?1:0)})));
 if(parents.some(x=>!x))throw Error("Incompatible genetic evidence.");
 const d=predictiveCross(...parents),target=g=>$('pgt11-mode').value==='two'?g===2:g>0;
 const before=d.reduce((a,p,g)=>a+(target(g)?p:0),0),els=['se','sp','u0','u1'].map(x=>$('pgt11-'+x));
 if(els.some(e=>e.value===''||!e.checkValidity())){out.textContent="Probability before testing: "+fmt(before)+". Complete the four hypothetical parameters for updating.";return}
 const [se,sp,u0,u1]=els.map(e=>+e.value/100);
 const matrix=[0,1,2].map(g=>target(g)?[(1-u1)*(1-se),(1-u1)*se,u1]:[(1-u0)*sp,(1-u0)*(1-sp),u0]);
 const res=pgtUpdate(d,matrix,+$('pgt11-result').value);
 if(!res.posterior){out.textContent="The selected result has zero probability in the specified scenario; the posterior is undefined.";return}
 const after=res.posterior.reduce((a,p,g)=>a+(target(g)?p:0),0);
 out.innerHTML="<p>Gene selected in the Bayesian laboratory: "+$('bp-gene').selectedOptions[0].textContent+"</p><p>Probability of the selected test result: "+fmt(res.evidence)+"</p><table><tr><th>Variant copies</th><th>Before testing</th><th>After testing</th></tr>"+d.map((x,i)=>'<tr><td>'+i+'</td><td>'+fmt(x)+'</td><td>'+fmt(res.posterior[i])+'</td></tr>').join('')+"</table><h3>Target genetic category</h3>"+[[before,"Before testing",'#ad7188'],[after,"After testing",'#72958b']].map(([p,label,c])=>'<p>'+label+' · <b>'+fmt(p)+'</b></p><div style="background:#eee5e6;height:12px;border-radius:6px;overflow:hidden"><div style="height:100%;width:'+(100*p)+'%;background:'+c+'"></div></div>').join('')+"<p>Conditional genetic probabilities, not risk of disease manifestation.</p>";
 }catch(e){out.textContent=e.message}}
 const sync=()=>{$('pgt11-mode').value=[1,2,6].includes($('bp-gene').selectedIndex)?'two':'any';paint()};
 section.querySelectorAll('input,select').forEach(e=>e.addEventListener('input',paint));
 $('bp-gene').addEventListener('change',sync);$('bp-q').addEventListener('input',paint);
 for(let j=0;j<2;j++)for(let k=0;k<3;k++)$('bp-'+j+'-'+k).addEventListener('input',paint);
 sync();
}


function calibrationMetrics(rows){
 if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Number.isFinite(r.p)||r.p<0||r.p>1||![0,1].includes(r.y)))throw Error("Invalid data");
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
 if(rows.length>5000||rows.length<2)throw Error("Interactive bootstrap: 2–5000 independent observations.");
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const keys=['brier','auc','oe'],samples=Object.fromEntries(keys.map(k=>[k,[]]));
 for(let i=0;i<n;i++){const m=calibrationMetrics(Array.from({length:rows.length},()=>rows[Math.floor(rand()*rows.length)]));for(const k of keys)if(Number.isFinite(m[k]))samples[k].push(m[k])}
 return Object.fromEntries(keys.map(k=>{const a=samples[k].sort((x,y)=>x-y);return [k,{valid:a.length,ci:a.length?[a[Math.floor(.025*(a.length-1))],a[Math.ceil(.975*(a.length-1))]]:null}]}));
}
function calibrationAdvanced(rows){
 const a=calibrationFit(rows,true),b=calibrationFit(rows,false),fmt=x=>x==null?"Undefined":x.toLocaleString("en-GB",{maximumFractionDigits:5});
 let html="<h3>Logistic calibration regression</h3><table><tr><th>Metric</th><th>Value</th></tr><tr><td>Intercept with slope fixed at 1</td><td>"+fmt(a?.intercept)+"</td></tr><tr><td>Slope with free intercept</td><td>"+fmt(b?.slope)+"</td></tr><tr><td>Estimated common intercept</td><td>"+fmt(b?.intercept)+"</td></tr></table><p>Undefined results may indicate 0/1 predictions, absence of both classes, constant predictor, separation or non-convergence. Coefficients are not imputed.</p>";
 if(rows.length>=2&&rows.length<=5000){const boot=calibrationBootstrap(rows);html+="<h3>Percentile bootstrap · 200 replications</h3><table><tr><th>Metric</th><th>Exploratory 95% CI</th><th>Valid replications</th></tr>"+Object.entries(boot).map(([k,r])=>'<tr><td>'+k+'</td><td>'+(r.ci?r.ci.map(fmt).join(' – '):"Undefined")+'</td><td>'+r.valid+'</td></tr>').join('')+"</table><p>Assumes independent observations, a fixed model and absence of censoring. Does not correct model development optimism. 200 replications are demonstrative.</p>"}
 return html;
}

function calibrationPilot(){
 const section=document.createElement('section');section.className='plot';
 section.innerHTML="<div class=\"tag\">NALIA EM · Calibration v13</div><h2>Evaluation of probabilities against observed outcomes</h2><p>Synthetic data only in this pilot interface. Do not enter patient data. Each row represents a prediction fixed before evaluation and a binary outcome observed at the same time horizon. Do not use censored data in this simple evaluator.</p><label for=\"cal-data\">Synthetic CSV, columns p,y (p between 0 and 1; y=0 or 1)</label><textarea id=\"cal-data\" rows=\"8\" style=\"width:100%\" spellcheck=\"false\"></textarea><p><button id=\"cal-example\" type=\"button\">Load synthetic example</button> <button id=\"cal-run\" type=\"button\">Evaluate</button></p><div id=\"cal-out\" aria-live=\"polite\"></div><p>Evaluation does not fit the model or demonstrate clinical calibration. The intercept and slope are estimated by logistic regression; censored longitudinal data require a separate evaluator.</p>";
 $('experiments').before(section);
 const fmt=x=>x==null?"Undefined":x.toLocaleString("en-GB",{maximumFractionDigits:5});
 function run(){try{const lines=$('cal-data').value.trim().split(/\r?\n/);if(lines[0].trim()!=='p,y')throw Error("Header must be p,y");if(lines.length>100001)throw Error("Maximum 100000 rows");const rows=lines.slice(1).map(l=>{const a=l.split(',').map(x=>x.trim());if(a.length!==2||a.some(x=>x===''||!/^\d+(\.\d+)?$/.test(x)))throw Error("Invalid row");return {p:+a[0],y:+a[1]}});const m=calibrationMetrics(rows);
 const x=p=>50+330*p,y=p=>360-330*p;
 $('cal-out').innerHTML='<p><b>N='+m.n+"; events="+m.cases+"</b></p><table><tr><th>Metric</th><th>Value</th></tr>"+[['Brier Score',m.brier],['Log Loss',m.logLoss],['AUROC',m.auc],["Observed frequency",m.observed],["Mean probability",m.expected],["Observed / expected",m.oe]].map(([l,z])=>'<tr><td>'+l+'</td><td>'+fmt(z)+'</td></tr>').join('')+"</table><h3>Calibration plot</h3><svg viewBox=\"0 0 430 410\" style=\"width:100%;max-width:520px\" role=\"img\" aria-label=\"Mean predicted probabilities and observed proportions\"><path d=\"M50 30V360H380 M50 360L380 30\" fill=\"none\" stroke=\"#99878c\" stroke-dasharray=\"4 4\"/>"+[0,.25,.5,.75,1].map(t=>'<text x="'+x(t)+'" y="380" text-anchor="middle" font-size="12">'+t+'</text><text x="44" y="'+(y(t)+4)+'" text-anchor="end" font-size="12">'+t+'</text>').join('')+m.bins.map(b=>'<circle cx="'+x(b.p)+'" cy="'+y(b.y)+'" r="6" fill="#873953" tabindex="0"><title>n='+b.n+"; predicted="+fmt(b.p)+"; observed="+fmt(b.y)+'</title></circle>').join('')+"<text x=\"215\" y=\"404\" text-anchor=\"middle\" font-size=\"13\">Predicted probability</text><text transform=\"translate(12 195) rotate(-90)\" text-anchor=\"middle\" font-size=\"13\">Observed proportion</text></svg><table><tr><th>Interval</th><th>N</th><th>Predicted</th><th>Observed</th></tr>"+m.bins.map(b=>'<tr><td>'+b.i/10+'–'+(b.i+1)/10+'</td><td>'+b.n+'</td><td>'+fmt(b.p)+'</td><td>'+fmt(b.y)+'</td></tr>').join('')+'</table>';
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
