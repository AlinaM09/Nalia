import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const html=await readFile(root+"nalia-predictive-studio.html");
const server=createServer((req,res)=>{res.setHeader("Content-Type","text/html");res.end(html)});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const port=server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({acceptDownloads:true});
 const prefix="https://cdn.jsdelivr.net/npm/@rdkit/rdkit@2025.3.4-1.0.0/dist/";
 await page.route(prefix+"**",async route=>{
  const name=route.request().url().slice(prefix.length);
  assert.match(name,/^RDKit_minimal\.(js|wasm)$/);
  await route.fulfill({status:200,body:await readFile(root+"node_modules/@rdkit/rdkit/dist/"+name),contentType:name.endsWith(".wasm")?"application/wasm":"application/javascript",headers:{"access-control-allow-origin":"*"}});
 });
 // Use localhost alias to exercise static-host/browser mode, not the Python route.
 await page.goto("http://localhost:"+port);
 await page.waitForFunction(()=>!document.getElementById("run").disabled,{},{timeout:90000}).catch(async e=>{throw Error((await page.locator("#status").innerText())+" / "+(await page.locator("#bundle-status").innerText())+" / "+e.message)});
 await page.locator("#smiles").fill("id\tsmiles\nETH\tCCO\nASP\tCC(=O)Oc1ccccc1C(=O)O\nBAD\tinvalid!\n");
 await page.locator("#run").click();
 await page.waitForFunction(()=>!document.getElementById("json").disabled);
 assert.equal(await page.locator("#results tr").count(),3);
 assert.match(await page.locator("#results tr").first().innerText(),/46\.0690/);
 const downloadPromise=page.waitForEvent("download");
 await page.locator("#json").click();
 const dl=await downloadPromise;
 const payload=JSON.parse(await readFile(await dl.path(),"utf8"));
 assert.equal(payload.status,"molecular_descriptors_only");
 assert.equal(payload.records.length,3);
 assert.equal(payload.records[0].properties.hbd,1);
 assert.ok(Math.abs(payload.records[0].properties.tpsa_a2-20.23)<1e-5);
 assert.equal(Object.keys(payload.records[0].endpoints).length,0);
 assert.ok(payload.records[2].error);
 const csvPromise=page.waitForEvent("download");
 await page.locator("#csv").click();
 const csv=await csvPromise;
 assert.match(await readFile(await csv.path(),"utf8"),/ETH/);
 console.log("Descriptor workflow, per-row error and JSON/CSV downloads PASS");
 console.log("Morgan gate:",await page.locator("#bundle-status").innerText());
 console.log("Public parity probe diagnostics:",JSON.stringify(await page.evaluate(()=>probes.map(([s,b,d])=>{let x=molecular(s,true);return {s,expectedBits:b,actualBits:x.bits,expectedValues:d,actualValues:x.values}}))));
 assert.ok(await page.locator("#bundle").isEnabled(),"Public Morgan parity gate must pass");
 if(await page.locator("#bundle").isEnabled()){
  await page.locator("#bundle").setInputFiles({name:"invalid.json",mimeType:"application/json",buffer:Buffer.from("{}")});
  await page.waitForFunction(()=>!document.getElementById("run").disabled);
  assert.match(await page.locator("#bundle-status").innerText(),/incompatibil/);
 }
 if(process.env.NALIA_PRIVATE_BUNDLE){
  const pack=JSON.parse(await readFile(process.env.NALIA_PRIVATE_BUNDLE,"utf8"));
  await page.locator("#bundle").setInputFiles(process.env.NALIA_PRIVATE_BUNDLE);
  await page.waitForFunction(()=>!document.getElementById("run").disabled,{},{timeout:180000});
  const status=await page.locator("#bundle-status").innerText();
  assert.ok(status.startsWith("Pachet privat activ:"),"Private bundle failed: "+status);
  const p=pack.probes.find(p=>p.expected.inside_operational_domain), q=pack.probes.find(p=>!p.expected.inside_operational_domain);
  await page.locator("#smiles").fill("id\tsmiles\nIN\t"+p.smiles+"\nOUT\t"+q.smiles);
  await page.locator("#run").click();await page.waitForFunction(()=>!document.getElementById("json").disabled);
  const promise=page.waitForEvent("download");await page.locator("#json").click();const dl=await promise;
  const payload=JSON.parse(await readFile(await dl.path(),"utf8"));
  assert.equal(payload.status,"research_only_private_bundle_internal_evaluation");
  const actual=payload.records[0].endpoints[pack.endpoint],out=payload.records[1].endpoints[pack.endpoint];
  assert.ok(Math.abs(actual.prediction-p.expected.prediction)<1e-8,"Prediction parity");assert.equal(out.prediction,null);assert.equal(actual.model_sha256,p.expected.model_sha256);assert.equal(actual.domain_sha256,p.expected.domain_sha256);
  console.log("Frozen "+pack.endpoint+" bundle, in/out domain suppression and prediction export PASS");
 }
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
