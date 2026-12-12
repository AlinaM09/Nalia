"use strict";
const FIELDS=["relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4"];
const REQUIRED=["specializare","versiune","source_blob","item_id","cod_evaluator",...FIELDS,"raspuns_corect_A_D","justificare","sursa","observatii"];
function parseCSV(input){
 const s=input.replace(/^\uFEFF/,"");let rows=[],row=[],cell="",quoted=false,closed=false;
 const push=()=>{row.push(cell);cell="";closed=false};const end=()=>{push();rows.push(row);row=[]};
 for(let i=0;i<s.length;i++){let x=s[i];if(quoted){if(x==='"'){if(s[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=x;continue}
 if(x===','){push();continue}if(x==='\n'||x==='\r'){if(x==='\r'&&s[i+1]==='\n')i++;end();continue}
 if(closed)throw Error("CSV: caractere după ghilimele.");if(x==='"'){if(cell)throw Error("CSV: ghilimele invalide.");quoted=true}else cell+=x;
 }if(quoted)throw Error("CSV: ghilimele neînchise.");if(cell||row.length||closed)end();
 const head=rows.shift()||[];if(new Set(head).size!==head.length||!REQUIRED.every(x=>head.includes(x)))throw Error("Antet incompatibil. Utilizați exportul original al specialiștilor.");
 if(!rows.length||rows.some(r=>r.length!==head.length))throw Error("Rând CSV incomplet.");
 return rows.map(r=>Object.fromEntries(head.map((x,i)=>[x,r[i]])));
}
function choose(n,k){let x=1;k=Math.min(k,n-k);for(let i=1;i<=k;i++)x=x*(n-i+1)/i;return x}
function report(rows,bank,domain){
 const v=bank[domain];if(!v||!rows.length||rows.length>1000)throw Error("Selectați specializarea și maximum 1000 de evaluări per item-rând.");
 const items=new Map(v.items.map(i=>[i.id,[]])),raters=new Set(),seen=new Set();
 for(const r of rows){const e=r.cod_evaluator.trim(),id=r.item_id;
 if(r.specializare!==domain||r.versiune!==v.instrument||r.source_blob!==v.source_blob||!items.has(id))throw Error("Specializare, versiune sau item incompatibil.");
 if(!/^[A-Za-z0-9_-]{1,40}$/.test(e)||seen.has(e+"|"+id))throw Error("Cod evaluator invalid sau evaluare duplicată.");seen.add(e+"|"+id);raters.add(e);
 const scores=FIELDS.map((f,i)=>{const a=r[f].trim().toUpperCase();if(i===3&&a==="NA"&&r.observatii.trim())return null;if(!/^[1-4]$/.test(a))throw Error("Evaluare incompletă ori NA fără justificare.");return Number(a)});
 const a=r.raspuns_corect_A_D.trim().toUpperCase();if(!/^[ABCD]$/.test(a)||!r.justificare.trim()||!r.sursa.trim())throw Error("Răspuns propus, justificare și sursă obligatorii.");
 items.get(id).push({e,scores,a,why:r.justificare,source:r.sursa,note:r.observatii});
 }
 const n=raters.size;if(n>100)throw Error("Maximum 100 evaluatori.");
 const detail=v.items.map(i=>{const rr=items.get(i.id),counts={A:0,B:0,C:0,D:0};for(const r of rr)counts[r.a]++;
 const stats=FIELDS.map((f,j)=>{const values=rr.map(r=>r.scores[j]).filter(x=>x!==null),m=values.length,k=values.filter(x=>x>=3).length,p=m?k/m:null,chance=m?choose(m,k)/2**m:null;return {criterion:f,n:m,favorable:k,missing:n-m,proportion:p,kappa:m>=2?(p-chance)/(1-chance):null}});
 return {id:i.id,title:i.title,n:rr.length,counts,stats,signal:rr.length===n&&n>=3&&Object.values(counts).filter(x=>x>0).length===1?"Concordanță unanimă — necesită confirmare":"Adjudecare necesară",reviews:rr,final_answer:null};
 });
 const complete=detail.every(i=>i.stats[0].n===n),eligible=complete&&n>=3;
 return {domain,instrument:v.instrument,source_blob:v.source_blob,n_reviewers:n,complete,s_cvi_ave:eligible?detail.reduce((s,i)=>s+i.stats[0].proportion,0)/detail.length:null,s_cvi_ua:eligible?detail.filter(i=>i.stats[0].proportion===1).length/detail.length:null,items:detail,status:"pending_independent_adjudication"};
}
if(typeof module!=="undefined")module.exports={parseCSV,report};
