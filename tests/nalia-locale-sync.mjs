import assert from 'node:assert/strict';
import {chromium,webkit,firefox} from 'playwright';
import fs from 'node:fs/promises';
const engine=process.env.NALIA_ENGINE||'chromium';
const base=process.env.NALIA_URL||'http://127.0.0.1:8765/';
const codes=['ro','en','fr','de','es','tr','ru','zh','ja'];
const browser=await ({chromium,webkit,firefox}[engine]).launch();
const context=await browser.newContext({viewport:{width:engine==='webkit'?390:1280,height:900}});
const page=await context.newPage();page.setDefaultTimeout(15000);
const report={engine,base,pages:[],failures:[]};
const ready=()=>page.waitForFunction(()=>window.NaliaLocale?.ready===true);
const go=async path=>{const r=await page.goto(new URL(path,base).href,{waitUntil:'domcontentloaded',timeout:45000});assert(r?.ok(),path+' HTTP');await ready()};
const language=()=>page.evaluate(()=>window.NaliaLocale.getPreference());
const setMain=async code=>{await page.locator('#rnLanguages [data-locale="'+code+'"]').evaluate(b=>b.click());await page.waitForFunction(l=>document.documentElement.lang===l&&window.NaliaLocale.getPreference()===l,code)};
const files=(await fs.readdir('.')).filter(x=>x.endsWith('.html')&&!['index.html','index (1).html'].includes(x)).sort();
try{
 await go('index.html');
 for(const code of codes){
  await setMain(code);
  await page.reload({waitUntil:'domcontentloaded'});await ready();
  assert.equal(await language(),code,'home reload '+code);
  assert.equal(await page.locator('html').getAttribute('lang'),code);
 }
 await setMain('fr');
 await go('nalia-medical-investigations.html');
 assert.equal(await language(),'fr');
 assert.equal(await page.locator('[data-filter="FIV"]').innerText(),'FIV / fertilité (16)');
 assert.equal(await page.locator('#atlas summary strong').first().innerText(),'Consultation du couple');
 await page.locator('[data-filter="Parkinson"]').click();
 await page.waitForFunction(()=>document.querySelectorAll('#atlas details').length===12);
 assert.equal(await page.locator('#atlas summary strong').first().innerText(),'Consultation neurologique et examen moteur');
 await page.locator('#nalia-page-language').selectOption('ro');
 await page.waitForFunction(()=>document.querySelector('#atlas summary strong')?.textContent==='Consultație neurologică și examen motor');
 // Test preference transfer, reversibility and original instrument safety for every page and locale.
 for(const file of files){
  const rec={file,locales:[],errors:[]};const onError=e=>rec.errors.push(String(e));page.on('pageerror',onError);
  try{
   await go(file);
   const original=await page.evaluate(()=>document.documentElement.lang);
   assert.equal(original,'ro',file+' source-language metadata');
   const protectedPage=await page.evaluate(()=>window.NaliaLocale.protectedInstrument);
   const before=protectedPage?await page.locator('main').textContent().catch(()=>null):null;
   for(const code of codes){
    await page.locator('#nalia-page-language').selectOption(code);
    await page.waitForFunction(l=>window.NaliaLocale.getPreference()===l&&document.documentElement.dataset.naliaLocale===l,code);
    assert.equal(await page.locator('#nalia-page-language').inputValue(),code);
    assert.equal(await page.locator('#nalia-locale-control [role=status]').isVisible(),code!=='ro');
    if(protectedPage&&before!==null)assert.equal(await page.locator('main').textContent(),before,'Instrument text unchanged '+file);
    rec.locales.push(code);
   }
   await page.reload({waitUntil:'domcontentloaded'});await ready();assert.equal(await language(),'ja');
   assert.equal(await page.locator('#nalia-page-language').inputValue(),'ja');
   await page.locator('#nalia-page-language').selectOption('ro');
  }catch(e){report.failures.push({file,error:String(e)})}finally{page.off('pageerror',onError);report.pages.push(rec);}
 }
 await go('index.html');assert.equal(await language(),'ro');
 await setMain('de');await go('nalia-research-data.html');assert.equal(await language(),'de');
 assert.equal(await page.getByRole('button',{name:'Importieren',exact:true}).count(),1);
 await page.locator('#nalia-page-language').selectOption('en');
 await page.getByRole('button',{name:'Import',exact:true}).waitFor();
 await go('index.html');assert.equal(await language(),'en');assert.equal(await page.locator('html').getAttribute('lang'),'en');
 // Embedded atlas inherits the choice without modifying its source-language metadata.
 await setMain('es');
 await page.locator('#tab-tests').evaluate(b=>b.click());
 const frame=page.frameLocator('#nalia-medical-atlas-frame');
 await frame.locator('[data-filter="FIV"]').waitFor({state:'visible'});
 await frame.locator('html[data-nalia-locale="es"]').waitFor({state:'attached'});
 assert.equal(await frame.locator('[data-filter="FIV"]').innerText(),'FIV / fertilidad (16)');
 await setMain('ro');
 await frame.locator('html[data-nalia-locale="ro"]').waitFor({state:'attached'});
 assert.equal(await frame.locator('[data-filter="FIV"]').innerText(),'FIV / fertilitate (16)');
}catch(e){report.failures.push({scope:'global',error:String(e)})}finally{
 await fs.writeFile('nalia-locale-sync-'+engine+'.json',JSON.stringify(report,null,2));
 await browser.close();
}
console.log(JSON.stringify({engine,pages:report.pages.length,checks:report.pages.reduce((s,p)=>s+p.locales.length,0),failures:report.failures,scope:'locale propagation and selected labels only; not full translation or psychometric equivalence'}));
assert.equal(report.pages.length,files.length);
assert.deepEqual(report.failures,[]);
