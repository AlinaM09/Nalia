import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {readFileSync} from 'node:fs';
const base=process.env.NALIA_URL||'http://127.0.0.1:8765/';
for(const [name,engine,viewport] of [['Chromium',chromium,{width:1280,height:900}],['WebKit',webkit,{width:390,height:844}]]){
 const browser=await engine.launch({headless:true});
 try {
  const page=await browser.newPage({viewport,acceptDownloads:true});
  const errors=[];const network=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>network.push(r.url()));
  const r=await page.goto(new URL('nalia-expert-precollection.html',base).href);assert(r?.ok());
  for(const d of ['AMF','AML','BFKT','AMG']){
   await page.locator('#domain').selectOption(d);
   assert.equal(await page.locator('#items article').count(),10);
   assert.equal(await page.locator('#items article .rating-grid select').count(),40);
  }
  await page.locator('#code').fill('SYNTHETIC_01');
  await page.locator('#confirmed').check();
  assert.equal(await page.locator('#export').isDisabled(),true);
  for(const a of await page.locator('#items article').all()){
   for(const s of await a.locator('.rating-grid select').all())await s.selectOption('4');
   await a.locator('select').last().selectOption('A');
   await a.locator('textarea').nth(0).fill('Synthetic test only, not a medical review');
   await a.locator('textarea').nth(1).fill('Synthetic source');
  }
  const first=page.locator('#items article').first();
  await first.locator('.rating-grid select').nth(3).selectOption('NA');
  assert.equal(await page.locator('#export').isDisabled(),true);
  await first.locator('textarea').nth(2).fill('Synthetic NA explanation');
  assert.equal(await page.locator('#export').isDisabled(),false);
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
  const csv=readFileSync(await download.path(),'utf8');
  assert.equal(csv.trim().split(/\r?\n/).length,11);
  assert.match(csv,/source_blob/);assert.match(csv,/SYNTHETIC_01/);
  assert.match(csv,/Synthetic NA explanation/);assert.equal(network.filter(x=>x.startsWith('http')).length,1);
  assert.deepEqual(errors,[]);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  page.once('dialog',d=>d.accept());await page.locator('#reset').click();assert.equal(await page.locator('#export').isDisabled(),true);
  console.log(name+': PASS all 40 candidate items, complete export, NA rationale, local-only form, mobile layout and reset');
 }finally{await browser.close()}
}
