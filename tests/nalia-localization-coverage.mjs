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
   await page.locator('#nalia-neuro-atlas .zNav select').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('change',{bubbles:true}));});
   const stages=[];
   for(let i=0;i<14;i++){
     if(i) await page.locator('#nalia-neuro-atlas .zNav button[data-nd-jump="'+i+'"]').evaluate(e=>e.click());
     const info=await page.locator('#nalia-neuro-atlas article').evaluate(a=>({title:a.querySelector('h3')?.textContent,description:a.querySelector('h3+p')?.textContent,cards:[...a.querySelectorAll('.nd-card p')].map(e=>e.textContent),labels:[...a.querySelectorAll('svg text')].map(e=>e.textContent)}));
     if(lang==='en'){
       info.images=await page.locator('#nalia-neuro-atlas article').evaluate(async article=>Promise.all([...article.querySelectorAll('img')].map(img=>new Promise(resolve=>{
         let done=false;const finish=()=>{if(done)return;done=true;clearTimeout(timer);resolve({src:img.currentSrc||img.src,loaded:img.complete&&img.naturalWidth>0,width:img.naturalWidth,height:img.naturalHeight});};
         const timer=setTimeout(finish,8000);img.addEventListener('load',finish,{once:true});img.addEventListener('error',finish,{once:true});img.loading='eager';if(img.complete)finish();
       }))));
     }
     stages.push(info);
   }
   report.atlas.push({lang,stages});
 }
 for(const file of files){
   const auditPage=await browser.newPage();
   try{
     await auditPage.goto(base+encodeURIComponent(file),{waitUntil:'load'});
     let info;
     for(let attempt=0;attempt<3;attempt++){
       try{
         await auditPage.waitForLoadState('domcontentloaded');
         info=await auditPage.evaluate(file=>({file,url:location.href,lang:document.documentElement.lang,selectors:[...document.querySelectorAll('select')].map(s=>({id:s.id,values:[...s.options].map(o=>o.value)})).filter(s=>s.values.includes('ro')&&s.values.includes('en')),title:document.title}),file);
         break;
       }catch(e){if(attempt===2||!/Execution context was destroyed|Cannot find context/i.test(String(e)))throw e;}
     }
     report.pages.push(info);
   }finally{await auditPage.close();}
 }
 // Verify every atlas-owned localized string, including SVG labels and UI text.
 const source=fs.readFileSync('nalia-neurodevelopment-atlas.js','utf8');
 const ds=source.indexOf('const ndLocale'), de=source.indexOf('const T=');
 const dict={};
 // Parse each JSON object by balanced braces, respecting quoted strings.
 const segment=source.slice(ds,de);
 for(const m of segment.matchAll(/(?:const ndLocale\s*=|Object\.assign\(ndLocale,\s*)\s*(?=\{)/g)){
   const begin=m.index+m[0].length;
   let depth=0,quoted=false,escaped=false,finish=-1;
   for(let i=begin;i<segment.length;i++){
     const c=segment[i];
     if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
     if(c==='"'){quoted=true;continue;}
     if(c==='{')depth++;
     if(c==='}'&&--depth===0){finish=i+1;break;}
   }
   if(finish<0)throw new Error('Unclosed atlas dictionary');
   Object.assign(dict,JSON.parse(segment.slice(begin,finish)));
 }
 const required=[...new Set([...source.slice(source.indexOf('const stages='),source.indexOf('const images=')).matchAll(/([tdcfk]|age):\["((?:\\.|[^"\\])*)","((?:\\.|[^"\\])*)"\]/g),...source.slice(de).matchAll(/\["((?:\\.|[^"\\])*)","((?:\\.|[^"\\])*)"\]/g),...source.slice(de).matchAll(/L\("((?:\\.|[^"\\])*)","((?:\\.|[^"\\])*)"\)/g)].map(m=>m.at(-1)))];
 report.atlasMissingTranslations=required.flatMap(key=>locales.slice(2).filter(lang=>!dict[key]?.[lang]?.trim()).map(lang=>({key,lang})));
 report.atlasRequiredStrings=required.length;
 const en=report.atlas.find(x=>x.lang==='en');
 report.atlasCoverage=report.atlas.filter(x=>!['ro','en'].includes(x.lang)).map(x=>({lang:x.lang,unchangedEnglishDescriptions:x.stages.flatMap((s,i)=>s.description===en.stages[i].description?[i+1]:[]),unchangedEnglishMechanisms:x.stages.flatMap((s,i)=>s.cards.map((v,j)=>v===en.stages[i].cards[j]?{stage:i+1,card:j}:null).filter(Boolean))}));
 fs.writeFileSync('nalia-localization-coverage.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({atlasCoverage:report.atlasCoverage,atlasRequiredStrings:report.atlasRequiredStrings,atlasMissingTranslations:report.atlasMissingTranslations,atlasExternalImages:en.stages.flatMap((s,i)=>(s.images||[]).map(img=>({stage:i+1,...img}))),pages:report.pages,errors:report.errors},null,2));
 if(report.atlasMissingTranslations.length||report.atlasCoverage.some(x=>x.unchangedEnglishDescriptions.length||x.unchangedEnglishMechanisms.length)||report.atlas.some(x=>x.stages.length!==14||x.stages.some(s=>!s.title||!s.description||s.cards.length!==2||s.cards.some(c=>!c)))) throw new Error('Atlas localization coverage incomplete');
}finally{await browser.close()}
