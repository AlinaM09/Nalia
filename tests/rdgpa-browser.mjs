import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const url=process.env.NALIA_URL || 'http://127.0.0.1:8765/';
const expected='1.2.0-draft';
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
  assert.equal(info.calculatorEngine,'M1.0');
  const study=page.locator('#naliaRDGPA');
  const calc=page.frameLocator('#naliaIntegratedFrame');
  const nav=async id=>{
   const tab=page.locator('#tab-'+id);
   if(await tab.isVisible())await tab.click();
   else {
    const labels={study:'Studiu pilot',family:'Calculator probabilistic'};
    await page.locator('#homeButtons button[data-ro="'+labels[id]+'"]').click();
   }
   await page.locator('#'+id).waitFor({state:'visible'});
  };
  const route=async id=>{
   await page.locator('#naliaIntegratedNav button[data-route="'+id+'"]').click();
   await page.waitForFunction(r=>document.getElementById('naliaIntegratedFrame').contentWindow.location.hash==='#'+r,id);
  };
  const fillCalc=async(marker='TEST-TEHNIC-RDGPA')=>{
   await calc.locator('#f-origin').selectOption('hypothesis');
   await calc.locator('#f-gene').selectOption('LRRK2');
   // Explicitly synthetic UI fixture, not a claimed human variant or patient.
   await calc.locator('#f-variant').fill(marker);
   await calc.locator('#f-variantType').selectOption('snv');
   await calc.locator('#f-germline').selectOption('constitutional');
   await calc.locator('#f-inputSource').selectOption('hypothesis');
   await calc.locator('#f-a').selectOption('1');
   await calc.locator('#f-b').selectOption('0');
   await calc.locator('[name=sameVariant]').check();
   await calc.locator('[name=assumptions]').check();
   await calc.getByRole('button',{name:'Calculează transmiterea',exact:true}).click();
   assert.match(await calc.locator('#result-panel').innerText(),/50\s*%/);
   assert.match(await calc.locator('#result-panel').innerText(),/Neconfirmat|neconfirmat|nevalidat/);
  };
  const saveScenario=async title=>{
   await calc.locator('[data-action=save-scenario]').first().click();
   await calc.locator('#scenario-name').fill(title);
   await calc.locator('[data-action=confirm-save-scenario]').click();
  };
  const stored=()=>page.evaluate(()=>({
   session:sessionStorage.getItem('nalia.workspace.v1'),
   local:localStorage.getItem('nalia.workspace.v1')
  }));
  await nav('family');
  await calc.locator('#calc-form').waitFor({state:'visible'});
  assert.equal(await page.locator('#rnIVFRisk').isVisible(),false);
  await fillCalc('TEST-TEHNIC-PERSONAL');
  await saveScenario('Scenariu tehnic A');
  await calc.locator('#f-b').selectOption('1');
  await calc.getByRole('button',{name:'Calculează transmiterea',exact:true}).click();
  assert.match(await calc.locator('#result-panel').innerText(),/75\s*%/);
  await saveScenario('Scenariu tehnic B');
  await route('scenarios');
  assert.equal(await calc.locator('[data-action=load-scenario]').count(),2);
  assert.match(await calc.locator('#comparison').innerText(),/Scenariu tehnic A/);
  assert.match(await calc.locator('#comparison').innerText(),/Scenariu tehnic B/);
  await route('experimental');
  assert.equal(await calc.locator('#question-form fieldset').count(),15);
  await calc.locator('[name=Q14]').first().check();
  await calc.getByRole('button',{name:'Încheie și vezi explicațiile',exact:true}).click();
  assert.equal(await calc.locator('.question-explanation').count(),15);
  const wordPromise=page.waitForEvent('download');
  await calc.locator('[data-action=word]').first().click();
  const word=await wordPromise;
  assert.match(word.suggestedFilename(),/\.docx$/);
  const wordBytes=await readFile(await word.path());assert.equal(wordBytes.subarray(0,2).toString(),'PK');
  // Pairs are kept separate: the personal questionnaire is not baseline T0.
  const personalBefore=await stored();
  assert.equal(personalBefore.local,null);
  assert.match(personalBefore.session,/TEST-TEHNIC-PERSONAL/);
  await nav('study');
  await study.locator('select').selectOption('G1');
  await study.locator('input[type=checkbox]').check();
  await study.getByRole('button',{name:/Începe evaluarea inițială|Begin initial assessment/}).click();
  const baseline=await study.locator('legend').allTextContents();
  assert.equal(baseline.length,3);
  for(let n=1;n<=3;n++)await study.locator('input[name=naliaq'+n+'][value="3"]').check();
  await study.getByRole('button',{name:/Salvează T0|Continue \/ finish/}).click();
  await calc.locator('#calc-form').waitFor({state:'visible'});
  await calc.locator('body[data-research=true]').waitFor({state:'visible'});
  assert.equal(await calc.locator('#f-variant').inputValue(),'');
  assert.equal(await page.locator('#naliaIntegratedNav [data-route=experimental]').isVisible(),false);
  assert.equal(await calc.locator('[data-action=save-scenario]').first().isVisible(),false);
  await fillCalc();
  assert.deepEqual(await stored(),personalBefore,'Research inputs must not overwrite persistent personal state');
  await nav('study');
  const next=study.getByRole('button',{name:/Începe evaluarea finală|Begin final assessment/});
  assert(await next.isEnabled());
  await nav('family');
  await calc.locator('[data-action=clear-input]').click();
  await calc.locator('[data-action=confirm-clear-input]').click();
  await nav('study');
  assert(await next.isDisabled(),'Reset must invalidate exposure');
  await nav('family');await fillCalc();
  await nav('molab');await nav('study');
  assert(await next.isEnabled());await next.click();
  const followup=await study.locator('legend').allTextContents();
  assert.equal(followup.length,12);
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
  await nav('family');
  await calc.locator('body:not([data-research])').waitFor({state:'visible'});
  assert.equal(await calc.locator('#f-variant').inputValue(),'TEST-TEHNIC-PERSONAL');
  assert.deepEqual(await stored(),personalBefore,'Completion/withdrawal must restore personal workspace');
  await route('experimental');
  assert.equal(await calc.locator('[name=Q14]').first().isChecked(),true);
  await route('calculator');
  // A field edit invalidates its old percentage instead of silently reusing it.
  await calc.locator('#f-germline').selectOption('mosaic');
  await calc.getByRole('button',{name:'Calculează transmiterea',exact:true}).click();
  assert.match(await calc.locator('#result-panel').innerText(),/neestimabil|Neestimabil/i);
  assert(!/75\s*%/.test(await calc.locator('#result-panel').innerText()));
  // No horizontal overflow inside the integrated module at the mobile viewport.
  assert(await page.evaluate(()=>{const d=document.getElementById('naliaIntegratedFrame').contentDocument;return d.documentElement.scrollWidth<=d.documentElement.clientWidth+2;}));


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
  console.log(name+': PASS – integrated calculator, 15 personal questions, scenarios, DOCX, isolated RDGPA, reset, CSV and restoration');
 }finally{await browser.close()}
}

