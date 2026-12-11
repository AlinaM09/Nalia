/* NALIA biomedical data core: normalized expression and experimental IC50. */
const NaliaBio=(()=>{
"use strict";
const version="NALIA-BIO-0.1.0",missing=s=>["","na","n/a","nan","null"].includes(String(s).trim().toLowerCase());
function num(s){if(missing(s))return null;const t=String(s).trim();if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(t))throw Error("Valoare numerică invalidă.");const x=Number(t);if(!Number.isFinite(x)||Math.abs(x)>1e50)throw Error("Valoare în afara limitei.");return x}
function indexes(d,names){const a=names.map(n=>d.header.indexOf(n));if(a.some(i=>i<0)||new Set(a).size!==a.length)throw Error("Selectați coloane distincte.");return a}
function bh(p,total=p.length){if(!Number.isInteger(total)||total<p.length||p.some(x=>!Number.isFinite(x)||x<0||x>1))throw Error("Valori p invalide.");let out=[],last=1;const a=p.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);for(let k=a.length-1;k>=0;k--){last=Math.min(last,a[k][0]*total/(k+1));out[a[k][1]]=last}return out}
function expression(d,id,group,genes,control,caseLabel,stats){
 if(!genes.length||genes.length>249||d.rows.length>20000||d.rows.length*genes.length>2000000)throw Error("Limită: 20.000 probe și 2 milioane celule analizate.");
 const [ii,gi,...ix]=indexes(d,[id,group,...genes]);if(!control||!caseLabel||control===caseLabel)throw Error("Alegeți două grupuri distincte.");
 const seen=new Set(),counts=[0,0];for(const row of d.rows){const key=String(row[ii]).trim(),g=String(row[gi]).trim();if(missing(key)||seen.has(key))throw Error("ID de probă lipsă sau duplicat.");seen.add(key);if(g===control)counts[0]++;else if(g===caseLabel)counts[1]++;else throw Error("Setul trebuie să conțină exclusiv cele două grupuri selectate.");}
 if(counts.some(x=>x<3))throw Error("Minimum 3 probe biologice independente per grup.");
 const rows=genes.map((gene,k)=>{
  const pairs=[];let n0=0,n1=0,sum0=0,sum1=0;
  for(const r of d.rows){const v=num(r[ix[k]]);if(v===null)continue;const g=String(r[gi]).trim()===control?"0":"1";pairs.push([String(v),g]);if(g==="0"){n0++;sum0+=v}else{n1++;sum1+=v}}
  const out={gene,n_control:n0,n_case:n1,missing:d.rows.length-n0-n1,log2_difference:n0&&n1?sum1/n1-sum0/n0:null,p:null,q:null,status:"not_estimable"};
  if(n0<3||n1<3)return out;
  try{const m=stats.analyze({header:["value","group"],rows:pairs},"welch","value","group").metrics;return {...out,p:m.p_two_sided,ci95_lower:-m.ci95_upper,ci95_upper:-m.ci95_lower,status:"tested"}}catch(e){if(!/Varianță|neestimabilă/.test(e.message))throw e;return out}
 });
 const valid=rows.filter(r=>r.p!==null),q=bh(valid.map(r=>r.p),genes.length);valid.forEach((r,i)=>r.q=q[i]);
 return {engine:version,method:"normalized_log2_expression_welch_bh",control,case:caseLabel,n_control:counts[0],n_case:counts[1],family_size:genes.length,tested:valid.length,significant_q05:valid.filter(r=>r.q<=.05).length,scope:"Exploratory; normalized log2 expression only, independent biological samples, no batch or covariate adjustment; not raw RNA-seq counts. BH family includes all selected genes, unestimable tests conservatively count as p=1.",rows};
}
function pharmacology(d,id,ic,unit,other=null,otherUnit=null){
 if(d.rows.length>20000)throw Error("Maximum 20.000 molecule per analiză.");
 const [ii,vi,oi]=indexes(d,other?[id,ic,other]:[id,ic]);const factor={nM:1,uM:1000,mM:1000000};if(!factor[unit]||other&&!factor[otherUnit])throw Error("Unitate invalidă.");
 const seen=new Set();const rows=d.rows.map(r=>{const key=String(r[ii]).trim();if(missing(key)||seen.has(key))throw Error("ID molecular lipsă sau duplicat; agregați replicile prin protocol.");seen.add(key);
 const value=num(r[vi]),otherValue=other?num(r[oi]):null;if(value!==null&&value<=0||otherValue!==null&&otherValue<=0)throw Error("IC50 trebuie să fie strict pozitiv, necenzurat.");
 const nm=value===null?null:value*factor[unit],nm2=otherValue===null?null:otherValue*factor[otherUnit];const p=nm===null?null:9-Math.log10(nm),p2=nm2===null?null:9-Math.log10(nm2);
 const ratio=nm&&nm2?nm2/nm:null;if(ratio!==null&&(!Number.isFinite(ratio)||ratio<=0))throw Error("Raport în afara limitei numerice.");
 return {compound:key,ic50_nm:nm,pic50:p,comparator_ic50_nm:nm2,comparator_pic50:p2,selectivity_comparator_over_target:ratio};});
 return {engine:version,method:"experimental_ic50_conversion",target_column:ic,unit,comparator_column:other,comparator_unit:other?otherUnit:null,n:rows.length,complete:rows.filter(r=>r.pic50!==null).length,scope:"Exact positive experimental IC50 only. Selectivity ratio comparator/target requires comparable assay conditions; no inferred efficacy, toxicity or clinical recommendation.",rows};
}
return {expression,pharmacology,bh};
})();if(typeof module!=="undefined")module.exports=NaliaBio;
