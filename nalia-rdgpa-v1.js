/* NALIA GRI v0.1.1 + independent educational calculator. Legacy RDGPA survey retired 2026-12-11. */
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
let vals=initial(), result=null;
function invalidateCalculation(){result=null;}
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
 select(calc,"route","Ce doriți să explorați?","What would you like to explore?",[O("couple","Situația mea și a partenerului: transmiterea unei variante către un viitor copil","My and my partner's situation: transmission to a future child"),O("self","Situația mea: posibilitatea de a fi moștenit o variantă de la părinții biologici","My situation: possible inheritance from my biological parents")]);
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
 btn(calc,"Calculează și interpretează","Calculate and interpret",()=>{result=evaluate(vals);drawCalc();document.getElementById("naliaResult").scrollIntoView({block:"nearest"})});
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
 btn(box,"Explorează laboratorul molecular","Explore molecular laboratory",()=>{go("molab")});
 btn(box,"Deschide modulul experimental GRI","Open GRI research module",()=>go("study"));
}
/* NALIA-GRI 0.1.1: local demonstration only. No personal genetic inputs. */
const GRI_VERSION="GRI-0.1.1-demo";
const griForms={
 A:[
 ["LRRK2 (kinază): un părinte are o variantă patogenă heterozigotă, celălalt nu are varianta. Ce probabilitate are fiecare copil de a moșteni varianta?","LRRK2 (kinase): one parent has a heterozygous pathogenic variant; the other lacks it. What is each child's transmission probability?",["25%","50%","75%","100%"],1,"dominant"],
 ["PRKN (controlul calității mitocondriale): ambii părinți sunt heterozigoți pentru variante patogene compatibile, cu transmitere recesivă. Care este probabilitatea de a moșteni două variante?","PRKN (mitochondrial quality control): both parents are heterozygous for compatible pathogenic variants under a recessive model. Probability of inheriting two variants?",["50%","75%","25%","100%"],2,"recessive"],
 ["O variantă are penetranță incompletă. Ce înseamnă aceasta?","A variant has incomplete penetrance. What does that mean?",["Toți purtătorii dezvoltă boala / All carriers develop disease","Varianta nu se transmite / No transmission","Unii purtători nu dezvoltă boala / Some carriers do not develop disease","FIV elimină varianta / IVF removes variant"],2,"penetrance"],
 ["GBA1 (enzimă lizozomală): un părinte are o variantă de susceptibilitate. Ce poate fi concluzionat doar din prezența variantei la copil?","GBA1 (lysosomal enzyme): a parent has a susceptibility variant. What follows from its presence in a child alone?",["Diagnosticul este cert / Diagnosis is certain","Vârsta debutului este certă / Onset age is certain","Riscul este zero / Risk is zero","Varianta poate modifica susceptibilitatea; boala nu este certă / Susceptibility may change; disease is not certain"],3,"susceptibility"],
 ["Există un bunic diagnosticat cu Parkinson, dar nu există un rezultat molecular. Ce se poate calcula riguros din aceste informații?","A grandparent has Parkinson disease, but there is no molecular result. What can be calculated rigorously from these facts?",["Nu se poate stabili un procent individual de transmitere a unei variante specifice / No individual transmission percentage for a specific variant","50% sigur / Exactly 50%","25% sigur / Exactly 25%","0% sigur / Exactly 0%"],0,"uncertainty"],
 ["PGT-M (testare genetică preimplantațională pentru o variantă familială): embrionul nu prezintă varianta țintă testată. Ce concluzie este justificată?","PGT-M (preimplantation genetic testing for a familial variant): the embryo tests negative for the target variant. Which conclusion is justified?",["Toate bolile genetice sunt excluse / All genetic diseases excluded","Rezultatul privește varianta țintă, cu limitele testului / Result concerns target variant, subject to test limitations","Parkinson este imposibil / Parkinson impossible","Implantarea este garantată / Implantation guaranteed"],1,"pgt"],
 ["Exercițiu matematic fictiv: transmitere 50%; penetranță până la o vârstă fixată 40% în rândul purtătorilor. Care este probabilitatea comună de a moșteni varianta și a manifesta boala până la acea vârstă, sub ipotezele date?","Fictional math: transmission 50%; penetrance by a fixed age 40% among carriers. Joint probability of inheritance and disease by that age under these assumptions?",["40%","90%","20%","50%"],2,"joint"]
 ],
 B:[
 ["SNCA (alfa-sinucleină): un părinte are o variantă patogenă heterozigotă, celălalt nu are varianta. Care este probabilitatea de a NU moșteni varianta?","SNCA (alpha-synuclein): one parent has a heterozygous pathogenic variant; the other lacks it. Probability of NOT inheriting the variant?",["0%","25%","50%","100%"],2,"dominant"],
 ["PINK1 (controlul calității mitocondriale): ambii părinți sunt heterozigoți pentru variante patogene compatibile, cu transmitere recesivă. Care este probabilitatea de a moșteni exact o variantă?","PINK1 (mitochondrial quality control): both parents are heterozygous for compatible pathogenic variants under a recessive model. Probability of inheriting exactly one variant?",["25%","100%","0%","50%"],3,"recessive"],
 ["O variantă are penetranță dependentă de vârstă. Ce nu putem deduce doar din statutul de purtător?","A variant has age-dependent penetrance. What cannot be inferred from carrier status alone?",["Diagnosticul și vârsta exactă a debutului / Diagnosis and exact age at onset","Faptul că varianta este prezentă / That the variant is present","Faptul că există informație genetică / Genetic information exists","Identitatea variantei din raport / Identity of reported variant"],0,"penetrance"],
 ["GBA1 (enzimă lizozomală): o persoană are o variantă asociată susceptibilității la Parkinson, dar nu are simptome. Ce interpretare este adecvată?","GBA1 (lysosomal enzyme): a person has a Parkinson susceptibility variant but no symptoms. Appropriate interpretation?",["Are obligatoriu Parkinson / Necessarily has Parkinson","Susceptibilitatea genetică nu constituie diagnostic / Genetic susceptibility is not a diagnosis","Nu poate transmite varianta / Cannot transmit variant","Va avea debut la o vârstă exactă / Onset age is fixed"],1,"susceptibility"],
 ["Raportul genetic indică o variantă cu semnificație incertă (VUS). Ce concluzie este justificată?","A genetic report identifies a variant of uncertain significance (VUS). Which conclusion is justified?",["Varianta este sigur benignă / Definitely benign","Varianta este sigur patogenă / Definitely pathogenic","Nu poate fi tratată drept dovadă de patogenitate confirmată / Not evidence of confirmed pathogenicity","Riscul clinic individual este 50% / Individual disease risk is 50%"],2,"uncertainty"],
 ["Un rezultat PGT-M nu identifică varianta familială căutată. Ce NU demonstrează acest rezultat?","A PGT-M result does not detect the targeted familial variant. What does it NOT demonstrate?",["Ce variantă a fost investigată / Which variant was tested","Că testarea a vizat o anumită variantă / That a specific variant was targeted","Că există limite tehnice / That technical limits exist","Absența tuturor riscurilor genetice viitoare / Absence of all future genetic risks"],3,"pgt"],
 ["Exercițiu matematic fictiv: transmitere 25%; penetranță până la o vârstă fixată 60% în rândul purtătorilor. Care este probabilitatea comună de transmitere și manifestare până la acea vârstă, sub ipotezele date?","Fictional math: transmission 25%; penetrance by a fixed age 60% among carriers. Joint probability of transmission and manifestation by that age under these assumptions?",["15%","60%","25%","85%"],0,"joint"]
 ]};
