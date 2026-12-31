import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const url=process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const expected='GRI-0.1.3-demo';
// GitHub Pages intentionally excludes legacy/synthetic research pages. Keep the
// full functional regression on the checkout, and verify that those pages are
// absent on the published site instead of attempting to publish them again.
const published=!['localhost','127.0.0.1','[::1]'].includes(new URL(url).hostname);
const excluded=(await readFile('_config.yml','utf8')).split(/\r?\n/).map(line=>line.match(/^\s*-\s+([^#\s]+\.html)\s*$/)?.[1]).filter(Boolean);
for(const path of ['gri-centralizer.html','gri-expert-review.html','gri-pilot.html','gri-pilot-analysis.html','gri-sample-size.html','crs.html','crs-analysis.html','crs-expert-review.html','research-stimuli.html','research-readiness.html'])assert(excluded.includes(path),'Expected local-only research fixture: '+path);
for(const [name,engine,settings] of [
 ['Chromium',chromium,{viewport:{width:1280,height:900}}],
 ['WebKit mobile',webkit,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}]
]){
 const browser=await engine.launch({headless:true});
 try {
  let page=await browser.newPage({...settings,acceptDownloads:true});
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  assert(response?.ok(), 'HTTP status '+response?.status());
  await page.waitForFunction(v=>window.naliaRDGPAInfo?.version===v,expected,{timeout:30000});
  const info=await page.evaluate(()=>window.naliaRDGPAInfo);
  assert.equal(info.logicChecks,11);assert.equal(info.itemCount,14);assert.equal(info.forms,2);assert.equal(info.mode,'demo');
  const study=page.locator('#naliaRDGPA'),calc=page.locator('#rnIVFControls');
  const nav=async id=>{
   const tab=page.locator('#tab-'+id);
   if(await tab.isVisible())await tab.click();
   else {
    const routes={motion:['modules','Embriologie animată'],epi:['modules','Simulare epigenetică'],tests:['learn','Investigații medicale'],neurodev:['neuroarchitecture','Neurodezvoltare și neurodegenerare']};
    assert(routes[id],'Unknown visible navigation path: '+id);
    const [category,title]=routes[id];
    await page.locator('#nalia-home-cover [data-nalia-category="'+category+'"]').click();
    const entry=page.locator('#nalia-category-panel .nalia-page-entry').filter({has:page.getByText(title,{exact:true})});
    await entry.waitFor({state:'visible'});
    assert.equal(await entry.count(),1);
    await entry.click();
   }
   await page.locator('#'+id).waitFor({state:'visible'});
  };
  const choose=async val=>calc.locator('select:has(option[value="'+val+'"])').first().selectOption(val);
  const fillCalc=async()=>{
   await choose('confirmed');await choose('LRRK2');await choose('one');
   // Both donor and PGT controls have "no"; distinguish by labels/options.
   await calc.locator('select:has(option[value="yes"]):has(option[value="no"])').last().selectOption('no');
   await calc.locator('select:has(option[value="planned"])').selectOption('no');
   await calc.getByRole('button',{name:/Calculează și interpretează|Calculate and interpret/}).click();
   await page.locator('#naliaResult').waitFor({state:'visible'});
   assert.match(await page.locator('#naliaResult').innerText(),/50%/);
  };
  // Production acceptance: the public Neuroarchitecture entry must open the canonical calculator,
  // not the retired GRI interface. Do not intercept or modify this navigation.
  const canonical = u => u.pathname.endsWith('/nalia-family-pilot.html');
  await page.locator('[data-nalia-category="neuroarchitecture"]').click();
  const canonicalButton=page.locator('#nalia-category-panel a.nalia-page-entry[href*="nalia-family-pilot"]:not([href*="start=calculator"])');
  await canonicalButton.waitFor({state:'visible'});
  assert.equal(await canonicalButton.count(),1);
  assert.equal(await page.locator('#nalia-category-panel a[href*="start=calculator"]').count(),1);
  await Promise.all([page.waitForURL(canonical),canonicalButton.click()]);
  await page.locator('#next').waitFor({state:'visible'});
  assert.equal(await page.locator('iframe').count(),0);
   await page.locator('#demo').click();
   assert.match(await page.locator('#dash h2').innerText(),/70 de ani/);
   assert.equal(await page.locator('#dash .value').innerText(),'13,02%');
   await page.locator('#dash details summary').click();
   assert.match(await page.locator('#dash table').innerText(),/27,89%/);
   assert.equal(await page.locator('#public-curve svg').count(),1);
   // The public report never exposes manual scientific inputs, even in collapsed details.
   assert.equal(await page.locator('#specialist,#scenario-a,#scenario-b,#scenario-gene,#bp-q,#nalia-advanced').count(),0);
   assert.equal(await page.locator('#app input[type="number"]').count(),0);
   await page.locator('#end').click();
   await page.locator('#next').waitFor({state:'visible'});
  await Promise.all([page.waitForURL(u=>u.pathname.endsWith('/index.html')),page.getByRole('link',{name:'Acasă – interfața principală NALIA'}).click()]);
  await page.locator('#nalia-home-cover').waitFor({state:'visible'});
  // Verify that the obsolete internal entry also redirects in the unmodified app.
  await Promise.all([page.waitForURL(canonical),page.locator('#tab-study').evaluate(b=>b.click())]);
  console.log(name+': PASS – public canonical calculator and obsolete entry redirect');
  // A respondent with no genetic knowledge can finish using only simple factual answers.
  const plainPage=await browser.newPage(settings);
  try{
    const response=await plainPage.goto(new URL('nalia-family-pilot.html',url).href,{waitUntil:'domcontentloaded'});assert(response?.ok());
    await plainPage.locator('#next').click();
    const chooseUnknown=async id=>{const el=plainPage.locator('#q'+id);await el.selectOption({label:'Nu știu / nu am informația'});};
    await chooseUnknown(18);await plainPage.locator('#next').click();
    for(const id of [0,1,2])await chooseUnknown(id);
    await plainPage.locator('#next').click();
    for(const id of [9,10,11])await chooseUnknown(id);
    await plainPage.locator('#next').click();
    await plainPage.locator('#dash').waitFor({state:'visible'});
    assert.match(await plainPage.locator('#dash').innerText(),/Estimare individuală indisponibilă/);
    assert.deepEqual(await plainPage.locator('#population-benchmark b').allTextContents(),['2%','1%']);
    assert.equal(await plainPage.locator('#epidemiology-curve svg polyline').count(),2);
    assert.equal(await plainPage.locator('#epidemiology-curve svg circle').count(),4);
    assert.equal(await plainPage.locator('#specialist,#scenario-a,#scenario-b,#bp-q,#nalia-advanced').count(),0);
  }finally{await plainPage.close()}
  // Research tools have a deliberately separate entry, never linked by the couple report.
  const researchPage=await browser.newPage(settings);
  try{
    const researchURL=new URL('nalia-family-pilot.html?mode=research',url).href;
    const response=await researchPage.goto(researchURL,{waitUntil:'domcontentloaded'});assert(response?.ok());
    await researchPage.locator('#demo').click();
    await researchPage.locator('details').filter({has:researchPage.locator('#specialist')}).locator('summary').click();
    await researchPage.locator('#specialist').click();
    assert.equal(await researchPage.locator('#scenario-a,#scenario-b,#scenario-gene').count(),3);
    await researchPage.locator('#nalia-advanced > summary').click();
    await researchPage.locator('#scenario-gene').selectOption({label:'PARK7'});
    await researchPage.locator('#scenario-a').fill('100');await researchPage.locator('#scenario-b').fill('100');
    assert.match(await researchPage.locator('#scenario-point').innerText(),/25%/);
  }finally{await researchPage.close()}
  console.log(name+': PASS – separate specialist route; no hypothetical controls in public report');

  // Retained GRI scoring/export logic is a separate legacy regression. Restore only
  // its internal tab entry in an in-memory test fixture; never expose it in production.
  const fixtureURL=new URL('index.html',url).href;
  const legacyHandler=async route=>{
   const response=await route.fetch();
   assert(response.ok(),'Legacy fixture index must load');
   const html=await response.text();
   const guard=/function show\(id\)\{if\(\['study','family','risk','intergen'\]\.includes\(id\)\)\{window\.location\.assign\((?:document\.documentElement\.lang==='en'\?'nalia-family-pilot-en\.html(?:\?[^']*)?':)?'nalia-family-pilot\.html(?:\?[^']*)?'\);return\}/g;
   assert.equal([...html.matchAll(guard)].length,1,'Legacy fixture must match exactly one current redirect guard');
   // The production stylesheet intentionally hides retired panels even after the
   // redirect is removed. Restore visibility only in this isolated fixture;
   // the native production navigation above remains completely unmodified.
   const retiredStyle=/<style id="nalia-retired-analysis">[^<]*<\/style>/g;
   assert.equal([...html.matchAll(retiredStyle)].length,1,'Legacy fixture must match exactly one retired-panel stylesheet');
   await route.fulfill({response,body:html.replace(guard,'function show(id){').replace(retiredStyle,'')});
  };
  await page.route(fixtureURL,legacyHandler);
  await page.goto(fixtureURL,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(v=>window.naliaRDGPAInfo?.version===v,expected,{timeout:30000});
  const legacyNav=async id=>{
   await page.locator('#tab-'+id).evaluate(b=>b.click());
   await page.locator('#'+id).waitFor({state:'visible'});
  };
  await legacyNav('study');
  // Exercise all four arm/form combinations with deterministic random bits.
  let demoCSV;
  const key={A:[1,2,2,3,0,1,2],B:[2,3,0,1,2,3,0]};
  for(const first of ['A','B']) for(const arm of ['text','interactive']){
   await page.evaluate(({first,arm})=>{
    const orig=crypto.getRandomValues.bind(crypto), bits=[Number(first==='A'),Number(arm==='interactive')];
    crypto.getRandomValues=function(arr){if(arr.length===1&&bits.length){arr[0]=bits.shift();return arr}return orig(arr)};
   },{first,arm});
   await study.locator('select').selectOption('G1');
   const begin=study.getByRole('button',{name:/Începe demonstrația|Start demonstration/});
   await begin.click();
   assert.match(await study.locator('[role=alert]').innerText(),/confirm/i);
   await study.locator('input[type=checkbox]').check();await begin.click();
   const mixed=first==='B'&&arm==='text';
   const complete=async(form,confidence,phase)=>{
    for(let i=0;i<7;i++){
     assert.equal(await study.locator('legend').count(),1);
     const next=study.getByRole('button',{name:/Sarcina următoare|Next task|Încheie etapa|Finish phase/});
     if(i===0){await next.click();assert((await study.locator('[role=alert]').innerText()).length>0)}
     const wrong=mixed&&phase==='pre'&&i===0;
     const chosen=wrong?(key[form][i]+1)%4:key[form][i];
     const conf=mixed&&phase==='pre'&&i===1?0:confidence;
     await study.locator('input[type=radio]').nth(chosen).check();
     await study.locator('select').selectOption(String(conf));
     if(i===0){const lang=await page.locator('html').getAttribute('lang');await page.evaluate(l=>document.documentElement.lang=l==='ro'?'en':'ro',lang);await page.waitForTimeout(100);assert(await study.locator('input[type=radio]').nth(chosen).isChecked());assert.equal(await study.locator('select').inputValue(),String(conf));await page.evaluate(l=>document.documentElement.lang=l,lang);await page.waitForTimeout(100)}
     await next.click();
    }
   };
   await complete(first,80,'pre');
   if(arm==='interactive'){
    const sel=study.locator('select');await sel.selectOption('dom');assert.match(await study.innerText(),/50%/);
    await sel.selectOption('rec');assert.match(await study.innerText(),/25%/);
    await sel.selectOption('unknown');assert.match(await study.innerText(),/insufficient|insuficiente/i);
    await study.locator('input[type=range]').fill('60');assert.match(await study.innerText(),/30%/);
   }else assert.equal(await study.locator('input[type=range]').count(),0);
   await study.getByRole('button',{name:/Începe evaluarea finală|Begin post-test/}).click();
   await complete(first==='A'?'B':'A',100,'post');
   assert.match(await study.innerText(),mixed?/T0: 6\/7.*T1: 7\/7.*Δ: 1/:/T0: 7\/7.*T1: 7\/7.*Δ: 0/);
   assert.match(await study.innerText(),mixed?/Brier.*T0 0\.263.*T1 0\.000/:/Brier.*T0 0\.040.*T1 0\.000/);
   assert.equal(await study.getByRole('link',{name:/GeneReviews/}).count(),1);
   assert.equal(await study.getByRole('link',{name:/ASRM/}).count(),1);
   const dp=page.waitForEvent('download');await study.getByRole('button',{name:/Exportă CSV DEMO|Export DEMO CSV/}).click();
   const csv=await readFile(await (await dp).path(),'utf8');demoCSV=csv;
   const [header,...rows]=csv.trim().split(/\r?\n/).map(x=>x.split(','));
   assert.deepEqual(header,['id','version','cohort','arm','form_order','pre_score','post_score','delta','training_ms','training_actions','phase','form','item','domain','answer','correct','confidence_pct','response_ms']);assert.equal(rows.length,14);
   assert.equal(new Set(rows.map(r=>r[0])).size,1);assert.match(rows[0][0],/^[a-f0-9]{32}$/);
   for(const [i,r] of rows.entries()){
    assert.equal(r.length,18);assert.equal(r[1],expected);assert.equal(r[2],'G1');assert.equal(r[3],arm);assert.equal(r[4],first==='A'?'AB':'BA');
    assert.deepEqual(r.slice(5,8),mixed?['6','7','1']:['7','7','0']);assert.equal(r[10],i<7?'pre':'post');
    assert(Number.isInteger(Number(r[8]))&&Number(r[8])>=0);assert(Number.isInteger(Number(r[9]))&&Number(r[9])>=0);
    if(arm==='text')assert.equal(r[9],'0');
    assert.equal(r[13],['dominant','recessive','penetrance','susceptibility','uncertainty','pgt','joint'][i%7]);
    assert.equal(r[11],i<7?first:first==='A'?'B':'A');assert.equal(r[12],r[11]+(i%7+1));
    const expectedAnswer=mixed&&i===0?(key[r[11]][i%7]+1)%4+1:key[r[11]][i%7]+1;
    assert.equal(r[14],String(expectedAnswer));assert.equal(r[15],mixed&&i===0?'0':'1');assert.equal(r[16],mixed&&i===1?'0':i<7?'80':'100');assert(Number.isInteger(Number(r[17]))&&Number(r[17])>=0);
   }
   assert.equal(new Set(rows.map(r=>r[12])).size,14);
   assert(!header.some(x=>/gene|family|report|donor|name|email/i.test(x)));
   await study.getByRole('button',{name:/Abandonează și șterge sesiunea|Withdraw and erase session/}).click();
   assert.equal(await study.locator('input[type=checkbox]').isChecked(),false);
  }
  await legacyNav('family');await fillCalc();
  await calc.getByRole('button',{name:/Resetează datele|Reset data/}).click();
  assert.equal(await page.locator('#naliaResult').count(),0);
  console.log(name+': PASS – isolated legacy GRI: all 4 arm/form paths, scoring, CSV, erasure and calculator');
  await page.unroute(fixtureURL,legacyHandler);
  // Start a fresh browser context so the modified fixture response cannot be
  // reused from WebKit's navigation or HTTP cache in the production checks.
  const legacyContext=page.context();
  await legacyContext.close();
  page=await browser.newPage({...settings,acceptDownloads:true});
  const production=await page.goto(new URL('index.html',url).href,{waitUntil:'domcontentloaded',timeout:60000});
  assert(production?.ok(),'Return to unmodified production index: HTTP '+production?.status());
  await page.locator('#nalia-home-cover').waitFor({state:'visible',timeout:30000});
  await nav('motion');
  // Romanian production atlas supersedes the hidden legacy 16-stage panel.
   await page.evaluate(()=>document.documentElement.lang='ro');
   const emb=page.locator('#nalia-embriologie'), pick=emb.locator('#pick'), stageImage=emb.locator('#photo');
   await emb.waitFor({state:'visible',timeout:30000});
   assert.equal(await pick.locator('option').count(),43);
   const titles=new Set(), sources=new Set();
   for(let i=0;i<43;i++){
    await pick.selectOption(String(i));
    assert.equal(await emb.locator('#count').innerText(),(i+1)+' / 43');
    assert.equal(await emb.locator('#range').inputValue(),String(i));
    const title=await emb.locator('#heading h2').innerText();assert(title.trim());assert(!titles.has(title),'Duplicate stage title: '+title);titles.add(title);
    assert((await emb.locator('#copy').innerText()).trim().length>20);
    const gallery=emb.locator('#gallery button');
    for(let k=0;k<await gallery.count();k++){
     if(await gallery.nth(k).isVisible())await gallery.nth(k).click();
     if(!await stageImage.isVisible())continue;
     assert((await stageImage.getAttribute('alt'))?.length>0);
     await stageImage.evaluate(img=>img.decode());
     assert(await stageImage.evaluate(img=>img.naturalWidth>0));
     sources.add(await stageImage.getAttribute('src'));
    }
   }
   assert(sources.size>=16,'Insufficient distinct decoded atlas images: '+sources.size);
   assert(await emb.locator('#next').isDisabled());
   await pick.selectOption('0');assert(await emb.locator('#prev').isDisabled());
   await emb.locator('#next').click();assert.equal(await pick.inputValue(),'1');
   await emb.locator('#prev').click();assert.equal(await pick.inputValue(),'0');
   await emb.locator('#range').fill('7');assert.equal(await pick.inputValue(),'7');
   await pick.selectOption('0');await emb.locator('#play').click();
   await pick.evaluate(el=>new Promise((resolve,reject)=>{const end=Date.now()+20000;const check=()=>{if(el.value==='1')resolve();else if(Date.now()>end)reject(Error('Auto advance did not reach stage 1'));else setTimeout(check,100)};check()}));
   await emb.locator('#play').click();assert.equal(await pick.inputValue(),'1');
   console.log(name+': PASS – 43 Romanian atlas stages, decoded gallery assets, navigation, slider and autoplay');
  // Verify real experimental molecular renders and optional conceptual diagrams.
  await nav('epi');
  const epiPick=page.locator('#epipick'), epiResult=page.locator('#epiresult');
  assert.equal(await epiPick.locator('option').count(),4);
  const epiIds=['1KX5','5L06','1ZBB','8HAL'];
  const epiSignatures=[
   /Promotor accesibil|Accessible promoter/,
   /Grupări metil la citozine CpG|Methyl groups at CpG cytosines/,
   /Nucleozomi apropiați|Closely spaced nucleosomes/,
   /Grupări acetil pe cozile histonelor|Acetyl groups on histone tails/
  ];
  const epiSeen=new Set(), epiCaptions=new Set();
  for(let i=0;i<4;i++){
   await epiPick.selectOption(String(i));
   const fig=epiResult.locator('figure[data-nalia-epi-model]');
   await fig.waitFor({state:'visible',timeout:15000});
   assert.equal(await fig.count(),1);
   assert.equal(await fig.getAttribute('data-nalia-epi-model'),epiIds[i]);
   const img=fig.locator('img');
   assert.equal(await img.count(),1);
   const src=await img.getAttribute('src');
   assert(src&&src.includes(epiIds[i].toLowerCase()));
   assert(!epiSeen.has(src),'Duplicate epigenetic image '+i);epiSeen.add(src);
   await page.waitForFunction(()=>{const el=document.querySelector('#epiresult figure[data-nalia-epi-model] img');return el&&el.complete&&el.naturalWidth>0;},null,{timeout:30000});
   assert(await img.isVisible(),'Experimental molecular image unavailable '+epiIds[i]);
   const bounds=await img.boundingBox();assert(bounds&&bounds.width>0&&bounds.height>0);
   const caption=await fig.locator(':scope > figcaption').innerText();
   assert(caption.length>40);assert(!epiCaptions.has(caption));epiCaptions.add(caption);
   assert.equal(await fig.locator('a[href="https://www.rcsb.org/structure/'+epiIds[i]+'"]').count(),1);
   assert.equal(await fig.locator('a[href="https://www.rcsb.org/3d-view/'+epiIds[i]+'"]').count(),1);
   const details=fig.locator('details');
   await details.evaluate(el=>el.open=true);
   const svg=details.locator('svg[role="img"]');
   await svg.waitFor({state:'visible',timeout:15000});
   assert.match(await svg.textContent(),epiSignatures[i]);
   assert.match(await details.innerText(),/SNCA/);
   await details.evaluate(el=>el.open=false);
  }
  await epiPick.selectOption('0');
  assert.equal(await epiResult.locator('figure[data-nalia-epi-model]').getAttribute('data-nalia-epi-model'),epiIds[0]);
  console.log(name+': PASS – four distinct decoded experimental PDB images, source links, explanatory diagrams, selector switching and reset');

  // Verify medical and neurodevelopment modules before leaving the main application.
  await nav('tests');
  const medicalFrame=page.frameLocator('#nalia-medical-atlas-frame');
  const medCards=medicalFrame.locator('#atlas details');
  await medCards.first().waitFor({state:'visible',timeout:30000});
  assert.equal(await medCards.count(),28);
  await medicalFrame.locator('[data-filter="FIV"]').click();
  await medicalFrame.locator('#count').filter({hasText:/^16 fișe/}).waitFor({state:'visible',timeout:12000});
  assert.equal(await medCards.count(),16);
  const medicalErrors=[];
  const onMedicalError=e=>medicalErrors.push(String(e));page.on('pageerror',onMedicalError);
  await medicalFrame.locator('[data-filter="Parkinson"]').click();
  await medicalFrame.locator('#count').filter({hasText:/^12 fișe/}).waitFor({state:'visible',timeout:12000});
  assert.equal(await medCards.count(),12);
  await medicalFrame.locator('[data-filter="all"]').click();
  await medicalFrame.locator('#count').filter({hasText:/^28 fișe/}).waitFor({state:'visible',timeout:12000});
  assert.equal(await medCards.count(),28);
  // The independent historical review is an internal protocol, not an external clinical reference.
  assert.equal(await medicalFrame.locator('#refs a[href^="https://"]').count(),16);
  assert.equal(await medicalFrame.locator('#refs a').count(),17);
  assert.equal(await medicalFrame.locator('#refs a[href="docs/NALIA-medical-atlas-independent-review-ro.html"]').count(),1);
  const medTitles=await medCards.locator('summary strong').allTextContents();
  assert.equal(new Set(medTitles).size,28);
  const medArt=new Set(), medReferences=new Set(), medFailures=[];
  // Preserve the approved replacement assets and verify their declared provenance.
  const expectedMedia=[1,1,1,1,1,3,1,1,3,1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,1,1,1,2];
  const localCards=new Map([[6,['elisa-1.jpg']],[12,['karyo-1.jpg']],[18,['tug-1.jpg']],[25,['bp-1.png']],[27,['lcr-1.jpg','lcr-2.png']]]);
  const manifest=JSON.parse(await readFile(new URL('../assets/clinical-atlas-approved/provenance.json',import.meta.url),'utf8'));
  assert.equal(manifest.length,6);
  const localVerified=new Set();
  let medIndex=0, medTotal=0;
  for(const item of await medCards.all()){
    const title=await item.locator('summary strong').innerText();
    await item.locator('summary').click();
    assert.equal(await item.locator('.step').count(),4);
    assert(await item.locator('.step').evaluateAll(nodes=>nodes.every(n=>n.textContent.trim().length>30)));
    assert((await item.locator('.clinical-note').innerText()).trim().length>20);
    const figures=item.locator('.clinical-grid figure.visual-reference');
    const cardIndex=medIndex++;
    assert.equal(await figures.count(),expectedMedia[cardIndex],title);
    const cardSources=new Set();
    for(const fig of await figures.all()){
      const media=fig.locator('img,video');
      assert((await fig.locator('figcaption strong').innerText()).trim().length>10);
      assert(await fig.locator('figcaption a[href^="https://"]').count()>=2);
      const source=await fig.locator('figcaption a').first().getAttribute('href');
      assert.match(source,/^https:\/\//);assert(!medReferences.has(source),'Duplicate source '+source);medReferences.add(source);
      assert.equal(await media.count(),1,title);
      const src=await media.getAttribute('src');
      if(localCards.has(cardIndex)){
        assert.equal(await fig.locator('img').count(),1,title);
        const permitted=localCards.get(cardIndex).map(file=>'assets/clinical-atlas-approved/'+file);
        assert(permitted.includes(src),title+' unexpected local replacement '+src);
        const record=manifest.find(a=>a.file===src);
        assert(record,title+' missing provenance');
        assert.equal(source,record.source);
        assert.equal(await fig.locator('figcaption a').nth(1).getAttribute('href'),record.license_url);
        assert.match(record.sha256,/^[a-f0-9]{64}$/);
        assert(!localVerified.has(src),'Duplicate local asset '+src);
        localVerified.add(src);
        if(cardIndex===18){
          assert.match(title,/Timed Up and Go/);
          assert.match(await fig.locator('figcaption strong').innerText(),/FallSkip distinct de TUG standard/);
          const official=item.locator('.clinical-grid > p.note a[href="https://www.cdc.gov/steadi/hcp/clinical-resources/index.html"]');
          assert.equal(await official.count(),1);assert(await official.isVisible());
          assert.equal(await official.getAttribute('target'),'_blank');
          assert.match(await official.getAttribute('rel'),/noopener/);
          assert.equal(await item.locator('video,iframe').count(),0);
        }
      } else {
        assert.match(src,/^https:\/\//);
      }
      assert(!cardSources.has(src),'Duplicate media within '+title);
      cardSources.add(src);medArt.add(src);medTotal++;
      assert((await fig.locator('figcaption strong').innerText()).trim().length>10);
      assert(await fig.locator('figcaption a[href^="https://"]').count()>=2);
      const result=await media.evaluate(async el=>{
        const video=el.tagName==='VIDEO';
        let timer;
        try{
          if(!video)el.loading='eager';
          const ready=video?new Promise((resolve,reject)=>{
            if(el.readyState>=1)return resolve();
            el.addEventListener('loadedmetadata',resolve,{once:true});
            el.addEventListener('error',()=>reject(new Error('video load error')),{once:true});
            el.preload='metadata';el.load();
          }):el.decode();
          await Promise.race([ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('media timeout')),15000)})]);
          const w=video?el.videoWidth:el.naturalWidth,h=video?el.videoHeight:el.naturalHeight;
          const b=el.getBoundingClientRect(),p=el.parentElement.getBoundingClientRect();
          return {ok:w>0&&h>0&&b.width>0&&b.height>0&&getComputedStyle(el).display!=='none'&&Math.abs((b.left+b.right-p.left-p.right)/2)<3,width:w,height:h};
        }catch(e){return {ok:false,error:String(e)}}finally{clearTimeout(timer)}
      });
      if(!result.ok)medFailures.push({title,src,...result});
      console.log(name+': MEDICAL '+JSON.stringify({title,src,...result}));
    }
    assert.match(await item.locator('.ref a').getAttribute('href'),/^https:\/\//);
    await item.locator('summary').click();
  }
  assert.equal(medTotal,35);
  assert.equal(medArt.size,35);
  assert.equal(localVerified.size,6);
  assert.equal(medReferences.size,35);
  assert.deepEqual(medFailures,[],'Clinical media load/render failures');
  const medSearch=medicalFrame.locator('#q');
  await medSearch.fill('cariotip');
  assert(await medCards.count()>0);
  assert((await medCards.locator('summary strong').allTextContents()).some(t=>t.includes('Cariotip')));
  await medSearch.fill('sange');
  assert(await medCards.count()>0,'Accent-insensitive search');
  const unaccentedResults=await medCards.locator('summary strong').allTextContents();
  await medSearch.fill('sânge');
  assert.deepEqual(await medCards.locator('summary strong').allTextContents(),unaccentedResults,'Accented and unaccented queries must return identical cards');
  await medSearch.fill('zzzz-no-result');
  assert.equal(await medCards.count(),0);
  assert.match(await medicalFrame.locator('#atlas').innerText(),/Căutarea curentă are 0 rezultate/);
  await medSearch.clear();
  assert.equal(await medCards.count(),28);
  assert.equal(await page.locator('#nalia-medical-atlas a').getAttribute('href'),'nalia-medical-investigations.html');
  assert.deepEqual(medicalErrors,[]);
  page.off('pageerror',onMedicalError);
  console.log(name+': PASS – medical atlas, 28 cards, 16 references, 35 embedded media decoded or metadata loaded, six local replacements checked against provenance, 35 distinct clinical sources, filters and accent-insensitive search');
  // Verify direct access in a separate context without disrupting main navigation.
  const directMedical=await browser.newPage(settings);
  try {
    const medicalResponse=await directMedical.goto(new URL('nalia-medical-investigations.html',url).href,{waitUntil:'domcontentloaded'});
    assert(medicalResponse?.ok());
    assert.equal(await directMedical.locator('#atlas details').count(),28);
    await directMedical.locator('[data-filter="FIV"]').click();
  await directMedical.locator('#count').filter({hasText:/^16 fișe/}).waitFor({state:'visible',timeout:12000});
    assert.equal(await directMedical.locator('#atlas details').count(),16);
  } finally {await directMedical.close();}

  // Neurodevelopment atlas: verify actual rendered plates, not just image URLs.
  // Home-only module menu must be visible before using the public navigation path.
  const ndHome=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  assert(ndHome?.ok(),'Atlas home HTTP '+ndHome?.status());
  await page.locator('#nalia-home-cover button[data-nalia-category="modules"]').waitFor({state:'visible',timeout:30000});
  await nav('neurodev');
  const nd=page.locator('#nalia-neuro-atlas');
  await nd.waitFor({state:'visible',timeout:30000});
  const ndTitles=[
    ['Inducția neurală','Neural induction'],['Neurulația','Neurulation'],
    ['Veziculele cerebrale','Brain vesicles'],['Neurogeneza și migrarea','Neurogenesis and migration'],
    ['Diferențiere și conectivitate fetală','Fetal differentiation and connectivity'],
    ['Nou-născutul','Newborn'],['Primii ani și plasticitatea','Early years and plasticity'],
    ['Copilăria și mielinizarea','Childhood and myelination'],['Adolescența','Adolescence'],
    ['Creierul adult','Adult brain'],['Îmbătrânirea fiziologică','Physiological aging'],
    ['Vulnerabilitatea moleculară','Molecular vulnerability'],['Faza preclinică și prodromală','Preclinical and prodromal phase'],
    ['Degenerarea nigrostriatală și Parkinson clinic','Nigrostriatal degeneration and clinical Parkinson disease']
  ];
  const ndOriginalLang=await page.locator('html').getAttribute('lang');
  const ndImages=new Map(), ndFailures=[], ndErrors=[];
  const ndErrorHandler=e=>ndErrors.push(String(e));page.on('pageerror',ndErrorHandler);
  const ndSetLang=async l=>{await page.evaluate(l=>document.documentElement.lang=l,l)};
  await ndSetLang('ro');
  const picker=nd.locator('.zNav select');
  await picker.selectOption('0');
  assert.equal(await picker.locator('option').count(),14);
  const primaryImages=new Set([0,1,2,3,4,5,6,7,9,12,13]);
  const distinct=new Set();
  for(let i=0;i<14;i++){
    await page.waitForFunction(t=>document.querySelector('#nalia-neuro-atlas article h3')?.textContent.trim()===t,ndTitles[i][0]);
    assert.match(await nd.locator('article .nd-eyebrow').innerText(),new RegExp('Etapa '+(i+1)+' / 14','i'));
    assert.equal(await picker.inputValue(),String(i));
    assert.equal(await nd.locator('.nd-card').count(),2);
    assert(await nd.locator('.nd-source a').count()>0);
    assert.equal(await nd.locator('.zPager').count(),2);
    const primary=nd.locator('article .nd-primary');
    assert.equal(await primary.count(),1);
    const svg=primary.locator('svg[role="img"]'),academic=primary.locator('img[data-nd-academic]');
    assert.equal(await svg.count(),primaryImages.has(i)?0:1);
    assert.equal(await academic.count(),primaryImages.has(i)?1:0);
    // WebKit can report zero layout height for a lazy image before its data is decoded.
    if(!primaryImages.has(i))distinct.add(await svg.innerHTML());
    assert.match(await primary.locator('figcaption').innerText(),[1,2,3,9].includes(i)?/CC BY 4\.0/:primaryImages.has(i)?/Planșă academică NALIA/:/Planșă conceptuală NALIA/);
    const added=nd.locator('article img[src^="assets/neuro-atlas-ro/'+String(i+1).padStart(2,'0')+'-"]');
    assert.equal(await added.count(),[1,4].includes(i)?2:1);
    const pics=nd.locator('article img');
    for(let j=0;j<await pics.count();j++){
      const img=pics.nth(j);
      const result=await img.evaluate(async el=>{
        el.loading='eager';
        let timer;
        try{
          await Promise.race([el.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('decode timeout')),12000)})]);
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const rect=el.getBoundingClientRect();
          return {src:el.src,ok:el.naturalWidth>0&&el.naturalHeight>0&&!el.hidden&&getComputedStyle(el).display!=='none'&&rect.width>0&&rect.height>0,width:el.naturalWidth,height:el.naturalHeight,renderedWidth:rect.width,renderedHeight:rect.height};
        }catch(e){return {src:el.src,ok:false,error:String(e)}}finally{clearTimeout(timer)}
      });
      ndImages.set(result.src,result);
      console.log(name+': NEURO image stage '+(i+1)+' '+JSON.stringify(result));
      if(!result.ok)ndFailures.push({stage:i+1,...result});
    }
    const mainVisual=primaryImages.has(i)?academic:svg;
    await mainVisual.waitFor({state:'visible',timeout:15000});
    const box=await mainVisual.boundingBox();
    assert(box&&box.width>0&&box.height>0,'Stage '+(i+1)+' primary plate must have positive rendered dimensions after decoding');
    await ndSetLang('en');
    await page.waitForFunction(t=>document.querySelector('#nalia-neuro-atlas article h3')?.textContent.trim()===t,ndTitles[i][1]);
    assert.match(await nd.locator('article .nd-eyebrow').innerText(),new RegExp('Stage '+(i+1)+' / 14','i'));
    assert.equal(await picker.inputValue(),String(i));
    await ndSetLang('ro');
    await page.waitForFunction(t=>document.querySelector('#nalia-neuro-atlas article h3')?.textContent.trim()===t,ndTitles[i][0]);
    assert.equal(await nd.locator('.zNav .zBack').isDisabled(),i===0);
    assert.equal(await nd.locator('.zNav .zNext').isDisabled(),i===13);
    if(i<13)await nd.locator('.zNext').nth(i%2).click();
  }
  assert.equal(distinct.size,3,'Three distinct SVG diagrams');
  assert.equal(ndImages.size,41,'31 local plates and 10 mirrored reference plates');
  await nd.locator('.zBack').last().click();
  assert.equal(await nd.locator('article h3').innerText(),ndTitles[12][0]);
  for(const [stage,id] of [[1,'crest'],[4,'fetal']]){
    await picker.selectOption(String(stage));
    assert.equal(await nd.locator('article h3').innerText(),ndTitles[stage][0]);
    await nd.locator('#nd-fig-'+id+' button').click();
    assert(await page.locator('#ndLarge').isVisible());
    await page.locator('#ndLarge button').click();
  }
  await ndSetLang(ndOriginalLang||'ro');page.off('pageerror',ndErrorHandler);
  assert.deepEqual(ndErrors,[],'Atlas runtime errors');
  assert.deepEqual(ndFailures,[],'Atlas reference image failures (see individual URLs above)');
  console.log(name+': PASS – neurodevelopment atlas, 14 stages, Romanian/English, selector and pager, all 41 distinct images decoded');

  if(published){
   for(const path of excluded){
    const response=await page.request.get(new URL(path,url).href,{timeout:15000,maxRedirects:0});
    assert([404,410].includes(response.status()),'Excluded research/demo page must not be public: '+path+' HTTP '+response.status());
   }
   console.log(name+': PASS – '+excluded.length+' excluded demo/research pages absent from public deployment; full functional checks run on checkout');
   continue;
  }
  const centralURL=new URL('gri-centralizer.html',url).href;
  let centralResponse;
  for(let n=0;n<6;n++){centralResponse=await page.goto(centralURL,{waitUntil:'domcontentloaded'});if(centralResponse?.ok())break;await page.waitForTimeout(5000)}
  assert(centralResponse?.ok(),'Centralizer HTTP '+centralResponse?.status());
  const file=page.locator('#files'),report=page.locator('#report');
  const input=(name,content)=>({name,mimeType:'text/csv',buffer:Buffer.from(content)});
  await file.setInputFiles([input('demo.csv',demoCSV),input('duplicate.csv',demoCSV),input('bad.csv','bad,data')]);
  await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 1'));
  assert.match(await report.innerText(),/Dubluri identice: 1/);assert.match(await report.innerText(),/Fișiere respinse \/ conflicte: 1/);
  const longDP=page.waitForEvent('download');await page.locator('#long').click();
  assert.equal((await readFile(await (await longDP).path(),'utf8')).trim(),demoCSV.trim());
  const wideDP=page.waitForEvent('download');await page.locator('#wide').click();
  const wide=(await readFile(await (await wideDP).path(),'utf8')).trim().split(/\r?\n/);
  assert.equal(wide.length,2);assert.equal(wide[0].split(',').length,17);assert(Math.abs(Number(wide[1].split(',')[10])-0.04)<1e-10);
  const readCSV=async id=>{const dp=page.waitForEvent('download');await page.locator('#'+id).click();return (await readFile(await (await dp).path(),'utf8')).trim().split(/\r?\n/).map(x=>x.split(','))};
  const itemDiag=await readCSV('items'),formDiag=await readCSV('forms');
  assert.equal(itemDiag.length,15);assert.equal(formDiag.length,3);
  assert.equal(itemDiag[0].length,15);assert.equal(formDiag[0].length,9);
  const baseForm=demoCSV.trim().split(/\r?\n/)[1].split(',')[11];
  const populated=itemDiag.slice(1).filter(r=>r[2]===baseForm);
  const empty=itemDiag.slice(1).filter(r=>r[2]!==baseForm);
  assert(populated.every(r=>r[5]==='1'&&r[6]==='1'&&Number(r[7])===1&&Number(r[8])>0&&Number(r[9])===1&&r[14]===''));
  assert(empty.every(r=>r[5]==='0'&&r[7]===''&&r[8]===''&&r[9]===''&&r[14]===''));
  const populatedForm=formDiag.slice(1).find(r=>r[2]===baseForm);
  assert.equal(populatedForm[3],'1');assert.equal(Number(populatedForm[4]),7);assert.equal(populatedForm[7],'1');assert.equal(populatedForm[8],'');
  const clone=(id,wrong)=>demoCSV.trim().split(/\r?\n/).map((l,i)=>{if(!i)return l;const c=l.split(',');c[0]=id;c[5]=String(7-wrong.length);c[7]=String(wrong.length);if(i<=7&&wrong.includes(i-1)){c[14]=String(Number(c[14])%4+1);c[15]='0'}return c.join(',')}).join('\n')+'\n';
  const sid=demoCSV.trim().split(/\r?\n/)[1].split(',')[0];
  const id1=(sid[0]==='a'?'b':'a')+sid.slice(1),id2=(sid[0]==='c'?'d':'c')+sid.slice(1);
  await file.setInputFiles([input('demo.csv',demoCSV),input('mixed1.csv',clone(id1,[0,1])),input('mixed2.csv',clone(id2,[0,1,2]))]);
  await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 3'));
  const multi=await readCSV('items'),mform=await readCSV('forms');
  const firstItem=multi.slice(1).find(r=>r[3]===baseForm+'1');
  assert.equal(firstItem[5],'3');assert.equal(firstItem[6],'1');assert(Math.abs(Number(firstItem[7])-1/3)<1e-7);
  assert(Math.abs(Number(firstItem[14])-Math.sqrt(3)/2)<1e-7);
  assert.equal(firstItem.slice(10,14).reduce((a,v)=>a+Number(v),0),3);
  const mf=mform.slice(1).find(r=>r[2]===baseForm);
  assert(Math.abs(Number(mf[4])-16/3)<1e-7);assert.equal(mf[7],'1');assert.notEqual(mf[8],'');
  const changed=demoCSV.trim().split(/\r?\n/).map((l,i)=>{if(!i)return l;const c=l.split(',');c[17]=String(Number(c[17])+1);return c.join(',')}).join('\n')+'\n';
  await file.setInputFiles([input('demo.csv',demoCSV),input('conflict.csv',changed)]);
  await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('ID-uri conflictuale: 1'));
  assert.match(await report.innerText(),/Sesiuni valide: 0/);assert(await page.locator('#long').isDisabled());assert(await page.locator('#items').isDisabled());assert(await page.locator('#forms').isDisabled());
  await page.locator('#clear').click();assert.match(await report.innerText(),/șters/);
  console.log(name+': PASS – local GRI centralizer validation, duplicate/conflict detection, both CSV exports and erasure');
  const expertURL=new URL('gri-expert-review.html',url).href;
  let expertResponse;
  for(let n=0;n<6;n++){expertResponse=await page.goto(expertURL,{waitUntil:'domcontentloaded'});if(expertResponse?.ok())break;await page.waitForTimeout(5000)}
  assert(expertResponse?.ok(),'Expert review HTTP '+expertResponse?.status());
  assert.equal(await page.locator('#items fieldset').count(),14);assert.equal(await page.locator('#items select').count(),70);assert.equal(await page.locator('#pairs select').count(),7);
  await page.locator('#code').fill('DEMO-1');
  await page.locator('#export').click();assert.match(await page.locator('#status').innerText(),/completați/);
  await page.locator('#items select,#pairs select').evaluateAll(els=>els.forEach(e=>e.value='4'));
  await page.locator('#A1-comments').fill('Synthetic, "test"');
  const expertDP=page.waitForEvent('download');await page.locator('#export').click();
  const expert=JSON.parse(await readFile(await (await expertDP).path(),'utf8'));
  assert.equal(expert.reviewer_code,'DEMO-1');assert.equal(expert.items.length,14);assert.equal(expert.pairs.length,7);assert.equal(expert.items[0].comments,'Synthetic, "test"');
  await page.locator('#reset').click();assert.equal(await page.locator('#code').inputValue(),'');assert.equal(await page.locator('#A1-relevance').inputValue(),'');
  const mockReview=(i)=>{const v=JSON.parse(JSON.stringify(expert));v.reviewer_code='DEMO-'+i;if(i===6){v.items[0].relevance=2;v.items[1].scientific_accuracy=2;v.pairs[0].rating=1}return v};
  const jsonFile=(name,v)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
  const reviews=Array.from({length:6},(_,i)=>jsonFile('review'+(i+1)+'.json',mockReview(i+1)));
  await page.locator('#files').setInputFiles([...reviews,jsonFile('duplicate.json',mockReview(1)),jsonFile('bad.json',{version:'invalid'})]);
  await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Evaluări valide: 6'));
  assert.match(await page.locator('#report').innerText(),/Dubluri identice: 1/);assert.match(await page.locator('#report').innerText(),/S-CVI\/Ave relevanță: 0\.988/);
  const cvi=await readCSV('summary'),pcvi=await readCSV('paircsv');
  assert.equal(cvi.length,15);assert.equal(pcvi.length,8);
  assert.equal(cvi[1][3],'6');assert.equal(cvi[1][4],'5');assert(Math.abs(Number(cvi[1][5])-5/6)<1e-7);
  assert.equal(cvi[2][14],'1');assert(Math.abs(Number(cvi[1][15])-83/84)<1e-7);
  assert.equal(pcvi[1][3],'5');assert(Math.abs(Number(pcvi[1][4])-5/6)<1e-7);
  const conflict=mockReview(1);conflict.items[0].clarity=2;
  await page.locator('#files').setInputFiles([reviews[0],jsonFile('conflict.json',conflict)]);
  await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Coduri conflictuale: 1'));
  assert.match(await page.locator('#report').innerText(),/Evaluări valide: 0/);assert(await page.locator('#summary').isDisabled());assert(await page.locator('#paircsv').isDisabled());
  await page.locator('#clear').click();assert.match(await page.locator('#report').innerText(),/șters/);
  console.log(name+': PASS – independent expert demo, CVI, pair review, conflicts and local exports');
  const pilotURL=new URL('gri-pilot.html',url).href;
  await page.addInitScript(()=>{if(location.pathname.endsWith('/gri-pilot.html')){const orig=crypto.getRandomValues.bind(crypto);let next=1;crypto.getRandomValues=function(arr){if(arr.length===1){arr[0]=next;next=1-next;return arr}return orig(arr)}}});
  let pilotResponse;
  for(let n=0;n<6;n++){pilotResponse=await page.goto(pilotURL,{waitUntil:'domcontentloaded'});if(pilotResponse?.ok())break;await page.waitForTimeout(5000)}
  assert(pilotResponse?.ok(),'Pilot HTTP '+pilotResponse?.status());
  const pilotFiles=[];
  for(const form of ['A','B']){
   await page.getByRole('button',{name:'Începe pilotul DEMO'}).click();assert.match(await page.getByRole('alert').innerText(),/confirmați/);
   await page.locator('#cohort').selectOption('G2');await page.locator('#confirm').check();await page.getByRole('button',{name:'Începe pilotul DEMO'}).click();
   for(let i=0;i<7;i++){
    assert.match(await page.locator('#pilot h2').innerText(),new RegExp('Sarcina '+(i+1)+' din 7'));
    const next=page.getByRole('button',{name:i===6?'Încheie pilotul':'Sarcina următoare'});
    if(i===0){await next.click();assert.match(await page.getByRole('alert').innerText(),/răspunsul/)}
    const key={A:[2,3,3,4,1,2,3],B:[3,4,1,2,3,4,1]}[form][i];
    const answer=form==='B'&&i<2?key%4+1:key;
    await page.locator('input[name=answer]').nth(answer-1).check();await page.locator('#confidence').selectOption(i===0?'0':'80');await next.click();
   }
   assert.match(await page.locator('#pilot h2').innerText(),/finalizată/);
   assert.equal(await page.locator('#pilot fieldset').count(),0);
   const dp=page.waitForEvent('download');await page.getByRole('button',{name:'Exportă pilotul DEMO (JSON)'}).click();
   const v=JSON.parse(await readFile(await (await dp).path(),'utf8'));
   assert.equal(v.protocol,'GRI-PILOT-0.1-demo');assert.equal(v.form,form);assert.equal(v.records.length,7);assert.equal(v.records[0].confidence_pct,0);assert(!('correct' in v.records[0]));assert(!('score' in v));assert(v.records.every(x=>Number.isSafeInteger(x.response_ms)&&x.response_ms>=0));pilotFiles.push(v);
   await page.getByRole('button',{name:'Abandonează și șterge sesiunea'}).click();assert.equal(await page.locator('#confirm').isChecked(),false);
  }
  assert.notEqual(pilotFiles[0].id,pilotFiles[1].id);
  const paURL=new URL('gri-pilot-analysis.html',url).href;
  let paResponse;for(let n=0;n<6;n++){paResponse=await page.goto(paURL,{waitUntil:'domcontentloaded'});if(paResponse?.ok())break;await page.waitForTimeout(5000)}
  assert(paResponse?.ok(),'Pilot analysis HTTP '+paResponse?.status());
  const aFile=jsonFile('a.json',pilotFiles[0]),bFile=jsonFile('b.json',pilotFiles[1]);
  await page.locator('#files').setInputFiles([aFile,bFile,jsonFile('copy.json',pilotFiles[0]),jsonFile('wrong-protocol.json',expert)]);
  await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 2'));
  assert.match(await page.locator('#report').innerText(),/Dubluri identice: 1/);assert.match(await page.locator('#report').innerText(),/A–B: 2\.000/);
  const pl=await readCSV('long'),pw=await readCSV('wide'),pi=await readCSV('items'),pf=await readCSV('forms');
  assert.equal(pl.length,15);assert.equal(pw.length,3);assert.equal(pi.length,15);assert.equal(pf.length,3);
  assert.equal(pw.slice(1).find(r=>r[4]==='A')[5],'7');assert.equal(pw.slice(1).find(r=>r[4]==='B')[5],'5');
  assert.equal(pi.slice(1).find(r=>r[3]==='B1')[6],'0');assert.equal(pi.slice(1).find(r=>r[3]==='A1')[6],'1');
  assert.equal(pf[1][7],'1');assert.equal(pf[2][7],'0');assert.equal(pf[1][8],'');
  const pv=JSON.parse(JSON.stringify(pilotFiles[0]));pv.records[0].response_ms++;
  await page.locator('#files').setInputFiles([aFile,jsonFile('conflict.json',pv)]);await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('ID-uri conflictuale: 1'));assert.match(await page.locator('#report').innerText(),/Sesiuni valide: 0/);
  for(const id of ['long','wide','items','forms'])assert(await page.locator('#'+id).isDisabled());
  await page.locator('#clear').click();assert.match(await page.locator('#report').innerText(),/șters/);
  console.log(name+': PASS – standalone pilot both forms, no feedback, distinct protocol, all four analytics exports and conflict handling');
  // Numerical reference values independently computed with scipy.stats.t.
  const statsURL=new URL('gri-sample-size.html',url).href;
  let stResponse;for(let n=0;n<6;n++){stResponse=await page.goto(statsURL,{waitUntil:'domcontentloaded'});if(stResponse?.ok()&&await page.evaluate(()=>!!window.NaliaGRIStats))break;await page.waitForTimeout(5000)}
  assert(stResponse?.ok(),'Statistics HTTP '+stResponse?.status());
  assert.match(await page.locator('#result').innerText(),/Recrutare total: 108/);
  await page.locator('#power').selectOption('90');await page.locator('#calculate').click();assert.match(await page.locator('#result').innerText(),/Recrutare total: 144/);
  await page.locator('#mode').selectOption('tost');await page.locator('#power').selectOption('80');await page.locator('#calculate').click();assert.match(await page.locator('#result').innerText(),/Recrutare total: 346/);
  const planCSV=await readCSV('export');assert.equal(planCSV.length,2);assert.equal(planCSV[1][0],'tost');
  const refs=await page.evaluate(()=>[
   NaliaGRIStats.welch({n:100,m:5,sd:1},{n:100,m:5,sd:1},.5),
   NaliaGRIStats.welch({n:40,m:5.2,sd:1.2},{n:35,m:5,sd:.9},.5),
   NaliaGRIStats.welch({n:10,m:5,sd:1},{n:10,m:5,sd:1},.5),
   NaliaGRIStats.welch({n:15,m:6,sd:0},{n:20,m:5,sd:1},.5)
  ]);
  const expectedStats=[[-.2337109228177329,.2337109228177329,.0002533462457402137,.0002533462457402137,true],[-.20527473197126256,.6052747319712629,.0026349241523494662,.11070073669375867,false],[-.7754968203410542,.7754968203410542,.13912637744412942,.13912637744412942,false],[.6133541491312889,1.3866458508687112,.0000010313045892290633,.9812297252257375,false]];
  refs.forEach((v,i)=>{const ex=expectedStats[i];[v.low90,v.high90,v.pLower,v.pUpper].forEach((x,j)=>assert(Math.abs(x-ex[j])<1e-8));assert.equal(v.equivalent,ex[4])});
  assert(await page.evaluate(()=>{try{NaliaGRIStats.welch({n:2,m:5,sd:0},{n:2,m:5,sd:0},.5);return false}catch{return true}}));
  await page.goto(paURL,{waitUntil:'domcontentloaded'});
  const clonePilot=(v,id)=>{const x=JSON.parse(JSON.stringify(v));x.id=id;return x};
  const aa=clonePilot(pilotFiles[0],'1'.repeat(32)),ab=clonePilot(pilotFiles[0],'2'.repeat(32)),ba=clonePilot(pilotFiles[1],'3'.repeat(32)),bb=clonePilot(pilotFiles[1],'4'.repeat(32));
  ab.records[0].answer=ab.records[0].answer%4+1;bb.records[0].answer=3;
  await page.locator('#files').setInputFiles([aa,ab,ba,bb].map((v,i)=>jsonFile('p'+i+'.json',v)));
  await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 4'));
  await page.locator('#tost').click();assert.match(await page.locator('#tostReport').innerText(),/Confirmați/);
  await page.locator('#marginConfirm').check();await page.locator('#tost').click();assert.match(await page.locator('#tostReport').innerText(),/IC 90%/);assert.match(await page.locator('#tostReport').innerText(),/nu a fost demonstrată/);
  const tostCSV=await readCSV('tostExport');assert.equal(tostCSV.length,2);assert.equal(tostCSV[1][2],'2');assert.equal(tostCSV[1][3],'2');
  await page.locator('#margin').fill('1');assert(await page.locator('#tostExport').isDisabled());assert.equal(await page.locator('#marginConfirm').isChecked(),false);
  await page.locator('#clear').click();assert(await page.locator('#tost').isDisabled());
  console.log(name+': PASS – sample size, numerical Welch TOST references, pilot UI and export');

  // Independent reference: statsmodels OLS.fit(cov_type='HC3', use_t=True).
  const synthetic=Array.from({length:16},(_,i)=>({arm:i%2?'interactive':'text',order:Math.floor(i/2)%2?'BA':'AB',pre:[1,2,3,4,5,6,2,4,3,5,1,6,4,2,5,3][i],post:[2,3,4,5,5,7,3,6,4,5,2,7,3,4,6,5][i],cohort:'G'+(i%3+1)}));
  await page.goto(centralURL,{waitUntil:'domcontentloaded'});
  const modelRefs=await page.evaluate(rows=>[NaliaGRIStats.ancova(rows,false),NaliaGRIStats.ancova(rows,true)],synthetic);
  const modelExpected=[[.84722222,.36903619,.04316144,1.65128301,.0405064892,.8936481786564159,.5798507151430028,.29861111111111127],[1.00309086,.45282582,-.00586796,2.01204967,.05111023,.9340661422753329,.5001365540959348,.6636716503737752]];
  modelRefs.forEach((v,i)=>{const c=v.coefficients.find(x=>x.term==='interactive_vs_text'),d=v.diagnostics;[c.estimate,c.se,c.low95,c.high95,c.p,d.r2,d.rmse,d.maxLeverage].forEach((x,j)=>assert(Math.abs(x-modelExpected[i][j])<1e-7));assert.equal(d.n,16);assert.equal(d.nInteractive,8);assert.equal(d.df,i?10:12)});
  assert(await page.evaluate(rows=>{try{NaliaGRIStats.ancova(rows.map(r=>({...r,order:'AB'})));return false}catch(e){return /coliniaritate/.test(e.message)}},synthetic));
  const syntheticCSV=(r,i)=>{const header=demoCSV.trim().split(/\r?\n/)[0],keys={A:[2,3,3,4,1,2,3],B:[3,4,1,2,3,4,1]},domains=['dominant','recessive','penetrance','susceptibility','uncertainty','pgt','joint'],id=(i+1).toString(16).padStart(32,'0');return [header,...['pre','post'].flatMap((phase,k)=>{const f=r.order[k],score=r[phase];return domains.map((d,j)=>[id,'GRI-0.1.3-demo',r.cohort,r.arm,r.order,r.pre,r.post,r.post-r.pre,100,r.arm==='text'?0:2,phase,f,f+(j+1),d,j<score?keys[f][j]:keys[f][j]%4+1,Number(j<score),80,100].join(','))})].join('\n')+'\n'};
  await page.locator('#files').setInputFiles(synthetic.map((r,i)=>input('synthetic'+i+'.csv',syntheticCSV(r,i))));
  await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 16'));
  await page.locator('#ancova').click();assert.match(await page.locator('#ancovaReport').innerText(),/Efect ajustat interactiv − text: 0\.84722/);
  const ancovaCSV=await readCSV('ancovaExport');assert.equal(ancovaCSV.length,5);const effectRow=ancovaCSV.find(r=>r[1]==='interactive_vs_text');assert(Math.abs(Number(effectRow[2])-.84722222)<1e-7);assert(Math.abs(Number(effectRow[3])-.36903619)<1e-7);
  await page.locator('#adjustCohort').check();assert(await page.locator('#ancovaExport').isDisabled());await page.locator('#ancova').click();assert.match(await page.locator('#ancovaReport').innerText(),/Efect ajustat interactiv − text: 1\.00309/);
  await page.locator('#clear').click();assert(await page.locator('#ancova').isDisabled());assert(await page.locator('#ancovaExport').isDisabled());
  console.log(name+': PASS – participant-level ANCOVA, HC3 reference, collinearity and centralizer export');
  // Brier reference computed independently in statsmodels 0.14.6 from the same score fixture.
  await page.locator('#adjustCohort').uncheck();
  const brierInput=synthetic.map((r,i)=>input('brier'+i+'.csv',syntheticCSV(r,i).trim().split(/\r?\n/).map((l,j)=>{if(j<=7)return l;const c=l.split(',');c[16]=String(70+10*(i%3));return c.join(',')}).join('\n')+'\n'));
  await page.locator('#files').setInputFiles(brierInput);await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 16'));
  await page.locator('#brier').click();assert.match(await page.locator('#brierReport').innerText(),/Diferență ajustată Brier interactiv − text: -0\.07062/);
  const bc=await readCSV('brierExport');assert.equal(bc.length,5);const be=bc.find(r=>r[1]==='interactive_vs_text');
  const expectedBrier=[-.07061507936507938,.029257648107992845,-.1343620184286633,-.006868140301495462,.03269964866511385];expectedBrier.forEach((v,i)=>assert(Math.abs(Number(be[i+2])-v)<1e-8));
  assert(bc.some(r=>r[1]==='brier_pre'));
  await page.locator('#adjustCohort').check();assert(await page.locator('#brierExport').isDisabled());
  await page.locator('#clear').click();assert(await page.locator('#brier').isDisabled());assert(await page.locator('#brierExport').isDisabled());
  console.log(name+': PASS – Brier baseline adjustment, HC3 reference, CSV and reset');

  // Specialty-specific case simulation, both pathways and separate protocol.
  const crsURL=new URL('crs.html',url).href;
  let crsResponse;for(let n=0;n<6;n++){crsResponse=await page.goto(crsURL,{waitUntil:'domcontentloaded'});if(crsResponse?.ok()&&await page.evaluate(()=>!!window.NaliaCRS))break;await page.waitForTimeout(5000)}
  assert(crsResponse?.ok(),'CRS HTTP '+crsResponse?.status());
  const crsFiles=[];
  for(const [track,title,answers] of [['pharma','NALIA EM Pharma',[1,3,2,4,2,3,4,1]],['embryo','NALIA EM Embryo',[2,3,4,1,2,3,4,1]]]){
   const begin=page.getByRole('button',{name:'Începe '+title});
   await begin.click();assert.match(await page.getByRole('alert').innerText(),/Confirmați/);
   await page.locator('#demo').check();await begin.click();
   for(let i=0;i<8;i++){
    assert.match(await page.locator('#app').innerText(),new RegExp('Sarcina '+(i+1)+' din 8'));
    const next=page.getByRole('button',{name:i===7?'Finalizează':'Continuă',exact:true});
    if(i===0){await next.click();assert.match(await page.getByRole('alert').innerText(),/încredere/)}
    const answer=track==='embryo'&&i===0?1:answers[i];
    await page.locator('input[name=answer]').nth(answer-1).check();await page.locator('#confidence').selectOption(i===0?'0':'80');await next.click();
   }
   assert.match(await page.locator('#app h2').innerText(),/finalizată/);
   const dp=page.waitForEvent('download');await page.getByRole('button',{name:'Exportă CRS DEMO (JSON)'}).click();const v=JSON.parse(await readFile(await (await dp).path(),'utf8'));
   assert.equal(v.version,'CRS-0.1.2-demo');assert.equal(v.track,track);assert.equal(v.records.length,8);assert.equal(v.records[0].confidence_pct,0);assert(!('correct' in v.records[0]));crsFiles.push(v);
   await page.getByRole('button',{name:'Șterge sesiunea',exact:true}).click();
  }
  await page.goto(new URL('crs-analysis.html',url).href,{waitUntil:'domcontentloaded'});
  const ca=jsonFile('pharma.json',crsFiles[0]),cb=jsonFile('embryo.json',crsFiles[1]);
  await page.locator('#files').setInputFiles([ca,cb,jsonFile('copy.json',crsFiles[0]),jsonFile('pilot.json',pilotFiles[0])]);await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 2'));
  assert.match(await page.locator('#report').innerText(),/Dubluri identice: 1/);
  const crw=await readCSV('wide'),crl=await readCSV('long'),cri=await readCSV('items');
  assert.equal(crw.length,3);assert.equal(crl.length,17);assert.equal(cri.length,17);
  const pRow=crw.find(r=>r[2]==='pharma'),eRow=crw.find(r=>r[2]==='embryo');
  assert.deepEqual(pRow.slice(3,6),['8','6','2']);assert.deepEqual(eRow.slice(3,6),['7','5','2']);
  const cc=JSON.parse(JSON.stringify(crsFiles[0]));cc.records[0].response_ms++;
  await page.locator('#files').setInputFiles([ca,jsonFile('conflict.json',cc)]);await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('ID-uri conflictuale: 1'));assert(await page.locator('#wide').isDisabled());
  await page.locator('#clear').click();
  console.log(name+': PASS – CRS Pharma and Embryo, common case, separate scoring and conflict validation');
  console.log(name+': PASS – GRI and embryology regression');


 }finally{await browser.close()}
}


 // Candidate research assets: separately tested, never treated as participant forms.
