import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),S=require('../nalia-sus-core.js');
assert.equal(S.score([5,1,5,1,5,1,5,1,5,1]),100);
assert.equal(S.score([1,5,1,5,1,5,1,5,1,5]),0);
assert.equal(S.score(Array(10).fill(3)),50);
assert.throws(()=>S.score(Array(9).fill(3)));
assert.throws(()=>S.score([...Array(9).fill(3),6]));
assert.deepEqual(S.summarize([Array(10).fill(3)]),{n:1,mean:50,sd:null,median:50,min:50,max:50});
const base='http://127.0.0.1:8765/';
const pages=['index.html','nalia-research-studio.html','nalia-research-data.html','nalia-medical-investigations.html','nalia-sus.html','nalia-amf-demo.html','nalia-aml-demo.html','nalia-bfkt-demo.html','nalia-amg-demo.html'];
const findings=[];
for(const [name,engine,viewport] of [['chromium',chromium,{width:1280,height:900}],['webkit',webkit,{width:390,height:844}]]){
 const browser=await engine.launch();try{
 const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage();
 const requests=[];await page.route('**/*',r=>{if(!r.request().url().startsWith(base)){requests.push(r.request().url());return r.abort()}return r.continue()});
 await page.goto(base+'nalia-sus.html');await page.locator('fieldset').last().waitFor();
 assert.equal(await page.locator('fieldset').count(),10);
 await page.locator('button[type=submit]').click();assert.equal(await page.locator('#download').isDisabled(),true);
 await page.locator('#module').selectOption({label:'Platforma în ansamblu'});
 for(let i=1;i<=10;i++)await page.locator('input[name=q'+i+'][value="'+(i%2?5:1)+'"]').check();
 await page.locator('button[type=submit]').click();assert.equal(await page.locator('#download').isDisabled(),false);
 const p=page.waitForEvent('download');await page.locator('#download').click();const dl=await p;
 const stream=await dl.createReadStream();let chunks=[];for await(const chunk of stream)chunks.push(chunk);assert.equal(JSON.parse(Buffer.concat(chunks).toString()).score,100);
 await page.locator('button[type=reset]').click();assert.equal(await page.locator('#download').isDisabled(),true);
 assert.equal(await page.locator('input:checked').count(),0);
 assert.equal(requests.length,0,'SUS must not contact external origins');
 console.log(name+' PASS SUS complete flow');
 if(name==='chromium'){
 for(const path of pages){
 try{
 const response=await page.goto(base+path,{waitUntil:'domcontentloaded'});if(!response?.ok())throw Error('HTTP '+response?.status());
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
 findings.push({path,violations:result.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,targets:v.nodes.slice(0,5).map(n=>n.target)})),incomplete:result.incomplete.map(v=>({id:v.id,count:v.nodes.length}))});
 }catch(e){findings.push({path,error:String(e)})}
 }
 }
 }finally{await browser.close()}
}
console.log('ACCESSIBILITY_FINDINGS '+JSON.stringify(findings));
const sus=findings.find(f=>f.path==='nalia-sus.html');assert(sus&&!sus.error&&sus.violations.length===0,'SUS accessibility automated checks');
