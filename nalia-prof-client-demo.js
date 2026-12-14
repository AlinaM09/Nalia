/* Local synthetic-data sandbox; public Pages never transmits responses. */
(()=>{"use strict";if(!["127.0.0.1","localhost"].includes(location.hostname)||location.port!=="8768")return;
const start=document.getElementById("start"),finish=document.getElementById("finish"),domain=location.pathname.match(/nalia-(amf|bfkt|aml|amg)-demo\.html$/i)?.[1]?.toUpperCase();if(!start||!finish||!domain)return;
let token="",saved=null,inFlight=false,epoch=0;
const e=(tag,p,t)=>{const a=document.createElement(tag);if(t)a.textContent=t;p.append(a);return a};
const panel=document.createElement("fieldset");panel.className="consent-panel";e("legend",panel,"Centralizare automată locală — exclusiv DEMO");e("p",panel,"Opțional, utilizați un token de test și confirmați transmiterea automată a sesiunii finalizate către baza demonstrativă de pe acest calculator. Nu introduceți răspunsuri reale. Datele rămân pe serverul local, iar exportul manual rămâne disponibil.");
const label=e("label",panel,"Token DEMO pentru domeniul "+domain+" ");const input=e("input",label);input.type="password";input.autocomplete="off";const consentLabel=e("label",panel);const consent=e("input",consentLabel);consent.type="checkbox";consentLabel.append(" Confirm transmiterea automată a răspunsurilor sintetice la finalizarea evaluării.");panel.hidden=true;start.before(panel);
const status=e("p",finish);status.setAttribute("role","status");const retry=e("button",finish,"Reîncearcă transmiterea DEMO");retry.type="button";retry.hidden=true;
async function submit(){if(!saved||!token||inFlight)return;const id=epoch;inFlight=true;retry.hidden=true;status.textContent="Transmitere locală în curs…";try{const r=await fetch("/api/prof/submit?domain="+domain,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify(saved),cache:"no-store"});const v=await r.json();if(!r.ok||v.accepted!==true)throw Error(v.error||"Transmitere respinsă.");if(id===epoch){status.textContent="Sesiune DEMO confirmată. Indicatorii statistici au fost actualizați.";saved=null;token="";}}catch(err){if(id===epoch){status.textContent="Sesiunea nu a fost confirmată: "+err.message+" Puteți reîncerca sau exporta local.";retry.hidden=false;}}finally{inFlight=false;}}retry.onclick=submit;
start.addEventListener("click",()=>{epoch++;saved=null;token=consent.checked?input.value.trim():"";input.value="";consent.checked=false;retry.hidden=true;status.textContent="";},true);
window.NaliaProfessionalDemo={complete(p){if(!token)return;saved=JSON.parse(JSON.stringify(p));submit()},reset(){epoch++;saved=null;token="";input.value="";consent.checked=false;retry.hidden=true;status.textContent=""}};
fetch("/api/prof/status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(v?.version==="NALIA-PROF-DEMO-0.1"&&v.real_collection===false)panel.hidden=false}).catch(()=>{});
})();

/* Public DEMO only: opt-in tab-local recovery, never a network collector.
   Instrument HTML and frozen banks remain byte-identical. */
