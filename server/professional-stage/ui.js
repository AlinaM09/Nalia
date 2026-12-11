"use strict";
const $=id=>document.getElementById(id),admin=location.pathname==="/stage/admin";
$("title").textContent=admin?"Research Control Center — PostgreSQL":"Independent Expert Agreement — PostgreSQL";
$("credential-label").textContent=admin?"Cheie de acces cercetător (privată)":"Cheie individuală specialist";
$("access-help").textContent=admin?"Acest acces este rezervat cercetătorului. Respondenții primesc linkuri distincte pentru AMF, AML, BFKT și AMG, fără să tasteze coduri.":"Introduceți exclusiv cheia individuală primită de la cercetător.";
let credential="",cohort="",generation=0,busy=false,latest=null;
const el=(tag,p,t)=>{const a=document.createElement(tag);if(t!==undefined)a.textContent=t;p.append(a);return a};
const label=(p,t)=>el("label",p,t);
const button=(p,t,fn)=>{const b=el("button",p,t);b.type="button";b.onclick=fn;return b};
async function api(path,body,token=credential){const r=await fetch("/api/stage/"+path,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+token,...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),cache:"no-store"});const data=await r.json();if(!r.ok)throw Error(data.error||"Cerere respinsă");return data}
function reset(){generation++;credential="";cohort="";latest=null;$("token").value="";$("work").replaceChildren();$("profile").replaceChildren();$("status").textContent="Acces închis."}
$("logout").onclick=reset;
function drawItem(p,i,details=false){const a=el("article",p);el("h3",a,i.id+" — "+i.title);el("p",a,i.context);el("p",a,i.question);if(i.suppressed)el("p",a,"Distribuție reținută în scopul confidențialității; evaluare NE.");for(const [idx,v] of i.options.entries()){const key="ABCD"[idx];el("p",a,key+". "+v+(i.suppressed?"":" — "+i.counts[key]+" ("+(i.percentages[key]===null?"—":i.percentages[key].toFixed(1)+"%")+")"));if(!i.suppressed){const b=el("div",a);b.className="bar";el("span",b).style.width=(i.percentages[key]??0)+"%"}}if(details){const det=el("details",a);el("summary",det,"Stimuli originali");for(const [src,cap,source,credit,license] of i.visuals||[]){const f=el("figure",det),im=el("img",f);im.alt=cap;im.referrerPolicy="no-referrer";im.loading="lazy";im.src=src;im.onerror=()=>{im.hidden=true;el("p",f,"Sursă externă indisponibilă.")};el("figcaption",f,cap);for(const [href,txt] of [[source,credit||"Sursa originală"],[license,"Licență"]])if(href){const a=el("a",f,txt+" ");a.href=href;a.target="_blank";a.rel="noopener noreferrer"}}const ex=i.extra||{};if(ex.svg){const f=el("figure",det),im=el("img",f);im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(ex.svg);im.alt=ex.svgcaption||ex.caption||"Stimulus";el("figcaption",f,im.alt)}if(ex.table){const tab=el("table",det);for(const [idx,row] of ex.table.entries()){const tr=el("tr",tab);for(const v of row)el(idx?"td":"th",tr,v)}}if(ex.caption&&!ex.svg)el("p",det,ex.caption)}return a}
function renderProfile(cid,v){latest={cohort:cid,...v};const p=$("profile");p.replaceChildren();el("h2",p,v.profile.domain+" · "+v.profile.n+" sesiuni complete");el("p",p,"Stare: "+v.phase+" · Actualizare automată la 3 secunde");const sc=v.candidate_scoring;if(sc?.status==="candidate-demo"){const box=el("section",p);el("h2",box,"Psihometrie exploratorie — barem candidat");el("p",box,sc.caution);const fmt=x=>x==null?"—":Number(x).toFixed(3);el("p",box,"Scor mediu "+fmt(sc.score_mean)+" / 10 · SD "+fmt(sc.score_sd)+" · Mediană "+fmt(sc.score_median)+" · KR-20 "+fmt(sc.kr20_exploratory)+" · Brier "+fmt(sc.brier_descriptive));el("p",box,"Distribuția scorurilor: "+JSON.stringify(sc.score_distribution));const t=el("table",box),head=el("tr",t);for(const h of ["Item","Corecte / n","Proporție","IC 95% Wilson","r item–total"])el("th",head,h);for(const i of sc.item_statistics){const row=el("tr",t);for(const val of [i.item_id,i.correct+" / "+i.n,fmt(i.p_correct),i.wilson_95?i.wilson_95.map(fmt).join(" – "):"—",fmt(i.corrected_item_total_r)])el("td",row,val)}}else el("p",p,"Punctare: "+(sc?.reason||"indisponibilă."));for(const i of v.profile.items)drawItem(p,i);el("h2",p,"Evaluatori: "+v.expert_n);for(const a of v.agreement)el("p",p,a.block+" · mediană "+(a.median??"—")+" · acord favorabil "+(a.favorable_pct??"—")+"% · n evaluabil "+a.n_evaluable)}
async function refresh(){if(!admin||!credential||!cohort||busy)return;busy=true;const e=generation,cid=cohort;try{const v=await api("admin/profile",{cohort:cid});if(e!==generation||cid!==cohort)return;renderProfile(cid,v)}catch(err){if(e===generation&&cid===cohort)$("status").textContent=err.message}finally{busy=false}}
function saveFile(filename,type,content){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function exportReport(format){if(!latest||latest.cohort!==cohort){$("status").textContent="Selectează un lot pentru a exporta rezultatele.";return}const v=latest,d=v.profile.domain,sc=v.candidate_scoring;if(format==="json"){saveFile("NALIA-STAGE-"+d+"-report.json","application/json",JSON.stringify(v,null,2));return}const rows=[["cohort","domain","phase","snapshot","section","item","n","metric","value"]],add=(section,item,n,metric,value)=>rows.push([cohort,d,v.phase,v.snapshot??"",section,item,n,metric,value??""]);for(const i of v.profile.items){for(const k of "ABCD"){add("responses",i.id,i.n,"count_"+k,i.counts[k]);add("responses",i.id,i.n,"pct_"+k,i.percentages[k])}for(const [section,stat] of [["confidence",i.confidence],["response_ms",i.response_ms]])for(const [k,val] of Object.entries(stat))if(k!=="n")add(section,i.id,stat.n,k,val)}for(const a of v.agreement){for(const [k,val] of Object.entries(a.counts))add("agreement",a.block,v.expert_n,"count_"+k,val);for(const k of ["median","q1","q3","iqr","favorable_pct"])add("agreement",a.block,a.n_evaluable,k,a[k])}if(sc?.status==="candidate-demo"){for(const k of ["score_mean","score_sd","score_median","kr20_exploratory","key_digest"])add("candidate_scoring","",sc.n,k,sc[k]);add("candidate_scoring","",sc.brier_n_responses,"brier_descriptive",sc.brier_descriptive);for(const [k,val] of Object.entries(sc.score_distribution))add("candidate_scoring","",sc.n,"score_count_"+k,val);for(const i of sc.item_statistics){for(const k of ["correct","p_correct","corrected_item_total_r"])add("candidate_scoring",i.item_id,i.n,k,i[k]);if(i.wilson_95){add("candidate_scoring",i.item_id,i.n,"wilson_95_low",i.wilson_95[0]);add("candidate_scoring",i.item_id,i.n,"wilson_95_high",i.wilson_95[1])}}}saveFile("NALIA-STAGE-"+d+"-aggregated.csv","text/csv;charset=utf-8","\uFEFF"+rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(",")).join("\r\n"))}
function adminWork(initialCohorts){
 const p=$("work"),e=generation;p.replaceChildren();
 const section=el("section",p);el("h2",section,"Distribuire automată către respondenți");el("p",section,"Alege specializarea și pregătește linkul de test. Codurile individuale sunt generate automat la începerea evaluării.");
 const grid=el("div",section);grid.className="cohort-grid";
 const advanced=el("details",p);el("summary",advanced,"Administrare avansată și rezultate");
 const a=el("section",advanced),selected=el("h3",a,"Selectează o specializare pentru rezultate");
 const output=el("pre",a);let saved=initialCohorts||[],locked=false;
 const cards=new Map(),chosen=new Map(),links=new Map();
 const domains={AMF:"Asistență medicală de farmacie",AML:"Asistență medicală de laborator",BFKT:"Balneofiziokinetoterapie",AMG:"Asistență medicală generală"};
 const phases={open:"Deschis",paused:"Suspendat",closed:"Închis definitiv"};
 const valid=()=>e===generation;
 function paint(){
  for(const [d,c] of cards){
   const list=saved.filter(v=>v.domain===d),old=chosen.get(d);
   const v=list.find(x=>x.cohort===old)||list.find(x=>x.phase==="open")||list.find(x=>x.phase==="paused")||list[0];
   if(v)chosen.set(d,v.cohort);else chosen.delete(d);
   c.select.replaceChildren();if(!list.length){const opt=el("option",c.select,"Niciun lot");opt.value=""}
   for(const [i,x] of list.entries()){const opt=el("option",c.select,(phases[x.phase]||x.phase)+" · "+new Date(x.created_at).toLocaleString("ro-RO")+" · "+(i+1));opt.value=x.cohort}
   c.select.value=v?.cohort||"";c.pick.hidden=list.length<=1;
   c.state.textContent=v?"Stare: "+phases[v.phase]:"Pregătit pentru primul lot";
   c.prepare.textContent=!v?"Creează și generează linkul":v.phase==="paused"?"Redeschide și generează linkul":"Generează linkul";
   c.prepare.disabled=locked||v?.phase==="closed";c.newLot.hidden=!v;c.newLot.disabled=locked;
   c.view.disabled=locked||!v;c.select.disabled=locked;
   const link=v?.phase==="open"?links.get(v.cohort):null;c.link.value=link||"";c.link.hidden=!link;c.copy.disabled=locked||!link;
   c.pause.disabled=locked||v?.phase!=="open";
  }
 }
 async function load(){const v=await api("admin/cohorts");if(valid()){saved=v.cohorts;paint()}}
 async function act(fn){if(locked||!valid())return;locked=true;paint();try{await fn();if(valid()){$("status").textContent="Operațiune confirmată.";await refresh()}}catch(err){if(valid())$("status").textContent=err.message}finally{locked=false;if(valid())paint()}}
 async function selectLot(id,d){if(!valid())return;const v=await api("admin/profile",{cohort:id});if(!valid())return;cohort=id;selected.textContent="Rezultate — "+v.profile.domain;output.textContent="";renderProfile(id,v)}
 async function prepare(d,forceNew=false){
  await load();if(!valid())return;
  let v=saved.find(x=>x.cohort===chosen.get(d)&&x.domain===d);
  if(forceNew||!v){
   if(forceNew&&!confirm("Creezi un lot sintetic separat pentru "+d+"? Loturile existente rămân intacte."))return;
   const created=await api("admin/create",{domain:d});if(!valid())return;
   chosen.set(d,created.cohort);v={cohort:created.cohort,domain:d,phase:"paused"};await load();
  }
  if(v.phase==="closed")throw Error("Lotul este închis. Alege un lot deschis sau creează unul nou.");
  if(v.phase==="paused"){await api("admin/control",{cohort:v.cohort,phase:"open"});if(!valid())return;await load()}
  const result=await api("admin/share-link",{cohort:v.cohort});if(!valid())return;
  links.set(v.cohort,result.url);await selectLot(v.cohort,d);paint();
 }
 for(const [d,name] of Object.entries(domains)){
  const card=el("article",grid);card.className="cohort-card";card.dataset.domain=d;el("h3",card,d+" — "+name);
  const state=el("p",card),pick=label(card,"Alege lotul salvat "),select=el("select",pick);
  select.onchange=()=>{chosen.set(d,select.value);paint()};
  const prepareButton=button(card,"Generează linkul",()=>act(()=>prepare(d)));
  const link=el("input",card);link.type="text";link.readOnly=true;link.setAttribute("aria-label","Link "+d);link.hidden=true;
  const copy=button(card,"Copiază linkul",async()=>{if(!link.value)return;try{await navigator.clipboard.writeText(link.value);$("status").textContent="Link "+d+" copiat."}catch{link.focus();link.select();$("status").textContent="Copiază linkul selectat."}});
  const view=button(card,"Vezi rezultate",()=>act(async()=>{await selectLot(chosen.get(d),d);advanced.open=true;advanced.scrollIntoView({block:"start"})}));
  const pause=button(card,"Suspendă",()=>act(async()=>{const id=chosen.get(d);await api("admin/control",{cohort:id,phase:"paused"});links.delete(id);await load()}));
  const newLot=button(card,"Lot nou",()=>act(()=>prepare(d,true)));
  cards.set(d,{state,pick,select,prepare:prepareButton,link,copy,view,pause,newLot});
 }
 button(section,"Actualizează loturile",()=>act(load));
 button(a,"Închide definitiv lotul selectat",()=>{if(cohort&&confirm("Închidere definitivă a lotului sintetic selectat?"))act(async()=>{await api("admin/control",{cohort,phase:"closed"});links.delete(cohort);await load()})});
 button(a,"Autorizează profilul agregat (prag test 10/5)",()=>act(async()=>{if(!cohort)throw Error("Selectează un lot.");await api("admin/release",{cohort,minimum_n:10,minimum_cell:5})}));
 button(a,"Alocă acces specialist (24 h)",()=>act(async()=>{if(!cohort)throw Error("Selectează un lot.");const bytes=crypto.getRandomValues(new Uint8Array(8)),code="DEMO-"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();const v=await api("admin/assign",{cohort,code,hours:24});output.textContent="Cod specialist: "+code+"\\nAlocare: "+v.assignment+"\\nCheie individuală: "+v.token}));
 const tech=el("details",a);el("summary",tech,"Opțiuni tehnice de securitate");
 button(tech,"Generează invitație individuală (24 h)",()=>act(async()=>{if(!cohort)throw Error("Selectează un lot.");const v=await api("admin/invite",{cohort,hours:24});output.textContent="Lot: "+cohort+"\\nInvitație: "+v.invitation+"\\nToken DEMO: "+v.token}));
 const inv=el("input",label(tech,"Identificator invitație de revocat "));button(tech,"Revocă invitația",()=>act(async()=>{await api("admin/revoke",{cohort,invitation:inv.value.trim()})}));
 const asg=el("input",label(tech,"Identificator alocare specialist de revocat "));button(tech,"Revocă accesul specialistului",()=>act(async()=>{await api("admin/revoke-expert",{cohort,assignment:asg.value.trim()})}));
 button(a,"Export raport JSON",()=>exportReport("json"));button(a,"Export tabele CSV",()=>exportReport("csv"));button(a,"Ascunde credențialele afișate",()=>{output.textContent="";links.clear();paint()});
 paint();
}
async function expertWork(){const e=generation,token=credential;const v=await api("expert/profile",undefined,token);if(e!==generation)return;const p=$("work");p.replaceChildren();el("h2",p,v.profile.domain+" · "+v.profile.n+" sesiuni");el("p",p,"Profil fixat, destinat exclusiv testului sintetic.");const form=el("form",p);for(const b of v.profile.blocks){const f=el("fieldset",form);el("legend",f,b.id+" — "+b.title);const rows=b.items.map(id=>v.profile.items.find(i=>i.id===id));for(const i of rows)drawItem(f,i,true);el("p",f,b.statement);const g=el("div",f);g.className="rating";const withheld=rows.some(i=>i.suppressed);for(const [value,name] of [["1","Dezacord total"],["2","Dezacord"],["3","Neutru"],["4","Acord"],["5","Acord total"],["NE","Neevaluabil"]]){const l=label(g,""),r=el("input",l);r.type="radio";r.name=b.id;r.value=value;r.required=true;r.disabled=withheld&&value!=="NE";if(withheld&&value==="NE")r.checked=true;l.append(" "+name)}}
const l=label(form,""),c=el("input",l);c.type="checkbox";c.required=true;l.append(" Îmi exprim acordul voluntar pentru evaluarea sintetică demonstrativă. Nu introduc date personale.");const b=el("button",form,"Transmite evaluarea DEMO");b.type="submit";form.onsubmit=async ev=>{ev.preventDefault();if(!c.checked||e!==generation)return;b.disabled=true;const fd=new FormData(form),ratings=Object.fromEntries(v.profile.blocks.map(b=>[b.id,fd.get(b.id)==="NE"?"NE":Number(fd.get(b.id))]));try{await api("expert/rate",{snapshot:v.snapshot,ratings,consent_given:true,mode:"demo"},token);if(e===generation){p.replaceChildren();el("h2",p,"Evaluare înregistrată");credential=""}}catch(err){if(e===generation){$("status").textContent=err.message;b.disabled=false}}}}
$("login").onclick=async()=>{const t=$("token").value.trim();reset();credential=t;try{if(admin){const e=generation;const v=await api("admin/cohorts",undefined,t);if(e!==generation)return;adminWork(v.cohorts);$("status").textContent="Acces cercetător confirmat."}else{await expertWork();$("status").textContent="Profil încărcat."}}catch(e){$("status").textContent=e.message;credential=""}};
setInterval(refresh,3000);