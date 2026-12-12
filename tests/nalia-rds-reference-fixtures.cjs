/* All nine current RDS methods; synthetic fixtures, no real records. */
const C=require('../nalia-rds-core.js'), S=require('../nalia-rds-stats.js');
const fixture={header:['x','y','g','label','prob'],rows:[
['1','3','A','0','.1'],['2','4','A','1','.8'],['2','2','A','0','.4'],
['4','6','B','1','.8'],['6','5','B','0','.4'],['8','10','B','1','.9'],
['NA','7','B','1','.2']]};
const calls=[['describe','x',''],['paired','x','y'],['correlation','x','y'],['regression','x','y'],['welch','x','g'],['paired_t','x','y'],['anova','x','g'],['ols','x','y'],['binary','label','prob']];
const results=Object.fromEntries(calls.map(([m,a,b])=>[m,(['welch','paired_t','anova','ols'].includes(m)?S:C).analyze(fixture,m,a,b)]));
const multi={header:['x','g'],rows:[['2','A'],['3','A'],['4','B'],['9','B'],['10','C'],['12','C'],['8','C']]};
results.anova3=S.analyze(multi,'anova','x','g');
const assert=require('node:assert/strict');
assert.equal(C.analyze({header:['a','b'],rows:[['0','.2'],['0','.3']]},'binary','a','b').metrics.roc_auc,null);
assert.equal(C.analyze({header:['a','b'],rows:[['1','2'],['1','3']]},'correlation','a','b').metrics.pearson,null);
assert.throws(()=>S.analyze({header:['a','b'],rows:[['1','A'],['1','A'],['2','B'],['2','B']]},'welch','a','b'));
assert.throws(()=>C.analyze({header:['a','b'],rows:[['1','1.2']]},'binary','a','b'));
console.log(JSON.stringify({fixture,multi,results}));
