// Read-only audit. No participant data, no network translation, no modifications to instruments.
import {chromium} from 'playwright';
import fs from 'node:fs';
const base=process.env.NALIA_AUDIT_URL||'http://127.0.0.1:8765/';
const locales=['ro','en','fr','tr','es','ru','zh','ja','de'];
const files=fs.readdirSync('.').filter(p=>p.endsWith('.html')&&p!=='index (1).html'&&p!=='index.html');
const browser=await chromium.launch();
const report={atlas:[],pages:[],errors:[]};
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>report.errors.push(String(e)));
 await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});
 await page.locator('#nalia-neuro-atlas').waitFor({state:'attached'});
 for(const lang of locales){
   await page.locator('#rnLanguages [data-locale="'+lang+'"]').evaluate(e=>e.click());
   await page.waitForFunction(l=>document.documentElement.lang===l,lang);
   await page.locator('[data-nd-phase="0"]').evaluate(e=>e.click());
   const stages=[];
   for(let i=0;i<14;i++){
     if(i) await page.locator('[data-nd-next]').evaluate(e=>e.click());
     const info=await page.locator('#nalia-neuro-atlas article').evaluate(a=>({title:a.querySelector('h3')?.textContent,description:a.querySelector('h3+p')?.textContent,cards:[...a.querySelectorAll('.nd-card p')].map(e=>e.textContent),labels:[...a.querySelectorAll('svg text')].map(e=>e.textContent)}));
     stages.push(info);
   }
   for(let i=0;i<13;i++)await page.locator('[data-nd-prev]').evaluate(e=>e.click());
   report.atlas.push({lang,stages});
 }
 for(const file of files){
   await page.goto(base+encodeURIComponent(file),{waitUntil:'domcontentloaded'});
   report.pages.push(await page.evaluate(file=>({file,lang:document.documentElement.lang,selectors:[...document.querySelectorAll('select')].map(s=>({id:s.id,values:[...s.options].map(o=>o.value)})).filter(s=>s.values.includes('ro')&&s.values.includes('en')),title:document.title}),file));
 }
 const en=report.atlas.find(x=>x.lang==='en');
 report.atlasCoverage=report.atlas.filter(x=>!['ro','en'].includes(x.lang)).map(x=>({lang:x.lang,unchangedEnglishDescriptions:x.stages.flatMap((s,i)=>s.description===en.stages[i].description?[i+1]:[]),unchangedEnglishMechanisms:x.stages.flatMap((s,i)=>s.cards.map((v,j)=>v===en.stages[i].cards[j]?{stage:i+1,card:j}:null).filter(Boolean))}));
 fs.writeFileSync('nalia-localization-coverage.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({atlasCoverage:report.atlasCoverage,pages:report.pages,errors:report.errors},null,2));
}finally{await browser.close()}
