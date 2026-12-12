import {chromium,webkit} from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {randomBytes,randomUUID} from "node:crypto";
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
const base="http://127.0.0.1:8770",admin=randomBytes(32).toString("base64url");
const cat=JSON.parse(readFileSync("server/professional-catalog-demo.json","utf8"));
const folder=mkdtempSync(join(tmpdir(),"nalia-stage-ci-"));
const keys=join(folder,"artificial-key.json");
writeFileSync(keys,JSON.stringify({schema:"NALIA-PROF-KEY-1",status:"candidate-demo",domains:Object.fromEntries(Object.entries(cat).map(([d,b])=>[d,{instrument:b.instrument,source_blob:b.source_blob,answers:Object.fromEntries(b.items.map(i=>[i.id,"A"]))}]))}),{mode:0o600});
const child=spawn("python",["server/professional-stage/serve.py"],{env:{...process.env,NALIA_STAGE_ADMIN_TOKEN:admin,NALIA_STAGE_KEYS:keys,PGOPTIONS:"-c role=nalia_stage_runtime"},stdio:["ignore","ignore","inherit"]});
let browser;
async function api(path,token,body){
  const res=await fetch(base+"/api/stage/"+path,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+token,...(body===undefined?{}:{Origin:base,"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body)});
  assert.equal(res.status,200,path);
  return res.json();
}
function session(d,a){
  const p={instrument:cat[d].instrument,mode:"demo",session_id:randomUUID(),consent_given:true,consent_version:"NALIA-DEMO-CONSENT-1.0",records:cat[d].items.map(i=>({item_id:i.id,response:a,confidence_pct:75,response_ms:1000}))};
  if(d!=="AMF")p.stimulus_set={BFKT:"BFKT-clinical-common-0.4.1",AML:"AML-laboratory-convergence-0.2",AMG:"AMG-clinical-endocrine-embryology-0.1.1"}[d];
  return p;
}
try{
  let ready=false;
  for(let i=0;i<60;i++){try{ready=(await fetch(base+"/api/stage/status")).ok}catch{}if(ready)break;await new Promise(r=>setTimeout(r,200))}
  assert.ok(ready);
  const engine=process.env.NALIA_BROWSER||"chromium";
  assert(["chromium","webkit"].includes(engine));
  browser=await ({chromium,webkit}[engine]).launch();
  const viewport=engine==="webkit"?{width:390,height:844}:{width:1280,height:900};
  const contexts=await Promise.all(Array.from({length:3},()=>browser.newContext({viewport,acceptDownloads:true})));
  const [context,participantContext,expertContext]=contexts;
  for(const ctx of contexts)await ctx.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());
  const errors=[];
  const dashboard=await context.newPage();dashboard.on("pageerror",e=>errors.push(String(e)));
  await dashboard.goto(base+"/stage/admin");
  await dashboard.locator("#token").fill(admin);
  await dashboard.locator("#login").click();
  await dashboard.getByRole("heading",{name:"Distribuire automată către respondenți"}).waitFor();
  assert.equal(await dashboard.getByLabel("Cod lot existent").count(),0);
  await dashboard.getByRole("heading",{name:"Laborator de validare psihometrică"}).waitFor();
  await dashboard.locator("#psych-run").waitFor();
  await dashboard.locator("#precollection-create").waitFor();
  await dashboard.locator("#precollection-domain").selectOption("AMF");
  await dashboard.locator("#precollection-target").fill("3");
  const prior=new Set((await api("admin/precollection-panels",admin)).panels.map(p=>p.panel));
  await dashboard.locator("#precollection-create").click();
  await dashboard.locator("#precollection-links input").last().waitFor();
  const preLinks=await dashboard.locator("#precollection-links input").evaluateAll(xs=>xs.map(x=>x.value));
  assert.equal(preLinks.length,3);
  const panel=(await api("admin/precollection-panels",admin)).panels.find(x=>!prior.has(x.panel)&&x.domain==="AMF"&&x.target===3&&x.report===null);
  assert(panel);
  const card=dashboard.locator('[data-panel="'+panel.panel+'"]');
  for(const [j,url] of preLinks.entries()){
    const ep=await expertContext.newPage();ep.on("pageerror",e=>errors.push(String(e)));
    await ep.goto(url);
    await ep.locator("#items article").last().waitFor();
    assert.equal(await ep.locator("#items article").count(),10);
    for(const a of await ep.locator("#items article").all()){
      for(const field of await a.locator(".rating-grid select").all())await field.selectOption("4");
      await a.locator("select").last().selectOption("A");
      await a.locator("textarea").nth(0).fill("Synthetic rationale");
      await a.locator("textarea").nth(1).fill("Synthetic source");
    }
    await ep.locator("#confirmed").check();await ep.locator("#export").click();
    await ep.locator("#status").getByText(/Raportul cercetătorului s-a actualizat automat/).waitFor();
    await card.getByText(new RegExp((j+1)+" / 3 evaluatori")).waitFor({timeout:20000});
    if(j<2)assert.match(await card.innerText(),/raport provizoriu/);
    await ep.close();
  }
  assert.match(await card.innerText(),/Panel complet — calcul final automat/);
  assert.match(await card.innerText(),/S-CVI\/Ave 1.000/);
  const full=(await api("admin/precollection-report",admin,{panel:panel.panel}));
  assert(full.panel_complete);assert(full.items.every(i=>i.final_answer===null));
  console.log("PASS automatic independent panel: three browser submissions, provisional/final CVI, no researcher calculation action");

  assert.deepEqual(errors,[]);
  console.log("PASS "+engine+" — isolated PostgreSQL panel, no R dependency");
  // Check real hosted UI anonymously; do not copy credentials or create real records.
  const live=process.env.NALIA_HOSTED_URL;
  if(live){
    assert.equal(new URL(live).origin,"https://nalia-research-synthetic-ah06.onrender.com");
    const external=await browser.newContext({viewport});
    const page=await external.newPage();const liveErrors=[];
    page.on("pageerror",e=>liveErrors.push(String(e)));
    const response=await page.goto(live+"/stage/precollection",{timeout:90000});
    assert.equal(response.status(),200);
    await page.locator("#status").getByText(/Acces individual necesar/).waitFor();
    assert(await page.locator("#export").isDisabled());
    await page.goto(live+"/stage/admin",{timeout:90000});
    assert(await page.locator("#login").isVisible());
    assert.equal(await page.locator("#precollection-auto").count(),0);
    const health=await page.request.get(live+"/healthz",{timeout:90000});
    assert.equal(health.status(),200);assert.equal((await health.json()).real_collection,false);
    const denied=await page.request.get(live+"/api/stage/admin/precollection-panels");
    assert.equal(denied.status(),401);
    assert.deepEqual(liveErrors,[]);
    console.log("PASS "+engine+" — live Render pages and anonymous access boundary");
    await external.close();
  }
}finally{
  await browser?.close();
  child.kill();
  await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)resolve();else child.once("exit",resolve)});
  rmSync(folder,{recursive:true,force:true});
}
