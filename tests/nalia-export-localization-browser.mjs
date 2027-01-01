import {chromium} from "playwright";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const base=process.env.NALIA_AUDIT_URL||"http://127.0.0.1:8765/";
const browser=await chromium.launch(process.env.NALIA_CHROMIUM_PATH?{executablePath:process.env.NALIA_CHROMIUM_PATH,args:["--no-sandbox"]}:{});
const data="id,group,G1,G2\ns1,C,1,1\ns2,C,2,2\ns3,C,3,3\ns4,D,4,1\ns5,D,5,2\ns6,D,6,3";
const file={name:"synthetic.csv",mimeType:"text/csv",buffer:Buffer.from(data)};
async function download(p,id){
 const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#"+id).click()]);
 assert.equal(await d.failure(),null);
 return readFile(await d.path(),"utf8");
}
async function locale(p,lang){
 await p.evaluate(l=>window.NaliaLocale.setLocale(l),lang);
 await p.waitForFunction(l=>window.NaliaLocale.getPreference()===l,lang);
}
try{
 const bio=await browser.newPage({acceptDownloads:true});
 await bio.goto(base+"nalia-bio-data.html?lang=en");
 await bio.waitForFunction(()=>window.NaliaLocale?.ready);
 await bio.locator("#file").setInputFiles(file);
 await bio.locator("#load").click();
 await bio.waitForFunction(()=>!document.querySelector("#run").disabled);
 await bio.locator("#id").selectOption("id");await bio.locator("#group").selectOption("group");
 await bio.locator("#control").fill("C");await bio.locator("#case").fill("D");
 await bio.locator("#genes").selectOption(["G1","G2"]);await bio.locator("#run").click();
 let values=null,canonicalCsv=null;
 for(const lang of ["en","ro"]){
  await locale(bio,lang);
  assert.match(await bio.locator("#csv-labels").innerText(),lang==="en"?/translated headers/:/antet tradus/);
  const json=JSON.parse(await download(bio,"json"));assert.equal(json.presentation.language,lang);
  if(values)assert.deepEqual(json.rows,values);else values=json.rows;
  const canonical=await download(bio,"csv");if(canonicalCsv)assert.equal(canonical,canonicalCsv);else canonicalCsv=canonical;
  assert.match(await download(bio,"csv-labels"),lang==="en"?/^"Gene",/:/^"Genă",/);
  assert.match(await download(bio,"html"),lang==="en"?/Statistical interpretation/:/Interpretare statistică/);
  assert.match(await download(bio,"svg"),lang==="en"?/Differential expression/:/Expresie diferențială/);
 }
 await bio.close();
 const p=await browser.newPage({acceptDownloads:true});
 await p.goto(base+"nalia-research-data.html?lang=en");await p.waitForFunction(()=>window.NaliaLocale?.ready);
 await p.locator("#file").setInputFiles(file);await p.locator("#load").click();
 await p.waitForFunction(()=>!document.querySelector("#run").disabled);
 await p.locator("#method").selectOption("welch");await p.locator("#a").selectOption("G1");await p.locator("#b").selectOption("group");await p.locator("#run").click();
 let metrics=null;
 for(const lang of ["en","ro"]){
  await locale(p,lang);
  const json=JSON.parse(await download(p,"export"));assert.equal(json.presentation.language,lang);
  if(metrics)assert.deepEqual(json.metrics,metrics);else metrics=json.metrics;
  assert.match(await download(p,"exportcsv"),lang==="en"?/indicator_en/:/indicator_ro/);
  assert.match(await download(p,"exporthtml"),lang==="en"?/Statistical interpretation/:/Interpretare statistică/);
  assert.match(await download(p,"exportsvg"),lang==="en"?/Difference in means/:/Diferența mediilor/);
 }
 await p.close();console.log("RO/EN export locale, 18 downloads and unchanged biomedical/statistical result values verified");
}finally{await browser.close()}
