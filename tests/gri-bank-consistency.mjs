import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const parse=(s,re)=>JSON.parse(s.match(re)[1]);
const forms=parse(read('nalia-rdgpa-v1.js'),/const griForms=(\{[\s\S]*?\});/);
const pilot=parse(read('gri-pilot.html'),/bank=(\{[\s\S]*?\});/);
const review=parse(read('gri-expert-review.html'),/bank=(\[[\s\S]*?\]),criteria=/);
assert.deepEqual(forms,pilot,'Main and pilot banks diverge');
for(const [f,items] of Object.entries(forms)){
  assert.equal(items.length,7);
  for(const [i,[ro,en,options,key,domain]] of items.entries()){
    assert.equal(options.length,4);assert.equal(new Set(options).size,4);assert.ok(key>=0&&key<4);
    assert.deepEqual(review.find(x=>x.id===f+(i+1)),{id:f+(i+1),domain,ro,en,options,key:key+1});
  }
}
assert.deepEqual(new Set(forms.A[4][2]),new Set(forms.B[4][2]),'VUS distractor concepts differ');
for(const f of ['A','B']){
 const item=forms[f][6], match=item[0].match(/este (\d+)%, iar dintre purtători (\d+)%/);
 assert.equal(match[1],'50');const p=Number(match[1]),q=Number(match[2]);
 assert.equal(item[2][item[3]],p*q/100+'%');
 assert.deepEqual(new Set(item[2]),new Set([q+'%',p+'%',p*q/100+'%',p*(100-q)/100+'%']));
}
for(const p of ['nalia-rdgpa-v1.js','gri-pilot.html','gri-expert-review.html','gri-pilot-analysis.html','gri-centralizer.html','scripts/gri-validate.R','scripts/gri-integrated-report.R'])assert.ok(read(p).includes('GRI-0.1.3-demo'),p+' version mismatch');
console.log('PASS 14 items synchronized, matched conceptual distractors, mathematical keys, and version identifiers. No psychometric claim.');
