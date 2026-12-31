import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const engine=process.env.NALIA_ENGINE||'chromium';
const phase=process.env.NALIA_PHASE||'navigation';
const target=process.env.NALIA_TARGET||'checkout';
const url=process.env.NALIA_URL||'http://127.0.0.1:8765/';
assert(['chromium','webkit'].includes(engine));
assert(['navigation','local-images','external-images'].includes(phase));
const out='artifacts/neuro-'+engine+'-'+phase+'-'+target;
await mkdir(out,{recursive:true});
  const ndTitles=[
    ['Inducția neurală','Neural induction'],['Neurulația','Neurulation'],
    ['Veziculele cerebrale','Brain vesicles'],['Neurogeneza și migrarea','Neurogenesis and migration'],
    ['Diferențiere și conectivitate fetală','Fetal differentiation and connectivity'],
    ['Nou-născutul','Newborn'],['Primii ani și plasticitatea','Early years and plasticity'],
    ['Copilăria și mielinizarea','Childhood and myelination'],['Adolescența','Adolescence'],
    ['Creierul adult','Adult brain'],['Îmbătrânirea fiziologică','Physiological aging'],
    ['Vulnerabilitatea moleculară','Molecular vulnerability'],['Faza preclinică și prodromală','Preclinical and prodromal phase'],
    ['Degenerarea nigrostriatală și Parkinson clinic','Nigrostriatal degeneration and clinical Parkinson disease']
  ];

