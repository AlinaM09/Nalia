/* Candidate browser adapter. Only mount on authorized same-origin research pages
   with the approved consent text and data-research-consent-version attribute.
   The demo pages must never load this adapter. */
(()=>{
"use strict";
const start=document.getElementById("start"),finish=document.getElementById("finish"),consent=document.getElementById("participation-consent");
const version=document.body.dataset.researchConsentVersion;
const domain=document.body.dataset.researchDomain;
const cap=new URLSearchParams(location.hash.slice(1)).get("access");
if(!start||!finish||!consent||!version||version==="NALIA-DEMO-CONSENT-1.0"||!["AMG","AMF","AML","BFKT"].includes(domain)||location.protocol!=="https:")return;
let ready=false,token=null,pending=null,busy=false,bypass=false,joining=false;
const introStatus=document.createElement("p"),status=document.createElement("p"),retry=document.createElement("button");
introStatus.setAttribute("role","status");start.after(introStatus);status.setAttribute("role","status");finish.append(status,retry);retry.type="button";retry.hidden=true;retry.textContent="Reîncearcă salvarea";
async function request(path,data,t){
 const headers={"Content-Type":"application/json"};
 if(t)headers.Authorization="Bearer "+t;
 const r=await fetch(path+"?domain="+encodeURIComponent(domain),{method:"POST",headers,body:JSON.stringify(data),cache:"no-store",credentials:"same-origin",redirect:"error"});
 const v=await r.json();if(!r.ok)throw Error("Serverul nu a confirmat operațiunea.");return v;
}
async function submit(){
 if(!pending||!token||busy)return;
 busy=true;retry.hidden=true;status.textContent="Se salvează răspunsurile...";
 try{
  const v=await request("/research/api/submit",{domain,payload:pending},token);
  if(v.accepted!==true)throw Error("Salvare neconfirmată");
  status.textContent="Răspunsurile au fost salvate și confirmate. Păstrați codul sesiunii pentru eventuale solicitări: "+pending.session_id;
  pending=null;token=null;
 }catch(e){status.textContent="Salvare neconfirmată. Păstrați pagina deschisă și reîncercați.";retry.hidden=false}
 finally{busy=false}
}
retry.onclick=submit;
start.addEventListener("click",async ev=>{
 if(bypass){bypass=false;return}
 ev.preventDefault();ev.stopImmediatePropagation();
 if(joining||!ready||!consent.checked||!cap)return;
 joining=true;start.disabled=true;introStatus.textContent="Se verifică accesul...";
 try{
  const v=await request("/research/api/join",{domain,capability:cap,consent_given:true,consent_version:version});
  if(!v.token||v.consent_version!==version||!consent.checked)throw Error("Acces neconfirmat");
  token=v.token;pending=null;introStatus.textContent="Acces confirmat.";start.disabled=false;bypass=true;start.click();
 }catch(e){introStatus.textContent="Acces neconfirmat. Nu începeți evaluarea."}
 finally{joining=false;start.disabled=!ready||!consent.checked}
},true);
window.NaliaProfessionalDemo={complete(p){if(!token)return;pending={...p,mode:"research",consent_given:true,consent_version:version};submit()},reset(){token=null;pending=null;retry.hidden=true;status.textContent=""}};
start.disabled=true;introStatus.textContent="Colectarea pentru cercetare nu este disponibilă.";
fetch("/research/api/status?domain="+encodeURIComponent(domain),{cache:"no-store",credentials:"same-origin",redirect:"error"}).then(r=>r.ok?r.json():null).then(v=>{
 ready=!!(v&&v.real_collection===true&&v.consent_version===version&&cap);
 introStatus.textContent=ready?"Răspunsurile vor fi transmise automat după finalizare.":"Colectarea pentru cercetare nu este disponibilă.";
 start.disabled=!ready||!consent.checked;
}).catch(()=>{});
consent.addEventListener("change",()=>{start.disabled=!ready||!consent.checked||joining});
})();