let gri=null,griPhase="intro",griClock=0,griIndex=0,griDraft={answer:null,confidence:null},griTraining={model:"",penetrance:30};
const griResetDraft=()=>{griDraft={answer:null,confidence:null}};
const griBrier=phase=>{const r=gri.records.filter(x=>x.phase===phase);return r.reduce((a,x)=>a+(x.confidence/100-x.correct)**2,0)/r.length};
const randBit=()=>crypto.getRandomValues(new Uint8Array(1))[0]&1;
const griId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
const griScore=phase=>gri.records.filter(x=>x.phase===phase&&x.correct===1).length;
const griForm=()=>griPhase==="pre"?gri.first:gri.first==="A"?"B":"A";
const griText=[
 ["Transmitere dominantă","Dominant transmission","În modelul heterozigot × fără varianta țintă, probabilitatea transmiterii este 1/2 pentru fiecare concepție. Nu reprezintă probabilitatea bolii.","In a heterozygous × target-variant-negative model, transmission is 1/2 for each conception, not disease probability."],
 ["Transmitere recesivă","Recessive transmission","Doi heterozigoți pentru variante compatibile: 1/4 două variante, 1/2 exact una, 1/4 niciuna, în modelul mendelian simplificat.","Two heterozygotes with compatible variants: 1/4 two variants, 1/2 exactly one, 1/4 neither, under a simplified Mendelian model."],
 ["Penetranță și susceptibilitate","Penetrance and susceptibility","Penetranța reprezintă proporția purtătorilor care manifestă un fenotip într-un context definit, inclusiv vârsta. LRRK2 poate avea penetranță incompletă; GBA1 poate modifica susceptibilitatea. Statutul genetic nu constituie diagnostic.","Penetrance is the proportion of carriers expressing a phenotype in a defined context, including age. LRRK2 can have reduced penetrance; GBA1 can modify susceptibility. Genetic status is not a diagnosis."],
 ["Incertitudine și PGT-M","Uncertainty and PGT-M","Antecedentele fără confirmare moleculară și variantele VUS nu justifică un procent individual pentru o variantă patogenă specifică. PGT-M vizează o variantă determinată și nu exclude toate riscurile genetice sau clinice.","Family history without molecular confirmation and VUS do not justify an individual percentage for a specific pathogenic variant. PGT-M targets a defined variant and does not exclude all genetic or clinical risks."],
 ["Probabilitate comună","Joint probability","P(transmitere și manifestare până la vârsta dată) = P(transmitere) × P(manifestare până la acea vârstă | transmitere). Exemplu fictiv: 50% × 30% = 15%. Nu reprezintă riscul total de Parkinson.","P(transmission and manifestation by given age) = P(transmission) × P(manifestation by that age | transmission). Fictional example: 50% × 30% = 15%. Not total Parkinson risk."]
 ];
