/* NALIA Research Data Studio 0.1; local numerical core */
const NaliaRDS = (function createEngine(){
"use strict";
const version="NALIA-RDS-0.1.0", missing=s=>["","na","n/a","nan","null"].includes(String(s).trim().toLowerCase());
function parseCSV(input,delim=","){
 if(![",",";","\t"].includes(delim))throw Error("Separator invalid.");
 const s=String(input).replace(/^\uFEFF/,""); if(s.length>10000000)throw Error("Fișier prea mare.");
 let rows=[], row=[], field="", state=0;
 const push=()=>{row.push(field);field="";state=0;if(row.length>250)throw Error("Maximum 250 coloane.");};
 const end=()=>{push();if(row.some(v=>v.trim()!==""))rows.push(row);row=[];if(rows.length>100001)throw Error("Maximum 100000 observații.");};
 for(let i=0;i<s.length;i++){const c=s[i];if(state===1){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else state=2;}else field+=c;continue;}
 if(c===delim){push();continue;}if(c==="\n"||c==="\r"){if(c==="\r"&&s[i+1]==="\n")i++;end();continue;}
 if(state===2)throw Error("Caracter după ghilimeaua de închidere.");
 if(c==='"'){if(field.length)throw Error("Ghilimele invalide.");state=1;}else field+=c;}
 if(state===1)throw Error("Câmp cu ghilimele neînchise.");if(field.length||row.length||state===2)end();
 if(rows.length<2)throw Error("Este necesar antetul și cel puțin un rând.");
 const header=rows.shift().map(x=>x.trim());if(header.some(x=>!x)||new Set(header).size!==header.length)throw Error("Antet gol sau duplicat.");
 if(rows.some(r=>r.length!==header.length))throw Error("Număr inconsistent de câmpuri.");
 return {header,rows};
}
function number(s,decimal=","){
 if(missing(s))return null;let x=String(s).trim();if(decimal===",")x=x.replace(",",".");
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(x))throw Error("Valoare numerică invalidă.");
 const v=Number(x);if(!Number.isFinite(v)||Math.abs(v)>1e100)throw Error("Valoare numerică în afara limitei.");return v;
}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const quant=(a,p)=>{const s=[...a].sort((a,b)=>a-b),k=(s.length-1)*p,i=Math.floor(k);return s[i]+(s[Math.min(i+1,s.length-1)]-s[i])*(k-i);};
function desc(a){if(!a.length)return {n:0};const m=mean(a);return {n:a.length,mean:m,sd:a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)):null,median:quant(a,.5),q1:quant(a,.25),q3:quant(a,.75),min:quant(a,0),max:quant(a,1)};}
function pearson(a,b){const x=mean(a),y=mean(b);let xx=0,yy=0,xy=0;for(let i=0;i<a.length;i++){const u=a[i]-x,v=b[i]-y;xx+=u*u;yy+=v*v;xy+=u*v;}return xx&&yy?Math.max(-1,Math.min(1,xy/Math.sqrt(xx)/Math.sqrt(yy))):null;}
function ranks(a){const z=a.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]),out=[];for(let i=0;i<z.length;){let j=i+1;while(j<z.length&&z[j][0]===z[i][0])j++;for(let k=i;k<j;k++)out[z[k][1]]=(i+1+j)/2;i=j;}return out;}
function analyze(d,method,a,b,decimal="."){
 if(!["describe","paired","correlation","regression","binary"].includes(method))throw Error("Metodă necunoscută.");
 const i=d.header.indexOf(a),j=d.header.indexOf(b),two=method!=="describe";if(i<0||two&&(j<0||i===j))throw Error("Selectați variabile distincte.");
 const x=[],y=[];let missingN=0,invalid=0;
 for(const r of d.rows){let u,v;try{u=number(r[i],decimal);v=two?number(r[j],decimal):0;}catch(e){invalid++;continue;}if(u===null||v===null){missingN++;continue;}x.push(u);y.push(v);}
 if(invalid)throw Error(invalid+" rânduri cu valori numerice invalide. Corectați datele înainte de analiză.");
 if(!x.length)throw Error("Nu există observații eligibile.");
 let metrics;
 if(method==="describe")metrics=desc(x);
 if(method==="paired"){const delta=y.map((v,k)=>v-x[k]);metrics={before:desc(x),after:desc(y),difference_after_minus_before:desc(delta),positive:delta.filter(v=>v>0).length,zero:delta.filter(v=>v===0).length,negative:delta.filter(v=>v<0).length};}
 if(method==="correlation"){if(x.length<2)throw Error("Minimum două perechi.");metrics={pearson:pearson(x,y),spearman:pearson(ranks(x),ranks(y))};}
 if(method==="regression"){const e=y.map((v,k)=>v-x[k]),m=mean(x),ss=x.reduce((s,v)=>s+(v-m)**2,0),sse=e.reduce((s,v)=>s+v*v,0);metrics={mae:mean(e.map(Math.abs)),rmse:Math.sqrt(sse/x.length),bias_predicted_minus_observed:mean(e),r2:ss?1-sse/ss:null,spearman:pearson(ranks(x),ranks(y))};}
 if(method==="binary"){if(x.some(v=>v!==0&&v!==1)||y.some(v=>v<0||v>1))throw Error("Rezultat observat 0/1; probabilitate între 0 și 1.");const p=x.reduce((s,v)=>s+v,0),n=x.length-p,rr=ranks(y),sr=rr.reduce((s,v,k)=>s+v*x[k],0);metrics={positives:p,negatives:n,roc_auc:p&&n?(sr-p*(p+1)/2)/(p*n):null,brier:mean(y.map((v,k)=>(v-x[k])**2)),mean_probability:mean(y),observed_prevalence:p/x.length};}
 return {engine:version,method,columns:two?[a,b]:[a],total:d.rows.length,eligible:x.length,excluded_missing:missingN,decimal,metrics};
}
return {version,parseCSV,analyze};
})();
if(typeof module!=='undefined')module.exports=NaliaRDS;
