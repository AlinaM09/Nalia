import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {chromium,webkit} from 'playwright';
const folder=process.env.NALIA_VALIDATION_DEMO;
if(!folder)throw Error('Missing synthetic folder');
for(const [name,engine,viewport] of [['Chromium',chromium,{width:1250,height:850}],['WebKit mobile',webkit,{width:390,height:844}]]){
 const browser=await engine.launch({headless:true});
 try {
  for(const domain of ['AMF','AML','BFKT','AMG'])for(const mode of ['expert','pilot','main']){
   const page=await browser.newPage({viewport,acceptDownloads:true});
   const errors=[],network=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
   await page.route(/^https?:/,r=>r.abort());
   await page.goto(pathToFileURL(path.join(folder,'NALIA-'+domain+'-'+mode+'.html')).href);
   assert.match(await page.locator('#notice').innerText(),/SINTETIC/);
   await page.locator('#code').fill('TEST-123');await page.locator('#ack').check();await page.locator('#start').click();assert.equal(await page.locator('#items article').count(),0);
   await page.locator('#code').fill('DEMO-123');await page.locator('#start').click();assert.equal(await page.locator('#items article').count(),10);
   assert.equal(await page.locator('#items input[type=radio]').count(),40);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow '+domain+' '+mode);
   if(mode==='expert'){
    await page.locator('#export').click();assert.match(await page.locator('#result').innerText(),/Completați/);
    for(const card of await page.locator('#items article').all()){
     await card.locator('input[type=radio]').first().check();
     const ss=card.locator('select');for(let i=0;i<3;i++)await ss.nth(i).selectOption('4');await ss.nth(3).selectOption('NA');
     await card.locator('textarea').nth(0).fill('Synthetic rationale');await card.locator('input[id$="-source"]').fill('Synthetic reference');await card.locator('textarea').nth(1).fill('Synthetic, visual omitted');
    }
   }else{
    await page.locator('#items article').first().locator('input[type=radio]').first().check();
    await page.locator('#items article').first().locator('input[type=number]').fill('80');
    if(mode==='pilot')await page.locator('#items article').first().locator('select').selectOption('partial');
   }
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
   const s=await fs.readFile(await download.path(),'utf8');
   if(mode==='expert'){assert(s.includes('"relevanta_1_4"'));assert(s.includes('"synthetic-only"'));assert(s.includes('"DEMO-123"'));assert.equal(s.trim().split('\n').length,11);}
   else{const x=JSON.parse(s);assert.equal(x.mode,mode);assert.equal(x.status,'synthetic-only');assert.equal(x.records.length,10);assert.equal(x.complete,false);assert.equal(x.records[0].response,'A');assert.equal(x.records[0].confidence_pct,80);if(mode==='pilot')assert.equal(x.records[0].understanding,'partial');}
   assert.deepEqual(network,[],'Unexpected HTTP requests in local mode');assert.deepEqual(errors,[]);
   await page.locator('#clear').click();assert.equal(await page.locator('#items article').count(),0);assert.equal(await page.locator('#code').inputValue(),'');
   await page.close();
  }
  console.log(name+': PASS all 12 local synthetic forms, exports, reset and no HTTP requests with external images disabled');
 }finally{await browser.close()}
}
