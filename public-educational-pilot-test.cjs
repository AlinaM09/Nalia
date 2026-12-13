/* Run with Node.js: node public-educational-pilot-test.cjs */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'public-educational-pilot-staging.html'),'utf8');
const scripts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(scripts.length,2);
for(const s of scripts)new Function(s);
const {kernel,simulation}=new Function(scripts[0]+';return {kernel,simulation}')();
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,[a,b].join(' != '));
let valid=0,undefinedCases=0;
for(const t of [0,.25,.5,1])for(const p of [0,.3,1])for(const v of [0,.4,1])for(const e of ['none','positive','negative'])for(const s of [0,.5,.9,1])for(const c of [0,.5,.9,1]){
 const a=e==='positive'?s:e==='negative'?1-s:1,b=e==='positive'?1-c:e==='negative'?c:1,d=t*a+(1-t)*b;
 if(d===0){assert.throws(()=>kernel(t,p,v,e,s,c),/probabilitate zero/);undefinedCases++;continue}
 const r=kernel(t,p,v,e,s,c);close(r.posterior,t*a/d);close(r.joint,r.posterior*p);close(r.ivfJoint,r.joint*v);assert.ok(r.posterior>=0&&r.posterior<=1);valid++;
}
for(const v of [-1,1.1,NaN,Infinity]){assert.throws(()=>kernel(v,.3,.4,'none'));assert.throws(()=>kernel(.5,.3,.4,'positive',v,.9))}
assert.throws(()=>kernel(.5,.3,.4,'unknown'));
let mcChecks=0;for(const e of ['none','positive','negative']){
 const r=kernel(.5,.3,.4,e),s=simulation(r);assert.deepEqual(s,simulation(r));
 for(const [k,exp] of [['genotype',r.posterior],['joint',r.joint],['birth',r.ivf],['ivfJoint',r.ivfJoint]]){
 assert.ok(Math.abs(s[k]-exp)<=5*Math.sqrt(exp*(1-exp)/s.n)+1/s.n,k);mcChecks++}
}
assert.equal(valid,1548);assert.equal(undefinedCases,180);assert.equal(mcChecks,12);
assert.ok(!/\bfetch\s*\(|XMLHttpRequest|localStorage|sessionStorage/.test(html));
console.log(JSON.stringify({valid,undefinedCases,mcChecks,syntax:'PASS',staticNetworkStorageCheck:'PASS'},null,2));
