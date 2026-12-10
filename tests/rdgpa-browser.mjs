import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const url=process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const expected='1.1.1-draft';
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
  const baseline=await study.locator('legend').allTextContents();
  assert.equal(baseline.length,3);
  assert.equal(await study.locator('.rdgpa-item-image').count(),3);
  const baselineImages=await study.locator('.rdgpa-item-image').evaluateAll(imgs=>imgs.map(im=>im.src));
  await page.waitForFunction(()=>[...document.querySelectorAll('#naliaRDGPA .rdgpa-item-image')].every(im=>im.complete&&im.naturalWidth>0));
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
  const followup=await study.locator('legend').allTextContents();
  assert.equal(followup.length,12);
  assert.equal(await study.locator('.rdgpa-item-image').count(),12);
  await page.waitForFunction(()=>[...document.querySelectorAll('#naliaRDGPA .rdgpa-item-image')].every(im=>im.complete&&im.naturalWidth>0));
  const postImages=await study.locator('.rdgpa-item-image').evaluateAll(imgs=>imgs.map(im=>im.src));
  assert.deepEqual(postImages.slice(0,3),baselineImages);
  assert.equal(new Set([...baselineImages,...postImages]).size,12);
  assert.deepEqual(followup.slice(0,3).map(x=>x.replace(/^\d+\. /,'')),baseline.map(x=>x.replace(/^\d+\. /,'')),'Paired items must have identical wording');
  assert.equal(await study.locator('input[name=naliaq14][value="3"]').count(),1);
  for(const [n,v] of [[4,'4'],[5,'2'],[6,'3'],[7,'test'],[8,'4'],[9,'equal'],[10,'no'],[11,'yes'],[12,'yes'],[13,'4'],[14,'3'],[15,'skip']])await study.locator('input[name=naliaq'+n+'][value="'+v+'"]').check();
  await study.getByRole('button',{name:/Finalizează evaluarea|Continue \/ finish/}).click();
  const dlPromise=page.waitForEvent('download');
  await study.getByRole('button',{name:/Exportă CSV local|Export local CSV/}).click();
  const dl=await dlPromise; const csv=await readFile(await dl.path(),'utf8');
  const [header,row]=csv.trim().split(/\r?\n/).map(x=>x.split(','));
  assert.equal(header.length,21);assert.equal(row.length,21);
  assert.equal(row[1],'G1');assert.equal(row[2],'RDGPA-'+expected);assert.equal(row[4],'1');
  assert.equal(header[5],'estimate_available');assert.equal(row[5],'1');
  assert.equal(row[6],'3');assert.equal(row[9],'4');assert.equal(row[15],'no');assert.equal(row[16],'yes');assert.equal(row[17],'yes');assert.equal(row[20],'skip');
  assert(!header.some(x=>/gene|family|report|donor/i.test(x)));
  await study.getByRole('button',{name:/Abandonează și șterge sesiunea|Withdraw and erase session/}).click();
  assert.equal(await study.locator('input[type=checkbox]').isChecked(),false);
  const central=study.locator('#rdgpaCentralizer');
  await central.locator('summary').click();
  await central.locator('input[type=file]').setInputFiles([{name:'pilot.csv',mimeType:'text/csv',buffer:Buffer.from(csv)},{name:'duplicate.csv',mimeType:'text/csv',buffer:Buffer.from(csv)},{name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from('bad,data')}]);
  await page.waitForFunction(()=>/G1: 1/.test(document.querySelector('#rdgpaCentralizer [role=status]').textContent)&&/1$/.test(document.querySelector('#rdgpaCentralizer [role=status]').textContent));
  const batchDL=page.waitForEvent('download');
  await central.getByRole('button',{name:/Descarcă baza centralizată|Download consolidated data/}).click();
  assert.equal((await readFile(await (await batchDL).path(),'utf8')).trim(),csv.trim());
  await central.getByRole('button',{name:/Șterge centralizarea locală|Clear local consolidation/}).click();
  assert.match(await central.locator('[role=status]').innerText(),/G1: 0/);
  await nav('family');assert.equal(await page.locator('#naliaResult').count(),0);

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
  console.log(name+': PASS – real browser workflow, reset, navigation, CSV, erasure');
 }finally{await browser.close()}
}
