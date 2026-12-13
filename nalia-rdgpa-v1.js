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
 const staged=E("p",null,calc);const stageLink=E("a",t("Studiu pilot pentru publicul larg — candidat sintetic","Public educational pilot — synthetic candidate"),staged);stageLink.href="public-educational-pilot-staging.html";stageLink.target="_blank";stageLink.rel="noopener noreferrer";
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
/* NALIA-GRI 0.1.2: local demonstration only. No personal genetic inputs. */
const GRI_VERSION="GRI-0.1.3-demo";
const griForms={
  "A": [
    [
      "Într-un caz fictiv, un părinte are o variantă patogenă LRRK2 într-o singură copie, iar celălalt nu are varianta. Primul copil a moștenit-o. Care este probabilitatea ca următorul copil să moștenească varianta, în modelul mendelian?",
      "In a fictional case, one parent carries one copy of a pathogenic LRRK2 variant and the other does not. Their first child inherited it. Under Mendelian inheritance, what is the probability that the next child inherits it?",
      [
        "25%",
        "50%",
        "75%",
        "100%"
      ],
      1,
      "dominant"
    ],
    [
      "Doi părinți sunt heterozigoți pentru variante patogene PRKN în aceeași genă, cu transmitere autosomal recesivă. Care este probabilitatea ca un copil să moștenească câte o variantă de la fiecare părinte?",
      "Both parents are heterozygous for pathogenic PRKN variants in the same gene under autosomal recessive inheritance. What is the probability that a child inherits one variant from each parent?",
      [
        "50%",
        "75%",
        "25%",
        "100%"
      ],
      2,
      "recessive"
    ],
    [
      "Într-un lot fictiv de 100 de purtători ai unei variante LRRK2, 60 au manifestat boala până la 70 de ani, iar 40 nu. Toți au fost urmăriți până la acea vârstă. Ce exprimă proporția de 60%?",
      "In a fictional group of 100 LRRK2 variant carriers, 60 developed disease by age 70 and 40 did not. All were followed to that age. What does 60% represent?",
      [
        "Proporția copiilor care moștenesc varianta / Proportion of children inheriting the variant",
        "Proporția bolnavilor care au varianta / Proportion of affected people carrying the variant",
        "Proporția purtătorilor cu boală până la 70 de ani / Proportion of carriers affected by age 70",
        "Proporția populației generale cu boală până la 70 de ani / Proportion of the general population affected by age 70"
      ],
      2,
      "penetrance"
    ],
    [
      "Un adult fără simptome are o variantă GBA1 asociată unui risc crescut de Parkinson. Raportul nu oferă o estimare individuală. Ce interpretare este susținută?",
      "An asymptomatic adult carries a GBA1 variant associated with increased Parkinson risk. The report gives no individual estimate. Which interpretation is supported?",
      [
        "Statutul genetic permite estimarea vârstei debutului / Genetic status allows estimation of age at onset",
        "Statutul genetic confirmă un diagnostic preclinic / Genetic status confirms a preclinical diagnosis",
        "Statutul genetic permite calculul riscului individual exact / Genetic status allows calculation of exact individual risk",
        "Statutul genetic indică susceptibilitate, nu un diagnostic / Genetic status indicates susceptibility, not a diagnosis"
      ],
      3,
      "susceptibility"
    ],
    [
      "O bunică are Parkinson, iar raportul molecular descrie o variantă cu semnificație incertă (VUS). Ce concluzie privind rolul patogen al variantei este susținută de date?",
      "A grandmother has Parkinson disease and a molecular report describes a variant of uncertain significance (VUS). Which conclusion about the variant's pathogenic role is supported?",
      [
        "Rolul patogen rămâne nedeterminat fără dovezi suplimentare / Pathogenicity remains undetermined without additional evidence",
        "Rolul patogen este confirmat de antecedentul familial / Pathogenicity is confirmed by family history",
        "Rolul patogen este exclus prin clasificarea VUS / Pathogenicity is excluded by VUS classification",
        "Rolul patogen se stabilește din vârsta debutului / Pathogenicity is established from age at onset"
      ],
      0,
      "uncertainty"
    ],
    [
      "Un raport PGT-M pentru o variantă familială LRRK2 indică faptul că varianta țintă nu a fost detectată în proba embrionară. Ce concluzie susține raportul?",
      "A PGT-M report for a familial LRRK2 variant states that the target variant was not detected in the embryo sample. Which conclusion does the report support?",
      [
        "Riscul de Parkinson din alte cauze este cuantificat / Parkinson risk from other causes is quantified",
        "Varianta țintă nu a fost detectată, în limitele testului / The target variant was not detected, within test limitations",
        "Riscul altor boli monogenice este redus prin același test / Risk of other monogenic disorders is reduced by the same test",
        "Potențialul de implantare este estimat din rezultat / Implantation potential is estimated from the result"
      ],
      1,
      "pgt"
    ],
    [
      "Într-un model matematic fictiv, probabilitatea transmiterii unei variante este 50%, iar dintre purtători 40% manifestă boala până la vârsta specificată. Care este probabilitatea de a moșteni varianta ȘI de a manifesta boala până la acea vârstă?",
      "In a fictional mathematical model, variant transmission is 50% and 40% of carriers develop disease by a specified age. What is the probability of both inheriting the variant AND developing disease by that age?",
      [
        "40%","30%","20%","50%"
      ],
      2,
      "joint"
    ]
  ],
  "B": [
    [
      "Într-un caz fictiv, un părinte are o variantă patogenă SNCA într-o singură copie, iar celălalt nu are varianta. Primul copil nu a moștenit-o. Care este probabilitatea ca următorul copil să moștenească varianta, în modelul mendelian?",
      "In a fictional case, one parent carries one copy of a pathogenic SNCA variant and the other does not. Their first child did not inherit it. Under Mendelian inheritance, what is the probability that the next child inherits it?",
      [
        "75%",
        "25%",
        "50%",
        "0%"
      ],
      2,
      "dominant"
    ],
    [
      "Doi părinți sunt heterozigoți pentru variante patogene PINK1 în aceeași genă, cu transmitere autosomal recesivă. Care este probabilitatea ca un copil să moștenească câte o variantă de la fiecare părinte?",
      "Both parents are heterozygous for pathogenic PINK1 variants in the same gene under autosomal recessive inheritance. What is the probability that a child inherits one variant from each parent?",
      [
        "75%",
        "100%",
        "50%",
        "25%"
      ],
      3,
      "recessive"
    ],
    [
      "Într-un lot fictiv de 100 de purtători ai unei variante LRRK2, 35 au manifestat boala până la 65 de ani, iar 65 nu. Toți au fost urmăriți până la acea vârstă. Ce exprimă proporția de 35%?",
      "In a fictional group of 100 LRRK2 variant carriers, 35 developed disease by age 65 and 65 did not. All were followed to that age. What does 35% represent?",
      [
        "Proporția purtătorilor cu boală până la 65 de ani / Proportion of carriers affected by age 65",
        "Proporția bolnavilor care au varianta / Proportion of affected people carrying the variant",
        "Proporția populației generale cu boală până la 65 de ani / Proportion of the general population affected by age 65",
        "Proporția copiilor care moștenesc varianta / Proportion of children inheriting the variant"
      ],
      0,
      "penetrance"
    ],
    [
      "O adultă fără simptome are o variantă GBA1 asociată unui risc crescut de Parkinson. Raportul nu oferă o estimare individuală. Ce interpretare este susținută?",
      "An asymptomatic adult woman carries a GBA1 variant associated with increased Parkinson risk. The report gives no individual estimate. Which interpretation is supported?",
      [
        "Statutul genetic permite calculul riscului individual exact / Genetic status allows calculation of exact individual risk",
        "Statutul genetic indică susceptibilitate, nu un diagnostic / Genetic status indicates susceptibility, not a diagnosis",
        "Statutul genetic confirmă un diagnostic preclinic / Genetic status confirms a preclinical diagnosis",
        "Statutul genetic permite estimarea vârstei debutului / Genetic status allows estimation of age at onset"
      ],
      1,
      "susceptibility"
    ],
    [
      "Un părinte are Parkinson, iar raportul molecular descrie o variantă cu semnificație incertă (VUS). Ce concluzie privind rolul patogen al variantei este susținută de date?",
      "A parent has Parkinson disease and a molecular report describes a variant of uncertain significance (VUS). Which conclusion about the variant's pathogenic role is supported?",
      [
        "Rolul patogen este confirmat de antecedentul familial / Pathogenicity is confirmed by family history",
        "Rolul patogen este exclus prin clasificarea VUS / Pathogenicity is excluded by VUS classification",
        "Rolul patogen rămâne nedeterminat fără dovezi suplimentare / Pathogenicity remains undetermined without additional evidence",
        "Rolul patogen se stabilește din vârsta debutului / Pathogenicity is established from age at onset"
      ],
      2,
      "uncertainty"
    ],
    [
      "Un raport PGT-M pentru o variantă familială SNCA indică faptul că varianta țintă nu a fost detectată în proba embrionară. Ce concluzie susține raportul?",
      "A PGT-M report for a familial SNCA variant states that the target variant was not detected in the embryo sample. Which conclusion does the report support?",
      [
        "Potențialul de implantare este estimat din rezultat / Implantation potential is estimated from the result",
        "Riscul altor boli monogenice este redus prin același test / Risk of other monogenic disorders is reduced by the same test",
        "Riscul de Parkinson din alte cauze este cuantificat / Parkinson risk from other causes is quantified",
        "Varianta țintă nu a fost detectată, în limitele testului / The target variant was not detected, within test limitations"
      ],
      3,
      "pgt"
    ],
    [
      "Într-un model matematic fictiv, probabilitatea transmiterii unei variante este 50%, iar dintre purtători 60% manifestă boala până la vârsta specificată. Care este probabilitatea de a moșteni varianta ȘI de a manifesta boala până la acea vârstă?",
      "In a fictional mathematical model, variant transmission is 50% and 60% of carriers develop disease by a specified age. What is the probability of both inheriting the variant AND developing disease by that age?",
      [
        "30%","60%","50%","20%"
      ],
      0,
      "joint"
    ]
  ]
};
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
 para(study,"DEMONSTRAȚIE LOCALĂ • GRI-0.1.3-demo • instrument nevalidat; nu este deschis pentru recrutare. Cazuri fictive. Fără date personale sau genetice; fără transmitere automată. Nu folosiți rezultatele pentru decizii clinice.","LOCAL DEMONSTRATION • GRI-0.1.3-demo • unvalidated; not open for recruitment. Fictional cases. No personal or genetic data; no automatic transfer. Not for clinical decisions.");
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