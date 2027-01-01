import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {analyzePlasticity} from '../nalia-neuroplasticity.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const v=JSON.parse(await readFile(new URL('./homeostatic-predict-fixture.json',import.meta.url)));
const row={group_id:'synthetic-group',unit_id:'synthetic-unit',condition:'PTX',baseline_counts:v.baseline_counts,stimulation_counts:v.stimulation_counts};
const browser=await chromium.launch({...(process.env.NALIA_CHROMIUM_PATH?{executablePath:process.env.NALIA_CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
const page=await browser.newPage({acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
const url=(process.env.NALIA_TEST_ORIGIN||'http://127.0.0.1:8765')+'/nalia-neuroarchitecture.html?lang=en#recovery';
try{
 await page.goto(url);const p=page.locator('#plasticity-analytics');await p.locator('#plasticity-mode').selectOption('homeostatic_prediction');
 assert.match(await p.locator('.note').first().textContent(),/uncalibrated/);
 await p.locator('#plasticity-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([row]))});
 await p.getByLabel('Data origin').selectOption('synthetic');await p.getByLabel('Source and provenance').fill('Synthetic software test');
 await p.getByRole('checkbox').first().check();
 await p.getByRole('button',{name:'Run neuroplasticity analysis',exact:true}).click();
 await p.locator('.plasticity-status').filter({hasText:'Confirm the MEA/PTX protocol'}).waitFor();
 await p.getByRole('checkbox').nth(1).check();
 await p.getByRole('button',{name:'Run neuroplasticity analysis',exact:true}).click();
 await p.locator('.plasticity-status').filter({hasText:'Analysis computed and saved in atlas'}).waitFor();
 assert.equal(await p.locator('tbody tr').count(),1);
 for(const format of ['JSON','CSV','ZIP']){
  const [d]=await Promise.all([page.waitForEvent('download'),p.getByRole('button',{name:'Download '+format,exact:true}).click()]);
  const data=await readFile(await d.path());assert(data.length>30);
  if(format==='JSON')assert.deepEqual(JSON.parse(data).rows,analyzePlasticity('homeostatic_prediction',[row]).rows);
  if(format==='CSV')assert(data.toString().includes('predicted_log2_final_baseline'));
  if(format==='ZIP')assert.equal(data.subarray(0,4).toString('hex'),'504b0304');
  await page.waitForTimeout(500);
 }
 await page.locator('#module-nav a[href="#atlas"]').click();await page.reload();
 await page.getByRole('link',{name:'MEA homeostatic prediction (Tyssowski)',exact:true}).click();
 assert.equal(await p.locator('#plasticity-mode').inputValue(),'homeostatic_prediction');assert.equal(await p.locator('tbody tr').count(),1);
 await page.getByRole('button',{name:'RO',exact:true}).click();
 assert.match(await p.locator('#plasticity-mode option:checked').textContent(),/Predicția homeostatică MEA/);
 assert.match(await p.locator('th').allTextContents().then(x=>x.join(' ')),/Indice homeostatic estimat HRI/);
 assert.equal(await p.locator('tbody tr').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS: bilingual form, protocol confirmation, model inference, JSON/CSV/ZIP, atlas persistence and reload.');
}finally{await browser.close()}