for(const [name,engine,settings] of [
 ['Chromium',chromium,{viewport:{width:1280,height:900}}],
 ['WebKit mobile',webkit,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}]
]){
 const browser=await engine.launch({headless:true});
 try {
  const page=await browser.newPage({...settings,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const visit=async(path)=>{let response;for(let i=0;i<6;i++){response=await page.goto(new URL(path,url).href,{waitUntil:'domcontentloaded'});if(response?.ok())break;await page.waitForTimeout(5000)}assert(response?.ok(),path+' HTTP '+response?.status())};
  await visit('index.html');
  assert.equal(await page.locator('#ivf-summary-grid article').count(),8);
  assert.equal(await page.locator('#ivf-summary-grid img').count(),6);
  assert.equal(await page.locator('#ivf-summary-grid img').evaluateAll(imgs=>imgs.every(x=>!!x.getAttribute('src'))),true);
  assert.equal(await page.locator('#ivf-summary-grid .ivf-summary-crop').count(),2);
  assert.match(await page.locator('#epigenetics-research-illustration img').getAttribute('src'),/epigenetics-snca-hypothesis-v2\.webp$/);
  await page.locator('#epigenetics-research-illustration img').evaluate(img=>{img.loading='eager'});
  await page.waitForFunction(()=>document.querySelector('#epigenetics-research-illustration img').naturalWidth===1774);
  await visit('molecular-lab.html');
  assert.equal(await page.locator('#pd-ivf-illustration article').count(),2);
  assert.equal(await page.locator('#pd-ivf-image').count(),0);
  assert(await page.locator('#dynamic-cell').evaluate(e=>e.open));
  if(published){assert.deepEqual(errors,[]);console.log(name+': PASS – public homepage and molecular-lab research illustrations; excluded candidate pages checked separately');continue;}
  await visit('research-stimuli.html');
  assert.equal(await page.locator('#cases article').count(),7);
  assert.match(await page.locator('#distribution').innerText(),/50%/);
  await page.locator('#model').selectOption('rec');
  assert.match(await page.locator('#distribution').innerText(),/Două copii ale variantei: 25%/);
  await page.locator('#model').selectOption('unknown');
  assert.match(await page.locator('#distribution').innerText(),/Date insuficiente/);
  assert.equal(await page.locator('#distribution svg').count(),0);
  assert.match(await page.locator('#model-assumptions').innerText(),/neconcludent/);
  const cardCheck=await page.locator('#cases article').evaluateAll(cards=>cards.map(c=>({id:c.querySelector('.case-id').textContent,title:c.querySelector('h3').textContent,context:c.querySelector('.case-context span').textContent,facts:[...c.querySelectorAll('tr')].map(tr=>[tr.querySelector('th').textContent,tr.querySelector('td').textContent])})));
  const bankCheck=await page.evaluate(()=>NaliaCRS.bank.map(c=>({id:c.id,title:c.title,context:c.context,facts:c.facts})));
  assert.deepEqual(cardCheck,bankCheck);
  for(const p of [0,10,20,30,40,50,60,70,80,90,100]){
   await page.locator('#pen').evaluate((e,p)=>{e.value=String(p);e.dispatchEvent(new Event('input',{bubbles:true}))},p);
   assert.match(await page.locator('#joint figcaption').innerText(),new RegExp('Varianta transmisă și manifestare: '+p/2+'%'));
   const total=await page.locator('#joint svg rect').evaluateAll(es=>es.reduce((a,e)=>a+Number(e.getAttribute('width')),0));
   assert.equal(total,600);
   assert.deepEqual(await page.locator('#conditional .prob-tile strong').allTextContents(),['50%',p+'%',p/2+'%']);
   assert.match(await page.locator('#formula').innerText(),new RegExp('= '+p/2+'%$'));
   assert.deepEqual(await page.locator('#joint figcaption p').allTextContents(),['Varianta transmisă și manifestare: '+p/2+'%','Varianta transmisă fără manifestare: '+(50-p/2)+'%','Varianta netransmisă: 50%']);
  }
  await page.locator('#model').selectOption('dom');
  assert.match(await page.locator('#model-assumptions').innerText(),/pentru fiecare concepție/);
  for(const width of [320,768,1280]){
   await page.setViewportSize({width,height:900});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  }
  await visit('crs-expert-review.html');
  for(const [scope,count] of [['pharma',8],['embryo',8],['common',2],['all',14]]){
   await page.locator('#scope').selectOption(scope);await page.locator('#load').click();assert.equal(await page.locator('#items fieldset').count(),count);
   assert.equal(await page.locator('#items details[open]').count(),0);
  }
  await page.locator('#code').fill('DEMO-TEST');
  await page.locator('#export').click();assert.match(await page.locator('#status').innerText(),/Rating sau item invalid/);
  for(const s of await page.locator('#items select').all())await s.selectOption('4');
  const dp=page.waitForEvent('download');await page.locator('#export').click();
  const v=JSON.parse(await readFile(await (await dp).path(),'utf8'));
  assert.equal(v.items.length,14);assert.equal(v.bank_version,'CRS-0.1.2-demo');assert.equal(v.version,'CRS-REVIEW-0.1.3-demo');
  const f=(name,x)=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))});
  const good=f('valid.json',v);
  await page.locator('#files').setInputFiles([good,f('copy.json',v)]);
  await page.locator('#analyze').click();
  await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('S-CVI/Ave: 1.000'));
  assert.match(await page.locator('#report').innerText(),/dubluri: 1/);
  assert.equal(await page.locator('#summary tbody tr').count(),14);
  assert.equal(await page.locator('#summary tbody tr').first().locator('td').nth(1).innerText(),'1');
  const conflict=JSON.parse(JSON.stringify(v));conflict.items[0].relevance=2;
  await page.locator('#files').setInputFiles([good,f('conflict.json',conflict)]);
  assert(await page.locator('#csv').isDisabled());
  await page.locator('#analyze').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('coduri conflictuale: 1'));assert(await page.locator('#csv').isDisabled());
  await visit('research-readiness.html');assert.match(await page.locator('main').innerText(),/NEAUTORIZAT PENTRU RECRUTARE/);assert.deepEqual(errors,[]);
  console.log(name+': PASS – candidate stimuli, CRS expert form, CVI, conflict handling and research release gate');
 }finally{await browser.close()}
}
