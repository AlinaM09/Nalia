/* Synthetic staging only. Served by the separate loopback test application. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
if(!["127.0.0.1","localhost"].includes(location.hostname))return;
const start=$("start"),finish=$("finish");
if(!start||!finish)return;
let active=null,saved=null,busy=false,epoch=0;
function add(tag,p,text){const e=document.createElement(tag);if(text)e.textContent=text;p.append(e);return e}
const panel=document.createElement("fieldset");panel.className="consent-panel";add("legend",panel,"Centralizare PostgreSQL — exclusiv test sintetic");
add("p",panel,"Introduceți invitația de test alocată de cercetător. La final, răspunsurile sintetice sunt transmise automat în baza de test. Utilizați exclusiv date fictive.");
const l=add("label",panel,"Cod lot DEMO "),cohort=add("input",l);cohort.autocomplete="off";cohort.placeholder="UUID lot";
const l2=add("label",panel,"Token individual DEMO "),token=add("input",l2);token.type="password";token.autocomplete="off";
const l3=add("label",panel),consent=add("input",l3);consent.type="checkbox";l3.append(" Confirm transmiterea automată a sesiunii sintetice.");
panel.hidden=true;start.before(panel);
const status=add("p",finish),retry=add("button",finish,"Reîncearcă transmiterea DEMO");retry.type="button";retry.hidden=true;status.setAttribute("role","status");
async function submit(){if(!saved||!active||busy)return;busy=true;const e=epoch,ctx=active,p=saved;retry.hidden=true;status.textContent="Transmitere în curs…";try{const res=await fetch("/api/stage/participant/submit",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+ctx.token},body:JSON.stringify({cohort:ctx.cohort,payload:p}),cache:"no-store"});const data=await res.json();if(!res.ok||data.accepted!==true)throw Error(data.error||"Transmitere respinsă");if(e===epoch){status.textContent="Sesiune DEMO confirmată în PostgreSQL.";saved=null;active=null}}catch(err){if(e===epoch){status.textContent="Transmitere neconfirmată: "+err.message;retry.hidden=false}}finally{busy=false}}retry.onclick=submit;
start.addEventListener("click",()=>{epoch++;active=consent.checked?{cohort:cohort.value.trim(),token:token.value.trim()}:null;saved=null;token.value="";consent.checked=false;status.textContent="";retry.hidden=true},true);
window.NaliaProfessionalDemo={complete(p){if(!active)return;saved=JSON.parse(JSON.stringify(p));submit()},reset(){epoch++;active=null;saved=null;token.value="";cohort.value="";consent.checked=false;status.textContent="";retry.hidden=true}};
fetch("/api/stage/status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(v?.mode==="synthetic-staging"&&v.real_collection===false)panel.hidden=false}).catch(()=>{});
})();