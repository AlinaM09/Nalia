const E=require('../nalia-rds-core.js');
console.log((function verify(E){
 const check=(v,m)=>{if(!v)throw Error(m);};const near=(a,b)=>Math.abs(a-b)<1e-10;
 const d=E.parseCSV('\uFEFFa,b\r\n1,2\r\n2,4\r\n3,6\r\nNA,2\r\n');
 check(d.rows.length===4,"CSV");const p=E.analyze(d,"paired","a","b");check(p.eligible===3&&p.excluded_missing===1&&p.metrics.difference_after_minus_before.mean===2,"paired");
 const c=E.analyze(d,"correlation","a","b");check(near(c.metrics.pearson,1)&&near(c.metrics.spearman,1),"correlation");
 const r=E.analyze(d,"regression","a","b");check(near(r.metrics.mae,2)&&near(r.metrics.rmse,Math.sqrt(14/3))&&near(r.metrics.r2,-6),"regression");
 const b=E.analyze(E.parseCSV("y,p\n0,0.2\n1,0.8\n0,0.5\n1,0.5"),"binary","y","p");check(near(b.metrics.roc_auc,.875)&&near(b.metrics.brier,.145),"binary ties");
 const s=E.analyze(E.parseCSV('x;label\n"1,5";"a;b"\n"2,5";"a""b"',";"),"describe","x",null,",");check(s.metrics.mean===2&&s.metrics.median===2&&near(s.metrics.sd,Math.sqrt(.5)),"decimal");
 check(E.parseCSV('a,b\n1,"line\nbreak"').rows[0][1]==="line\nbreak","quoted multiline");
 check(E.analyze(E.parseCSV("a,b\n1,2\n1,3"),"correlation","a","b").metrics.pearson===null,"constant");
 for(const bad of ["a,a\n1,2","a,b\n1","a,b\n1,\"bad","a,b\n1,\"bad\"x"]){let failed=false;try{E.parseCSV(bad)}catch(e){failed=true}check(failed,"reject malformed");}
 let failed=false;try{E.analyze(E.parseCSV("a\nfoo"),"describe","a")}catch(e){failed=true}check(failed,"invalid numeric");
 return "12 checks passed (including malformed CSV variants)";
})(E));
