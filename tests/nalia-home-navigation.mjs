import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
const origin = process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const engine = process.env.NALIA_ENGINE === 'webkit' ? webkit : chromium;
const mobile = process.env.NALIA_ENGINE === 'webkit';
const browser = await engine.launch({headless:true});
const pages = ["crs-analysis.html","crs-expert-review.html","crs-governance.html","crs.html","gri-centralizer.html","gri-expert-review.html","gri-pilot-analysis.html","gri-pilot.html","gri-sample-size.html","molecular-lab.html","nalia-amf-demo.html","nalia-amg-demo.html","nalia-aml-demo.html","nalia-bfkt-demo.html","nalia-bio-data.html","nalia-medical-investigations.html","nalia-predictive-studio.html","nalia-predictive.html","nalia-prof-admin-demo.html","nalia-prof-expert-demo.html","nalia-research-data.html","nalia-research-studio.html","nalia-analysis-studio.html","nalia-sus.html","research-readiness.html","research-stimuli.html"];
try {
 const page = await browser.newPage(mobile ? {viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3} : {viewport:{width:1280,height:900}});
 const visit = async path => { const r=await page.goto(new URL(path,origin).href,{waitUntil:'domcontentloaded',timeout:45000}); assert(r?.ok(),path); };
 const link=page.locator('#nalia-global-home');
 // Reset pointer hover and wait for CSS transitions to settle before exact visual assertions.
 const neutral=async()=>{await page.mouse.move(1,page.viewportSize().height-1);};
 const stableColors=async(target)=>{
   await neutral();
   await target.evaluate(a=>Promise.all(a.getAnimations().map(anim=>anim.finished.catch(()=>{}))));
   await page.waitForFunction(a=>getComputedStyle(a).backgroundColor==='rgb(255, 252, 245)' && getComputedStyle(a).borderTopColor==='rgb(180, 139, 68)',await target.elementHandle(),{timeout:5000});
 };
 const check=async()=>{await link.waitFor({state:'visible'}); await stableColors(link); assert.equal(await link.count(),1); assert.equal(await link.evaluate(a=>getComputedStyle(a.parentElement).position),'sticky'); assert.equal(await link.evaluate(a=>a.parentElement.id),'nalia-home-topbar'); assert.equal(await link.locator('svg.nalia-home-emblem').count(),1); assert.equal(await link.evaluate(a=>getComputedStyle(a).backgroundColor),'rgb(255, 252, 245)'); assert.equal(await link.evaluate(a=>getComputedStyle(a).backgroundImage),'none'); assert.equal(await link.evaluate(a=>getComputedStyle(a).borderTopColor),'rgb(180, 139, 68)'); assert.equal(await link.locator('.nalia-home-baby').count(),0); const rect=await link.boundingBox(); assert(rect && rect.x>=0 && rect.y>=0 && rect.y<80 && rect.x+rect.width<=page.viewportSize().width+1 && rect.y+rect.height<=page.viewportSize().height+1 && rect.height>=44,'home button viewport/touch target');};
 if (process.env.NALIA_HOME_SUITE==='main') {
  await visit('index.html');
  await link.waitFor({state:'attached'});
  // The contextual directory must have its own ID, not reuse the hidden legacy element.
  await page.locator('#nalia-category-panel').waitFor({state:'attached'});
  assert.equal(await page.locator('#nalia-category-panel').count(),1);
  assert.ok(await page.locator('#nalia-legacy-category-panel').count()<=1,'legacy placeholder ID must be unique');
  assert.equal(await page.locator('#nalia-category-panel').getAttribute('role'),'region');
  // Verify the four stage labels, caption and licence in both directions.
  await page.locator('#tab-ivf').evaluate(b=>b.click());
  const stages=page.locator('.ivfplate .stadii');
  await stages.waitFor({state:'visible'});
  assert.deepEqual(await stages.locator('div > b').allTextContents(),['Zigot','Segmentare','Morulă','Blastocist']);
  await page.locator('#rnLanguages [data-locale="en"]').evaluate(b=>b.click());
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.ivfplate .stadii > div > b')).map(e=>e.textContent).join('|')==='Zygote|Cleavage|Morula|Blastocyst');
  assert.match(await stages.innerText(),/During compaction, the boundaries between cells become more difficult to distinguish\./);
  assert.match(await stages.innerText(),/Public domain/);
  const links=await stages.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  await page.locator('#rnLanguages [data-locale="ro"]').evaluate(b=>b.click());
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.ivfplate .stadii > div > b')).map(e=>e.textContent).join('|')==='Zigot|Segmentare|Morulă|Blastocist');
  assert.match(await stages.innerText(),/Prin compactare, limitele dintre celule devin mai greu de distins\./);
  assert.match(await stages.innerText(),/Domeniu public/);
  assert.deepEqual(await stages.locator('a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),links);
  await visit('index.html');
  await link.waitFor({state:'attached'});

  assert.equal(await link.isVisible(),false); await page.locator('#nalia-cover-nav .nalia-gold-home').waitFor({state:'visible'}); await stableColors(page.locator('#nalia-cover-nav .nalia-gold-home')); assert.equal(await page.locator('#nalia-cover-nav .nalia-gold-home svg.nalia-home-emblem').count(),0); assert.equal(await page.locator('#nalia-cover-nav .nalia-gold-home svg.nalia-home-entry').count(),1); assert.equal(await page.locator('#nalia-cover-nav .nalia-gold-home svg').count(),1); assert.equal(await page.locator('#nalia-cover-nav .nalia-gold-home').evaluate(a=>getComputedStyle(a).backgroundColor),'rgb(255, 252, 245)'); assert.equal(await page.locator('#nalia-cover-nav .nalia-gold-home .nalia-home-baby').count(),0);
  const integrity=page.locator('#nalia-integrity-nav');
  await integrity.waitFor({state:'visible'});
  assert.equal(await integrity.count(),1);
  assert.equal((await integrity.innerText()).trim(),'Integritate și conformitate');
  assert.equal(await page.locator('#nalia-legal-footer').count(),0);
  assert.equal(await integrity.evaluate(a=>a.previousElementSibling.dataset.naliaAction),'about');
  await page.locator('[data-nalia-action="about"]').click();
  await page.locator('#nalia-dialog-options .nalia-about-copy').waitFor({state:'visible'});
  assert.equal(await page.locator('#nalia-dialog-options .nalia-about-copy p').count(),1);
  await page.locator('#nalia-dialog-close').click();
  await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/nalia-legal-transparency.html')),integrity.click()]);
  assert.equal((await page.locator('h1').innerText()).trim(),'Integritate și conformitate');
  assert.equal(await page.locator('article.card').count(),1);
  await page.locator('#request-panel > summary').click();
  await page.locator('#integrity-request').waitFor({state:'visible'});
  assert.equal(await page.locator('#request-email[type="email"]').count(),1);
  assert.equal(await page.locator('#request-phone[type="tel"]').count(),1);
  assert.equal(await page.locator('#request-purpose[required]').count(),1);
  assert.equal(await page.locator('#integrity-request button[type="submit"]').count(),1);
  assert.equal(await page.locator('#email-client').count(),1);
  // No real request or personal data is submitted during QA.
  assert.equal(await page.locator('details.public-details a[href^="mailto:"]').count(),1);
  assert.equal(await page.locator('details.public-details').count(),1);
  await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/index.html')),page.locator('nav[aria-label="Navigare"] a').click()]);
  await page.locator('#nalia-home-cover').waitFor({state:'visible'});
  console.log('PASS dedicated integrity and compliance navigation');
  const tabs=await page.locator('#nav button[id^="tab-"]').evaluateAll(bs=>bs.map(b=>b.id).filter(id=>id!=='tab-home'));
  assert(tabs.length>=18); assert(tabs.includes('tab-neurodev')); assert(tabs.includes('tab-epi'));
  for(const id of tabs.filter(id=>!['tab-study','tab-family','tab-risk','tab-intergen'].includes(id))){
   await page.locator('#'+id).evaluate(b=>b.click());
   await check();
   await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight)); await page.waitForFunction(()=>Math.abs(document.querySelector('#nalia-home-topbar').getBoundingClientRect().top)<2);
   await check();
   await link.click();
   await page.locator('#nalia-home-cover').waitFor({state:'visible'}); assert.equal(await page.locator('body').evaluate(b=>b.classList.contains('rn-home')),true);
   await link.waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>window.scrollY),0);
   console.log('PASS',id);
  }
  // Actual canonical route, no network stub and no obsolete external pilot.
  const canonical = u=>u.pathname.endsWith('/nalia-family-pilot.html');
  assert.equal(await page.locator('[data-nalia-category="research"]').count(),0,'retired research category must not reappear');
  // Public reference material and practical modules are distinct; analytical tools share canonical routes.
  const menuLabels=async category=>{await page.locator('[data-nalia-category="'+category+'"]').click();const panel=page.locator('#nalia-category-panel');await panel.waitFor({state:'visible'});const labels=await panel.locator('.nalia-page-title').allTextContents();await panel.locator('.nalia-panel-close').click();await panel.waitFor({state:'hidden'});return labels;};
  const learning=await menuLabels('learn'), modules=await menuLabels('modules'), analysis=await menuLabels('analysis');
  assert(learning.includes('Atlas genetic') && learning.includes('Bibliotecă științifică'));
  assert(modules.includes('Embriologie animată') && modules.includes('Simulator de ereditate'));
  assert.equal(learning.filter(label=>modules.includes(label)).length,0);
  assert(!modules.includes('Analiză biostatistică') && !modules.includes('Toate instrumentele de analiză'));
  assert(analysis.includes('Toate instrumentele de analiză')); assert(analysis.includes('Centralizarea studiilor – prezentare'), 'public overview label; not access to private research data');
  assert(analysis.includes('Analiză biostatistică') && analysis.includes('Farmacologie predictivă') && analysis.includes('Vizualizare și raportare biomedicală'));
  await page.locator('#nalia-research-studio-button').click();
  const researchEntry=page.locator('#nalia-category-panel a.nalia-page-entry[href="nalia-research-studio.html"]');
  await researchEntry.waitFor({state:'visible'});
  assert.equal(await researchEntry.count(),1);
  await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/nalia-research-studio.html')),researchEntry.click()]);
  const questionnaireLinks=await page.locator('article a.entry').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
  assert.deepEqual(questionnaireLinks,['https://nalia-neurodynamics-jpfd.onrender.com/?lang=ro','nalia-questionnaires-public/AMG.html','nalia-questionnaires-public/AMF.html','nalia-questionnaires-public/AML.html','nalia-questionnaires-public/BFKT.html','nalia-questionnaires-public.html']);
  await visit('nalia-analysis-studio.html');
  assert.equal(await page.locator('article a.entry').count(),5);
  assert.equal(await page.locator('article a.entry[href="nalia-research-data.html"]').count(),1);
  await visit('index.html');
  for(const mode of ['public','research']){
   await page.locator('[data-nalia-category="neuroarchitecture"]').click();
   const panel=page.locator('#nalia-category-panel');
   await panel.waitFor({state:'visible'});
   assert.equal(await panel.locator('.nalia-page-entry').count(),13);
   const pilot=panel.locator(mode==='research'?'a[href*="start=calculator"]':'a[href*="nalia-family-pilot"]:not([href*="start=calculator"])');
   await pilot.waitFor({state:'visible'});
   assert.equal(await pilot.count(),1);
   await Promise.all([page.waitForURL(u=>canonical(u)&&(mode==='research'?u.searchParams.get('mode')==='research'&&u.searchParams.get('start')==='calculator':!u.searchParams.has('mode'))),pilot.click()]);
   assert.equal(await page.locator('iframe').count(),0);
   const home=page.getByRole('link',{name:'Acasă – interfața principală NALIA'});
   await home.waitFor({state:'visible'});
   if(mode==='public'){
    await page.locator('#next').waitFor({state:'visible'});
    await page.locator('#demo').click();
    await page.locator('#dash').waitFor({state:'visible'});
    assert.equal(await page.locator('#cal-example, #mc-n, #specialist').count(),0,'public report must not expose research controls');
    console.log('PASS public report without research inputs');
   }else{
    await page.locator('#nalia-advanced').waitFor({state:'attached'});
    if(!await page.locator('#nalia-advanced').evaluate(e=>e.open))await page.locator('#nalia-advanced > summary').click();
    await page.locator('#cal-example').waitFor({state:'visible'});
    await page.locator('#cal-example').click();
    await page.locator('#cal-out').getByText('Brier Score',{exact:true}).waitFor();
    assert.equal(await page.locator('#mc-n').count(),1);
    console.log('PASS separate research laboratory calibration');
   }
   await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/index.html')),home.click()]);
   await page.locator('#nalia-home-cover').waitFor({state:'visible'});
   console.log('PASS neuroarchitecture',mode,'→ canonical destination → Acasă');
  }
  await visit('nalia-current-pilot.html');
  await page.waitForURL(canonical);
  await page.locator('#next').waitFor({state:'visible'});
  await visit('index.html');
  await page.locator('#tab-epi').evaluate(b=>b.click());
  await page.evaluate(()=>document.documentElement.lang='en');
  await link.getByText('Home',{exact:true}).waitFor();
 } else {
  const part=Number(process.env.NALIA_HOME_SUITE||0);
  for(const path of pages.filter((_,i)=>i%3===part)){
   await visit(path); await check();
   await link.click();
   await page.waitForURL(u=>u.pathname.endsWith('/index.html'),{timeout:45000});
   await page.locator('#nalia-home-cover').waitFor({state:'visible'}); assert.equal(await page.locator('body').evaluate(b=>b.classList.contains('rn-home')),true);
   console.log('PASS',path);
  }
 }
} finally { await browser.close(); }
