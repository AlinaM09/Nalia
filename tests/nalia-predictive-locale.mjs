import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {chromium} from "playwright";
const html=await readFile("nalia-predictive-studio.html","utf8");
const fixture={engine:"NALIA-PREDICTIVE-STUDIO-0.1.0",status:"research_only_internal_evaluation",rdkit:"fixture",records:[
 {id:"m1",properties:{smiles:"CCO",molecular_weight_g_mol:46.069,crippen_logp:-.0014,tpsa_a2:20.23,hbd:1,hba:1,exact_mass_da:46.041864812,rotatable_bonds:0},endpoints:{BBB:{max_tanimoto:.9,inside_operational_domain:true,descriptor_outside_training_range:[],prediction:.625,unit:"uncalibrated_model_score",model_sha256:"fixture",domain_sha256:"fixture"}}},
 {id:"m2",error:"Structură SMILES invalidă."},
 {id:"m3",error:"Invalid SMILES length"}
]};
const browser=await chromium.launch();
const context=await browser.newContext({acceptDownloads:true});
const page=await context.newPage();
const errors=[];page.on("pageerror",e=>errors.push(String(e)));
async function download(id){
 const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#"+id).press("Enter")]).catch(async e=>{throw new Error("Download "+id+" failed; page errors: "+JSON.stringify(errors)+"; button: "+await page.locator("#"+id).evaluate(n=>JSON.stringify({disabled:n.disabled,html:n.outerHTML,handler:String(n.onclick)})),{cause:e})});
 assert.equal(await d.failure(),null);const content=await readFile(await d.path(),"utf8");await page.waitForTimeout(500);return content;
}
try{
 // All responses are synthetic and local. No structure or private model is sent to any external service.
 await context.route("**/*",route=>{
  const u=new URL(route.request().url());
  if(u.origin!=="http://127.0.0.1:8765")return route.abort();
  if(u.pathname==="/")return route.fulfill({contentType:"text/html; charset=utf-8",body:html,headers:{"Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"}});
  if(u.pathname==="/api/status")return route.fulfill({json:{models:["BBB"],status:"research_only"}});
  if(u.pathname==="/api/analyze")return route.fulfill({json:fixture});
  return route.abort();
 });
 await context.addInitScript(()=>{window.print=()=>{}});
 await page.goto("http://127.0.0.1:8765/");
 const switcher=page.locator("#nalia-private-predictive-language");
 await switcher.selectOption("en");
 assert.match(await page.locator("h1").innerText(),/Predictive pharmacology laboratory/);
 await page.locator("#smiles").fill("CCO\ninvalid\ninvalid2");
 await page.waitForFunction(()=>!document.querySelector("#run").disabled);
 await page.locator("#run").click();await page.waitForFunction(()=>!document.querySelector("#json").disabled);
 await page.locator("#pass-file").setInputFiles({name:"synthetic-pass.tsv",mimeType:"text/plain",buffer:Buffer.from("ID\tActivity\tPa\tPi\nm1\tFixture activity\t0.8\t0.1")});
 await page.waitForFunction(()=>!document.querySelector("#pass-export").disabled);
 for(const lang of ["en","ro","en"]){
  const en=lang==="en";await switcher.selectOption(lang);
  assert.equal(await page.locator("html").getAttribute("lang"),lang);
  assert.match(await page.locator("h1").innerText(),en?/Predictive pharmacology laboratory/:/Laboratorul de farmacologie predictivă/);
  const output=await page.locator("#results").innerText();
  assert.match(output,en?/Uncalibrated model score/:/Scor de model necalibrat/);
  assert.match(output,en?/Invalid SMILES structure/:/Structură SMILES invalidă/);
  const report=JSON.parse(await download("json"));
  assert.deepEqual(report.records,fixture.records,"raw prediction, errors and molecular identifiers must not change");
  assert.equal(report.presentation.language,lang);
  assert.match(report.presentation.status_label,en?/Research – internal evaluation/:/Cercetare – evaluare internă/);
  assert.equal(report.presentation.records[0].endpoints.BBB.unit_label,en?"Uncalibrated model score":"Scor de model necalibrat");
  assert.equal(report.presentation.records[1].error_label,en?"Invalid SMILES structure.":"Structură SMILES invalidă.");
  assert.equal(report.presentation.result_labels.MW,en?"Molecular weight (g/mol)":"Masă moleculară (g/mol)");
  const canonical=await download("csv");
  assert.match(canonical,/^"id","smiles","MW",/);
  assert.match(canonical,/"0.625"/);
  const readable=await download("csv-labels");
  assert.match(readable,en?/^"Identifier","SMILES structure","Molecular weight \(g\/mol\)"/:/^"Identificator","Structură SMILES","Masă moleculară \(g\/mol\)"/);
  assert.match(readable,en?/"Error message"/:/"Mesaj de eroare"/);
  assert.match(readable,/"0.625"/);
  assert.match(readable,en?/Uncalibrated model score/:/Scor de model necalibrat/);
  const pass=await download("pass-export");
  assert.match(pass,en?/PASS Online — user-declared import/:/PASS Online — import declarat de utilizator/);
  assert.match(pass,/"Fixture activity","0.8","0.1"/);
  const [reportPage]=await Promise.all([page.waitForEvent("popup"),page.locator("#integrative-print").click()]);
  await reportPage.locator("h1").waitFor();
  assert.match(await reportPage.locator("h1").innerText(),en?/Integrative pharmacological profile/:/Profil farmacologic integrativ/);
  assert.match(await reportPage.locator("body").innerText(),en?/Original PASS · imported results/:/PASS original · rezultate importate/);
  await reportPage.close();
 }
 assert.deepEqual(errors,[]);
 console.log("PASS: private offline RO/EN interface, 12 downloads, three print reports, and immutable predictive records.");
}finally{await browser.close()}
