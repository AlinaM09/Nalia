/* Research-only transport. Never loaded by the public demo instruments. */
(() => {
  "use strict";
  const config = JSON.parse(document.getElementById("nalia-research-config").textContent);
  const start = document.getElementById("start"), consent = document.getElementById("participation-consent");
  const finish = document.getElementById("finish"), reset = document.getElementById("reset");
  const key = new URLSearchParams(location.hash.slice(1)).get("cohort") || "";
  if (location.hash) history.replaceState(null, "", location.pathname);
  let token = "", allowStart = false, busy = false, pending = null, confirmed = false;
  const introStatus = document.createElement("p");
  introStatus.setAttribute("role","status"); start.after(introStatus);
  const saveStatus = document.createElement("p");
  saveStatus.setAttribute("role","status"); finish.prepend(saveStatus);
  const retry = document.createElement("button");
  retry.type = "button"; retry.textContent = "Reîncearcă salvarea"; retry.hidden = true;
  saveStatus.after(retry);
  const validKey = /^[A-Za-z0-9_-]{32,128}$/.test(key);
  function sync() { start.disabled = !validKey || !consent.checked || busy; }
  consent.addEventListener("change", sync); sync();
  if (!validKey) introStatus.textContent = "Deschideți linkul complet de participare primit de la echipa de cercetare.";
  async function post(path, body, bearer) {
    const headers = {"Content-Type":"application/json"};
    if (bearer) headers.Authorization = "Bearer " + bearer;
    const r = await fetch(path,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
    const v = await r.json();
    if (!r.ok) throw Error("Cererea nu a fost confirmată.");
    return v;
  }
  start.addEventListener("click", async e => {
    if (allowStart && token && consent.checked) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (busy || !validKey || !consent.checked) return;
    busy = true; sync(); introStatus.textContent = "Se verifică accesul…";
    try {
      const v = await post("/research/api/join",{domain:config.domain,capability:key,consent_version:config.consent_version});
      if (!/^[A-Za-z0-9_-]{32,128}$/.test(v.token || "") || v.consent_version !== config.consent_version) throw Error();
      if (!consent.checked) {introStatus.textContent="Acordul nu a fost confirmat.";return;}
      token = v.token; confirmed = false; allowStart = true;
      busy = false; sync(); introStatus.textContent = "";
      start.click();
    } catch { introStatus.textContent = "Accesul nu a fost confirmat. Încercați din nou sau contactați echipa de cercetare."; }
    finally { allowStart = false; busy = false; sync(); }
  }, true);
  async function save() {
    if (busy || !pending || !token) return;
    busy = true; retry.hidden = true; reset.disabled = true;
    saveStatus.textContent = "Se salvează răspunsurile în baza de cercetare…";
    try {
      const v = await post("/research/api/submit",{domain:config.domain,payload:pending},token);
      if (v.accepted !== true) throw Error();
      confirmed = true; pending = null; token = "";
      saveStatus.textContent = "Răspunsurile au fost salvate și confirmate de server. Vă mulțumim pentru participare.";
    } catch {
      saveStatus.textContent = "Salvarea nu a fost confirmată. Nu închideți pagina; folosiți butonul de reîncercare.";
      retry.hidden = false;
    } finally { busy = false; reset.disabled = !!pending; }
  }
  retry.addEventListener("click",save);
  window.addEventListener("beforeunload",e=>{if(pending&&!confirmed){e.preventDefault();e.returnValue="";}});
  window.NaliaResearchClient = {
    complete(p) {
      if (!token || pending || p.consent_given !== true || p.instrument !== config.instrument ||
          p.stimulus_set !== config.stimulus_set || p.mode !== "research" || p.consent_version !== config.consent_version) {
        saveStatus.textContent = "Sesiunea nu a fost transmisă: configurația sau acordul nu a fost validat."; return;
      }
      pending = JSON.parse(JSON.stringify(p)); save();
    },
    reset() {
      if (pending) return;
      token = ""; confirmed = false; retry.hidden = true;
      saveStatus.textContent = ""; introStatus.textContent = ""; sync();
    }
  };
})();
