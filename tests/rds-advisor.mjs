import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const A=require('../nalia-rds-advisor.js');
const base={type:'numeric',units:'independent',assumptions:'checked',compareTarget:'means',predictor:'numeric',predictions:'yes'};
const tests=[
 [{goal:'describe'},'describe'],
 [{goal:'compare',design:'two'},'welch'],
 [{goal:'compare',design:'paired'},'paired_t'],
 [{goal:'compare',design:'paired',compareTarget:'summary'},'paired'],
 [{goal:'compare',design:'many'},'anova'],
 [{goal:'association'},'correlation'],
 [{goal:'association',type:'ordinal'},'correlation'],
 [{goal:'fit'},'ols'],
 [{goal:'evaluate'},'regression'],
 [{goal:'evaluate',type:'binary'},'binary'],
 [{goal:'compare',design:'two',type:'binary'},null],
 [{goal:'compare',design:'many',assumptions:'violated'},null],
 [{goal:'compare',design:'paired',units:'clustered'},null],
 [{goal:'compare',design:'complex'},null],
 [{goal:'fit',predictor:'multiple'},null],
 [{goal:'evaluate',predictions:'no'},null],
 [{goal:'evaluate',type:'time'},null],
 [{goal:'association',predictor:'categorical'},null],
 [{goal:'fit',units:''},null],
 [{goal:'describe',type:'ordinal'},null]
];
for(const [v,want] of tests)assert.equal(A.advise({...base,...v}).method,want,JSON.stringify(v));
assert.deepEqual(Object.keys(A.methods).sort(),['describe','paired','correlation','regression','welch','paired_t','variance_ratio','paired_effect','anova','ols','binary'].sort());
for(const [id,m] of Object.entries(A.methods))for(const k of ['title','purpose','columns','check','read','limit','example'])assert(m[k].length>5,id+' '+k);
const d={header:['x','y','g','label','prob'],rows:[['1','2','A','0','.1'],['2','4','A','1','.8'],['3','5','B','0','.3'],['4','7','B','1','.7'],['NA','8','B','1','.5']]};
const checks=[['describe','x','',4],['paired','x','y',4],['correlation','x','y',4],['regression','x','y',4],['welch','x','g',4],['paired_t','x','y',4],['variance_ratio','x','g',4],['paired_effect','x','y',4],['anova','x','g',4],['ols','x','y',4],['binary','label','prob',5]];
for(const [m,a,b,n] of checks){const x=A.inspect(d,m,a,b);assert.equal(x.eligible,n);assert.notEqual(x.status,'error',m)}
assert.equal(A.inspect(d,'welch','x','x').status,'error');
assert.equal(A.inspect(d,'binary','x','y').status,'error');
assert.equal(A.inspect(d,'describe','g','').status,'error');
assert.equal(A.inspect(null,'describe','x','').status,'unknown');
assert.equal(A.inspect({header:['a','b'],rows:[['0','.2'],['0','.3']]},'binary','a','b').status,'warning');
assert.equal(A.inspect({header:['a','b'],rows:[['1','A'],['2','B']]},'welch','a','b').status,'error');
assert.equal(A.inspect({header:['a'],rows:[['1,2'],['3,4']]},'describe','a','',' ,'.trim()).status,'ok');
console.log('PASS: all eleven method guides, 20 decision cases and structural checks. No scientific validation claim.');
