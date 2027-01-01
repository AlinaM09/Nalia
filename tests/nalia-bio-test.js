const assert=require("node:assert/strict"),B=require("../nalia-bio-core.js"),S=require("../nalia-rds-stats.js"),R=require("../nalia-report.js");const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10);
const d={header:["id","group","G1","G2"],rows:[["a","C","1","1"],["b","C","2","2"],["c","C","3","3"],["d","D","4","1"],["e","D","5","2"],["f","D","6","3"]]};
const q=B.expression(d,"id","group",["G1","G2"],"C","D",S);near(q.rows[0].log2_difference,3);near(q.rows[0].p,0.0213116411287567);near(q.rows[0].q,0.0426232822575134);near(q.rows[1].q,1);assert.deepEqual(B.bh([.01,.04,.03]),[.03,.04,.04]);assert.throws(()=>B.expression({...d,rows:[...d.rows,d.rows[0]]},"id","group",["G1"],"C","D",S));
const p=B.pharmacology({header:["id","a","b"],rows:[["x","0.1","1"]]},"id","a","uM","b","uM");near(p.rows[0].pic50,7);near(p.rows[0].selectivity_comparator_over_target,10);assert.ok(R.csv([{x:"=1"}]).includes("'=1"));assert.ok(R.svg(q).includes("<svg"));assert.ok(R.html(q,[{gene:"<script>"}],R.svg(q)).includes("&lt;script&gt;"));console.log("Biomedical core and export tests passed");

const rds={method:"welch",columns:["speed","group"],engine:"test",total:20,eligible:20,excluded_missing:0,metrics:{group1:"HC",group2:"PD",n1:10,n2:10,mean1:1.3,mean2:.85,estimate:.45,t:7.7942286,df:18,p_two_sided:3.5447958e-7,ci95_lower:.32870321,ci95_upper:.57129679}};
assert.match(R.interpretation(rds),/semnificativ statistic/);assert.match(R.svg(rds),/IC95%/);assert.match(R.html(rds,R.flatten(rds.metrics)),/Valoarea p bilaterală/);assert.match(R.html(rds,R.flatten(rds.metrics)),/<svg/);assert.match(R.interpretation({...rds,metrics:{...rds.metrics,p_two_sided:.2}}),/nu este semnificativ/);assert.equal(R.svg({method:"binary",metrics:{roc_auc:null}}),null);
console.log("Localized statistics, confidence interval SVG and report tests passed");

const C=require("../nalia-rds-core.js");
const all={header:["x","y","group","truth","prob"],rows:[["1","2","A","0",".15"],["2","4","A","0",".3"],["3","3","A","1",".55"],["4","7","B","1",".65"],["5","6","B","0",".45"],["6","8","B","1",".85"]]};
for(const method of ["describe","paired","correlation","regression","welch","paired_t","anova","ols","binary"]){
 const a=method==="binary"?"truth":"x",b=method==="binary"?"prob":["welch","anova"].includes(method)?"group":"y";
 const out=(["welch","paired_t","anova","ols"].includes(method)?S:C).analyze(all,method,a,b,".");
 assert.ok(R.interpretation(out).length>20,method);
 assert.match(R.svg(out),/<svg/,method);
 assert.match(R.html(out,R.flatten(out.metrics)),/Interpretare statistică/,method);
 assert.ok(!/NaN|Infinity/.test(R.svg(out)),method);
}
console.log("All 9 analysis methods: interpretation, SVG and HTML verified");

// Export translations are additive; result values and technical keys remain stable.
for(const lang of ["ro","en"]){
 const original=JSON.stringify(q),view=R.presentation(q,lang),readable=R.displayCsv(q,lang);
 assert.equal(JSON.stringify(q),original,"presentation must not mutate biomedical results");
 assert.equal(view.language,lang);
 assert.equal(view.result_labels.gene,lang==="en"?"Gene":"Genă");
 assert.equal(view.status_labels.tested,lang==="en"?"tested":"testat");
 assert.match(view.interpretation,lang==="en"?/genes with estimable q/:/gene cu q estimabilă/);
 assert.match(view.scope,lang==="en"?/normalized log2 expression/:/expresie normalizată log2/);
 assert.match(readable,lang==="en"?/^"Gene",/:/^"Genă",/);
 assert.match(readable,lang==="en"?/"tested"/:/"testat"/);
 assert.ok(readable.includes(String(q.rows[0].p)));
 assert.match(R.csv(q.rows),/^"gene",/,"canonical CSV still has original keys");
 assert.match(R.svg(q,lang),lang==="en"?/zero values capped at 300/:/valorile zero plafonate la 300/);
 const protectedId={...p,rows:[{...p.rows[0],compound:"not_estimable"}]};
 assert.match(R.html(protectedId,protectedId.rows,null,lang),/<td>not_estimable<\/td>/);
 assert.match(R.displayCsv(protectedId,lang),/"not_estimable"/);
 assert.match(R.displayCsv({...protectedId,rows:[{...protectedId.rows[0],compound:"=1"}]},lang),/"'=1"/);
 const statView=R.presentation(rds,lang);
 assert.equal(statView.language,lang);
 assert.equal(statView.result_labels.estimate,lang==="en"?"Difference in means (group 1 − group 2)":"Diferența mediilor (grup 1 − grup 2)");
 assert.match(statView.interpretation,lang==="en"?/statistically significant/:/semnificativ statistic/);
 assert.match(statView.missing_policy,lang==="en"?/Complete-case/:/observațiile complete/);
 assert.match(R.html(rds,R.flatten(rds.metrics),null,lang),lang==="en"?/INDEPENDENT BIOMEDICAL RESEARCH/:/CERCETARE BIOMEDICALĂ INDEPENDENTĂ/);
}
console.log("RO/EN export presentation, immutable results, localized CSV, status labels and imported identifiers verified");
