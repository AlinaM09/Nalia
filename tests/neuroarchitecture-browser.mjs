import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({...(process.env.NALIA_CHROMIUM_PATH?{executablePath:process.env.NALIA_CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const origin=process.env.NALIA_TEST_ORIGIN||'http://127.0.0.1:8765';
await page.goto(origin+'/nalia-neuroarchitecture.html?lang=ro#mitochondria');
await page.locator('#module-title').waitFor();
assert.equal(await page.locator('#module-nav a').count(),10);
assert.equal(await page.locator('#module-title').textContent(),'Neurobiochimie și dinamică mitocondrială');
await page.locator('input[type=file]').first().setInputFiles({name:'measurements.csv',mimeType:'text/csv',buffer:Buffer.from('group,endpoint,value,unit\nA,ATP,1,nM\nA,ATP,3,nM\nB,ATP,4,nM')});
await page.getByRole('button',{name:'Analizează datele'}).click();
await page.locator('tbody tr').first().waitFor();
assert.equal(await page.locator('tbody tr').count(),2);
assert.match(await page.locator('.status').textContent(),/calculată/);
const [csvDownload]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Descarcă CSV',exact:true}).click()]);
assert.equal(csvDownload.suggestedFilename(),'mitochondria_results.csv');
await page.screenshot({path:'/tmp/nalia-neuro-desktop.png',fullPage:true});
await page.getByRole('button',{name:'EN',exact:true}).click();
assert.equal(await page.locator('html').getAttribute('lang'),'en');
assert.equal(await page.locator('#module-title').textContent(),'NeuroBiochemistry / MitoDynamics');
assert.equal(await page.locator('tbody tr').count(),2);
await page.locator('a[href="#transcriptome"]').click();
await page.locator('#module-title').filter({hasText:'Transcriptome Dynamics'}).waitFor();
await page.locator('input[type=file]').first().waitFor();
await page.locator('input[type=file]').first().setInputFiles({name:'genes.csv',mimeType:'text/csv',buffer:Buffer.from('gene,control_mean,condition_mean,p_value\nG1,2,8,0.01\nG2,4,2,0.05')});
await page.getByRole('button',{name:'Analyze data'}).click();
await page.locator('tbody tr').first().waitFor();
assert.equal(await page.locator('tbody tr').count(),2);
await page.locator('a[href="#atlas"]').click();
await page.locator('#module-title').filter({hasText:'Integrative Neurodegeneration Atlas'}).waitFor();
assert.equal(await page.locator('.atlas-item').count(),2);
assert.equal(await page.getByRole('button',{name:'Export atlas JSON'}).isEnabled(),true);
await page.goBack();
await page.locator('#module-title').filter({hasText:'Transcriptome Dynamics'}).waitFor();
assert.equal(await page.locator('tbody tr').count(),2);
await page.goForward();
await page.locator('#module-title').filter({hasText:'Integrative Neurodegeneration Atlas'}).waitFor();
assert.equal(await page.locator('.atlas-item').count(),2);
for(const [id,title] of [['inflammation','NeuroInflammation'],['fate','Neuronal Fate'],['nigrostriatal','Nigrostriatal Profiler'],['recovery','Neuroplasticity Analytics'],['behavior','NeuroBehavioral Dynamics']]){
  await page.locator('a[href="#'+id+'"]').click();
  await page.locator('#module-title').filter({hasText:title}).waitFor();
  await page.locator('input[type=file]').first().setInputFiles({name:'validation.csv',mimeType:'text/csv',buffer:Buffer.from('group,endpoint,value,unit\nA,measurement,1,AU\nA,measurement,3,AU')});
  await page.getByRole('button',{name:'Analyze data'}).click();
  await page.locator('tbody tr').first().waitFor();
  assert.equal(await page.locator('tbody tr').count(),1);
  assert.equal(await page.locator('tbody tr td').nth(4).textContent(),'2');
}
await page.locator('a[href="#fate"]').click();
const validCSV='group,endpoint,value,unit\nA,viability,0,%\nA,viability,100,%';
async function runFate(csv,label='Analyze data'){
 await page.locator('input[type=file]').first().setInputFiles({name:'fate.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
 await page.getByRole('button',{name:label,exact:true}).click();
}
await runFate(validCSV);
await page.locator('.status').filter({hasText:'Analysis computed'}).waitFor();
assert.equal(await page.locator('tbody tr td').nth(4).textContent(),'50');
for(const [v,unit,message] of [[-5,'%','between 0 and 100'],[120,'%','between 0 and 100'],[1.2,'fraction','between 0 and 1']]){
 await runFate('group,endpoint,value,unit\nA,viability,'+v+','+unit);
 await page.locator('.status.error').filter({hasText:message}).waitFor();
 assert.equal(await page.locator('tbody tr td').nth(4).textContent(),'50');
}
await page.getByRole('button',{name:'RO',exact:true}).click();
await runFate('group,endpoint,value,unit\nA,viabilitate neuronală,120,%','Analizează datele');
await page.locator('.status.error').filter({hasText:'între 0 și 100'}).waitFor();
await page.getByRole('button',{name:'EN',exact:true}).click();
await page.locator('a[href="#atlas"]').click();
await page.locator('#module-title').filter({hasText:'Integrative Neurodegeneration Atlas'}).waitFor();
assert.equal(await page.locator('.atlas-item').count(),7);
await page.reload();
await page.locator('.atlas-item').first().waitFor();
assert.equal(await page.locator('.atlas-item').count(),7,'results restored after page reload');
const dedicatedFixtures=[
 ['mitochondria','sample,atp,adp,amp,unit\nA,6,2,2,uM','0.7'],
 ['inflammation','marker,group,control_mean,condition_mean,unit\nIL6,A,2,8,pg/mL','4'],
 ['fate','sample,total_cells,viable_cells,apoptotic_cells\nA,100,80,10','80'],
 ['nigrostriatal','sample,ipsilateral,contralateral,unit\nA,40,100,AU','60'],
 ['recovery','sample,baseline,injury,followup,unit,followup_days\nA,100,20,60,AU,7','50'],
 ['behavior','sample,distance,distance_unit,duration_s,immobile_s\nA,120,cm,60,15','25']
];
for(const [id,input,expected] of dedicatedFixtures){
 await page.locator('#module-nav a[href="#'+id+'"]').click();
 await page.locator('input[type=file]').first().setInputFiles({name:'specific.csv',mimeType:'text/csv',buffer:Buffer.from(input)});
 await page.getByRole('button',{name:'Analyze data',exact:true}).click();
 await page.locator('.status').filter({hasText:'Analysis computed'}).waitFor();
 assert((await page.locator('tbody td').allTextContents()).includes(expected),id+' domain result');
}
await page.locator('#module-nav a[href="#neurodynamics"]').click();
await page.locator('input[type=file]').first().setInputFiles({name:'nd.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({type:'signal',provenance:{engine_version:'test',kind:'synthetic'},metrics:{samples:100,event_count:2},warnings:[]}))});
await page.getByRole('button',{name:'Import external result'}).click();
await page.locator('.status').filter({hasText:'Result imported'}).waitFor();
await page.locator('#module-nav a[href="#atlas"]').click();
assert.equal(await page.locator('.atlas-item').count(),8);
await page.reload();await page.locator('.atlas-item').first().waitFor();
assert.equal(await page.locator('.atlas-item').count(),8);
page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear local results'}).click();
assert.equal(await page.locator('.atlas-item').count(),0);
await page.reload();await page.getByRole('button',{name:'Clear local results'}).waitFor();
assert.equal(await page.locator('.atlas-item').count(),0);

// Exercise automatic transport in Chromium with an intercepted engine origin.
// This is a transport fixture, not a live-service or experimental-data claim.
const engineOrigin='https://nalia-neurodynamics-jpfd.onrender.com';
await page.context().route(engineOrigin+'/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Transport test</title>'}));
await page.locator('#module-nav a[href="#neurodynamics"]').click();
const popPromise=page.waitForEvent('popup');await page.getByRole('link',{name:'Open NeuroDynamics'}).click();const popup=await popPromise;
await popup.waitForLoadState('domcontentloaded');
const token=new URL(popup.url()).searchParams.get('atlas_token');assert(token);
const payload={type:'signal',provenance:{engine_version:'test',kind:'synthetic'},metrics:{samples:100,event_count:2},warnings:[]};
await popup.evaluate(({payload,origin})=>window.opener.postMessage({type:'NALIA_NEURO_RESULT_V1',token:'wrong',payload},origin),{payload,origin});
await popup.evaluate(({payload,origin,token})=>{window.testAck=null;window.addEventListener('message',e=>{if(e.data?.type==='NALIA_NEURO_ACK_V1')window.testAck=e.data;});window.opener.postMessage({type:'NALIA_NEURO_RESULT_V1',token,payload},origin);},{payload,origin,token});
await popup.waitForFunction(()=>window.testAck!==null);
assert.equal(await popup.evaluate(()=>window.testAck.saved),true);
assert.equal(await popup.evaluate(()=>window.testAck.token),token);
await popup.close();await page.context().unroute(engineOrigin+'/**');
await page.locator('#module-nav a[href="#atlas"]').click();
assert.equal(await page.locator('.atlas-item').count(),1);
// A second same-origin tab can send a completed engine result; storage event refreshes atlas.
const pharmacologyTab=await page.context().newPage();
await pharmacologyTab.goto(origin+'/nalia-neuroarchitecture.html?lang=en#pharmacology');
assert.equal(await pharmacologyTab.evaluate(async()=>{const {storeExternal}=await import('/nalia-neuro-external.mjs');return storeExternal(localStorage,'pharmacology',{engine:'ADMET-AI',version:'test',results:[{smiles:'CCO',properties:{BBB_Martins:.2}}]},'transport test');}),true);
await page.locator('.atlas-item').nth(1).waitFor();
assert.equal(await page.locator('.atlas-item').count(),2);
await pharmacologyTab.close();
page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear local results'}).click();

await page.locator('a[href="#pharmacology"]').click();
await page.getByRole('link',{name:'Predictive pharmacology',exact:true}).waitFor();
await page.setViewportSize({width:390,height:844});
await page.goto(origin+'/nalia-neuroarchitecture.html?lang=ro#neurodynamics');
await page.getByRole('link',{name:'Deschide NeuroDynamics'}).waitFor();
assert.equal(new URL(await page.getByRole('link',{name:'Deschide NeuroDynamics'}).getAttribute('href')).searchParams.get('lang'),'ro');
await page.getByRole('button',{name:'EN',exact:true}).click();
assert.equal(new URL(await page.getByRole('link',{name:'Open NeuroDynamics'}).getAttribute('href')).searchParams.get('lang'),'en');
await page.getByRole('button',{name:'RO',exact:true}).click();
assert.equal(await page.locator('html').evaluate(x=>x.scrollWidth<=x.clientWidth),true);
assert.equal(await page.locator('.hero img').evaluate(x=>x.naturalWidth)>0,true);
await page.screenshot({path:'/tmp/nalia-neuro-mobile.png',fullPage:true});

const illustrationIds=['neurodynamics','transcriptome','mitochondria','inflammation','fate','nigrostriatal','recovery','behavior','pharmacology','atlas'];
async function verifyVisual(id,stage='#visual-stage'){
 const s=page.locator(stage),img=s.locator('img'),labels=s.locator('.visual-label');
 await img.waitFor({state:'visible'});
 assert.equal(await img.getAttribute('src'),'assets/neuroarchitecture/'+id+'.webp');
 assert.equal(await img.evaluate(async x=>{await x.decode();return x.naturalWidth===1200&&x.naturalHeight===800}),true);
 assert.equal(await labels.count(),3);
 assert.equal(await s.locator('.visual-leaders line').count(),3);
 const layout=await s.evaluate(x=>{const b=x.getBoundingClientRect();const boxes=[...x.querySelectorAll('.visual-label')].map(e=>e.getBoundingClientRect());return {contained:boxes.every(r=>r.left>=b.left-.6&&r.right<=b.right+.6&&r.top>=b.top-.6&&r.bottom<=b.bottom+.6),overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))}});
 assert.equal(layout.contained,true,id+' labels contained in image');
 assert.equal(layout.overlap,false,id+' non-overlapping labels');
}
await page.setViewportSize({width:1440,height:1000});
await page.goto(origin+'/nalia-neuroarchitecture.html?lang=ro#neurodynamics');
for(const id of illustrationIds){
 await page.locator('#module-nav a[href="#'+id+'"]').click();
 await verifyVisual(id);
 await page.getByRole('button',{name:'Mărește ilustrația adnotată'}).click();
 await page.locator('#visual-dialog[open]').waitFor();
 await verifyVisual(id,'#visual-dialog-stage');
 assert.equal(await page.locator('#visual-dialog-stage .visual-label').allTextContents().then(x=>x.join('|')),await page.locator('#visual-stage .visual-label').allTextContents().then(x=>x.join('|')));
 await page.getByRole('button',{name:'Închide',exact:true}).click();
 await page.getByRole('button',{name:'EN',exact:true}).click();
 await verifyVisual(id);
 assert.match(await page.locator('#visual-caption').textContent(),/Source: NALIA EM · OpenAI ImageGen/);
 assert(!/not experimental data/i.test(await page.locator('#visual-caption').textContent()));
 await page.getByRole('button',{name:'RO',exact:true}).click();
}
await page.locator('#module-nav a[href="#mitochondria"]').click();
assert.match(await page.locator('#visual-stage .visual-label').allTextContents().then(x=>x.join('|')),/Creste mitocondriale/);
await page.getByRole('button',{name:'EN',exact:true}).click();
assert.match(await page.locator('#visual-stage .visual-label').allTextContents().then(x=>x.join('|')),/Mitochondrial cristae/);
await page.setViewportSize({width:390,height:844});
for(const id of illustrationIds){
 await page.locator('#module-nav a[href="#'+id+'"]').click();
 await verifyVisual(id);
 assert.equal(await page.locator('html').evaluate(x=>x.scrollWidth<=x.clientWidth),true);
}
await page.locator('#visual-provenance').click();
await page.locator('#atlas.entry').waitFor();
assert.equal(await page.locator('.entry').count(),19);
 for(const id of ['neurodev','family','probability','synaptic','intrinsic','homeostatic','structural','molecular','prediction']){const img=page.locator('#'+id+' img');assert.match(await img.getAttribute('src'),new RegExp(id+'-en\\.svg
assert.equal(await page.locator('#atlas h2').textContent(),'Integrative Neurodegeneration Atlas');
await page.getByRole('button',{name:'RO',exact:true}).click();
assert.equal(await page.locator('#atlas h2').textContent(),'Atlas integrativ al neurodegenerării');
assert.match(await page.locator('.wordmark').getAttribute('href'),/lang=ro/);
await page.getByRole('button',{name:'EN',exact:true}).click();
assert.equal(await page.locator('html').getAttribute('lang'),'en');
assert.equal((await page.request.get(origin+'/assets/neuroarchitecture/PROVENANCE.json')).ok(),true);
assert.deepEqual(errors,[]);

if(process.env.NALIA_FULL_REPO==='1'){
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(origin+'/index.html');
  const fifth=page.locator('#nalia-neuroarchitecture-button');
  await fifth.waitFor({state:'visible'});
  assert.equal(await page.locator('.nalia-category-cards > button').count(),5);
  await fifth.click();
  const panel=page.locator('#nalia-home-cover #nalia-category-panel');
  await panel.waitFor({state:'visible'});
  assert.equal(await panel.locator('.nalia-page-entry').count(),13);
  assert.equal(await panel.locator('button.nalia-page-entry').count(),1);
  assert.equal(await panel.locator('a.nalia-page-entry').count(),12);
  for(const id of ['neurodynamics','transcriptome','mitochondria','inflammation','fate','nigrostriatal','recovery','behavior','pharmacology','atlas']){
    assert.equal(await panel.locator('a[href*="nalia-neuroarchitecture.html"][href$="#'+id+'"]').count(),1);
  }
  assert.equal(await panel.locator('a[href*="nalia-family-pilot"][href*="start=calculator"]').count(),1);
  assert.equal(await panel.locator('a[href*="nalia-family-pilot"]:not([href*="start=calculator"])').count(),1);
  async function checkSectorImages(language){
    assert.equal(await panel.locator('.nalia-sector-image img').count(),13);
    const imgs=await panel.locator('.nalia-sector-image img').evaluateAll(async xs=>Promise.all(xs.map(async x=>{x.loading='eager';await x.decode();return {id:x.dataset.sector,w:x.naturalWidth,h:x.naturalHeight,src:x.getAttribute('src'),alt:x.alt}})));
    assert.equal(new Set(imgs.map(x=>x.id)).size,13);assert(imgs.every(x=>x.w>0&&x.h>0&&x.alt));
    assert(imgs.filter(x=>['neurodev','family','probability'].includes(x.id)).every(x=>x.src.endsWith('-'+language+'.svg')));
    const captions=await panel.locator('.nalia-sector-caption').allTextContents(),sources=await panel.locator('.nalia-sector-source').allTextContents();
    assert.equal(captions.length,13);assert(sources.every(x=>x.startsWith(language==='en'?'Source:':'Sursă:')));
    assert(captions.some(x=>x.includes(language==='en'?'neural tube':'tubul neural')));
    assert.equal(await page.locator('html').evaluate(x=>x.scrollWidth<=x.clientWidth),true);
  }
  for(const lng of ['ro','en']){
    if(await page.locator('html').getAttribute('lang')!==lng){
      await page.locator('[data-nalia-action="language"]').click();
      await page.locator('#rnLanguages button[data-locale="'+lng+'"]').click();
      await page.waitForFunction(l=>document.documentElement.lang===l,lng);
      if(!await panel.isVisible())await fifth.click();
    }
    await checkSectorImages(lng);
  }
  await page.setViewportSize({width:390,height:844});await checkSectorImages('en');
  await page.screenshot({path:'/tmp/nalia-neuro-home-mobile-visuals.png',fullPage:true});
  await page.setViewportSize({width:1440,height:1000});
  console.log('PASS: 13 distinct sector illustrations loaded, bilingual captions and source, RO/EN original diagrams, mobile layout.');
  await page.screenshot({path:'/tmp/nalia-neuro-home.png',fullPage:true});
  await panel.locator('a[href*="#transcriptome"]').click();
  await page.locator('#module-title').waitFor();
  assert.equal(await page.locator('#module-title').textContent(),(await page.locator('html').getAttribute('lang'))==='en'?'Transcriptome Dynamics':'Dinamica transcriptomului');
}
await browser.close();console.log('PASS: 10 core modules, 13 homepage entries (full repository), biological bounds, import, export, language, session atlas, mobile layout.');

));assert(await img.evaluate(async x=>{await x.decode();return x.naturalWidth===720&&x.naturalHeight===420}));}
assert.equal(await page.locator('#atlas h2').textContent(),'Integrative Neurodegeneration Atlas');
await page.getByRole('button',{name:'RO',exact:true}).click();
assert.equal(await page.locator('#atlas h2').textContent(),'Atlas integrativ al neurodegenerării');
assert.match(await page.locator('.wordmark').getAttribute('href'),/lang=ro/);
await page.getByRole('button',{name:'EN',exact:true}).click();
assert.equal(await page.locator('html').getAttribute('lang'),'en');
assert.equal((await page.request.get(origin+'/assets/neuroarchitecture/PROVENANCE.json')).ok(),true);
assert.deepEqual(errors,[]);

if(process.env.NALIA_FULL_REPO==='1'){
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(origin+'/index.html');
  const fifth=page.locator('#nalia-neuroarchitecture-button');
  await fifth.waitFor({state:'visible'});
  assert.equal(await page.locator('.nalia-category-cards > button').count(),5);
  await fifth.click();
  const panel=page.locator('#nalia-home-cover #nalia-category-panel');
  await panel.waitFor({state:'visible'});
  assert.equal(await panel.locator('.nalia-page-entry').count(),13);
  assert.equal(await panel.locator('button.nalia-page-entry').count(),1);
  assert.equal(await panel.locator('a.nalia-page-entry').count(),12);
  for(const id of ['neurodynamics','transcriptome','mitochondria','inflammation','fate','nigrostriatal','recovery','behavior','pharmacology','atlas']){
    assert.equal(await panel.locator('a[href*="nalia-neuroarchitecture.html"][href$="#'+id+'"]').count(),1);
  }
  assert.equal(await panel.locator('a[href*="nalia-family-pilot"][href*="start=calculator"]').count(),1);
  assert.equal(await panel.locator('a[href*="nalia-family-pilot"]:not([href*="start=calculator"])').count(),1);
  await page.screenshot({path:'/tmp/nalia-neuro-home.png',fullPage:true});
  await panel.locator('a[href*="#transcriptome"]').click();
  await page.locator('#module-title').waitFor();
  assert.equal(await page.locator('#module-title').textContent(),(await page.locator('html').getAttribute('lang'))==='en'?'Transcriptome Dynamics':'Dinamica transcriptomului');
}
await browser.close();console.log('PASS: 10 core modules, 13 homepage entries (full repository), biological bounds, import, export, language, session atlas, mobile layout.');