(()=>{
"use strict";
if(location.protocol!=="https:"||location.hostname!=="alinam09.github.io"||!/^\/Nalia\/nalia-(amg|aml)-demo\.html$/i.test(location.pathname))return;
const get=id=>document.getElementById(id);
const start=get("start"),finish=get("finish"),agree=get("participation-consent"),form=get("form");
if(!start||!finish||!agree||!form)return;
const key="nalia:demo:tab-recovery:"+version+":"+stimulus_set;
const ttl=2*60*60*1000;
let opt=false,exported=false;
const notice=document.createElement("p");notice.className="note";
notice.textContent="Atenție: evaluare demonstrativă. Colectarea online pentru cercetare nu este activă. Nu introduceți răspunsuri reale pentru studiu.";
start.before(notice);
const label=document.createElement("label");label.className="consent-choice";
const tick=document.createElement("input");tick.type="checkbox";tick.autocomplete="off";
label.append(tick," Opțional: păstrează temporar progresul demonstrativ în acest tab, inclusiv la reîncărcare. Nu se transmite nimic serverului. Copia expiră după două ore și poate fi ștearsă oricând. Nu folosiți pe un dispozitiv comun.");
start.before(label);
const resume=document.createElement("button");resume.type="button";resume.className="secondary";resume.textContent="Reia sesiunea demonstrativă locală";resume.hidden=true;start.before(resume);
const discard=document.createElement("button");discard.type="button";discard.className="secondary";discard.textContent="Șterge copia locală";discard.hidden=true;start.before(discard);
const status=document.createElement("p");status.setAttribute("role","status");finish.prepend(status);
function erase(){try{sessionStorage.removeItem(key)}catch(_){}resume.hidden=true;discard.hidden=true}
function read(){
 try{
  const v=JSON.parse(sessionStorage.getItem(key)||"null");
  if(!v)return null;
  if(!Number.isFinite(v.at)||Date.now()-v.at>ttl||v.at>Date.now()+60000||v.version!==version||v.stimulus!==stimulus_set||v.consent!==consentVersion||!Number.isInteger(v.pos)||v.pos<0||v.pos>=items.length||typeof v.sid!=="string"||!/^([a-f0-9]{32}|[a-f0-9-]{36})$/.test(v.sid)||!Array.isArray(v.records)||v.records.length!==items.length||!v.records.every((r,i)=>r&&r.item_id===items[i].id&&[null,"A","B","C","D"].includes(r.response)&&[null,0,25,50,75,100].includes(r.confidence_pct)&&Number.isInteger(r.response_ms)&&r.response_ms>=0&&r.response_ms<=86400000)||(v.finished===true&&v.records.some(r=>r.response===null))){erase();return null}
  return v;
 }catch(_){erase();return null}
}
function check(){const v=read();resume.hidden=!v;discard.hidden=!v;resume.disabled=!agree.checked||!tick.checked;return v}
function checkpoint(){
 if(!opt||!participationConsent||!session||records.length!==items.length)return;
 try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),version,stimulus:stimulus_set,consent:consentVersion,pos,sid:session,records,finished:!finish.hidden}));status.textContent="Copie demonstrativă păstrată temporar în acest tab. Nu a fost transmisă serverului."}
 catch(_){status.textContent="Copia locală nu a putut fi salvată. Nu închideți pagina înainte de export."}
}
agree.addEventListener("change",check);tick.addEventListener("change",check);
start.addEventListener("click",ev=>{
 if(read()&&!window.confirm("Începerea unei sesiuni noi va șterge copia demonstrativă existentă. Continuați?")){ev.preventDefault();ev.stopImmediatePropagation();return}
 erase();opt=agree.checked&&tick.checked;exported=false;
},true);
start.addEventListener("click",checkpoint);
form.addEventListener("change",()=>{if(opt&&participationConsent&&!get("assessment").hidden){save();checkpoint()}});
form.addEventListener("submit",checkpoint);
get("back").addEventListener("click",checkpoint);
resume.onclick=()=>{
 const v=check();if(!v||!agree.checked||!tick.checked)return;
 opt=true;exported=false;participationConsent=true;records=v.records;pos=v.pos;session=v.sid;
 if(v.finished){get("progress").value=items.length;get("summary").textContent="Sesiune demonstrativă recuperată local. Nicio transmitere online.";screen("finish")}
 else{screen("assessment");render()}
 checkpoint();
};
discard.onclick=erase;
get("reset").addEventListener("click",()=>{erase();opt=false;exported=false;tick.checked=false;status.textContent=""});
for(const id of ["json","csv"])get(id).addEventListener("click",()=>{exported=true});
window.addEventListener("beforeunload",ev=>{if(participationConsent&&session&&!exported){if(opt&&!get("assessment").hidden){save();checkpoint()}ev.preventDefault();ev.returnValue=""}});
check();
})();
