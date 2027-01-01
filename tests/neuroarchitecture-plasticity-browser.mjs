import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {analyzePlasticity, MODES} from '../nalia-neuroplasticity.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const fixtures=JSON.parse(await readFile(new URL('./neuroarchitecture-plasticity-fixtures.json',import.meta.url),'utf8'));
const browser=await chromium.launch({...(process.env.NALIA_CHROMIUM_PATH?{executablePath:process.env.NALIA_CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const page=await browser.newPage({acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto((process.env.NALIA_TEST_ORIGIN||'http://127.0.0.1:8765')+'/nalia-neuroarchitecture.html?lang=en#recovery');
 await page.locator('#plasticity-mode').waitFor();
 assert.equal(await page.locator('#module-title').textContent(),'Neuroplasticity Analytics');
 assert.equal(await page.locator('#plasticity-mode option').count(),6);
 assert.equal(await page.locator('#module-nav a').count(),10);
 for(const [mode,rows] of Object.entries(fixtures)){
   await page.locator('#plasticity-mode').selectOption(mode);
   const p=page.locator('#plasticity-analytics');
   await p.locator('#plasticity-file').setInputFiles({name:'SYNTHETIC_'+mode+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rows))});
   await p.getByLabel('Data origin').selectOption('synthetic');
   await p.getByLabel('Source and provenance').fill('NALIA synthetic software test, not biological evidence');
   await p.getByRole('checkbox').check();
   await p.getByRole('button',{name:'Run neuroplasticity analysis',exact:true}).click();
   await p.locator('.plasticity-status').filter({hasText:'Analysis computed and saved in atlas'}).waitFor({timeout:15000});
   const expected=analyzePlasticity(mode,rows);
   assert.equal(await p.locator('tbody tr').count(),expected.rows.length);
   for(const format of ['JSON','CSV','ZIP']){
      const [d]=await Promise.all([page.waitForEvent('download'),p.getByRole('button',{name:'Download '+format,exact:true}).click()]);
      const data=await readFile(await d.path());assert(data.length>30);
      if(format==='JSON'){const r=JSON.parse(data.toString());assert.deepEqual(r.rows,expected.rows);assert.equal(r.manifest.origin,'synthetic');assert.equal(r.manifest.sha256.length,64);}
      if(format==='CSV')assert(data.toString().includes(MODES[mode].metric));
      if(format==='ZIP')assert.equal(data.subarray(0,4).toString('hex'),'504b0304');
   }
   console.log(mode,'rows',expected.rows.length,'JSON/CSV/ZIP verified');
 }
 await page.locator('#module-nav a[href="#atlas"]').click();
 assert.equal(await page.locator('.atlas-item').count(),6);
 await page.reload();await page.locator('.atlas-item').first().waitFor();
 assert.equal(await page.locator('.atlas-item').count(),6);
 await page.getByRole('link',{name:'Molecular plasticity',exact:true}).click();
 assert.equal(await page.locator('#plasticity-mode').inputValue(),'molecular');
 assert.equal(await page.locator('#plasticity-analytics tbody tr').count(),1);
 await page.getByRole('button',{name:'RO',exact:true}).click();
 assert.equal(await page.locator('#module-title').textContent(),'Analiza neuroplasticității');
 assert.equal(await page.locator('#plasticity-mode').inputValue(),'molecular');
 assert.equal(await page.locator('#plasticity-analytics tbody tr').count(),1);
 assert.deepEqual(errors,[]);
 console.log('Six independently saved analyses, atlas reload and RO/EN verified; no page errors.');
}finally{await browser.close()}
