import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const dir=await mkdtemp(join(tmpdir(),'nalia-demo-')),admin='A'.repeat(40),participant='P'.repeat(40);
const server=spawn('python',['server/crs-demo-server.py'],{env:{...process.env,NALIA_DEMO_DB:join(dir,'test.sqlite'),NALIA_ADMIN_TOKEN:admin,NALIA_PARTICIPANT_TOKEN:participant,NALIA_DEMO_PORT:'8766'},stdio:'inherit'});
const url='http://127.0.0.1:8766/';
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(url+'api/status')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch();
 const page=await browser.newPage();
 await page.goto(url+'crs.html');
 await page.locator('#demo').check();await page.getByRole('button',{name:'Începe NALIA Pharma'}).click();
 for(let i=0;i<8;i++){await page.locator('input[name=answer]').first().check();await page.locator('#confidence').selectOption('80');await page.getByRole('button',{name:i===7?'Finalizează':'Continuă',exact:true}).click()}
 await page.getByLabel('Cod de acces DEMO').fill('bad');await page.getByRole('button',{name:'Trimite răspunsurile DEMO'}).click();
 await page.getByRole('status').filter({hasText:'Transmiterea nu a fost confirmată'}).waitFor();
 await page.getByLabel('Cod de acces DEMO').fill(participant);await page.getByRole('button',{name:'Trimite răspunsurile DEMO'}).click();
 await page.getByRole('status').filter({hasText:'Răspunsurile DEMO au fost înregistrate'}).waitFor();
 assert(await page.getByRole('button',{name:'Trimite răspunsurile DEMO'}).isDisabled());
 await page.goto(url+'crs-analysis.html');
 await page.locator('#adminToken').fill(participant);await page.locator('#refresh').click();
 await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Acces respins'));
 await page.locator('#adminToken').fill(admin);await page.locator('#refresh').click();
 await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 1'));
 assert(await page.locator('#wide').isEnabled());assert.equal(await page.locator('#adminToken').inputValue(),'');
 await page.locator('#clear').click();assert(await page.locator('#wide').isDisabled());
 await page.locator('#adminToken').fill(admin);await page.locator('#refresh').click();
 await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 1'));
 assert(await page.locator('#wide').isEnabled());
 await page.getByRole('link',{name:'Etică și protecția datelor'}).click();
 assert.match(await page.locator('main').innerText(),/Colectare reală dezactivată/);
 console.log('PASS: participant submission, distinct researcher access, centralized data, local erasure and ethics page');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>{if(server.exitCode!==null||server.signalCode!==null)r();else server.once('exit',r)});await rm(dir,{recursive:true,force:true})}
