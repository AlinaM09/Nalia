import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const url=process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const expected='GRI-0.1.1-demo';
for(const [name,engine,settings] of [
 ['Chromium',chromium,{viewport:{width:1280,height:900}}],
 ['WebKit mobile',webkit,{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}]
]){
 const browser=await engine.launch({headless:true});
 try {
  const page=await browser.newPage({...settings,acceptDownloads:true});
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
    // The real landing page intentionally hides the tab bar and presents module cards.
    const home=page.locator('#homeButtons button[data-ro="Studiu pilot"]');
    assert.equal(id,'study','Unexpected hidden navigation tab');
    await home.click();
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
  await nav('study');
  // Exercise all four arm/form combinations with deterministic random bits.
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
   const complete=async(form,confidence)=>{
    for(let i=0;i<7;i++){
     assert.equal(await study.locator('legend').count(),1);
     const next=study.getByRole('button',{name:/Sarcina următoare|Next task|Încheie etapa|Finish phase/});
     if(i===0){await next.click();assert((await study.locator('[role=alert]').innerText()).length>0)}
     await study.locator('input[type=radio]').nth(key[form][i]).check();
     await study.locator('select').selectOption(String(confidence));
     if(i===0){const lang=await page.locator('html').getAttribute('lang');await page.evaluate(l=>document.documentElement.lang=l==='ro'?'en':'ro',lang);await page.waitForTimeout(100);assert(await study.locator('input[type=radio]').nth(key[form][i]).isChecked());assert.equal(await study.locator('select').inputValue(),String(confidence));await page.evaluate(l=>document.documentElement.lang=l,lang);await page.waitForTimeout(100)}
     await next.click();
    }
   };
   await complete(first,80);
   if(arm==='interactive'){
    const sel=study.locator('select');await sel.selectOption('dom');assert.match(await study.innerText(),/50%/);
    await sel.selectOption('rec');assert.match(await study.innerText(),/25%/);
    await sel.selectOption('unknown');assert.match(await study.innerText(),/insufficient|insuficiente/i);
    await study.locator('input[type=range]').fill('60');assert.match(await study.innerText(),/30%/);
   }else assert.equal(await study.locator('input[type=range]').count(),0);
   await study.getByRole('button',{name:/Începe evaluarea finală|Begin post-test/}).click();
   await complete(first==='A'?'B':'A',100);
   assert.match(await study.innerText(),/T0: 7\/7.*T1: 7\/7/);assert.match(await study.innerText(),/Brier.*T0 0\.040.*T1 0\.000/);
   const dp=page.waitForEvent('download');await study.getByRole('button',{name:/Exportă CSV DEMO|Export DEMO CSV/}).click();
   const csv=await readFile(await (await dp).path(),'utf8');
   const [header,...rows]=csv.trim().split(/\r?\n/).map(x=>x.split(','));
   assert.deepEqual(header,['id','version','cohort','arm','form_order','pre_score','post_score','delta','training_ms','training_actions','phase','form','item','domain','answer','correct','confidence_pct','response_ms']);assert.equal(rows.length,14);
   assert.equal(new Set(rows.map(r=>r[0])).size,1);assert.match(rows[0][0],/^[a-f0-9]{32}$/);
   for(const [i,r] of rows.entries()){
    assert.equal(r.length,18);assert.equal(r[1],expected);assert.equal(r[2],'G1');assert.equal(r[3],arm);assert.equal(r[4],first==='A'?'AB':'BA');
    assert.deepEqual(r.slice(5,8),['7','7','0']);assert.equal(r[10],i<7?'pre':'post');
    assert.equal(r[11],i<7?first:first==='A'?'B':'A');assert.equal(r[12],r[11]+(i%7+1));
    assert.equal(r[14],String(key[r[11]][i%7]+1));assert.equal(r[15],'1');assert.equal(r[16],i<7?'80':'100');assert(Number(r[17])>=0);
   }
   assert.equal(new Set(rows.map(r=>r[12])).size,14);
   assert(!header.some(x=>/gene|family|report|donor|name|email/i.test(x)));
   await study.getByRole('button',{name:/Abandonează și șterge sesiunea|Withdraw and erase session/}).click();
   assert.equal(await study.locator('input[type=checkbox]').isChecked(),false);
  }
  await nav('family');await fillCalc();
  await calc.getByRole('button',{name:/Resetează datele|Reset data/}).click();
  assert.equal(await page.locator('#naliaResult').count(),0);
  console.log(name+': PASS – all 4 GRI arm/form paths, scoring, CSV, erasure and calculator');
  await nav('motion');
  const stageImage=page.locator('#embStageImage'), chapterButtons=page.locator('#embchapters button');
  await stageImage.waitFor({state:'visible',timeout:30000});
  assert.equal(await chapterButtons.count(),16);
  const seen=new Set();
  for(let i=0;i<16;i++){
   await chapterButtons.nth(i).click();
   assert.equal(await stageImage.getAttribute('data-stage'),String(i));
   assert.equal(await chapterButtons.nth(i).getAttribute('aria-pressed'),'true');
   assert((await stageImage.getAttribute('alt'))?.length>8);
   const src=await stageImage.getAttribute('src'); assert(src); assert(!seen.has(src),'Duplicate stage image '+i); seen.add(src);
   await page.waitForFunction(()=>{const el=document.getElementById('embStageImage');return el.complete&&el.naturalWidth>0;},null,{timeout:30000});
   assert(await stageImage.isVisible(),'Image unavailable for stage '+i);
  }
  await page.locator('#resetemb').click();
  assert.equal(await stageImage.getAttribute('data-stage'),'0');
  await page.locator('#embslider').fill('7');
  assert.equal(await stageImage.getAttribute('data-stage'),'7');
  await page.locator('#resetemb').click();
  await page.locator('#playemb').click();
  await page.waitForFunction(()=>document.getElementById('embStageImage').dataset.stage==='1',null,{timeout:12000});
  await page.locator('#pauseemb').click();
  assert.equal(await stageImage.getAttribute('data-stage'),'1');
  console.log(name+': PASS – 16 distinct decoded embryology illustrations, chapters, slider, auto advance, pause, restart');
  console.log(name+': PASS – GRI and embryology regression');
 }finally{await browser.close()}
}
