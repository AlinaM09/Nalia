'use strict';
// Canonical family-pilot V14: test the actual browser scripts, not the retired questionnaire.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('nalia-family-pilot.html'),index=read('index.html'),redirect=read('nalia-current-pilot.html');
assert.match(html,/href="\.\/index\.html"/);
assert.match(html,/connect-src 'none'/);
assert.doesNotMatch(html,/<iframe\b/i);
assert.match(index,/location\.assign\('nalia-family-pilot\.html\?v=/);
assert.match(redirect,/url=\.\/nalia-family-pilot\.html\?v=/i);
const elements=new Map();
const ctx=vm.createContext({document:{getElementById:id=>{if(!elements.has(id))elements.set(id,{});return elements.get(id)},querySelector:()=>({})},addEventListener:()=>{}});
const scripts=['credits.js','model.js','math.js','report.js','pilot.js'];
for(const name of scripts){
 const rel='assets/nalia-family-pilot/'+name;
 assert.ok(html.includes('src="'+rel+'"'),rel+' missing from canonical page');
 let source=read(rel);
 new vm.Script(source,{filename:rel}); // parse unchanged production JS
 if(name==='pilot.js'){assert.match(source,/\nshow\(0\)\s*$/);source=source.replace(/\nshow\(0\)\s*$/,'');}
 vm.runInContext(source,ctx,{filename:rel});
}
const run=code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',ctx));
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<=tol,a+' != '+b);
assert.equal(run('fields.length'),23);
assert.deepEqual(run('steps.flat().sort((a,b)=>a-b)'),Array.from({length:23},(_,i)=>i));
const demo=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3];
const d=JSON.stringify(demo);
assert.equal(run('model('+d+').prob'),50);
const rec=[...demo];rec[7]=rec[16]=1;rec[8]=rec[17]=0;rec[20]=2;assert.equal(run('model('+JSON.stringify(rec)+').prob'),25);
const missing=[...demo];missing[19]=3;assert.equal(run('model('+JSON.stringify(missing)+').prob??null'),null);
assert.equal(run('skipValue(12,'+d+')'),6);
assert.equal(run('skipValue(13,'+d+')'),5);
const ev=run('publicEvidence('+d+',model('+d+'))');assert.equal(ev.mode,'molecular');close(ev.values[4].projection,27.89);
assert.deepEqual(ev.values.map(x=>x.age),[40,50,60,70,80]);
assert.deepEqual(ev.values[4].carrierCI,[43.61,54.32]);assert.deepEqual(ev.values[4].noncarrierCI,[6.45,7.24]);
[.30,1.39,4.805,13.02,27.89].forEach((p,i)=>close(ev.values[i].projection,p));
assert.match(run('publicEvidenceHTML(publicEvidence('+d+',model('+d+')))'),/Estimarea clinică individuală a descendentului nu este disponibilă/);
for(let i=0;i<5;i++){
 const c=[...demo];c[22]=i;const arg=JSON.stringify(c);
 const evAge=run('publicEvidence('+arg+',model('+arg+'))');
 assert.equal(evAge.selectedIndex,i);
 const h=run('publicEvidenceHTML(publicEvidence('+arg+',model('+arg+')))');
 assert.match(h,new RegExp('Proiecție de cohortă până la '+(40+10*i)+' de ani'));
 assert.ok(h.includes('<div class="value">'+run('numb('+evAge.values[i].projection+')')+'%</div>'));
}
const only=[...demo];only[22]=5;const onlyArg=JSON.stringify(only);
assert.doesNotMatch(run('publicEvidenceHTML(publicEvidence('+onlyArg+',model('+onlyArg+')))'),/public-curve|27,89%|class="value"/);
const noAge=[...demo];noAge[22]=7;const noAgeArg=JSON.stringify(noAge);
assert.equal(run('publicEvidence('+noAgeArg+',model('+noAgeArg+')).selectedIndex'),null);
assert.doesNotMatch(run('publicEvidenceHTML(publicEvidence('+noAgeArg+',model('+noAgeArg+')))'),/class="value"/);
const omitted=[...demo];omitted[4]=7;omitted[5]=5;assert.equal(run('model('+JSON.stringify(omitted)+').prob'),50);
const invalid=[...demo];invalid[5]=6;assert.equal(run('model('+JSON.stringify(invalid)+').prob??null'),null);
const ambiguousDonors=[...demo];ambiguousDonors[18]=3;assert.equal(run('model('+JSON.stringify(ambiguousDonors)+').prob??null'),null);
const parent=[...demo];parent[0]=0;parent[6]=6;parent[19]=3;parent[20]=4;
assert.equal(run('publicEvidence('+JSON.stringify(parent)+',model('+JSON.stringify(parent)+')).mode'),'parent-reference');
const two=[...parent];two[9]=0;assert.equal(run('publicEvidence('+JSON.stringify(two)+',model('+JSON.stringify(two)+')).mode'),'context-only');
const selected=[...demo];selected[21]=1;assert.notEqual(run('publicEvidence('+JSON.stringify(selected)+',model('+JSON.stringify(selected)+')).mode'),'molecular');
const donors=[...demo];donors[18]=3;assert.notEqual(run('publicEvidence('+JSON.stringify(donors)+',model('+JSON.stringify(donors)+')).mode'),'molecular');
const unknownCase=[4,6,4,7,6,5,7,8,5,4,6,4,7,6,5,7,8,5,4,4,6,4,5];
assert.equal(run('eligiblePair('+JSON.stringify(unknownCase)+')'),false);
assert.equal(run('model('+JSON.stringify(unknownCase)+').prob??null'),null);
assert.equal(run('skipValue(7,'+JSON.stringify(unknownCase)+')'),8);
assert.equal(run('skipValue(20,'+JSON.stringify(unknownCase)+')'),6);
assert.deepEqual(run('predictiveCross([0,1,0],[0,1,0])'),[.25,.5,.25]);
assert.deepEqual(run('predictiveCross([1,0,0],[0,1,0])'),[.5,.5,0]);
close(run('conditionalNegative(.5,.99,.99)'),.01);
assert.equal(run('conditionalNegative(1,1,1)'),null);
const args='[0,1,0],[0,1,0],100000,20261213';
const mc=run('naliaMC('+args+')');
assert.deepEqual(mc,run('naliaMC('+args+')'));
assert.equal(mc.counts.reduce((a,b)=>a+b,0),100000);
[.25,.5,.25].forEach((p,i)=>close(mc.p[i],p,5*Math.sqrt(p*(1-p)/mc.n)));
assert.deepEqual(run('pgtUpdate([.25,.5,.25],[[1,0,0],[0,1,0],[0,0,1]],1).posterior'),[0,1,0]);
assert.equal(run('pgtUpdate([1,0,0],[[1,0,0],[0,1,0],[0,0,1]],1).posterior'),null);
const cal=run('calibrationMetrics([{p:.2,y:0},{p:.8,y:1}])');close(cal.brier,.04);close(cal.auc,1);close(cal.expected,.5);close(cal.observed,.5);
assert.equal(run('calibrationMetrics([{p:.5,y:1}]).auc'),null);
assert.throws(()=>vm.runInContext('calibrationMetrics([{p:1.1,y:0}])',ctx));
console.log('PASS canonical V14 route, scripts, 23 items, conditional skips, Mendelian scenarios, PGT-M, Monte Carlo reproducibility and calibration reference checks.');
