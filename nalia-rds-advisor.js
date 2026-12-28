/* NALIA EM Statistical Advisor 1.0 — methodological guidance, not automatic inference. */
const NaliaAdvisor=(()=>{
"use strict";
const version="NALIA-ADVISOR-1.0.0";
const methods={
variance_ratio:{title:"Test F pentru raportul varianțelor",purpose:"Compară dispersia a două populații.",columns:"A: rezultat numeric; B: două grupuri.",check:"Grupuri independente, distribuții normale, varianțe pozitive.",read:"Raport F, grade de libertate și p bilaterală.",limit:"Sensibil la non-normalitate; nu demonstrează egalitatea varianțelor.",example:"Compararea variabilității a două metode de măsurare."},
paired_effect:{title:"Cohen dz",purpose:"Măsoară magnitudinea standardizată a schimbării în perechi.",columns:"A: înainte; B: după.",check:"Perechi aliniate și independente; deviația standard a diferențelor pozitivă.",read:"Diferența medie, deviația standard a diferențelor și dz.",limit:"Estimare descriptivă fără interval de încredere; nu demonstrează cauzalitate.",example:"Schimbarea scorului după instruire."},
describe:{title:"Statistică descriptivă",purpose:"Descrie distribuția unei variabile cantitative.",columns:"A: variabila numerică de interes; B: nu este necesară.",check:"Verificați unitățile, valorile lipsă, erorile și extremele. Distribuția asimetrică se descrie util prin mediană și Q1–Q3.",read:"n, medie, DS, mediană, Q1–Q3, minim și maxim.",limit:"Nu testează ipoteze și nu oferă frecvențe pentru variabile nominale.",example:"Distribuția vârstei într-un eșantion."},
paired:{title:"Diferențe perechi — descriptiv",purpose:"Descrie modificarea individuală între două măsurători.",columns:"A: înainte; B: după, aceeași unitate pe fiecare rând.",check:"Aceeași scară și aceleași persoane; perechi aliniate, fără duplicarea participanților.",read:"Media și mediana diferențelor după − înainte, numărul diferențelor pozitive, negative și nule.",limit:"Nu oferă un test de semnificație.",example:"Modificarea scorului după un curs."},
correlation:{title:"Corelații Pearson și Spearman",purpose:"Cuantifică asocierea dintre două variabile numerice sau ranguri ordonate codate numeric.",columns:"A și B: măsurători corespunzătoare aceleiași unități.",check:"Pentru Pearson: relație liniară și valori extreme. Pentru Spearman: relație monotonă și codificare ordinală corectă. Examinați graficul de dispersie; observațiile între rânduri trebuie să fie independente.",read:"Pearson r pentru asocierea liniară; Spearman ρ pentru asocierea monotonă; semnul și magnitudinea, în context.",limit:"Nu calculează p sau IC; corelația nu implică o cauză și nu măsoară acordul.",example:"Asocierea dintre vârstă și un scor numeric."},
regression:{title:"Evaluarea predicțiilor continue",purpose:"Evaluează predicții numerice deja produse de un model.",columns:"A: rezultat observat; B: predicția numerică pentru aceeași unitate.",check:"Aceleași unități și orizont de predicție; separarea datelor de evaluare de antrenare dacă se urmărește performanța în date noi.",read:"MAE, RMSE, abatere medie prezis − observat, R² și Spearman.",limit:"Nu antrenează un model și nu demonstrează singură validitatea externă.",example:"Temperaturi observate versus temperaturi prezise."},
welch:{title:"Test t Welch — două grupuri independente",purpose:"Compară mediile unui rezultat numeric între exact două grupuri distincte.",columns:"A: rezultat numeric; B: grup cu exact două niveluri.",check:"Independență, eșantion suficient pentru inferență, fără extreme dominante; în eșantioane mici verificați distribuțiile. Nu impune varianțe egale.",read:"Diferența mediilor grup 1 − grup 2, IC95%, t, grade de libertate și p bilaterală.",limit:"Nu este pentru măsurători repetate; p nesemnificativ nu dovedește echivalența.",example:"Scoruri în două clase independente."},
paired_t:{title:"Test t pentru perechi",purpose:"Testează dacă media diferențelor dintre două măsurători pereche diferă de zero.",columns:"A: înainte; B: după (perechi aliniate pe rând).",check:"Perechi independente între ele; distribuția diferențelor, nu a celor două coloane separat, trebuie să permită inferența t.",read:"Diferență medie după − înainte, IC95%, t și p bilaterală.",limit:"Fără grup de control, schimbarea nu poate fi atribuită automat intervenției.",example:"Scorurile acelorași cursanți înainte și după instruire."},
anova:{title:"ANOVA unifactorială clasică",purpose:"Testează egalitatea mediilor în trei sau mai multe grupuri independente (motorul acceptă și două).",columns:"A: rezultat numeric; B: factor de grup, 2–20 niveluri.",check:"Independență, reziduuri aproximativ normale și varianțe comparabile; inspectați distribuțiile și mărimea grupurilor.",read:"F, grade de libertate, p și eta pătrat (η²); mediile pe grup.",limit:"Testul global nu arată ce grupuri diferă. Post-hoc, Welch ANOVA și corecții multiple nu sunt disponibile aici.",example:"Compararea scorurilor în trei grupe de studiu."},
ols:{title:"Regresie liniară simplă",purpose:"Estimează relația dintre un predictor numeric și un rezultat numeric.",columns:"A: predictor X; B: rezultat Y.",check:"Independență, relație liniară, varianță reziduală constantă, reziduuri adecvate pentru inferență și observații influente.",read:"Panta, interceptul, IC95%, p și R².",limit:"Nu ajustează confundori, nu este regresie multiplă/logistică și nu demonstrează cauzalitate.",example:"Estimarea relației dintre orele de studiu și punctaj."},
binary:{title:"Evaluarea predicțiilor binare",purpose:"Evaluează probabilitățile deja generate pentru un rezultat cu două clase.",columns:"A: rezultat observat 0/1; B: probabilitate pentru clasa 1, între 0 și 1.",check:"Ambele clase pentru AUC; predicții aliniate, date de evaluare independente de dezvoltare, dacă se urmărește generalizarea.",read:"AUC pentru discriminare, Brier pentru eroarea probabilistică, prevalență și probabilitate medie.",limit:"Nu antrenează regresie logistică; Brier nu înlocuiește evaluarea calibrării, iar AUC nu măsoară utilitatea clinică.",example:"Rezultatul unui examen 0/1 și probabilitatea estimată de promovare."}
};
function advise(v={}){
 const {goal="",type="",design="",assumptions="",units="",predictor="",predictions="",compareTarget=""}=v;
 const no=(message,next="")=>({method:null,message,next});
 const yes=(method,message,next="")=>({method,message,next});
 if(!goal||!type)return no("Selectați obiectivul și tipul rezultatului.");
 if(goal==="describe")return type==="numeric"?yes("describe","Începeți prin descrierea distribuției și a datelor lipsă."):no("Pentru variabile categoriale/ordinale sunt utile frecvențele și procentele; acest modul are doar descriere numerică.","Nu transformați arbitrar categorii în numere.");
 if(type==="time")return no("Datele timp-până-la-eveniment, cu cenzurare, necesită analiză de supraviețuire, indisponibilă aici.");
 if(units!=="independent")return no(units==="clustered"?"Observațiile repetate sau grupate necesită metode care tratează dependența; motorul actual nu le modelează.":"Precizați dacă rândurile/perechile sunt independente între ele.");
 if(goal==="compare"){
  if(!design)return no("Precizați dacă grupurile sunt independente sau măsurătorile sunt pereche.");
  if(design==="complex")return no("Designul longitudinal, factorial sau cu mai multe măsurători necesită metode dedicate.");
  if(type!=="numeric")return no("Comparația rezultatelor ordinale sau categoriale cere alte metode.",type==="ordinal"?"Exemple: Mann–Whitney, Wilcoxon sau Kruskal–Wallis, în funcție de design.":"Exemple: Chi-pătrat/Fisher pentru grupuri independente sau McNemar pentru două măsurători binare pereche.");
  if(design==="paired"&&compareTarget==="summary")return yes("paired","Descrieți modificările individuale, fără testarea ipotezei.");
  if(!compareTarget)return no("Precizați dacă doriți o descriere a diferențelor sau un test al mediilor.");
  if(compareTarget==="summary")return yes("describe","Descrieți rezultatul numeric; pentru rezumate separate pe grup importați subseturi definite anterior, fără selecție bazată pe rezultate.");
  if(assumptions==="violated")return no("Nu este indicat să aplicați automat testul parametric cu ipoteze material încălcate.",design==="many"?"Evaluați Welch ANOVA pentru varianțe inegale sau o metodă robustă adecvată.":design==="paired"?"Descrierea diferențelor rămâne posibilă; evaluați o metodă robustă sau Wilcoxon, după ipoteza de cercetare.":"Evaluați o metodă robustă sau Mann–Whitney dacă întrebarea despre distribuții/ranguri este potrivită.");
  const m={two:"welch",paired:"paired_t",many:"anova"}[design];if(!m)return no("Designul nu este acoperit.");
  return yes(m,assumptions==="checked"?"Metodă candidată pe baza designului și a ipotezelor declarate.":"Metodă candidată, condiționată de verificarea ipotezelor.","Începeți cu "+(design==="paired"?"Diferențe perechi (descriptiv).":"Statistica descriptivă.")+(design==="many"?" Pentru comparații între grupuri, planificați post-hoc adecvat.":""));
 }
 if(goal==="association"){
  if(!["numeric","ordinal"].includes(type)||!["numeric","ordinal"].includes(predictor))return no("Pentru corelația de aici sunt necesare două variabile cantitative sau ordinale codate numeric; pentru categorii nominale sunt necesare alte metode.");
  return yes("correlation",type==="ordinal"||predictor==="ordinal"?"Interpretați în principal Spearman; codurile ordinale trebuie să reflecte ordinea. Nu interpretați automat Pearson.":"Alegeți interpretarea Pearson pentru relații liniare și Spearman pentru relații monotone.","Examinați forma relației și valorile extreme. Modulul nu calculează p sau IC pentru corelații.");
 }
 if(goal==="fit"){
  if(type!=="numeric"||predictor!=="numeric")return no("Regresia liniară simplă de aici cere predictor și rezultat numeric. Pentru alte tipuri sau mai mulți predictori sunt necesare alte modele.");
  if(assumptions==="violated")return no("Ipotezele declarate nu susțin regresia liniară simplă; investigați forma relației, erorile și alternativele.");
  return yes("ols","Regresie liniară simplă, condiționată de verificarea ipotezelor.","Nu interpretați panta drept efect cauzal fără un design adecvat.");
 }
 if(goal==="evaluate"){
  if(predictions!=="yes")return no("Este necesară o coloană cu predicții deja generate. Aceste metode nu antrenează modele.");
  if(type==="numeric")return yes("regression","Comparați predicțiile și observațiile în aceleași unități.");
  if(type==="binary")return yes("binary","Comparați etichetele 0/1 cu probabilitățile pentru clasa 1.","Verificați separarea datelor de antrenare și de evaluare; evaluați separat calibrarea și incertitudinea.");
  return no("Rezultatul multicategorial, ordinal sau de supraviețuire necesită alte metrici.");
 }
 return no("Obiectivul nu este acoperit de motorul statistic actual.");
}
const missing=v=>["","na","n/a","nan","null"].includes(String(v??"").trim().toLowerCase());
function numeric(v,decimal){let s=String(v).trim();if(decimal===",")s=s.replace(",",".");return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)&&Number.isFinite(Number(s))?Number(s):null}
function inspect(d,method,a,b,decimal=".",locale="ro"){
 const T=s=>globalThis.NaliaLocale?.lookup(s,locale)??s;
 const F=(s,v)=>globalThis.NaliaLocale?.format(s,v,locale)??s.replace(/\{(\w+)\}/g,(_,k)=>String(v[k]));
 if(!d)return {status:"unknown",message:T("Importați baza de date pentru verificarea structurii.")};
 const i=d.header.indexOf(a),j=d.header.indexOf(b),two=method!=="describe",group=["welch","anova","variance_ratio"].includes(method);
 if(i<0||two&&(j<0||i===j))return {status:"error",message:T("Selectați coloane valide și distincte.")};
 let eligible=0,excluded=0,invalid=0,badBinary=0,classes=new Set(),counts=new Map(),xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 const limit=["welch","anova","paired_t","ols","variance_ratio","paired_effect"].includes(method)?1e50:1e100;
 for(const r of d.rows){if(missing(r[i])||two&&missing(r[j])){excluded++;continue}const x=numeric(r[i],decimal),y=two&&!group?numeric(r[j],decimal):0;if(x===null||Math.abs(x)>limit||y===null||Math.abs(y)>limit){invalid++;continue}
  eligible++;xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  if(group){const k=String(r[j]).trim();counts.set(k,(counts.get(k)||0)+1)}
  if(method==="binary"){if(![0,1].includes(x)||y<0||y>1)badBinary++;classes.add(x)}
 }
 let issues=[],warnings=[];const min=method==="ols"?3:["welch","paired_t","anova","correlation","variance_ratio","paired_effect"].includes(method)?2:1;
 if(invalid)issues.push(F("{invalid} rânduri cu valori numerice invalide.",{invalid}));
 if(eligible<min)issues.push(T("Observații eligibile insuficiente."));
 if(group&&(counts.size<2||counts.size>(method==="anova"?20:2)||[...counts.values()].some(n=>n<2)))issues.push(T("Număr incompatibil de grupuri sau sub două observații într-un grup."));
 if(method==="binary"&&badBinary)issues.push(T("Rezultatul trebuie să fie 0/1 și predicția între 0 și 1."));
 if(method==="binary"&&classes.size<2)warnings.push(T("O singură clasă: AUC nu poate fi estimată."));
 if(["correlation","ols"].includes(method)&&(xmin===xmax||ymin===ymax))warnings.push(T("Variabilitate nulă într-o coloană: unul sau mai mulți indicatori pot fi neestimabili."));
 if(excluded)warnings.push(T("Analiza elimină cazurile incomplete; verificați mecanismul datelor lipsă."));
 return {status:issues.length?"error":warnings.length?"warning":"ok",eligible,excluded,invalid,groups:group?counts.size:null,message:[F("{eligible} rânduri numeric eligibile din {total}; {excluded} incomplete.",{eligible,total:d.rows.length,excluded}),...issues,...warnings,T("Verificare structurală, nu confirmare a ipotezelor statistice.")].join(" ")};
}
let refresh=()=>{};
function mount(getContext){
 const root=document.getElementById("nalia-advisor");if(!root)return;
 const labels=new Map();
 const locale=()=>globalThis.NaliaLocale?.getPreference()||"ro";
 const T=s=>globalThis.NaliaLocale?.lookup(s,locale())??s;
 const F=(s,v)=>globalThis.NaliaLocale?.format(s,v,locale())??s.replace(/\{(\w+)\}/g,(_,k)=>String(v[k]));
 root.setAttribute("data-nalia-no-translate","");
 const add=(tag,p,t)=>{const e=document.createElement(tag);if(t!==undefined){e.textContent=T(t.trim())+(t.endsWith(" ")?" ":"");labels.set(e,t);}p.append(e);return e;};
 const h=add("h3",root,"NALIA EM Statistical Advisor");h.id="advisor-heading";
 add("p",root,"Alegeți metoda în funcție de întrebarea de cercetare. Recomandarea este orientativă și independentă de semnificația rezultatelor.");
 const grid=add("div",root);grid.className="advisor-grid";const fields={},wrappers={};
 function field(key,label,opts){const wrap=add("div",grid);wrappers[key]=wrap;const l=add("label",wrap,label);l.htmlFor="advisor-"+key;const s=add("select",wrap);s.id=l.htmlFor;fields[key]=s;for(const [v,t] of opts){const o=add("option",s,t);o.value=v;}s.addEventListener("change",()=>refresh());}
 field("goal","1. Care este obiectivul?",[["","Selectați"],["describe","Descriu o variabilă"],["compare","Compar grupuri sau momente"],["association","Studiez asocierea a două variabile"],["fit","Estimez o regresie simplă"],["evaluate","Evaluez predicții existente"]]);
 field("type","2. Tipul rezultatului (variabila dependentă)",[["","Selectați"],["numeric","Cantitativ numeric (ex. vârstă, scor)"],["ordinal","Ordinal (ex. item Likert)"],["binary","Binar (da/nu)"],["categorical","Nominal, mai multe categorii"],["time","Timp până la eveniment"]]);
 field("units","3. Structura observațiilor",[["","Nu am precizat"],["independent","Rânduri / perechi independente între ele"],["clustered","Măsurători repetate pe mai multe rânduri / grupare"]]);
 field("design","4. Designul comparației",[["","Selectați"],["two","Două grupuri independente"],["paired","Două măsurători pereche, pe același rând"],["many","Trei sau mai multe grupuri independente"],["complex","Design factorial / longitudinal complex"]]);
 field("compareTarget","Scopul comparației",[["","Selectați"],["summary","Descriere, fără test de ipoteză"],["means","Testarea diferenței între medii"]]);
 field("predictor","Tipul celeilalte variabile",[["","Selectați"],["numeric","Cantitativ numeric"],["ordinal","Ordinal"],["categorical","Categorial"],["multiple","Mai mulți predictori"]]);
 field("assumptions","Ipotezele metodei (evaluate de cercetător)",[["","Neverificate"],["checked","Verificate și rezonabile"],["violated","Încălcate material"]]);
 field("predictions","Există deja predicții pentru fiecare rând?",[["","Nu am precizat"],["yes","Da"],["no","Nu"]]);
 const result=add("div",root);result.id="advisor-recommendation";result.className="note";result.setAttribute("aria-live","polite");
 const next=add("p",result),recTitle=add("strong",next),recText=add("p",result),recExtra=add("p",result);
 const apply=add("button",root,"Aplică metoda recomandată");apply.type="button";apply.id="advisor-apply";apply.className="primary";
 const guide=add("div",root);guide.id="advisor-method-guide";guide.className="advisor-guide";const gh=add("h4",guide),gd=add("dl",guide);
 const structural=add("p",guide);structural.id="advisor-structural";structural.setAttribute("aria-live","polite");
 const sources=add("p",root);const small=add("small",sources,"Fundamentare metodologică: ");for(const [url,t] of [["https://stats.oarc.ucla.edu/other/mult-pkg/whatstat/","UCLA – alegerea testului"],["https://www.bmj.com/content/385/bmj-2023-078378","TRIPOD+AI"]]){const a=add("a",small,t);a.href=url;a.target="_blank";a.rel="noopener noreferrer";small.append(" · ")}
 let current=null;
 refresh=()=>{
  root.setAttribute("aria-label",T("Asistent de metodologie statistică"));
  const v=Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));const g=v.goal;
  wrappers.units.hidden=!g||g==="describe";wrappers.design.hidden=g!=="compare";wrappers.compareTarget.hidden=g!=="compare";wrappers.predictor.hidden=!["association","fit"].includes(g);wrappers.assumptions.hidden=!(g==="fit"||g==="compare"&&v.compareTarget==="means"&&v.type==="numeric");wrappers.predictions.hidden=g!=="evaluate";
  current=advise(v);recTitle.textContent=current.method?F("Metodă candidată: {method}",{method:T(methods[current.method].title)}):T("Orientare metodologică");recText.textContent=T(current.message);recExtra.textContent=T(current.next||"");apply.disabled=!current.method;
  const m=document.getElementById("method").value,info=methods[m];if(!info)return;
  gh.textContent=F("Fișa metodei selectate: {method}",{method:T(info.title)});gd.replaceChildren();
  for(const [label,k] of [["Când o folosesc","purpose"],["Variabile","columns"],["Ce verific înainte","check"],["Ce raportez","read"],["Limitări","limit"],["Exemplu","example"]]){const dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=T(label);dd.textContent=T(info[k]);gd.append(dt,dd);}
  const c=getContext(),check=inspect(c.data,m,document.getElementById("a").value,document.getElementById("b").value,c.decimal,locale());structural.textContent=check.message;structural.dataset.status=check.status;
 };
 apply.addEventListener("click",()=>{if(current?.method){const el=document.getElementById("method");el.value=current.method;el.dispatchEvent(new Event("change",{bubbles:true}));document.getElementById("a").focus();refresh();}});
 for(const id of ["method","a","b","decimal"])document.getElementById(id).addEventListener("change",()=>refresh());
 window.addEventListener("nalia:localechange",()=>{for(const [el,t] of labels){if(el.isConnected&&el.tagName!=="SMALL")el.textContent=T(t.trim())+(t.endsWith(" ")?" ":"");else if(el.tagName==="SMALL"&&el.firstChild?.nodeType===3)el.firstChild.nodeValue=T(t.trim())+" ";}refresh();});
 refresh();
}
return {version,methods,advise,inspect,mount,refresh:()=>refresh()};
})();
if(typeof module!=="undefined")module.exports=NaliaAdvisor;
