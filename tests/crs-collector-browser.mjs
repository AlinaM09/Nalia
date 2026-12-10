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
 // Independent phone-sized browser contexts, same collector, simultaneous submissions.
 const phones=await Promise.all(Array.from({length:12},(_,i)=>browser.newContext({viewport:{width:i%2?390:360,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})));
 try{
  const pages=await Promise.all(phones.map(c=>c.newPage()));
  await Promise.all(pages.map(async(p,i)=>{
   await p.goto(url+'crs.html');
   await p.locator('#demo').check();await p.getByRole('button',{name:i%2?'Începe NALIA Embryo':'Începe NALIA Pharma'}).click();
   for(let j=0;j<8;j++){await p.locator('input[name=answer]').nth((i+j)%4).check();await p.locator('#confidence').selectOption(String((j%11)*10));await p.getByRole('button',{name:j===7?'Finalizează':'Continuă',exact:true}).click()}
   await p.getByLabel('Cod de acces DEMO').fill(participant);
  }));
  await Promise.all(pages.map(p=>p.getByRole('button',{name:'Trimite răspunsurile DEMO'}).click()));
  await Promise.all(pages.map(p=>p.getByRole('status').filter({hasText:'Răspunsurile DEMO au fost înregistrate'}).waitFor()));
  const saved=await (await fetch(url+'api/sessions',{headers:{Authorization:'Bearer '+admin}})).json();
  assert.equal(saved.sessions.length,13);assert.equal(new Set(saved.sessions.map(s=>s.id)).size,13);assert.equal(saved.conflicts,0);
  assert.equal(saved.sessions.filter(s=>s.track==='pharma').length,7);assert.equal(saved.sessions.filter(s=>s.track==='embryo').length,6);
  assert.equal(saved.sessions.reduce((n,s)=>n+s.records.length,0),104);
  await page.goto(url+'crs-analysis.html');await page.locator('#adminToken').fill(admin);await page.locator('#refresh').click();
  await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Sesiuni valide: 13'));
  console.log('PASS: 12 simultaneous mobile-sized independent sessions; 13 stored sessions, 104 item rows, no duplicates or losses');
 }finally{await Promise.all(phones.map(c=>c.close()))}
 console.log('PASS: participant submission, distinct researcher access, centralized data, local erasure and ethics page');
}finally{if(browser)await browser.close();server.kill();await new Promise(r=>{if(server.exitCode!==null||server.signalCode!==null)r();else server.once('exit',r)});await rm(dir,{recursive:true,force:true})}
