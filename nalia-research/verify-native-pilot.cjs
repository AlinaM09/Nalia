'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
function run(core,pilot,analysis){
 const k=new Function(core.split("\n(function(){\n'use strict';")[0].replace(/^'use strict';\n\(function\(\)\{\n/,'')+'\nreturn {cross,posterior,offspring,pgt,scenarioMC,validate};')();
 const v=k.validate();assert.equal(v.pass,true);assert.equal(v.n,100000);assert.equal(v.checks.length,6);assert.equal(v.report.length,9);
 let checks=0;const ck=(x,msg)=>{assert.ok(x,msg);checks++};const close=(a,b)=>ck(Math.abs(a-b)<1e-10,'numeric agreement');
 const blank=()=>Array.from({length:8},()=>({test:'',status:'',age:null}));
 for(const q of [0,1e-8,.001,.1,.5,.99999999,1])for(const p of k.posterior(blank(),q,null)){close(p.reduce((a,b)=>a+b,0),1);close(p[2],q*q)}
 let r=blank();r[4].test='0';r[5].test='0';r[6].test='1';assert.throws(()=>k.posterior(r,.1,null));checks++;
 for(const age of [null,-1,121,NaN]){r=blank();r[6]={test:'',status:'yes',age};assert.throws(()=>k.posterior(r,.1,[0,.3,.6]));checks++}
 r=blank();r[6]={test:'',status:'yes',age:80};const post=k.posterior(r,.1,[.05,.3,.6])[6],weight=[.81*.05,.18*.3,.01*.6],den=weight.reduce((a,b)=>a+b,0);post.forEach((p,i)=>close(p,weight[i]/den));
 r=blank();r[6]={test:'',status:'no',age:40};const u=k.posterior(r,.1,[.05,.3,.6])[6],w=[.81*(1-.05/8),.18*(1-.3/8),.01*(1-.6/8)],d=w.reduce((a,b)=>a+b,0);u.forEach((p,i)=>close(p,w[i]/d));
 const child=k.offspring([0,1,0],[0,1,0]);child.forEach((p,i)=>close(p,[.25,.5,.25][i]));
 close(k.pgt(child,.99,.99,2).residual,(.01*.25)/(.01*.25+.99*.75));ck(k.pgt([0,1,0],1,1,1).residual===null,'zero denominator');
 const mc=k.scenarioMC(child,[0,.3,.6]);for(let i=0;i<3;i++)ck(Math.abs(mc.genotype[i]-child[i])<=5*Math.sqrt(child[i]*(1-child[i])/mc.n),'MC genotype');for(let i=0;i<5;i++){const p=.3*(mc.ages[i]/80)**3;ck(Math.abs(mc.phenotype[i]-p)<=5*Math.sqrt(p*(1-p)/mc.n),'MC phenotype')}
 const psrc=pilot.match(/<script>\n([\s\S]*?)<\/script>/)[1];new Function(psrc);const aSrc=analysis.match(/<script>\n([\s\S]*?)<\/script>/)[1];new Function(aSrc);ck(!/<iframe\b/i.test(pilot),'no external iframe');
 const defs=psrc.match(/const common=\[[\s\S]*?const fields=\[\.\.\.common,\.\.\.common,\.\.\.calc\]/)[0],skip=psrc.match(/function skipValue\(j\)\{[^\n]*\}/)[0],reconcile=psrc.match(/function reconcile\(\)\{[^\n]*\}/)[0];
 const q=new Function(defs+';let v=Array(23).fill(null),skipped=new Set();'+skip+reconcile+';return {fields,v,skipped,skipValue,reconcile};')();
 for(const base of [0,9]){q.v[base]=3;q.v[base+1]=0;q.v[base+2]=0;q.reconcile();ck(q.skipped.has(base+3),'onset skipped');ck(q.skipped.has(base+4),'relative test skipped');q.v[base+1]=1;q.reconcile();ck(!q.skipped.has(base+3)&&q.v[base+3]===null,'reopen onset');ck(!q.skipped.has(base+4)&&q.v[base+4]===null,'reopen test');q.v[base+6]=6;q.reconcile();ck(q.skipped.has(base+7)&&q.skipped.has(base+8),'molecular skipped');q.v[base+6]=0;q.reconcile();ck(!q.skipped.has(base+7)&&q.v[base+7]===null,'molecular reset')}
 q.v[19]=3;q.reconcile();ck(q.skipped.has(20)&&q.skipped.has(22),'missing reports skip variant and age');q.v[19]=0;q.reconcile();ck(!q.skipped.has(20)&&!q.skipped.has(22),'restored variant and age');
 const aq=new Function(aSrc.split("$('run').onclick=")[0]+';return {validate,aggregate,choices};')();
 const vals=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3];q.v.splice(0,23,...vals);q.skipped.clear();q.reconcile();
 const fixture={version:'native-pilot-1.0.2',sessionId:'a'.repeat(32),synthetic:true,demonstration:false,completed:true,metrics:{durationMs:12000,backNavigations:1,answerChanges:2,missingAttempts:0},answers:q.fields.map((f,i)=>({id:i+1,question:f[0],visited:true,skipped:q.skipped.has(i),value:q.skipped.has(i)?null:q.v[i],answer:q.skipped.has(i)?null:aq.choices(i)[q.v[i]]}))};
 const validated=aq.validate(fixture),agg=aq.aggregate([validated]);ck(agg.complete===1&&agg.medianCompleteMs===12000,'aggregate complete');ck(agg.items.length===23,'aggregate items');ck(agg.items[12].skipped===1&&agg.items[12].applicable===0,'conditional denominator');
 const bad=JSON.parse(JSON.stringify(fixture));bad.answers[12].skipped=false;assert.throws(()=>aq.validate(bad));checks++;
 const partial=JSON.parse(JSON.stringify(fixture));partial.completed=false;partial.sessionId='b'.repeat(32);partial.answers=partial.answers.map((a,i)=>i===0?{...a,value:null,answer:null}:i>0?{...a,visited:false,skipped:false,value:null,answer:null}:a);const agg2=aq.aggregate([aq.validate(partial)]);ck(agg2.partial===1&&agg2.items[0].missing===1&&agg2.items[1].applicable===0,'partial denominator');
 return {seed:20261213,simulations:v.n,parentalCrosses:v.report.length,deterministic:v.checks.length,maxMonteCarloDeviation:v.maxError,additionalChecks:checks};
}
if(require.main===module)console.log(JSON.stringify(run(read('nalia-integrated-genetics.js'),read('nalia-current-pilot.html'),read('nalia-research/native-pilot-analysis.html')),null,2));
module.exports={run};
