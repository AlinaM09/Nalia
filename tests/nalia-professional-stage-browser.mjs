import {chromium} from "playwright";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {randomBytes,randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
const base="http://127.0.0.1:8770",admin=randomBytes(32).toString("base64url");
const cat=JSON.parse(readFileSync("server/professional-catalog-demo.json","utf8"));
const child=spawn("python",["server/professional-stage/serve.py"],{env:{...process.env,NALIA_STAGE_ADMIN_TOKEN:admin},stdio:["ignore","ignore","inherit"]});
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
  browser=await chromium.launch();
  const context=await browser.newContext();
  await context.route("**/*",route=>route.request().url().startsWith(base+"/")?route.continue():route.abort());
  const errors=[];
  const dashboard=await context.newPage();dashboard.on("pageerror",e=>errors.push(String(e)));
  await dashboard.goto(base+"/stage/admin");
  await dashboard.locator("#token").fill(admin);
  await dashboard.locator("#login").click();
  for(const d of Object.keys(cat)){
    const {cohort}=await api("admin/create",admin,{domain:d});
    await api("admin/control",admin,{cohort,phase:"open"});
    for(let i=0;i<9;i++){
      const {token}=await api("admin/invite",admin,{cohort,hours:24});
      await api("participant/submit",token,{cohort,payload:session(d,i<4?"A":"B")});
    }
    await dashboard.getByLabel("Cod lot existent").fill(cohort);
    await dashboard.getByRole("button",{name:"Încarcă lot",exact:true}).click();
    await dashboard.getByRole("heading",{name:d+" · 9 sesiuni complete"}).waitFor();
    const {token}=await api("admin/invite",admin,{cohort,hours:24});
    const p=await context.newPage();p.on("pageerror",e=>errors.push(String(e)));
    await p.goto(base+"/nalia-"+d.toLowerCase()+"-demo.html");
    assert.ok(await p.locator("#start").isDisabled());
    await p.getByText("Centralizare PostgreSQL — exclusiv test sintetic",{exact:true}).waitFor();
    await p.getByLabel("Cod lot DEMO").fill(cohort);
    await p.getByLabel("Token individual DEMO").fill(token);
    await p.getByLabel("Confirm transmiterea automată a sesiunii sintetice.").check();
    await p.locator("#participation-consent").check();
    await p.locator("#start").click();
    for(let j=0;j<10;j++){await p.locator('input[name="answer"][value="A"]').check();await p.locator("#next").click()}
    await p.getByText("Sesiune DEMO confirmată în PostgreSQL.",{exact:true}).waitFor();
    // Dashboard must update by polling; no researcher interaction after submission.
    await dashboard.getByRole("heading",{name:d+" · 10 sesiuni complete"}).waitFor();
    await p.close();
    await api("admin/control",admin,{cohort,phase:"closed"});
    await api("admin/release",admin,{cohort,minimum_n:10,minimum_cell:5});
    const {token:expert}=await api("admin/assign",admin,{cohort,code:"DEMO-BROWSER",hours:24});
    const ep=await context.newPage();ep.on("pageerror",e=>errors.push(String(e)));
    await ep.goto(base+"/stage/expert");
    await ep.locator("#token").fill(expert);await ep.locator("#login").click();
    await ep.locator('input[name="EXP01"][value="4"]').waitFor();
    assert.equal(await ep.locator("#work fieldset").count(),5);
    assert.equal(await ep.locator("#work details").count(),10);
    for(let i=1;i<=5;i++)await ep.locator('input[name="EXP0'+i+'"][value="4"]').check();
    await ep.locator('#work input[type="checkbox"]').check();
    await ep.getByRole("button",{name:"Transmite evaluarea DEMO"}).click();
    await ep.getByRole("heading",{name:"Evaluare înregistrată"}).waitFor();
    await dashboard.getByRole("heading",{name:"Evaluatori: 1",exact:true}).waitFor();
    await ep.close();
    console.log("PASS",d,"browser submission -> PostgreSQL -> dashboard automatic update -> expert -> dashboard");
  }
  assert.deepEqual(errors,[]);
}finally{
  await browser?.close();
  child.kill();
  await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)resolve();else child.once("exit",resolve)});
}