function griExport(){
 const cols=["id","version","cohort","arm","form_order","pre_score","post_score","delta","training_ms","training_actions","phase","form","item","domain","answer","correct","confidence_pct","response_ms"];
 const rows=gri.records.map(x=>[gri.id,GRI_VERSION,gri.cohort,gri.arm,gri.first==="A"?"AB":"BA",griScore("pre"),griScore("post"),griScore("post")-griScore("pre"),gri.trainingMs,gri.actions,x.phase,x.form,x.item,x.domain,x.answer,x.correct,x.confidence,x.ms]);
 const url=URL.createObjectURL(new Blob([cols.join(",")+"\n"+rows.map(x=>x.join(",")).join("\n")+"\n"],{type:"text/csv;charset=utf-8"}));
 const a=E("a",null,document.body);a.href=url;a.download="NALIA_GRI_DEMO_"+gri.id+".csv";a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function griDiagram(parent,values,labels){
 const row=E("div",null,parent);row.style.cssText="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0";
 values.forEach((v,i)=>{const el=E("div",labels[i]+": "+v+"%",row);el.style.cssText="flex:1;min-width:100px;border:1px solid #aebfb5;background:#f1f7f3;border-radius:10px;padding:12px;text-align:center"});
}
function drawStudy(){
 study.replaceChildren();heading(study,"NALIA — evaluarea raționamentului genetic aplicat (GRI)","NALIA — Genetic reasoning assessment (GRI)");
 para(study,"DEMONSTRAȚIE LOCALĂ • versiune 0.1.1 • instrument nevalidat; nu este deschis pentru recrutare. Cazuri fictive. Fără date personale sau genetice; fără transmitere automată. Nu folosiți rezultatele pentru decizii clinice.","LOCAL DEMONSTRATION • version 0.1.1 • unvalidated; not open for recruitment. Fictional cases. No personal or genetic data; no automatic transfer. Not for clinical decisions.");
 if(griPhase==="intro"){
 const crsLink=E("a",t("NALIA Pharma / NALIA Embryo — simulări profesionale DEMO","NALIA Pharma / NALIA Embryo — professional simulations DEMO"),E("p",null,study));crsLink.href="crs.html";
 para(study,"14 sarcini obiective: 7 înainte, 7 după. Două brațe cu același conținut: text și explorare interactivă. Formele A/B sunt contrabalansate. Încrederea în fiecare răspuns și timpul scurs sunt înregistrate local; nu se oferă feedback înainte de final. Parcurgeți sesiunea fără ajutor extern și fără a părăsi modulul.","14 objective tasks: 7 before, 7 after. Two arms with identical content: text and interactive exploration. A/B forms counterbalanced. Confidence and elapsed time recorded locally; no feedback before completion. Complete the session without external assistance or leaving the module.");
 const label=E("label",t("Cohortă demonstrativă: ","Demo cohort: "),study),sel=E("select",null,label);
 for(const [v,a,b] of [["","Selectați","Select"],["G1","Cadre medicale","Healthcare professionals"],["G2","Persoane în formare medicală","Medical trainees"],["G3","Fără formare medicală","No medical training"]]){const o=E("option",t(a,b),sel);o.value=v}
 const l=E("label",null,E("p",null,study)),c=E("input",null,l);c.type="checkbox";l.append(t(" Confirm că testez doar demonstrativ, fără colectare de date de cercetare."," I confirm demo testing only, not research data collection."));
 const msg=E("p",null,study);msg.setAttribute("role","alert");
 btn(study,"Începe demonstrația","Start demonstration",()=>{if(!sel.value||!c.checked){msg.textContent=t("Selectați cohorta și confirmați testarea demonstrativă.","Select cohort and confirm demo testing.");return}gri={id:griId(),cohort:sel.value,first:randBit()?"A":"B",arm:null,records:[],actions:0,trainingMs:0};griPhase="pre";griIndex=0;griResetDraft();griTraining={model:"",penetrance:30};griClock=performance.now();drawStudy()});return;
 }
 if(griPhase==="pre"||griPhase==="post"){
 const form=griForm(),q=griForms[form][griIndex];
 para(study,(griPhase==="pre"?t("Evaluare inițială","Baseline"):t("Evaluare finală","Post-test"))+" · "+(griIndex+1)+"/7");
 const field=E("fieldset",null,study);field.style.cssText="padding:14px;border:1px solid #c9d6d0;border-radius:10px";
 E("legend",q[ro()?0:1],field);
 let answer=griDraft.answer,confidence=griDraft.confidence;
 q[2].forEach((opt,i)=>{const l=E("label",null,field);l.style.cssText="display:flex;gap:8px;margin:10px 0;align-items:flex-start";const r=E("input",null,l);r.type="radio";r.name="griAnswer";r.checked=answer===i;r.onchange=()=>{answer=i;griDraft.answer=i};const parts=opt.split(" / ");l.append(parts.length===2?parts[ro()?0:1]:opt)});
 const l=E("label",t("Cât de sigur(ă) sunteți că răspunsul este corect? ","How confident are you that your answer is correct? "),E("p",null,study)),sel=E("select",null,l);
 for(const v of ["",0,10,20,30,40,50,60,70,80,90,100]){const o=E("option",v===""?t("Selectați","Select"):v+"%",sel);o.value=v}
 sel.value=confidence===null?"":String(confidence);sel.onchange=()=>{confidence=sel.value===""?null:Number(sel.value);griDraft.confidence=confidence};
 const msg=E("p",null,study);msg.setAttribute("role","alert");
 btn(study,griIndex===6?t("Încheie etapa","Finish phase"):t("Sarcina următoare","Next task"),griIndex===6?"Finish phase":"Next task",()=>{if(answer===null||confidence===null){msg.textContent=t("Selectați răspunsul și nivelul de încredere.","Select an answer and confidence.");return}gri.records.push({phase:griPhase,form,item:form+(griIndex+1),domain:q[4],answer:answer+1,correct:Number(answer===q[3]),confidence,ms:Math.round(performance.now()-griClock)});griResetDraft();griIndex++;if(griIndex===7){if(griPhase==="pre"){gri.arm=randBit()?"interactive":"text";griPhase="training"}else griPhase="done";griIndex=0}griClock=performance.now();drawStudy()});
 }else if(griPhase==="training"){
 heading(study,gri.arm==="text"?"Material convențional":"Material interactiv",gri.arm==="text"?"Conventional material":"Interactive material");
 for(const entry of griText){heading(study,entry[0],entry[1]);para(study,entry[2],entry[3])}
 if(gri.arm==="interactive"){
 heading(study,"Simulator integrat — cazuri fictive","Integrated simulator — fictional cases");
 const label=E("label",t("Alegeți modelul: ","Choose model: "),study),sel=E("select",null,label);
 for(const [v,a,b] of [["","Selectați","Select"],["dom","LRRK2 – un părinte heterozigot","LRRK2 – one heterozygous parent"],["rec","PRKN – doi părinți heterozigoți","PRKN – two heterozygous parents"],["unknown","Raport VUS / fără confirmare","VUS / unconfirmed report"]]){const o=E("option",t(a,b),sel);o.value=v}
 const panel=E("div",null,study);
 const showModel=()=>{panel.replaceChildren();const v={report:sel.value==="unknown"?"vus":"confirmed",donor:"no",pgt:"no",gene:sel.value==="rec"?"PRKN":"LRRK2",model:sel.value==="rec"?"both":"one"};if(!sel.value)return;const x=evaluate(v);if(x.p===undefined)para(panel,"Date insuficiente pentru un procent justificat.","Insufficient data for a justified percentage.");else if(x.code==="biallelic")griDiagram(panel,[x.p,x.carrier,x.none],[t("Două variante","Two variants"),t("O variantă","One variant"),t("Nicio variantă","No variant")]);else griDiagram(panel,[x.p,100-x.p],[t("Varianta transmisă","Variant transmitted"),t("Varianta netransmisă","Variant not transmitted")]);};sel.value=griTraining.model;showModel();sel.onchange=()=>{griTraining.model=sel.value;gri.actions++;showModel()};
 const l=E("label",t("Penetranță ipotetică (exercițiu, nu estimare clinică): ","Hypothetical penetrance (exercise, not clinical estimate): "),E("p",null,study)),range=E("input",null,l);range.type="range";range.min=0;range.max=100;range.step=10;range.value=griTraining.penetrance;
 const out=E("p",null,study);const refresh=()=>out.textContent="50% × "+range.value+"% = "+(Number(range.value)/2)+"%";refresh();range.oninput=()=>{griTraining.penetrance=Number(range.value);refresh()};range.onchange=()=>gri.actions++;
 }
 btn(study,"Începe evaluarea finală","Begin post-test",()=>{gri.trainingMs=Math.round(performance.now()-griClock);griPhase="post";griIndex=0;griClock=performance.now();drawStudy()});
 }else if(griPhase==="done"){
 heading(study,"Rezultate demonstrative","Demo results");
 para(study,"T0: "+griScore("pre")+"/7 | T1: "+griScore("post")+"/7 | Δ: "+(griScore("post")-griScore("pre")),"T0: "+griScore("pre")+"/7 | T1: "+griScore("post")+"/7 | Δ: "+(griScore("post")-griScore("pre")));
 para(study,"Scor Brier (0–1; mai mic = mai bun): T0 "+griBrier("pre").toFixed(3)+" | T1 "+griBrier("post").toFixed(3),"Brier score (0–1; lower = better): T0 "+griBrier("pre").toFixed(3)+" | T1 "+griBrier("post").toFixed(3));
 para(study,"Surse pentru revizuirea științifică: GeneReviews — Monogenic Parkinson Disease Overview și LRRK2-Related Parkinson Disease. Valorile de penetranță din exercițiile matematice sunt fictive.","Scientific review sources: GeneReviews — Monogenic Parkinson Disease Overview and LRRK2-Related Parkinson Disease. Penetrance values in math exercises are fictional.");
 const source=E("a","GeneReviews – Monogenic Parkinson Disease Overview",study);source.href="https://www.ncbi.nlm.nih.gov/books/NBK1223/";source.target="_blank";source.rel="noopener noreferrer";
 const asrm=E("a","ASRM – PGT-M (2023)",E("p",null,study));asrm.href="https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/";asrm.target="_blank";asrm.rel="noopener noreferrer";
 para(study,"CSV în format lung: 14 rânduri, cu braț, ordine, item, corectitudine, încredere și timp. Aceste date DEMO nu sunt date de cercetare.","Long-format CSV: 14 rows with arm, order, item, accuracy, confidence and time. DEMO data are not research data.");
 btn(study,"Exportă CSV DEMO","Export DEMO CSV",griExport);
 }
 btn(study,"Abandonează și șterge sesiunea","Withdraw and erase session",()=>{gri=null;griPhase="intro";griIndex=0;griResetDraft();griTraining={model:"",penetrance:30};drawStudy()});
}
if(Object.values(griForms).some(f=>f.length!==7||f.some(q=>q[2].length!==4||q[3]<0||q[3]>3))||griForms.A.some((q,i)=>q[4]!==griForms.B[i][4]))throw Error("GRI item bank self-check failed");
const base={report:"confirmed",donor:"no",pgt:"no"};
const checks=[[{...base,gene:"LRRK2",model:"one"},50],[{...base,gene:"SNCA",model:"grand"},25],[{...base,gene:"PRKN",model:"both"},25],[{...base,gene:"PINK1",model:"carrier"},50],[{...base,gene:"GBA1",model:"one"},50],[{...base,gene:"GBA1",model:"grand"},undefined],[{...base,gene:"PRKN",model:"one"},undefined],[{...base,gene:"LRRK2",model:"one",report:"vus"},undefined],[{...base,gene:"LRRK2",model:"one",donor:"yes"},undefined],[{...base,gene:"LRRK2",model:"one",pgt:"done"},undefined],[{...base,gene:"unknown",model:"one"},undefined]];
if(checks.some(([v,p])=>evaluate(v).p!==p))throw Error("NALIA calculator self-test failed");
window.naliaRDGPAInfo={version:GRI_VERSION,logicChecks:checks.length,itemCount:14,forms:2,mode:"demo"};
drawCalc();drawStudy();let last=document.documentElement.lang;new MutationObserver(()=>{if(last!==document.documentElement.lang){last=document.documentElement.lang;drawCalc();drawStudy()}}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();