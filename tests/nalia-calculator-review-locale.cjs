'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
function boot(name){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/form-action 'none'/);
 const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
 const elements=new Map(),context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,{});return elements.get(id)}}});
 vm.runInContext(script,context);
 return code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',context));
}
const ro=boot('nalia-calculator-expert-review.html'),en=boot('nalia-calculator-expert-review-en.html');
assert.deepEqual(ro('cases.map(c=>c[0])'),en('cases.map(c=>c[0])'));
assert.equal(en('cases.length'),12);
assert.deepEqual(ro('dims'),en('dims'));
assert.equal(ro('version'),en('version'));
const review={version:'EVAL-1.0',code:'TEST-SYNTHETIC',specialty:'Neurologie',cases:ro('cases.map(c=>c[0])').map(id=>({id,answer:'synthetic check',why:'synthetic check',ratings:{corectitudine:4,claritate:3,relevanta:2,incertitudine:1}}))};
const arg=JSON.stringify([review]);
assert.deepEqual(ro('summarize('+arg+')'),en('summarize('+arg+')'));
for(const run of [ro,en])assert.throws(()=>run('summarize('+JSON.stringify([review,review])+')'));
console.log('PASS: 12 case IDs, four criteria, same version, equivalent local aggregation and duplicate rejection in RO and EN.');
