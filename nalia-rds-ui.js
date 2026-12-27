"use strict";
const $=id=>document.getElementById(id);
const localeMessages=new Map();
function localMessage(id,source,values={},prefix=""){localeMessages.set(id,{source,values,prefix});const el=$(id);el.setAttribute('data-nalia-no-translate','');const locale=window.NaliaLocale?.getPreference()||'ro';el.textContent=prefix+(window.NaliaLocale?.format(source,values,locale)??String(source).replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(values,k)?String(values[k]):m));el.lang=locale;}
function clearMessage(id){localeMessages.delete(id);$(id).textContent="";}
window.addEventListener('nalia:localechange',()=>{for(const [id,m] of localeMessages)localMessage(id,m.source,m.values,m.prefix);});

let data=null,report=null,epoch=0,workbook=null,resultCells=[];const advanced=new Set(['welch','paired_t','anova','ols','variance_ratio','paired_effect']);
const E=(tag,parent,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;parent.append(e);return e;};
function resetResult(){report=null;resultCells=[];$("results").replaceChildren();$("figure").replaceChildren();$("interpretation").textContent="";clearMessage("analysis-error");$("exportsvg").disabled=true;clearMessage("summary");$("export").disabled=$("exportcsv").disabled=$("exporthtml").disabled=true;}
function resetData(){data=null;resetResult();$("preview").replaceChildren();$("a").replaceChildren();$("b").replaceChildren();$("run").disabled=true;NaliaAdvisor.refresh();}
function configure(){const m=$("method").value,two=m!=="describe";$("b").hidden=!two;$("bl").hidden=!two;localMessage("al",["paired","paired_t","paired_effect"].includes(m)?"Înainte":m==="binary"||m==="regression"?"Valoare observată":"Variabila X");localMessage("bl",["paired","paired_t","paired_effect"].includes(m)?"După":["welch","anova","variance_ratio"].includes(m)?"Variabila de grup":m==="binary"?"Probabilitate prezisă (0–1)":m==="regression"?"Valoare prezisă":"Variabila Y");localMessage("hint",({variance_ratio:"Rezultat numeric și două grupuri independente; test F bilateral, sensibil la abaterea de la normalitate.",paired_effect:"Perechi aliniate; diferența medie standardizată prin deviația standard a diferențelor.",welch:"Rezultat numeric și exact două grupuri independente; diferență grup 1 minus grup 2, IC95%.",paired_t:"Perechi aliniate, test bilateral al diferenței după minus înainte.",anova:"Rezultat numeric și 2–20 grupuri independente; ANOVA clasică, eta pătrat.",ols:"X predictor, Y rezultat; pantă, IC95%, R².",describe:"Rezumat numeric, deviație standard de eșantion și quartile.",paired:"Un rând pentru fiecare unitate măsurată înainte și după.",correlation:"Două măsurători numerice aliniate pe rând.",regression:"Observații și predicții continue în aceleași unități.",binary:"Etichete observate 0/1 și probabilități prezise pentru clasa 1."})[m]);if(data&&["welch","anova","variance_ratio"].includes(m)){const allowed=data.header.filter((h,i)=>{if(h===$("a").value)return false;const counts=new Map();for(const r of data.rows){const v=String(r[i]).trim(),x=String(r[data.header.indexOf($("a").value)]).trim();if(["","na","n/a","nan","null"].includes(v.toLowerCase())||["","na","n/a","nan","null"].includes(x.toLowerCase()))continue;counts.set(v,(counts.get(v)||0)+1)}return counts.size>=2&&counts.size<=(m==="anova"?20:2)&&[...counts.values()].every(n=>n>=2)});if(allowed.length&&!allowed.includes($("b").value))$("b").value=allowed[0];}$("run").disabled=!data||two&&data.header.length<2;resetResult();NaliaAdvisor.refresh();}
$("method").onchange=configure;for(const id of ["a","b","decimal"])$(id).onchange=resetResult;
for(const id of ["file","sep"])$(id).onchange=()=>{epoch++;workbook=null;$("sheet").hidden=$("sheetlabel").hidden=true;$("sheet").replaceChildren();resetData();localMessage("status","Importați fișierul cu setările selectate.");};
$("clear").onclick=()=>{epoch++;workbook=null;$("sheet").hidden=$("sheetlabel").hidden=true;$("sheet").replaceChildren();resetData();$("file").value="";localMessage("status","Sesiunea locală a fost golită.");};
function showData(d){data=d;for(const h of data.header){for(const id of ["a","b"]){const o=E("option",$(id),h);o.value=h;}}if(data.header.length>1)$("b").selectedIndex=1;const table=E("table",$("preview")),head=E("tr",E("thead",table));for(const h of data.header)E("th",head,h);const body=E("tbody",table);for(const r of data.rows.slice(0,5)){const tr=E("tr",body);for(const v of r)E("td",tr,v.slice(0,150));}localMessage("status","{n} observații · {p} variabile. Previzualizare: primele 5 rânduri.",{n:data.rows.length,p:data.header.length},d.worksheet?d.worksheet+" · ":"");configure();}
$("load").onclick=async()=>{const token=++epoch;resetData();workbook=null;$("sheet").replaceChildren();$("sheet").hidden=$("sheetlabel").hidden=true;try{const f=$("file").files[0];if(!f||f.size>10000000)throw Error("Selectați un fișier de maximum 10 MB.");let d;if(/\.xlsx$/i.test(f.name)){const w=await NaliaXLSX.open(await f.arrayBuffer());if(token!==epoch)return;workbook=w;w.sheets.forEach((s,i)=>{const o=E("option",$("sheet"),s);o.value=i});$("sheet").hidden=$("sheetlabel").hidden=false;d=await w.sheet(0)}else{if(!/\.(csv|tsv)$/i.test(f.name))throw Error("Format acceptat: XLSX, CSV, TSV.");d=NaliaRDS.parseCSV(await f.text(),$("sep").value)}if(token!==epoch)return;showData(d);}catch(e){if(token===epoch){resetData();localMessage("status",e.message);}}};
$("sheet").onchange=async()=>{const token=++epoch;resetData();try{if(!workbook)return;let d=await workbook.sheet(Number($("sheet").value));if(token===epoch)showData(d)}catch(e){if(token===epoch)localMessage("status",e.message)}};
$("run").onclick=()=>{resetResult();try{const m=$("method").value;report=(advanced.has(m)?NaliaRDSStats:NaliaRDS).analyze(data,m,$("a").value,$("b").value,data.worksheet?".":$("decimal").value);report.worksheet=data.worksheet||null;localMessage("summary","{engine} · {eligible} observații eligibile din {total} · {excluded} excluse pentru valori lipsă.",{engine:report.engine,eligible:report.eligible,total:report.total,excluded:report.excluded_missing});const table=E("table",$("results"));function flatten(o,p=""){for(const [k,v] of Object.entries(o)){if(v!==null&&typeof v==="object")flatten(v,p+k+" / ");else{const tr=E("tr",table);const th=E("th",tr,NaliaReport.label(p+k,report.method));th.dataset.naliaIndicator=p+k;th.setAttribute("data-nalia-no-translate","");const td=E("td",tr,NaliaReport.num(v));if(typeof v==="number"||v==null)resultCells.push([td,v]);}}}flatten(report.metrics);if(report.assumptions){const p=E("p",$("results"),NaliaReport.assumptions[report.method]||report.assumptions);p.id="result-assumptions";p.setAttribute("data-nalia-no-translate","");}$("interpretation").textContent=NaliaReport.interpretation(report);const figure=NaliaReport.svg(report);if(figure){$("figure").append(document.importNode(new DOMParser().parseFromString(figure,"image/svg+xml").documentElement,true));$("exportsvg").disabled=false;}$("export").disabled=$("exportcsv").disabled=$("exporthtml").disabled=false;renderLocalizedResult();}catch(e){localMessage("summary",e.message);localMessage("analysis-error",e.message);}};
$("export").onclick=()=>{if(!report)return;const payload={...report,exported_utc:new Date().toISOString(),scope:"research_exploratory",missing_policy:"complete cases",external_validation_status:"not established"};const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="nalia-research-report.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
configure();
$("exportcsv").onclick=()=>{if(report)NaliaReport.save("nalia-research-results.csv",NaliaReport.csv(NaliaReport.flatten(report.metrics).map(r=>({...r,indicator_ro:NaliaReport.label(r.indicator,report.method),...(window.NaliaLocale?.getPreference()==="en"?{indicator_en:NaliaReport.localizedLabel(r.indicator,report.method,"en")}:{})}))),"text/csv")};
$("exporthtml").onclick=()=>{if(report)NaliaReport.save("nalia-research-report.html",NaliaReport.html(report,NaliaReport.flatten(report.metrics),null,window.NaliaLocale?.getPreference()==='en'?'en':'ro'),"text/html")};

$("exportsvg").onclick=()=>{if(report){const figure=NaliaReport.svg(report,window.NaliaLocale?.getPreference()==='en'?'en':'ro');if(figure)NaliaReport.save("nalia-research-figure.svg",figure,"image/svg+xml")}};

NaliaAdvisor.mount(()=>({data,decimal:data?.worksheet?".":$("decimal").value}));

function renderLocalizedResult(){if(!report)return;const l=window.NaliaLocale?.getPreference()||'ro';for(const [td,v] of resultCells)td.textContent=NaliaReport.localizedNum(v,l);const assumptions=$("result-assumptions");if(assumptions)assumptions.textContent=NaliaReport.localizedAssumptions(report,l);for(const th of $("results").querySelectorAll('[data-nalia-indicator]')){th.textContent=NaliaReport.localizedLabel(th.dataset.naliaIndicator,report.method,l);th.lang=l;}const p=$("interpretation");p.textContent=NaliaReport.localizedInterpretation(report,l);p.lang=l;const f=NaliaReport.svg(report,l),root=$("figure");root.setAttribute('data-nalia-no-translate','');if(f)root.replaceChildren(document.importNode(new DOMParser().parseFromString(f,'image/svg+xml').documentElement,true));}
window.addEventListener('nalia:localechange',renderLocalizedResult);


// External analysis sessions are memory-only; expire at most seven days after import.
const externalSessionTTL=7*24*60*60*1000;
let externalSessionStarted=0;
function expireExternalSession(){
 if(externalSessionStarted && Date.now()-externalSessionStarted>=externalSessionTTL){
  externalSessionStarted=0;
  $("clear").click();
  localMessage("status","Sesiunea externă a expirat. Datele locale au fost eliminate din interfață.");
  return true;
 }
 return false;
}
setInterval(expireExternalSession,60000);
window.addEventListener("focus",expireExternalSession);
document.addEventListener("visibilitychange",expireExternalSession);
$("load").addEventListener("click",()=>{externalSessionStarted=Date.now();},true);
$("clear").addEventListener("click",()=>{externalSessionStarted=0;},true);
for(const id of ["run","export","exportcsv","exportsvg","exporthtml","sheet"]){
 $(id).addEventListener(id==="sheet"?"change":"click",e=>{if(expireExternalSession()){e.preventDefault();e.stopImmediatePropagation();}},true);
}
