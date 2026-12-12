/* Synthetic staging only. Served by the separate loopback test application. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
if(!["127.0.0.1","localhost"].includes(location.hostname))return;
const start=$("start"),finish=$("finish");
if(!start||!finish)return;
let active=null,saved=null,busy=false,epoch=0,joining=false,bypass=false;
const params=new URLSearchParams(location.hash.slice(1)),stableLink=params.get('stable')==='1'&&params.has('access'),autoLink=stableLink||(params.has('lot')&&params.has('access')),domain=location.pathname.match(/nalia-(amf|bfkt|aml|amg)-demo\.html$/i)?.[1]?.toUpperCase();
function add(tag,p,text){const e=document.createElement(tag);if(text)e.textContent=text;p.append(e);return e}
const panel=document.createElement("fieldset");panel.className="consent-panel";add("legend",panel,"Centralizare PostgreSQL — exclusiv test sintetic");
add("p",panel,autoLink?"La final, răspunsurile sintetice sunt transmise automat în baza de test. Utilizați exclusiv date fictive.":"Introduceți invitația de test alocată de cercetător. La final, răspunsurile sintetice sunt transmise automat în baza de test. Utilizați exclusiv date fictive.");
const l=add("label",panel,"Cod lot DEMO "),cohort=add("input",l);cohort.autocomplete="off";cohort.placeholder="UUID lot";
const l2=add("label",panel,"Token individual DEMO "),token=add("input",l2);token.type="password";token.autocomplete="off";
const l3=add("label",panel),consent=add("input",l3);consent.type="checkbox";l3.append(" Confirm transmiterea automată a sesiunii sintetice.");
const joinStatus=add("p",panel);joinStatus.setAttribute("role","status");
if(autoLink){l.hidden=true;l2.hidden=true;l.style.display="none";l2.style.display="none";cohort.value=params.get("lot");add("p",panel,"Codul individual este generat automat la începerea evaluării. Nu trebuie să completați niciun cod.");}
panel.hidden=true;start.before(panel);
const status=add("p",finish),retry=add("button",finish,"Reîncearcă transmiterea DEMO");retry.type="button";retry.hidden=true;status.setAttribute("role","status");
async function submit(){if(!saved||!active||busy)return;busy=true;const e=epoch,ctx=active,p=saved;retry.hidden=true;status.textContent="Transmitere în curs…";try{const res=await fetch("/api/stage/participant/submit",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+ctx.token},body:JSON.stringify({cohort:ctx.cohort,payload:p}),cache:"no-store"});const data=await res.json();if(!res.ok||data.accepted!==true)throw Error(data.error||"Transmitere respinsă");if(e===epoch){status.textContent="Sesiune DEMO confirmată în PostgreSQL.";saved=null;active=null}}catch(err){if(e===epoch){status.textContent="Transmitere neconfirmată: "+err.message;retry.hidden=false}}finally{busy=false}}retry.onclick=submit;
start.addEventListener("click",async ev=>{
if(bypass){bypass=false;return}
if(!autoLink){epoch++;active=consent.checked?{cohort:cohort.value.trim(),token:token.value.trim()}:null;saved=null;token.value="";consent.checked=false;status.textContent="";retry.hidden=true;return}
ev.preventDefault();ev.stopImmediatePropagation();
if(joining)return;
if(!document.getElementById("participation-consent").checked||!consent.checked){joinStatus.textContent="Bifați ambele acorduri pentru a începe.";return}
joining=true;start.disabled=true;const e=++epoch;
joinStatus.textContent="Se generează codul individual…";
try{const res=await fetch("/api/stage/participant/"+(stableLink?"stable-join":"join"),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(stableLink?{domain,code:params.get("access"),consent_given:true,mode:"demo"}:{cohort:params.get("lot"),domain,signature:params.get("access"),consent_given:true,mode:"demo"}),cache:"no-store"});const data=await res.json();if(!res.ok||!data.token)throw Error(data.error||"Link indisponibil.");
if(e!==epoch)return;
if(!document.getElementById("participation-consent").checked||!consent.checked){joinStatus.textContent="Acordul a fost retras; reluați dacă doriți.";return}
active={cohort:data.cohort,token:data.token};saved=null;status.textContent="";retry.hidden=true;joinStatus.textContent="Cod individual alocat.";start.disabled=false;bypass=true;start.click();
}catch(err){if(e===epoch)joinStatus.textContent=err.message}finally{joining=false;start.disabled=!document.getElementById("participation-consent").checked}
},true);
window.NaliaProfessionalDemo={complete(p){if(!active)return;saved=JSON.parse(JSON.stringify(p));submit()},reset(){epoch++;active=null;saved=null;token.value="";cohort.value=autoLink?params.get("lot"):"";consent.checked=false;joinStatus.textContent="";status.textContent="";retry.hidden=true}};
fetch("/api/stage/status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(v=>{if(v?.mode==="synthetic-staging"&&v.real_collection===false)panel.hidden=false}).catch(()=>{});
})();