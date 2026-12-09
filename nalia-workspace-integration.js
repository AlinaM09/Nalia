/* NALIA original platform integration v1.0.0 — same-origin module, no network data transfer. */
(() => {
  'use strict';
  const family = document.getElementById('family');
  const legacy = document.getElementById('rnIVFRisk');
  const nav = document.getElementById('nav');
  if (!family || !legacy || !nav || typeof window.show !== 'function') return;
  const CHANNEL = 'nalia-workspace-v1';
  const routes = {calculator:'Calculator probabilistic',experimental:'Modul experimental personal',path:'Traseu decizional',scenarios:'Scenarii & comparații',review:'Verificări',limits:'Ipoteze și limite',education:'Gene explicate',sources:'Surse',versions:'Versiuni & jurnal',preferences:'Date & export'};
  const researchRoutes = new Set(['calculator','limits','education','sources','review']);
  let ready = false, route = 'calculator', research = false, pendingReset = false, pendingClear = false;
  const style = document.createElement('style');
  style.textContent = '#naliaIntegratedHost{margin-top:20px}#naliaIntegratedNav{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}#naliaIntegratedNav button{font-size:14px;min-height:44px}#naliaIntegratedNav button[aria-pressed=true]{background:#79505b;color:white}#naliaIntegratedFrame{display:block;width:100%;height:900px;height:85dvh;min-height:650px;max-height:1050px;border:1px solid #d5b9c1;border-radius:12px;background:#fcf8f2}#naliaIntegratedNote{background:#fcf5ee;padding:14px 18px;border:1px solid #ead3d8;border-radius:9px;font-size:15px;line-height:1.7}#naliaIntegratedHost .nalia-return{margin:12px 0}#family>h2{margin-bottom:14px}@media(max-width:600px){#naliaIntegratedNav{gap:6px}#naliaIntegratedNav button{flex:1 1 43%;padding:8px}#naliaIntegratedFrame{height:88dvh;min-height:580px}#family{padding:12px}#naliaIntegratedNote{padding:12px}}';
  document.head.append(style);
  legacy.hidden = true;
  const heading = family.querySelector('h2');
  heading.dataset.ro = 'Genetică, FIV și decizii reproductive';
  heading.dataset.en = 'Genetics, IVF and reproductive decisions';
  heading.textContent = heading.dataset.ro;
  const intro = family.querySelector(':scope > p');
  if (intro) {intro.dataset.ro = 'Calculatorul documentat, reflecția personală și verificările sunt integrate în NALIA. Datele rămân în acest browser; interpretarea este educațională, fără validare clinică.';intro.dataset.en = 'The documented calculator, personal reflection and verification workspace are integrated into NALIA. The workspace is in Romanian. Data remain in this browser; the model is educational and not clinically validated.';intro.textContent = intro.dataset.ro;}
  const host = document.createElement('div'); host.id = 'naliaIntegratedHost';
  const note = document.createElement('p'); note.id = 'naliaIntegratedNote';
  const toolbar = document.createElement('div');toolbar.id = 'naliaIntegratedNav';toolbar.setAttribute('role','navigation');toolbar.setAttribute('aria-label','Instrumente integrate pentru genetică și FIV');
  const frame = document.createElement('iframe');frame.id = 'naliaIntegratedFrame';frame.title = 'NALIA — calculator, reflecție personală și verificări';frame.src = 'genetica-fiv/index.html?embedded=1#calculator';frame.referrerPolicy = 'same-origin';
  const returnButton = document.createElement('button'); returnButton.type = 'button';returnButton.className = 'nalia-return';returnButton.textContent = 'Revino la evaluarea RDGPA';returnButton.hidden = true;returnButton.onclick = () => window.show('study');
  host.append(note,toolbar,returnButton,frame);legacy.before(host);
  function send(type,detail={}) {if(ready)frame.contentWindow.postMessage({channel:CHANNEL,type,...detail},location.origin);}
  function updateToolbar() {
    toolbar.querySelectorAll('button').forEach(button=>{button.setAttribute('aria-pressed',String(button.dataset.route===route));button.hidden=research&&!researchRoutes.has(button.dataset.route);});
    returnButton.hidden = !research;
    note.textContent = research ? 'Parcurs RDGPA activ · completați calculatorul, apoi reveniți la evaluarea finală. Numai efectuarea calculului și disponibilitatea unui procent sunt comunicate protocolului; datele genetice și procentul exact rămân în calculator.' : 'Spațiu personal în limba română · reflecția cu 15 întrebări este distinctă de protocolul RDGPA înainte/după. Puteți salva scenarii, compara versiuni și exporta un rezumat Word, fără trimiterea datelor către un server.';
  }
  function setRoute(next,updateHash=true) {
    if(!Object.hasOwn(routes,next))return;
    if(research&&!researchRoutes.has(next)){window.show('study');return;}
    route=next;updateToolbar();send('navigate',{route});
    if(updateHash)history.replaceState(null,'','#nalia-'+route);
  }
  for (const [key,label] of Object.entries(routes)){const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.route=key;button.onclick=()=>setRoute(key);toolbar.append(button);}
  const originalShow=window.show;
  window.show=function(id){originalShow(id);if(id==='family')setRoute('calculator');else if(location.hash.startsWith('#nalia-'))history.replaceState(null,'','#'+id);};
  function open(next){originalShow('family');setRoute(next);family.scrollIntoView({block:'start',behavior:'smooth'});}
  const personalButton=document.createElement('button');personalButton.type='button';personalButton.id='tab-nalia-personal';personalButton.dataset.ro='Modul experimental personal';personalButton.dataset.en='Personal reflection module';personalButton.textContent=personalButton.dataset.ro;personalButton.onclick=()=>open('experimental');nav.append(personalButton);
  const homeButtons=document.getElementById('homeButtons');if(homeButtons){const b=personalButton.cloneNode(true);b.removeAttribute('id');b.onclick=()=>open('experimental');homeButtons.append(b);const s=document.createElement('button');s.type='button';s.dataset.ro='Scenarii, verificări și versiuni';s.dataset.en='Scenarios, verification and versions';s.textContent=s.dataset.ro;s.onclick=()=>open('scenarios');homeButtons.append(s);}
  window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.channel!==CHANNEL)return;
    const data=event.data;
    if(data.type==='ready'){ready=true;send('research-mode',{enabled:research});if(pendingClear){send('clear-research-input');pendingClear=false;}if(pendingReset){send('reset-calculation');pendingReset=false;}send('navigate',{route});}
    else if(data.type==='route'&&Object.hasOwn(routes,data.route)){if(research&&!researchRoutes.has(data.route)){send('navigate',{route:'calculator'});window.show('study');return;}route=data.route;updateToolbar();if(!family.hidden)history.replaceState(null,'','#nalia-'+route);}
    else if(data.type==='calculation')document.dispatchEvent(new CustomEvent('nalia:workspace-calculation',{detail:{performed:data.performed===true,numericAvailable:data.numericAvailable===true}}));
    else if(data.type==='open-study')window.show('study');
  });
  window.naliaWorkspaceIntegration={version:'1.0.0',open,beginResearch(){research=true;pendingReset=!ready;updateToolbar();send('research-mode',{enabled:true});send('reset-calculation');},endResearch(){research=false;updateToolbar();send('research-mode',{enabled:false});},clearResearchInput(){pendingClear=!ready;send('clear-research-input');}};
  function followHash(){const h=location.hash;if(h.startsWith('#nalia-')){const r=h.slice(7);if(Object.hasOwn(routes,r)){originalShow('family');setRoute(r,false);}}else if(h==='#study'){originalShow('study');}}
  window.addEventListener('hashchange',followHash);updateToolbar();followHash();
})();
