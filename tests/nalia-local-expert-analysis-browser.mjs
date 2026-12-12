import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,webkit} from 'playwright';
const html=readFileSync('nalia-local-expert-analysis.html','utf8');
const core=readFileSync('nalia-local-expert-analysis.js','utf8').trim();
assert(html.includes(core),'Embedded standalone engine must match tested source');
const cat=JSON.parse(readFileSync('server/professional-catalog-demo.json','utf8'));
const base=process.env.NALIA_URL||'http://127.0.0.1:8765/';
const head='specializare,versiune,source_blob,item_id,cod_evaluator,relevanta_1_4,claritate_1_4,corectitudine_1_4,adecvare_vizuala_1_4,raspuns_corect_A_D,justificare,sursa,observatii';
const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
for(const [name,engine,viewport] of [['Chromium',chromium,{width:1280,height:900}],['WebKit',webkit,{width:390,height:844}]]){
 const browser=await engine.launch();try{
  const page=await browser.newPage({viewport,acceptDownloads:true});const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requests.push(r.url()));
  await page.goto(new URL('nalia-local-expert-analysis.html',base).href);
  for(const [d,b] of Object.entries(cat)){
   await page.locator('#domain').selectOption(d);
   const files=[0,1,2,3].map(j=>({name:'SYN'+j+'.csv',mimeType:'text/csv',buffer:Buffer.from('\uFEFF'+[head,...b.items.map((it,i)=>[d,b.instrument,b.source_blob,it.id,'SYN'+j,i===0&&j===0?'2':'4','4','4','NA',i===0&&j===0?'B':'A','Synthetic, "quoted"\nline','Synthetic source','No visual'].map(quote).join(','))].join('\r\n'))}));
   await page.locator('#files').setInputFiles(files);await page.locator('#run').click();
   await page.locator('#status').getByText(/Raport calculat local/).waitFor();
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()]);
   const r=JSON.parse(readFileSync(await download.path(),'utf8'));
   assert.equal(r.domain,d);assert.equal(r.n_reviewers,4);assert.equal(r.items.length,10);
   assert(Math.abs(r.s_cvi_ave-.975)<1e-12);assert.equal(r.s_cvi_ua,.9);assert(Math.abs(r.items[0].stats[0].kappa-2/3)<1e-12);
   assert(r.items.every(i=>i.final_answer===null));
   await page.locator('#files').setInputFiles([...files,files[0]]);await page.locator('#run').click();
   await page.locator('#status').getByText(/duplicată/).waitFor();assert(await page.locator('#download').isDisabled());
  }
  await page.locator('#clear').click();assert(await page.locator('#result').isHidden());
  assert.deepEqual(errors,[]);assert.equal(requests.filter(x=>x.startsWith('http')).length,1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  console.log(name+': PASS all four domains, local CSV, CVI, duplicates, export, no network transmission');
 }finally{await browser.close()}
}
