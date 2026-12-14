import {chromium} from "playwright";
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
  if(d!=="AMF")p.stimulus_set={BFKT:"BFKT-clinical-common-0.4.1",AML:"AML-laboratory-convergence-0.2.2-visual",AMG:"AMG-clinical-endocrine-embryology-0.1.1"}[d];
  return p;
}
try{
  let ready=false;
  for(let i=0;i<60;i++){try{ready=(await fetch(base+"/api/stage/status")).ok}catch{}if(ready)break;await new Promise(r=>setTimeout(r,200))}
  assert.ok(ready);
  browser=await chromium.launch();
  const contexts=await Promise.all([browser.newContext(),browser.newContext(),browser.newContext()]);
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
  await dashboard.locator("#precollection-create").click();
  await dashboard.locator("#precollection-links input").last().waitFor();
  const preLinks=await dashboard.locator("#precollection-links input").evaluateAll(xs=>xs.map(x=>x.value));
  assert.equal(preLinks.length,3);
  const panel=(await api("admin/precollection-panels",admin)).panels.find(x=>x.domain==="AMF"&&x.target===3&&x.report===null);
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

  const cap=await api("admin/psychometrics",admin);
  assert.equal(cap.bootstrap,true);assert.equal(cap.cvi,true);
  const lab=dashboard.locator("#psychometric-lab");
  const ids=cat.AMF.items.map(i=>i.id);
  const matrix=[ids.join(","),...Array.from({length:20},(_,i)=>ids.map((_,j)=>String((i>> (j%4))&1)).join(","))].join("\n");
  await dashboard.locator("#psych-file").setInputFiles({name:"synthetic-matrix.csv",mimeType:"text/csv",buffer:Buffer.from(matrix)});
  await dashboard.locator("#psych-independent").check();
  await dashboard.locator("#psych-synthetic").check();
  await dashboard.locator("#psych-run").click();
  await dashboard.locator("#psych-result").getByText(/2000 replicări/).waitFor();
  const [precisionDownload]=await Promise.all([dashboard.waitForEvent("download"),lab.getByRole("button",{name:"Export raport psihometric JSON"}).click()]);
  const precision=JSON.parse(readFileSync(await precisionDownload.path(),"utf8"));
  assert.equal(precision.result.bootstrap.n,20);
  assert.equal(precision.result.bootstrap.replicates,2000);
  await dashboard.locator("#psych-method").selectOption("cvi");
  const header="specializare,versiune,source_blob,item_id,cod_evaluator,relevanta_1_4,claritate_1_4,corectitudine_1_4,adecvare_vizuala_1_4,observatii";
  const reviews=[1,2,3].map(j=>({name:"synthetic-review-"+j+".csv",mimeType:"text/csv",buffer:Buffer.from("\uFEFF"+[header,...ids.map(id=>["AMF",cat.AMF.instrument,cat.AMF.source_blob,id,"DEMO"+j,4,4,4,4,""].join(","))].join("\n"))}));
  await dashboard.locator("#psych-file").setInputFiles(reviews);
  await dashboard.locator("#psych-run").click();
  await dashboard.locator("#psych-result").getByText(/S-CVI\/Ave 1/).waitFor();
  assert.equal(await dashboard.locator("#psych-result table tr").count(),41);
  await dashboard.locator("#psych-method").selectOption("efa");
  if(cap.rscript_available){
    await dashboard.locator("#psych-file").setInputFiles({name:"small.csv",mimeType:"text/csv",buffer:Buffer.from(matrix)});
    await dashboard.locator("#psych-run").click();
    await dashboard.locator("#psych-result").getByText(/screening_rejected/).waitFor();
  }else assert.equal(await dashboard.locator("#psych-run").isDisabled(),true);
  await dashboard.locator("#psych-method").selectOption("cfa");
  assert.equal(await dashboard.locator("#psych-confirmation").isVisible(),true);
  if(cap.rscript_available){
    function synthetic(seed){
      let state=seed>>>0;
      const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return (state+.5)/4294967296};
      const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random());
      return [ids.join(","),...Array.from({length:180},()=>{const z=normal();return ids.map(()=>Number(.8*z+normal()>.1)).join(",")})].join("\n");
    }
    await dashboard.locator("#psych-method").selectOption("efa");
    await dashboard.locator("#psych-file").setInputFiles({name:"synthetic-exploration.csv",mimeType:"text/csv",buffer:Buffer.from(synthetic(20261212))});
    await dashboard.locator("#psych-run").click();
    await dashboard.locator("#psych-result").getByText(/computed_exploratory/).waitFor({timeout:60000});
    const [efaDl]=await Promise.all([dashboard.waitForEvent("download"),lab.getByRole("button",{name:"Export raport psihometric JSON"}).click()]);
    const efa=JSON.parse(readFileSync(await efaDl.path(),"utf8"));
    assert.equal(efa.result.n,180);assert.equal(efa.result.requested_factors,1);assert.equal(efa.result.items.length,10);
    await dashboard.locator("#psych-method").selectOption("cfa");
    await dashboard.locator("#psych-file").setInputFiles({name:"synthetic-independent-confirmation.csv",mimeType:"text/csv",buffer:Buffer.from(synthetic(20261213))});
    await dashboard.locator("#psych-model").fill("F =~ "+ids.join(" + "));
    await dashboard.locator("#psych-confirmation").check();
    await dashboard.locator("#psych-run").click();
    await dashboard.locator("#psych-result").getByText(/computed_conditional_confirmation/).waitFor({timeout:60000});
    const [cfaDl]=await Promise.all([dashboard.waitForEvent("download"),lab.getByRole("button",{name:"Export raport psihometric JSON"}).click()]);
    const cfa=JSON.parse(readFileSync(await cfaDl.path(),"utf8"));
    assert.equal(cfa.result.n,180);assert.ok(Number.isFinite(cfa.result.fit["cfi.scaled"]));assert.ok(cfa.result.parameters.length>0);
    console.log("PASS actual EFA and CFA from private browser, separate synthetic samples");
  }
  console.log("PASS private psychometric lab: bootstrap, CVI, export, EFA readiness, CFA confirmation");

  for(const d of Object.keys(cat)){
    const before=(await api("admin/cohorts",admin)).cohorts;
    const card=dashboard.locator('[data-domain="'+d+'"]');
    const fresh=card.getByRole("button",{name:"Lot nou",exact:true});
    if(await fresh.isVisible()){
      dashboard.once("dialog",dialog=>dialog.accept());
      await fresh.click();
    }else{
      await card.getByRole("button",{name:"Creează și generează linkul",exact:true}).click();
    }
    const shared=card.getByLabel("Link "+d);
    await shared.waitFor({state:"visible"});
    const created=(await api("admin/cohorts",admin)).cohorts.filter(v=>!before.some(x=>x.cohort===v.cohort));
    assert.equal(created.length,1);assert.equal(created[0].domain,d);assert.equal(created[0].phase,"open");
    const cohort=created[0].cohort;
    const firstLink=await shared.inputValue();
    await card.getByRole("button",{name:"Generează linkul",exact:true}).click();
    await card.getByRole("button",{name:"Generează linkul",exact:true}).waitFor({state:"visible"});
    assert.equal(await shared.inputValue(),firstLink);
    assert.equal((await api("admin/cohorts",admin)).cohorts.length,before.length+1);
    for(let i=0;i<9;i++){
      const {token}=await api("admin/invite",admin,{cohort,hours:24});
      await api("participant/submit",token,{cohort,payload:session(d,i<4?"A":"B")});
    }
    await dashboard.getByRole("heading",{name:d+" · 9 sesiuni complete"}).waitFor();
    await card.getByRole("button",{name:"Generează linkul",exact:true}).click();
    await shared.waitFor({state:"visible"});
    const url=await shared.inputValue();assert.ok(url.startsWith(base+"/nalia-"+d.toLowerCase()+"-demo.html#lot="+cohort));
    const p=await participantContext.newPage();p.on("pageerror",e=>errors.push(String(e)));
    await p.goto(url);
    assert.ok(await p.locator("#start").isDisabled());
    await p.getByText("Centralizare PostgreSQL — exclusiv test sintetic",{exact:true}).waitFor();
    assert.equal(await p.getByLabel("Cod lot DEMO").isVisible(),false);
    assert.equal(await p.getByLabel("Token individual DEMO").isVisible(),false);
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
    const ep=await expertContext.newPage();ep.on("pageerror",e=>errors.push(String(e)));
    await ep.goto(base+"/stage/expert");
    await ep.locator("#token").fill(expert);await ep.locator("#login").click();
    await ep.locator('input[name="EXP01"][value="4"]').waitFor();
    assert.equal(await ep.locator("#work fieldset").count(),5);
    assert.equal(await ep.locator("#work .original-stimuli").count(),10);assert.ok(await ep.locator("#work .zoomable").count()>0);
    for(let i=1;i<=5;i++){for(const suffix of ["","_scientific_accuracy","_visual_relevance"])await ep.locator('input[name="EXP0'+i+suffix+'"][value="4"]').check();await ep.locator('textarea[name="EXP0'+i+'_notes"]').fill("Observație sintetică "+i);}
    await ep.locator('#work input[type="checkbox"]').check();
    await ep.getByRole("button",{name:"Transmite evaluarea DEMO"}).click();
    await ep.getByRole("heading",{name:"Evaluare înregistrată"}).waitFor();
    await dashboard.getByRole("heading",{name:"Evaluatori: 1",exact:true}).waitFor();
    await dashboard.getByRole("heading",{name:"Psihometrie exploratorie — barem candidat"}).waitFor();
    await card.getByRole("button",{name:"Vezi rezultate",exact:true}).click();
    for(const [name,extension] of [["Export raport JSON","json"],["Export tabele CSV","csv"]]){
      const [download]=await Promise.all([dashboard.waitForEvent("download"),dashboard.getByRole("button",{name,exact:true}).click()]);
      assert.ok(download.suggestedFilename().endsWith("."+extension));
      const data=readFileSync(await download.path(),"utf8");
      if(extension==="json"){const report=JSON.parse(data);assert.equal(report.profile.n,10);assert.equal(report.expert_n,1);assert.equal(report.visual_assessment.length,10);assert.equal(report.visual_assessment[0].median,4);assert.equal(report.expert_notes.length,5);assert.equal(report.candidate_scoring.score_mean,5);assert.ok(Math.abs(report.candidate_scoring.kr20_exploratory-1)<1e-10);assert.equal(report.cohort,cohort);assert.equal(report.phase,"closed");}else{assert.ok(data.includes("kr20_exploratory"));assert.ok(data.includes("favorable_pct"));assert.ok(data.includes("scientific_accuracy"));assert.ok(data.includes("visual_relevance"));assert.ok(data.includes("Observație sintetică"));assert.ok(data.includes(cohort));}
      assert.ok(!data.includes(admin)&&!data.includes(expert));
    }
    if(d==="AMF"){
      await dashboard.locator("#psych-method").selectOption("bootstrap");await dashboard.locator("#psych-source").selectOption("cohort");
      await dashboard.locator("#psych-run").click();
      await dashboard.locator("#psych-result").getByText(/2000 replicări/).waitFor();
      const [dl]=await Promise.all([dashboard.waitForEvent("download"),lab.getByRole("button",{name:"Export raport psihometric JSON"}).click()]);
      const r=JSON.parse(readFileSync(await dl.path(),"utf8"));assert.equal(r.provenance.source,"closed_synthetic_cohort");assert.equal(r.provenance.cohort,cohort);assert.equal(r.result.bootstrap.n,10);
      await dashboard.locator("#psych-source").selectOption("upload");
    }
    assert.equal(await ep.locator("#psychometric-lab").count(),0);
    await ep.close();
    console.log("PASS",d,"browser submission -> PostgreSQL -> dashboard automatic update -> expert -> dashboard");
  }
  assert.deepEqual(errors,[]);
}finally{
  await browser?.close();
  child.kill();
  await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)resolve();else child.once("exit",resolve)});
  rmSync(folder,{recursive:true,force:true});
}
