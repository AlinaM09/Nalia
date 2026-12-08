import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const url=process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const expected='1.0.1-draft';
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
  assert.equal(info.logicChecks,11);assert.equal(info.itemCount,15);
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
  await study.locator('select').selectOption('G1');
  await study.locator('input[type=checkbox]').check();
  await study.getByRole('button',{name:/Începe evaluarea inițială|Begin initial assessment/}).click();
  for(let n=1;n<=3;n++)await study.locator('input[name=naliaq'+n+'][value="3"]').check();
  await study.getByRole('button',{name:/Salvează T0|Continue \/ finish/}).click();
  await calc.waitFor({state:'visible'});
  await fillCalc();
  await nav('study');
  const next=study.getByRole('button',{name:/Începe evaluarea finală|Begin final assessment/});
  assert(await next.isEnabled());
  await nav('family');
  await calc.getByRole('button',{name:/Resetează datele|Reset data/}).click();
  await nav('study');
  assert(await next.isDisabled(),'Reset must invalidate exposure');
  await nav('family');await fillCalc();
  await nav('molab');await nav('study');
  assert(await next.isEnabled());await next.click();
  for(let n=4;n<=15;n++)await study.locator('input[name=naliaq'+n+'][value="skip"]').check();
  await study.getByRole('button',{name:/Finalizează evaluarea|Continue \/ finish/}).click();
  const dlPromise=page.waitForEvent('download');
  await study.getByRole('button',{name:/Exportă CSV local|Export local CSV/}).click();
  const dl=await dlPromise; const csv=await readFile(await dl.path(),'utf8');
  const [header,row]=csv.trim().split(/\r?\n/).map(x=>x.split(','));
  assert.equal(header.length,20);assert.equal(row.length,20);
  assert.equal(row[1],'G1');assert.equal(row[2],'RDGPA-'+expected);assert.equal(row[4],'1');
  assert.equal(row[5],'3');assert.equal(row[19],'skip');
  assert(!header.some(x=>/gene|family|report|donor/i.test(x)));
  await study.getByRole('button',{name:/Abandonează și șterge sesiunea|Withdraw and erase session/}).click();
  assert.equal(await study.locator('input[type=checkbox]').isChecked(),false);
  await nav('family');assert.equal(await page.locator('#naliaResult').count(),0);
  console.log(name+': PASS – real browser workflow, reset, navigation, CSV, erasure');
 }finally{await browser.close()}
}