const academicStages=new Set([0,1,2,3,4,5,6,7,9,12,13]);
const report={engine,phase,target,url,stages:[],images:[],errors:[],failures:[]};
const browser=await ({chromium,webkit}[engine]).launch({headless:true});
const context=await browser.newContext(engine==='webkit'?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1280,height:900}});
const page=await context.newPage();
page.setDefaultTimeout(12000);
page.on('pageerror',e=>report.errors.push(String(e)));
const origin=new URL(url).origin;
if(phase!=='external-images') await page.route('**/*',route=>{
 const req=route.request();
 return req.resourceType()==='image'&&/^https?:/.test(req.url())&&new URL(req.url()).origin!==origin?route.abort():route.continue();
});
const nd=page.locator('#nalia-neuro-atlas');
const title=nd.locator('article h3');
const checkTitle=async(i,l)=>{
 await page.waitForFunction(t=>document.querySelector('#nalia-neuro-atlas article h3')?.textContent.trim()===t,ndTitles[i][l],{timeout:10000});
};
const lang=async l=>page.evaluate(l=>document.documentElement.lang=l,l);
const decode=async locator=>{
 await locator.evaluate(el=>{el.loading='eager'});
 const result=await locator.evaluate(async el=>{
  let timer;
  try {
   await Promise.race([el.decode(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('decode timeout')),8000)})]);
   const b=el.getBoundingClientRect();
   return {src:el.src,ok:el.naturalWidth>0&&el.naturalHeight>0&&!el.hidden&&getComputedStyle(el).display!=='none'&&b.width>0&&b.height>0,width:el.naturalWidth,height:el.naturalHeight};
  }catch(e){return {src:el.src,ok:false,error:String(e)}}finally{clearTimeout(timer)}
 });
 return result;
};
try{
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 assert(response?.ok(),'Home HTTP '+response?.status());
 await page.locator('#tab-neurodev').waitFor({state:'attached'});
 const tab=page.locator('#tab-neurodev');
 const quick=page.locator('#nalia-home-cover button[data-nalia-target="neurodev"]');
 if(await tab.isVisible())await tab.click();
 else if(await quick.isVisible())await quick.click();
 else {
  const category=page.locator('#nalia-neuroarchitecture-button');
  const panel=page.locator('#nalia-home-cover #nalia-category-panel[role="region"]');
  const options=panel.locator('button.nalia-page-entry');
  const label=/neurodezvoltare|neurodevelopment/i;
  await category.waitFor({state:'visible'});
  if(engine==='webkit'){
   await category.tap({timeout:30000});
   await panel.waitFor({state:'visible',timeout:30000});
   await options.filter({hasText:label}).tap({timeout:30000});
  }else{
   await category.click();
   await panel.waitFor({state:'visible'});
   await options.filter({hasText:label}).click();
  }
 }
 await nd.waitFor({state:'visible'});
 await lang('ro');
 const picker=nd.locator('.zNav select');await picker.selectOption('0');
 assert.equal(await picker.locator('option').count(),14);
 const distinct=new Set();
 for(let i=0;i<14;i++){
  await checkTitle(i,0);
  const rec={stage:i+1,title:ndTitles[i][0],ok:false};
  try{
   assert.match(await nd.locator('article .nd-eyebrow').innerText(),new RegExp('Etapa '+(i+1)+' / 14','i'));
   assert.equal(await picker.inputValue(),String(i));
   assert.equal(await nd.locator('.nd-card').count(),2);
   assert((await nd.locator('.nd-source a').count())>0);
   assert.equal(await nd.locator('.zFigure').count(),i===13?5:i===1?2:[2,3,4,9].includes(i)?1:0);
   assert.equal(await nd.locator('.zPager').count(),2);
   const primary=nd.locator('article .nd-primary');
   assert.equal(await primary.count(),1);
   const local=primary.locator('img[data-nd-academic]'),svg=primary.locator('svg[role="img"]');
   assert.equal(await local.count(),academicStages.has(i)?1:0);
   assert.equal(await svg.count(),academicStages.has(i)?0:1);
   if(phase==='navigation'){
    if(!academicStages.has(i)){const b=await svg.boundingBox();assert(b&&b.width>0&&b.height>0);distinct.add(await svg.innerHTML())}
    assert.match(await primary.locator('figcaption').innerText(),[1,2,3,9].includes(i)?/CC BY 4\.0/:academicStages.has(i)?/Planșă academică NALIA/:/Planșă conceptuală NALIA/);
    await lang('en');await checkTitle(i,1);
    assert.match(await nd.locator('article .nd-eyebrow').innerText(),new RegExp('Stage '+(i+1)+' / 14','i'));
    await lang('ro');await checkTitle(i,0);
   }else{
    const imgs=nd.locator('article img');
    for(let j=0;j<await imgs.count();j++){
     const img=imgs.nth(j);
     const src=await img.evaluate(el=>el.src);
     const imageURL=new URL(src);
     assert.equal(imageURL.origin,origin,'Atlas assets must be served by NALIA');
     // Keep the external-images job for the ten locally mirrored reference plates.
     const reference=imageURL.pathname.includes('/assets/neuro-atlas-ro/ref-');
     if(reference!==(phase==='external-images'))continue;
     const result=await decode(img);
     report.images.push({stage:i+1,...result});
     console.log(JSON.stringify({stage:i+1,...result}));
     if(!result.ok)report.failures.push({stage:i+1,src,error:result.error||'Not visibly decoded'});
    }
   }
   assert.equal(await nd.locator('.zNav .zBack').isDisabled(),i===0);
   assert.equal(await nd.locator('.zNav .zNext').isDisabled(),i===13);
   if(phase==='navigation'||phase==='local-images'){
    if(phase==='navigation'||academicStages.has(i))await primary.screenshot({path:out+'/stage-'+String(i+1).padStart(2,'0')+'.png',timeout:10000,animations:'disabled'});
   }
   rec.ok=true;
  }catch(e){report.failures.push({stage:i+1,error:String(e)});await lang('ro')}
  report.stages.push(rec);
  console.log(JSON.stringify(rec));
  if(i<13)await nd.locator('.zNext').nth(i%2).click();
 }
 if(phase==='navigation'){
  assert.equal(distinct.size,3,'Three distinct SVG diagrams');
  await nd.locator('.zBack').last().click();await checkTitle(12,0);
  for(const [stage,id] of [[1,'crest'],[4,'fetal']]){
   await picker.selectOption(String(stage));await checkTitle(stage,0);
   const item=nd.locator('#nd-fig-'+id);
   await item.locator('button').click();
   await page.locator('#ndLarge button').click();
  }
 }else{
  const unique=new Set(report.images.map(x=>x.src));
  const assets=[...unique].map(src=>new URL(src).pathname);
  if(phase==='local-images'){
   assert.equal(unique.size,31,'Six original plates and 25 added figures');
   assert.equal(assets.filter(p=>p.includes('/assets/neurodevelopment/')).length,6);
   assert.equal(report.images.length,32,'Seven original and 25 added placements');
   for(let i=1;i<=14;i++){
    const expected=[2,5].includes(i)?2:1;
    const prefix='/assets/neuro-atlas-ro/'+String(i).padStart(2,'0')+'-';
    const added=report.images.filter(im=>im.stage===i&&new URL(im.src).pathname.includes(prefix));
    assert.equal(added.length,expected,'Additional figures for stage '+i);
   }
  }else{
   assert.equal(unique.size,10,'Ten mirrored reference plates');
   assert.equal(report.images.length,10,'Ten reference placements');
  }
 }
 assert.equal(report.stages.length,14);
}catch(e){report.failures.push({error:String(e)})}
finally{
 await writeFile(out+'/report.json',JSON.stringify(report,null,2));
 await browser.close();
}
console.log(JSON.stringify({engine,phase,target,stages:report.stages.filter(s=>s.ok).length,uniqueImages:new Set(report.images.map(x=>x.src)).size,decodedImages:new Set(report.images.filter(x=>x.ok).map(x=>x.src)).size,errors:report.errors,failures:report.failures}));
assert.deepEqual(report.errors,[],'Runtime errors');
assert.deepEqual(report.failures,[],'Atlas validation failures; see report.json');
