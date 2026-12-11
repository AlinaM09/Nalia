import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";

const dir=mkdtempSync(join(tmpdir(),"nalia-prof-ci-"));
const token=()=>randomBytes(32).toString("hex");
const domains=["AMF","BFKT","AML","AMG"], admin=token();
const participants=Object.fromEntries(domains.map(d=>[d,token()]));
const experts=Object.fromEntries(domains.map(d=>[d,{"DEMO-CI":token()}]));
const env={...process.env,NALIA_PROF_DB:join(dir,"test.sqlite"),NALIA_PROF_ADMIN:admin,NALIA_PROF_PARTICIPANTS:JSON.stringify(participants),NALIA_PROF_EXPERTS:JSON.stringify(experts)};
delete env.NALIA_PROF_KEYS;
const child=spawn("python",["server/nalia-professional-demo.py"],{env,stdio:["ignore","ignore","inherit"]});
const base="http://127.0.0.1:8768";
let browser;
async function api(path,d,token,payload){
  const headers={Authorization:"Bearer "+token};
  if(payload!==undefined){headers["Origin"]=base;headers["Content-Type"]="application/json"}
  const r=await fetch(base+"/api/prof/"+path+"?domain="+d,{headers,method:payload===undefined?"GET":"POST",body:payload===undefined?undefined:JSON.stringify(payload)});
  assert.equal(r.status,200,path+" "+d);
  return r.json();
}
try{
  let ready=false;
  for(let i=0;i<60;i++){try{ready=(await fetch(base+"/api/prof/status")).ok}catch{}if(ready)break;await new Promise(r=>setTimeout(r,200))}
  assert.ok(ready,"server not ready");
  browser=await chromium.launch();
  const context=await browser.newContext();
  // This is a functional test. External image availability/rights are tested separately.
  await context.route("**/*",r=>r.request().url().startsWith(base+"/")?r.continue():r.abort());
  for(const d of domains){
    await api("control",d,admin,{phase:"open"});
    const p=await context.newPage(),errors=[];
    p.on("pageerror",e=>errors.push(String(e)));
    await p.goto(base+"/nalia-"+d.toLowerCase()+"-demo.html");
    assert.ok(await p.locator("#start").isDisabled());
    await p.getByText("Centralizare automată locală — exclusiv DEMO",{exact:true}).waitFor();
    await p.locator("#intro input[type=password]").fill(participants[d]);
    await p.locator("#intro input[type=checkbox]").last().check();
    await p.locator("#participation-consent").check();
    await p.locator("#start").click();
    for(let i=0;i<10;i++){
      await p.locator('input[name="answer"][value="A"]').check();
      await p.locator("#next").click();
    }
    await p.getByText(/Sesiune DEMO confirmată/).waitFor({timeout:15000});
    assert.equal((await api("admin",d,admin)).profile.n,1);
    assert.deepEqual(errors,[]);
    await p.close();
    await api("control",d,admin,{phase:"closed"});
    const ep=await context.newPage();ep.on("pageerror",e=>errors.push(String(e)));
    await ep.goto(base+"/nalia-prof-expert-demo.html");
    await ep.locator("#domain").selectOption(d);
    await ep.locator("#token").fill(experts[d]["DEMO-CI"]);
    await ep.locator("#load").click();
    await ep.locator('input[name="EXP01"][value="4"]').waitFor();
    assert.equal(await ep.locator("#content fieldset").count(),5);
    assert.equal(await ep.locator("#content details").count(),10);
    for(let i=1;i<=5;i++)await ep.locator('input[name="EXP0'+i+'"][value="4"]').check();
    await ep.locator('#content input[type="checkbox"]').check();
    await ep.getByRole("button",{name:"Transmite evaluarea DEMO"}).click();
    await ep.getByRole("heading",{name:"Evaluare înregistrată"}).waitFor();
    assert.equal((await api("admin",d,admin)).expert_n,1);
    assert.deepEqual(errors,[]);
    await ep.close();
    console.log("PASS",d,"consent, submission, snapshot, expert ratings");
  }
  const p=await context.newPage();
  await p.goto(base+"/nalia-prof-admin-demo.html");
  await p.locator("#token").fill(admin);
  await p.locator("#load").click();
  await p.getByRole("heading",{name:"AMF · 1 sesiuni complete"}).waitFor();
  await p.getByRole("heading",{name:"Acord profesional · 1 evaluatori"}).waitFor();
  assert.ok(await p.locator("#controls").isVisible());
  console.log("PASS researcher dashboard");
}finally{
  await browser?.close();
  child.kill();
  await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)resolve();else child.once("exit",resolve)});
  rmSync(dir,{recursive:true,force:true});
}
