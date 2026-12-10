/* NALIA RDGPA v1.1.1-draft | educational prototype; no network or persistent storage */
(() => {
"use strict";
const calc=document.getElementById("rnIVFControls"), study=document.getElementById("naliaRDGPA");
if(!calc||!study)return;
const ro=()=>document.documentElement.lang==="ro";
const t=(a,b)=>ro()?a:b;
const E=(tag,txt,parent)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(parent)parent.append(e);return e};
const btn=(parent,a,b,fn)=>{const e=E("button",t(a,b),parent);e.type="button";e.onclick=fn;return e};
const go=id=>{show(id);window.scrollTo(0,0)};
const O=(v,a,b)=>[v,a,b];
const unknown=O("unknown","Nu știu / informație indisponibilă","Unknown / unavailable"), decline=O("decline","Prefer să nu răspund","Prefer not to answer");
const yn=[unknown,O("yes","Da","Yes"),O("no","Nu","No"),decline];
const genes=[
unknown,O("LRRK2","LRRK2 (reglarea funcțiilor celulare și a transportului vezicular)","LRRK2 (cell regulation and vesicle trafficking)"),
O("SNCA","SNCA (producerea proteinei alfa-sinucleină, implicată în funcția neuronală)","SNCA (production of alpha-synuclein, involved in neuronal function)"),
O("GBA1","GBA1 (reciclarea substanțelor în lizozomi, compartimente celulare de degradare)","GBA1 (lysosomal recycling of cellular materials)"),
O("PRKN","PRKN (eliminarea mitocondriilor deteriorate)","PRKN (removal of damaged mitochondria)"),
O("PINK1","PINK1 (controlul calității mitocondriilor, sursele de energie ale celulei)","PINK1 (quality control of mitochondria, cellular energy sources)"),
O("VPS35","VPS35 (transportul și reciclarea proteinelor în celulă)","VPS35 (cellular protein trafficking and recycling)"),O("other","Altă genă","Other gene"),decline];
const initial=()=>({route:"couple",context:"unknown",family:"unknown",degree:"unknown",onset:"unknown",report:"unknown",gene:"unknown",model:"unknown",donor:"unknown",pgt:"unknown"});
let vals=initial(), result=null, session=null, stage="intro", started=0;
function invalidateCalculation(){result=null;if(session&&stage==="explore"){session.calculated=false;drawStudy()}}
function evaluate(v){
 if(v.report!=="confirmed")return {code:"insufficient"};
 if(v.donor!=="no")return {code:"donor"};
 if(v.pgt==="done"||v.pgt==="unknown"||v.pgt==="decline")return {code:"pgt"};
 const dominant=["LRRK2","SNCA","VPS35"].includes(v.gene), recessive=["PRKN","PINK1"].includes(v.gene);
 if((dominant||v.gene==="GBA1")&&v.model==="one")return {code:"single",p:50};
 if(dominant&&v.model==="grand")return {code:"grand",p:25};
 if(recessive&&v.model==="both")return {code:"biallelic",p:25,carrier:50,none:25};
 if(recessive&&v.model==="carrier")return {code:"carrier",p:50};
 return {code:"insufficient"};
}
function select(parent,key,a,b,opts){
 const l=E("label",t(a,b),parent);l.style.display="block";const s=E("select",null,l);s.style.cssText="display:block;width:100%;margin:7px 0 14px";
 opts.forEach(([v,r,e])=>{const o=E("option",t(r,e),s);o.value=v});s.value=vals[key];
 s.onchange=()=>{vals[key]=s.value;if(key==="route"){const route=vals.route;vals=initial();vals.route=route;}if(key==="report"){vals.gene="unknown";vals.model="unknown"}if(key==="gene")vals.model="unknown";invalidateCalculation();drawCalc()};return s
}
const heading=(p,a,b)=>E("h3",t(a,b),p);
const para=(p,a,b)=>E("p",t(a,b),p);
function drawCalc(){
 calc.replaceChildren();heading(calc,"Calculator de transmitere genetică — Parkinson și FIV","Genetic transmission calculator — Parkinson and IVF");
 para(calc,"Prototip educațional. Puteți explora propria situație, fără nume, date de naștere sau documente medicale. Răspunsurile rămân numai în memoria paginii și se pierd la reîncărcare. Nu reprezintă un test genetic, un diagnostic sau o recomandare reproductivă.","Educational prototype. Explore your own circumstances without names, dates of birth or medical documents. Answers stay in page memory and are lost on reload. This is not a genetic test, diagnosis or reproductive recommendation.");
 if(session)para(calc,"În cadrul modulului experimental se explorează transmiterea către un viitor copil; răspundeți pentru propria situație, nu în numele partenerului.","In the research module, explore transmission to a future child; answer for your own circumstances, not on behalf of your partner.");
 if(!session)select(calc,"route","Ce doriți să explorați?","What would you like to explore?",[O("couple","Situația mea și a partenerului: transmiterea unei variante către un viitor copil","My and my partner's situation: transmission to a future child"),O("self","Situația mea: posibilitatea de a fi moștenit o variantă de la părinții biologici","My situation: possible inheritance from my biological parents")]);
 const self=vals.route==="self";
 select(calc,"context",self?"Cum ați fost conceput(ă)?":"Ce situație reproductivă vi se aplică?",self?"How were you conceived?":"What is your reproductive situation?",[unknown,O("ivf","FIV convențională (fecundație în laborator)","Conventional IVF"),O("icsi","FIV cu ICSI (injectarea unui spermatozoid în ovocit)","IVF with ICSI (sperm injection into an oocyte)"),O("natural","Concepție spontană","Spontaneous conception"),O("consider","FIV luată în considerare / tehnică încă nedecisă","Considering IVF / method undecided"),O("na","Nu se aplică","Not applicable"),decline]);
 select(calc,"family",self?"Există Parkinson diagnosticat în familia dumneavoastră biologică?":"Există Parkinson diagnosticat în familia biologică a dumneavoastră sau a partenerului?",self?"Is Parkinson disease diagnosed in your biological family?":"Is Parkinson disease diagnosed in your or your partner's biological family?",[unknown,O("own",self?"Da, în familia biologică":"Da, în familia mea",self?"Yes, biological family":"Yes, my family"),...(!self?[O("partner","Da, în familia partenerului","Yes, partner's family"),O("both","Da, în ambele familii","Yes, both families")]:[]),O("no","Nu există cazuri cunoscute","No known cases"),decline]);
 if(["own","partner","both"].includes(vals.family)){
 select(calc,"degree","Care este cea mai apropiată rudă biologică diagnosticată, raportat la dumneavoastră sau la partener?","Closest affected biological relative of you or your partner?",[unknown,O("first","Gradul I (părinte, frate/soră sau copil)","First degree (parent, sibling or child)"),O("second","Gradul II (bunic, unchi/mătușă etc.)","Second degree (grandparent, aunt/uncle etc.)"),O("distant","Rudă mai îndepărtată","More distant relative"),decline]);
 select(calc,"onset","În familie se cunoaște un debut al bolii înainte de 50 de ani?","Known disease onset before age 50 in the family?",yn);
 }
 select(calc,"report",self?"Există un raport genetic pentru unul dintre părinții biologici sau bunicii biologici?":"Există un raport genetic pentru dumneavoastră, partener sau părinții biologici ai acestora?","Is there a relevant genetic report for the biological parents or grandparents involved?",[unknown,O("confirmed","Da — raportul confirmă o variantă relevantă și statutul genetic necesar modelului","Yes — report confirms a relevant variant and the genetic status required by the model"),O("vus","Da — variantă cu semnificație incertă (VUS)","Yes — variant of uncertain significance (VUS)"),O("negative","Da — fără variantă relevantă identificată","Yes — no relevant variant identified"),O("untested","Nu, nu s-a efectuat testare","No testing performed"),decline]);
 if(vals.report==="confirmed"){
 select(calc,"gene","Ce genă este indicată în raport?","Which gene is indicated in the report?",genes);
 if(["LRRK2","SNCA","VPS35","GBA1","PRKN","PINK1"].includes(vals.gene)){
 const recessive=["PRKN","PINK1"].includes(vals.gene);
 const opts=recessive?[unknown,O("both","Ambii părinți biologici ai copilului (sau ai mei) sunt heterozigoți pentru variante patogene compatibile în aceeași genă; modelul recesiv este confirmat","Both biological parents are heterozygous for compatible pathogenic variants in the same gene; recessive model confirmed"),O("carrier","Un părinte biologic este heterozigot, celălalt a fost testat negativ pentru variante relevante în aceeași genă","One biological parent is heterozygous; the other tested negative for relevant variants in the same gene"),decline]:[unknown,O("one","Un părinte biologic al copilului (sau al meu) are o singură copie a variantei confirmate, celălalt nu are varianta țintă","One biological parent has one confirmed copy of the variant, the other does not have the target variant"),...(vals.gene!=="GBA1"?[O("grand","Un bunic biologic al copilului (sau al meu) are o singură copie confirmată; părintele intermediar este netestat, ceilalți părinți relevanți nu au varianta țintă","One biological grandparent has one confirmed copy; intervening parent untested, other relevant parents lack the target variant")]:[]),decline];
 select(calc,"model","Care descriere corespunde exact rapoartelor genetice? Dacă nu sunteți sigur(ă), selectați «Nu știu».","Which description matches the genetic reports exactly? If unsure, choose Unknown.",opts);
 }
 }
 select(calc,"donor",self?"Au fost utilizați gameți donați la concepția dumneavoastră?":"Sunt sau vor fi utilizați gameți donați (ovocite/spermatozoizi)?","Were or will donated gametes be used?",yn);
 select(calc,"pgt",self?"A fost efectuată testare genetică preimplantațională pentru varianta familială la concepția dumneavoastră?":"Ce se știe despre PGT-M (testarea embrionilor pentru o variantă familială specifică)?","What is known about PGT-M (embryo testing for a specific familial variant)?",[unknown,O("no","Nu a fost efectuată / nu este aplicabilă","Not performed / not applicable"),O("planned","Este doar luată în considerare / planificată","Only considered / planned"),O("done","A fost efectuată","Performed"),decline]);
 btn(calc,"Calculează și interpretează","Calculate and interpret",()=>{result=evaluate(vals);drawCalc();if(session&&stage==="explore"){session.calculated=true;drawStudy()}document.getElementById("naliaResult").scrollIntoView({block:"nearest"})});
 btn(calc,"Resetează datele","Reset data",()=>{vals=initial();invalidateCalculation();drawCalc()});
 if(result)drawResult();
}
function drawResult(){
 const box=E("div",null,calc);box.id="naliaResult";box.setAttribute("aria-live","polite");box.style.cssText="background:#fff;border:1px solid #9aafa5;border-radius:12px;padding:16px;margin-top:16px";
 heading(box,"Interpretare educațională","Educational interpretation");
 if(result.p!==undefined){
 const name=result.code==="biallelic"?t("Probabilitatea de a moșteni două variante compatibile","Probability of inheriting two compatible variants"):t("Probabilitatea de a moșteni varianta țintă","Probability of inheriting the target variant");
 const n=E("strong",result.p+"%",box);n.style.cssText="display:block;font-size:2.4rem;color:#35695f";E("p",name,box);
 const bar=E("div",null,box);bar.setAttribute("role","img");bar.setAttribute("aria-label",name+" "+result.p+"%");bar.style.cssText="display:flex;gap:4px;max-width:400px";
 for(let i=0;i<20;i++){const c=E("span",null,bar);c.style.cssText="height:16px;flex:1;border-radius:3px;background:"+(i<result.p/5?"#35695f":"#dce4df")}
 if(result.code==="biallelic")para(box,"25% două variante, 50% o variantă (purtător), 25% niciuna dintre variantele parentale țintă.","25% two variants, 50% one variant (carrier), 25% neither target parental variant.");
 if(result.code==="grand")para(box,"Model condițional: 1/2 × 1/2 = 1/4, fără actualizare pe baza vârstei sau a simptomelor.","Conditional model: 1/2 × 1/2 = 1/4, without updating for age or symptoms.");
 if(result.code==="carrier")para(box,"Procentul se referă la o singură variantă recesivă, nu la genotipul bialelic.","The percentage refers to a single recessive variant, not the biallelic genotype.");
 if(vals.gene==="GBA1")para(box,"Pentru GBA1, transmiterea variantei nu este echivalentă cu transmiterea bolii Parkinson; susceptibilitatea depinde de variantă și alți factori.","For GBA1, inheriting a variant does not mean inheriting Parkinson disease; susceptibility depends on the variant and other factors.");
 para(box,"Probabilitatea este condițională pe informațiile declarate, la concepție, înainte de orice selecție embrionară. Nu estimează probabilitatea manifestării bolii sau statutul genetic actual.","This probability is conditional on reported information, at conception, before embryo selection. It does not estimate disease manifestation or current genetic status.");
 }else{
 heading(box,"Procent nedeterminabil din informațiile disponibile","Percentage not estimable from available information");
 const reasons={donor:["Originea gameților este necunoscută sau implică donare; modelul familial nu poate fi aplicat direct.","Gamete origin is unknown or involves donation; the family model cannot be directly applied."],pgt:["Statutul PGT-M este necunoscut sau testarea a fost efectuată; nu calculăm risc rezidual.","PGT-M status is unknown or testing was performed; residual risk is not calculated."],insufficient:["Antecedentele familiale sau un rezultat incert/necunoscut nu permit calcularea unui procent individual valid.","Family history or uncertain/unknown genetic results cannot establish a valid individual percentage."]};
 para(box,...reasons[result.code]);
 }
 para(box,"FIV și ICSI fără selecție genetică nu modifică automat transmiterea mendeliană. PGT-M nu garantează absența bolii Parkinson sau succesul FIV. Nu se atribuie un risc clinic individual pe baza acestui chestionar; deciziile se discută cu un specialist în genetică medicală și medicină reproductivă.","IVF and ICSI without genetic selection do not automatically change Mendelian inheritance. PGT-M does not guarantee absence of Parkinson disease or IVF success. This questionnaire does not assign individual clinical risk; discuss decisions with genetics and reproductive medicine specialists.");
 const p=E("p",null,box);for(const [name,url] of [["GeneReviews — Monogenic Parkinson Disease","https://www.ncbi.nlm.nih.gov/books/NBK1223/"],["ASRM — PGT-M","https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/"]]){const a=E("a",name,p);a.href=url;a.target="_blank";a.rel="noopener noreferrer";E("br",null,p)}
 btn(box,"Explorează laboratorul molecular","Explore molecular laboratory",()=>{if(session&&stage==="explore"){session.molecularOpened=true;drawStudy()}go("molab")});
 btn(box,session?"Revino la modulul experimental":"Deschide modulul experimental",session?"Return to research module":"Open research module",()=>go("study"));
}
const intent=[O("1","Cu siguranță nu","Definitely not"),O("2","Probabil nu","Probably not"),O("3","Indecis(ă)","Undecided"),O("4","Probabil da","Probably yes"),O("5","Cu siguranță da","Definitely yes")];
const level=[O("1","Deloc","Not at all"),O("2","Puțin","Slightly"),O("3","Moderat","Moderately"),O("4","Mult","Much"),O("5","Foarte mult","Very much")];
const na=O("na","Nu se aplică","Not applicable"), skip=O("skip","Prefer să nu răspund","Prefer not to answer");
const a1=["Luând în considerare situația dumneavoastră personală actuală, ați lua în calcul fertilizarea in vitro (FIV) pentru a avea un copil?","Considering your current personal circumstances, would you consider in vitro fertilization (IVF) to have a child?",intent];
const a2=["În situația dumneavoastră personală, ați lua în calcul FIV cu PGT-M (testarea embrionilor pentru o variantă genetică familială), dacă PGT-M ar fi disponibilă și indicată medical?","In your personal circumstances, would you consider IVF with PGT-M (embryo testing for a familial genetic variant), if PGT-M were available and medically indicated?",intent];
const a3=["În situația dumneavoastră personală, cât de îngrijorat(ă) sunteți de posibilitatea transmiterii unei variante genetice asociate bolii Parkinson către un viitor copil?","In your personal circumstances, how concerned are you about possibly passing a genetic variant associated with Parkinson disease to a future child?",level];
const knowledge=[O("yes","Da","Yes"),O("no","Nu","No"),O("unknown","Nu știu","I do not know")];
const items=[a1,a2,a3,a1,a2,a3,
["Având în vedere rezultatul și explicațiile calculatorului NALIA, care ar fi opțiunea pe care ați lua-o în considerare cu prioritate în situația dumneavoastră personală?","Considering the NALIA calculator result and explanations, which option would you consider first in your personal circumstances?",[O("natural","Concepție spontană","Spontaneous conception"),O("ivf","FIV fără PGT-M","IVF without PGT-M"),O("pgt","FIV cu PGT-M, dacă este indicată","IVF with PGT-M if indicated"),O("test","Consiliere genetică și/sau investigații înainte de decizie","Genetic counseling and/or further investigations before deciding"),O("donation","Concepție cu gameți donați, dacă este o opțiune","Conception with donated gametes, if an option"),O("delay","Amânarea deciziei","Delay decision"),O("nochild","Nu intenționez să am copii","Do not intend to have children"),O("undecided","Nu sunt decis(ă)","Undecided"),O("other","Altă opțiune","Other")]],
["Ați lua în considerare o consultație de genetică medicală înainte de a decide asupra opțiunii reproductive?","Would you consider genetic counseling before deciding on a reproductive option?",intent],
["Care dintre următorii factori are cea mai mare importanță pentru alegerea dumneavoastră reproductivă în acest moment?","Which of the following factors is most important to your reproductive choice at this time?",[O("inheritance","Transmiterea genetică","Genetic transmission"),O("uncertainty","Incertitudinea manifestării bolii","Uncertainty of disease manifestation"),O("testing","Eficiența și limitele testării genetice","Testing effectiveness and limits"),O("cost","Costurile","Costs"),O("medical","Implicațiile medicale ale FIV","Medical implications of IVF"),O("values","Convingerile personale și etice","Personal and ethical values"),O("partner","Opinia partenerului","Partner's views"),O("access","Accesul la servicii medicale","Access to healthcare"),O("equal","Niciun factor nu predomină","No single factor predominates"),O("unknown","Nu știu","I do not know"),O("other","Alt factor","Other factor")]],
["Dacă un copil are o probabilitate de 50% de a moșteni o variantă genetică asociată bolii Parkinson, rezultă că are obligatoriu o probabilitate de 50% de a dezvolta boala?","If a child has a 50% probability of inheriting a genetic variant associated with Parkinson disease, must the child's probability of developing the disease also be 50%?",knowledge],
["În absența selecției genetice a embrionilor și folosind aceiași gameți parentali, probabilitatea mendeliană de transmitere a unei variante rămâne aceeași pentru FIV și concepția spontană?","Without genetic embryo selection and using the same parental gametes, is the Mendelian probability of variant transmission the same for IVF and spontaneous conception?",knowledge],
["Este posibil ca o persoană să dezvolte boala Parkinson chiar dacă nu a moștenit varianta genetică familială cunoscută?","Can someone develop Parkinson disease even if they did not inherit the known familial genetic variant?",knowledge],
["Cât de bine considerați că înțelegeți diferența dintre moștenirea unei variante și manifestarea bolii?","How well do you think you understand the difference between inheriting a variant and developing disease?",level],
["Comparativ cu momentul anterior utilizării calculatorului, cum apreciați claritatea propriei poziții privind FIV și PGT-M?","Compared with before using the calculator, how would you rate the clarity of your own position on IVF and PGT-M?",[O("1","Mult mai redusă","Much lower"),O("2","Mai redusă","Lower"),O("3","Neschimbată","Unchanged"),O("4","Mai mare","Higher"),O("5","Mult mai mare","Much higher")]],
["Cât de informat(ă) vă considerați în acest moment pentru a discuta cu un specialist opțiunile reproductive aplicabile situației dumneavoastră?","How informed do you currently feel to discuss reproductive options applicable to your circumstances with a specialist?",level]];

/* Neutral illustrative vignettes; paired items deliberately share identical artwork. */
const art=(kind)=>{
 const dish=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="67" ry="29" fill="#e1eeec" stroke="#688f88" stroke-width="2"/><path d="M${x-67} ${y}v12c0 38 134 38 134 0v-12" fill="#eaf4f1" fill-opacity=".72" stroke="#688f88" stroke-width="2"/>`;
 const cell=(x,y,r=17)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cell)" stroke="#a88669" stroke-width="1.5"/><circle cx="${x-4}" cy="${y-3}" r="${r*.33}" fill="#9d8178" opacity=".66"/><circle cx="${x+5}" cy="${y+4}" r="2" fill="#fff" opacity=".8"/>`;
 const dna=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0C48 20 48 45 0 65S-48 110 0 130M0 0C-48 20-48 45 0 65S48 110 0 130" fill="none" stroke="#376c71" stroke-width="4"/><g stroke="#b48b6b" stroke-width="2"><path d="M-19 13h38M-31 27h62M-30 41h60M-17 54h34M-17 76h34M-30 89h60M-31 103h62M-19 117h38"/></g></g>`;
 const person=(x,y)=>`<g transform="translate(${x} ${y})"><circle cy="-22" r="13" fill="#d9b79e" stroke="#9e897c"/><path d="M-25 46V14Q-25-3 0-3T25 14V46Z" fill="#a5bfba" stroke="#648c84" stroke-width="2"/></g>`;
 const paper=(x,y)=>`<g transform="translate(${x} ${y})"><rect width="72" height="93" rx="5" fill="#fff" stroke="#7b9991" stroke-width="2"/><path d="M13 21h46M13 35h46M13 49h32M13 63h46M13 77h24" stroke="#9eaeaa" stroke-width="3" stroke-linecap="round"/></g>`;
 const embryo=(x,y)=>`<circle cx="${x}" cy="${y}" r="41" fill="#f3e8d8" stroke="#b8a18e" stroke-width="2"/>`+cell(x-12,y-11,14)+cell(x+13,y-10,14)+cell(x-12,y+13,14)+cell(x+12,y+13,14);
 const visuals=[
 dish(161,110)+cell(161,108,23)+`<path d="M287 48L180 99" stroke="#71878c" stroke-width="8" stroke-linecap="round"/><path d="M285 48L180 99" stroke="#d8e6e5" stroke-width="3"/><circle cx="92" cy="50" r="19" fill="#e7efeb" stroke="#8fa9a2"/>`,
 embryo(140,90)+dna(280,27)+`<path d="M190 90h30" stroke="#a2aaa3" stroke-width="2" stroke-dasharray="4 5"/>`,
 person(94,103)+person(165,103)+dna(286,26),
 person(90,105)+`<g fill="#e8efeb" stroke="#90aaa2" stroke-width="2"><rect x="160" y="25" width="160" height="37" rx="8"/><rect x="160" y="75" width="160" height="37" rx="8"/><rect x="160" y="125" width="160" height="37" rx="8"/></g><g stroke="#a4b5ad" stroke-width="3"><path d="M130 105h16V43h14M146 93h14M146 105v38h14"/></g>`,
 person(95,102)+person(291,102)+paper(157,50)+`<path d="M65 150h260" stroke="#78978f" stroke-width="4" stroke-linecap="round"/>`,
 `<g fill="#e9efeb" stroke="#8fa99e" stroke-width="2">${[0,1,2,3,4,5].map(i=>`<circle cx="${80+(i%3)*120}" cy="${55+Math.floor(i/3)*85}" r="28"/>`).join("")}</g><g stroke="#829b93" stroke-width="3" stroke-linecap="round"><path d="M68 55h24M200 43v24M308 55h24M68 140h24M188 140h24M308 140h24"/></g>`,
 dna(115,24)+`<circle cx="270" cy="90" r="43" fill="#eef1eb" stroke="#91a69c" stroke-width="2"/><text x="270" y="106" text-anchor="middle" font-family="Georgia" font-size="52" fill="#738c85">?</text>`,
 dish(105,100)+cell(105,97,20)+cell(285,90,27),
 `<g stroke="#8aa59e" stroke-width="3" fill="none"><path d="M100 90l-32-37m32 37l-45 30m45-30l30-47m-30 47l46 36m-46-36l2 64M280 90l-32-37m32 37l-45 30m45-30l30-47m-30 47l46 36m-46-36l2 64"/></g><g fill="#e1e9e5" stroke="#7e9c92" stroke-width="2"><circle cx="100" cy="90" r="24"/><circle cx="280" cy="90" r="24"/></g>`,
 dna(125,25)+paper(224,45),
 person(86,105)+`<g fill="#f0f3ef" stroke="#98aaa1" stroke-width="2"><rect x="145" y="45" width="82" height="90" rx="6"/><rect x="252" y="45" width="82" height="90" rx="6"/></g><path d="M161 67h49m-49 14h49m-49 14h49m58-28h49m-49 14h49m-49 14h49" stroke="#8da59b" stroke-width="3"/>`,
 person(83,103)+paper(155,43)+person(300,103)
 ];
 return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="180" viewBox="0 0 400 180"><defs><radialGradient id="cell"><stop stop-color="#f8ead9"/><stop offset="1" stop-color="#d8bfa9"/></radialGradient></defs><rect width="400" height="180" rx="12" fill="#fff"/><rect x="2" y="2" width="396" height="176" rx="12" fill="none" stroke="#d8e3dd"/>${visuals[kind]}</svg>`;
};
const illustrationKinds=[0,1,2,0,1,2,3,4,5,6,7,8,9,10,11];
function illustrate(field,i){
 const im=E("img",null,field);im.className="rdgpa-item-image";im.dataset.item=String(i+1);im.alt="";im.setAttribute("aria-hidden","true");im.width=400;im.height=180;
 im.style.cssText="display:block;width:min(100%,360px);height:auto;margin:8px auto 16px;border-radius:12px";
 const kind=illustrationKinds[i];
 const scientificImages={0:"assets/rdgpa/icsi.png",1:"assets/rdgpa/pgt-m.png"};
 if(scientificImages[kind]){
   im.width=1448; im.height=1086;
   im.src=scientificImages[kind];
 } else {
   im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(art(kind));
 }
}
const csvHeader=["id","cohort","version","exploration_seconds","molecular_opened","estimate_available",...items.map((_,i)=>"Q"+(i+1))];
const batchRows=new Map();
function readRows(raw){
 const lines=raw.replace(/^\uFEFF/,"").trim().split(/\r?\n/);
 if(lines.shift()!==csvHeader.join(","))throw Error("header");
 const rows=lines.filter(Boolean).map(line=>line.split(","));
 for(const row of rows){
  if(row.length!==21||!(/^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i.test(row[0]))||!["G1","G2","G3"].includes(row[1])||!/^RDGPA-1\.1\.[01]-draft$/.test(row[2])||!/^\d{1,10}$/.test(row[3])||!["0","1"].includes(row[4])||!["0","1"].includes(row[5]))throw Error("row");
  for(let i=0;i<15;i++){
   const allowed=[...items[i][2],...([9,10,11,12].includes(i)?[]:[na]),skip].map(x=>x[0]);
   if(!allowed.includes(row[i+6]))throw Error("item");
  }
 }
 return rows;
}
function saveBatch(rows){
 const url=URL.createObjectURL(new Blob([csvHeader.join(",")+"\n"+rows.map(x=>x.join(",")).join("\n")+"\n"],{type:"text/csv;charset=utf-8"}));
 const a=E("a",null,document.body);a.href=url;a.download="NALIA_RDGPA_centralizat.csv";a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function centralizer(parent){
 const box=E("details",null,parent);box.id="rdgpaCentralizer";box.style.cssText="margin:22px 0;padding:14px;border:1px solid #c9d6d0;border-radius:9px";
 E("summary",t("Coordonator — centralizare locală CSV","Coordinator — local CSV consolidation"),box);
 para(box,"Selectați simultan fișierele CSV exportate de participanți, primite printr-un canal autorizat. Importul validează structura, reunește rândurile și elimină dublurile identice după ID. Nu transmite nimic online. Datele rămân numai în memoria paginii; exportați înainte de închidere. Instrumentul nu este autorizat pentru recrutare; nu colectați date reale fără aprobarea aplicabilă.","Select the participants’ CSV files together after receiving them through an authorized channel. Import validates rows, merges files and removes exact duplicates by ID. Nothing is transmitted online. Data are held in page memory only; export before closing. The instrument is not cleared for recruitment; do not collect real data without applicable approval.");
 const input=E("input",null,box);input.type="file";input.accept=".csv,text/csv";input.multiple=true;input.setAttribute("aria-label",t("Fișiere CSV pentru centralizare","CSV files to consolidate"));
 const msg=E("p",null,box);msg.setAttribute("role","status");
 const out=btn(box,"Descarcă baza centralizată","Download consolidated data",()=>saveBatch([...batchRows.values()]));
 const reset=btn(box,"Șterge centralizarea locală","Clear local consolidation",()=>{batchRows.clear();refresh();input.value=""});
 const refresh=()=>{msg.textContent=t("Total înregistrări valide: ","Valid records: ")+batchRows.size+" | "+["G1","G2","G3"].map(g=>g+": "+[...batchRows.values()].filter(r=>r[1]===g).length).join(" · ");out.disabled=!batchRows.size;reset.disabled=!batchRows.size;};
 refresh();
 input.onchange=async()=>{let accepted=0,duplicates=0,rejected=0;for(const f of Array.from(input.files||[])){try{
 if(f.size>2000000)throw Error("size");
 const rows=readRows(await f.text()), staged=new Map();let dup=0;
 for(const row of rows){const old=staged.get(row[0])||batchRows.get(row[0]);if(old){if(old.join(",")!==row.join(","))throw Error("conflict");dup++;}else staged.set(row[0],row);}
 for(const [id,row] of staged)batchRows.set(id,row);accepted+=staged.size;duplicates+=dup;
 }catch{rejected++;}}refresh();msg.textContent+=" | "+t("Noi: ","New: ")+accepted+" · "+t("Dubluri: ","Duplicates: ")+duplicates+" · "+t("Fișiere respinse (format/ID conflictual): ","Rejected files (format/ID conflict): ")+rejected;input.value="";};
}

function drawStudy(){
 study.replaceChildren();heading(study,"NALIA — Modul experimental RDGPA","NALIA — RDGPA experimental module");
 if(stage==="intro"){
 para(study,"Scopul este evaluarea modului în care informațiile genetice se asociază cu intențiile reproductive. Răspundeți individual, în funcție de propria situație. Nu există răspunsuri preferate la întrebările despre alegeri. FIV = fertilizare in vitro; PGT-M = testare genetică preimplantațională pentru o variantă familială. Puteți selecta «Nu se aplică» sau «Prefer să nu răspund».","The aim is to evaluate how genetic information is associated with reproductive intentions. Answer individually based on your own circumstances. There are no preferred answers to choice questions. IVF = in vitro fertilization; PGT-M = preimplantation genetic testing for a familial variant. You may select Not applicable or Prefer not to answer.");
 const l=E("label",t("Cohorta de apartenență","Your cohort"),study),s=E("select",null,l);
 for(const [v,a,b] of [O("","Selectați","Select"),O("G1","Cadre medicale","Healthcare professionals"),O("G2","Persoane în formare medicală","Medical trainees"),O("G3","Persoane fără educație medicală","No medical education")]){const o=E("option",t(a,b),s);o.value=v}
 const line=E("p",null,study),label=E("label",null,line),c=E("input",null,label);c.type="checkbox";label.append(t(" Sunt adult(ă) și accept voluntar testarea locală a instrumentului pilot nevalidat. Nu introduc nume sau rapoarte medicale; datele nu sunt transmise automat. Înțeleg că pot șterge răspunsurile înainte de export. Exportul opțional include răspunsuri codificate și dacă a fost afișat sau nu un procent, dar nu gena, procentul exact ori istoricul familial."," I am an adult and voluntarily agree to local testing of the unvalidated pilot instrument. I will not enter names or medical reports; data are not transmitted automatically. I can erase answers before export. Optional export includes coded responses and whether a percentage was displayed, but not the gene, exact percentage or family history."));
 centralizer(study);
 const err=E("p",null,study);err.setAttribute("role","alert");
 btn(study,"Începe evaluarea inițială","Begin initial assessment",()=>{if(!s.value||!c.checked){err.textContent=t("Selectați cohorta și confirmați acordul.","Select cohort and confirm agreement.");return}session={id:globalThis.crypto?.randomUUID?globalThis.crypto.randomUUID():Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join(""),cohort:s.value,answers:{},calculated:false,molecularOpened:false};vals=initial();result=null;drawCalc();stage="pre";drawStudy()});return
 }
 if(stage==="pre"||stage==="post"){
 const start=stage==="pre"?0:3,end=stage==="pre"?3:15;
 heading(study,stage==="pre"?"Evaluare înaintea calculatorului":"Evaluare după calculator",stage==="pre"?"Before calculator":"After calculator");
 for(let i=start;i<end;i++){const field=E("fieldset",null,study);field.style.cssText="margin:12px 0;padding:12px;border:1px solid #c9d6d0;border-radius:9px";E("legend",(i+1)+". "+t(items[i][0],items[i][1]),field);illustrate(field,i);const opts=[...items[i][2],...([9,10,11,12].includes(i)?[]:[na]),skip];for(const [v,a,b] of opts){const l=E("label",null,field);l.style.cssText="display:flex;gap:8px;align-items:center;margin:8px 0";const r=E("input",null,l);r.type="radio";r.name="naliaq"+(i+1);r.value=v;r.checked=session.answers[i+1]===v;r.onchange=()=>session.answers[i+1]=v;l.append(t(a,b))}}
 const err=E("p",null,study);err.setAttribute("role","alert");
 btn(study,stage==="pre"?"Salvează T0 și continuă la calculator":"Finalizează evaluarea","Continue / finish",()=>{for(let i=start;i<end;i++)if(!session.answers[i+1]){err.textContent=t("Răspundeți la toți itemii sau alegeți opțiunea de neparticipare la item.","Answer each item or choose to skip.");return}if(stage==="pre"){stage="explore";started=Date.now();drawStudy();go("family")}else{stage="done";drawStudy()}});
 }else if(stage==="explore"){
 para(study,"Evaluarea inițială este înregistrată. Explorați calculatorul pe baza situației dumneavoastră și consultați explicațiile moleculare. Reveniți apoi aici.","Initial assessment recorded. Explore the calculator based on your situation and review the molecular explanations. Then return here.");
 para(study,session.calculated?"Calculator parcurs.":"Calculator încă neparcurs.",session.calculated?"Calculator completed.":"Calculator not yet completed.");
 btn(study,"Deschide calculatorul","Open calculator",()=>go("family"));
 btn(study,"Deschide laboratorul molecular","Open molecular laboratory",()=>{session.molecularOpened=true;go("molab")});
 const next=btn(study,"Începe evaluarea finală","Begin final assessment",()=>{if(!session.calculated||!result)return;session.explorationSeconds=Math.max(0,Math.round((Date.now()-started)/1000));session.estimateAvailable=result.p!==undefined?1:0;stage="post";drawStudy()});next.disabled=!session.calculated;
 }else if(stage==="done"){
 para(study,"Evaluarea a fost finalizată. Exportul CSV local conține codul aleatoriu, cohorta, răspunsurile codificate, timpul dintre evaluări accesarea laboratorului și disponibilitatea unui rezultat numeric (da/nu). Nu include procentul exact sau datele familiale ori genetice introduse în calculator. Nu transmiteți fișierul în cadrul unei cercetări neautorizate.","Assessment complete. Local CSV contains random code, cohort, coded responses, elapsed exploration time laboratory opening and availability of a numerical estimate (yes/no). No exact percentage, family or genetic inputs are exported. Do not share for unauthorized research.");
 btn(study,"Exportă CSV local","Export local CSV",()=>{const cols=["id","cohort","version","exploration_seconds","molecular_opened","estimate_available",...items.map((_,i)=>"Q"+(i+1))];const row=[session.id,session.cohort,"RDGPA-1.1.1-draft",session.explorationSeconds,Number(session.molecularOpened),session.estimateAvailable,...items.map((_,i)=>session.answers[i+1])];const url=URL.createObjectURL(new Blob([cols.join(",")+"\n"+row.join(",")+"\n"],{type:"text/csv;charset=utf-8"}));const a=E("a",null,document.body);a.href=url;a.download="NALIA_RDGPA_"+session.id+".csv";a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 }
 btn(study,"Abandonează și șterge sesiunea","Withdraw and erase session",()=>{session=null;stage="intro";vals=initial();result=null;drawCalc();drawStudy()});
}
const base={report:"confirmed",donor:"no",pgt:"no"};
const checks=[[{...base,gene:"LRRK2",model:"one"},50],[{...base,gene:"SNCA",model:"grand"},25],[{...base,gene:"PRKN",model:"both"},25],[{...base,gene:"PINK1",model:"carrier"},50],[{...base,gene:"GBA1",model:"one"},50],[{...base,gene:"GBA1",model:"grand"},undefined],[{...base,gene:"PRKN",model:"one"},undefined],[{...base,gene:"LRRK2",model:"one",report:"vus"},undefined],[{...base,gene:"LRRK2",model:"one",donor:"yes"},undefined],[{...base,gene:"LRRK2",model:"one",pgt:"done"},undefined],[{...base,gene:"unknown",model:"one"},undefined]];
if(checks.some(([v,p])=>evaluate(v).p!==p)||items.length!==15)throw Error("NALIA calculator self-test failed");
window.naliaRDGPAInfo={version:"1.1.1-draft",logicChecks:checks.length,itemCount:items.length};
drawCalc();drawStudy();document.addEventListener("click",event=>{if(session&&stage==="explore"&&event.target.closest?.("#tab-molab")){session.molecularOpened=true;drawStudy()}});let last=document.documentElement.lang;new MutationObserver(()=>{if(last!==document.documentElement.lang){last=document.documentElement.lang;drawCalc();drawStudy()}}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();