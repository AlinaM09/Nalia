/* NALIA GRI research planning and Welch TOST; no network or data storage. */
(function(root){
"use strict";
const z={80:0.8416212335729143,90:1.2815515655446004,95:1.6448536269514722,975:1.959963984540054};
function plan(sd,effect,rho,power,loss,mode){
 if(![sd,effect,rho,loss].every(Number.isFinite)||sd<=0||effect<=0||rho<0||rho>=1||loss<0||loss>=1||![80,90].includes(power)||!["ancova","tost"].includes(mode))throw Error("Parametri nevalizi");
 const factor=mode==="tost"?Math.pow(z[95]+z[power===80?90:95],2):Math.pow(z[975]+z[power],2)*(1-rho*rho);
 const n=Math.max(2,Math.ceil(2*sd*sd*factor/(effect*effect)));
 if(!Number.isSafeInteger(n)||!Number.isSafeInteger(2*Math.ceil(n/(1-loss))))throw Error("Lotul calculat depășește domeniul numeric");
 return {n,total:2*n,recruitPerGroup:Math.ceil(n/(1-loss)),recruitTotal:2*Math.ceil(n/(1-loss))};
}
// Lanczos log-gamma; incomplete beta by continued fraction (modified Lentz).
function lgamma(x){const c=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-0.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(x<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*x))-lgamma(1-x);x-=1;let a=.9999999999998099;for(let i=0;i<c.length;i++)a+=c[i]/(x+i+1);const t=x+7.5;return .5*Math.log(2*Math.PI)+(x+.5)*Math.log(t)-t+Math.log(a)}
function betacf(a,b,x){const tiny=1e-300,eps=3e-14;let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<tiny)d=tiny;d=1/d;let h=d;for(let m=1;m<=10000;m++){let m2=2*m,aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;const change=d*c;h*=change;if(Math.abs(change-1)<eps)return h}throw Error("Funcția beta nu a convergent")}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const front=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log1p(-x));return Math.min(1,Math.max(0,x<(a+1)/(a+b+2)?front*betacf(a,b,x)/a:1-front*betacf(b,a,1-x)/b))}
function ttail(t,df){if(t<0)return 1-ttail(-t,df);if(t===0)return .5;return .5*ibeta(df/(df+t*t),df/2,.5)}
function tquantile(p,df){if(p===.5)return 0;if(p<.5)return -tquantile(1-p,df);let lo=0,hi=1;while(ttail(hi,df)>1-p)hi*=2;for(let i=0;i<80;i++){const m=(lo+hi)/2;if(ttail(m,df)>1-p)lo=m;else hi=m}return (lo+hi)/2}
function welch(a,b,margin){if(!Number.isFinite(margin)||margin<=0||margin>7)throw Error("Marjă nevalidă");for(const g of [a,b])if(!Number.isSafeInteger(g.n)||g.n<2||!Number.isFinite(g.m)||g.m<0||g.m>7||!Number.isFinite(g.sd)||g.sd<0)throw Error("Minimum două sesiuni valide per formă");const v=a.sd*a.sd/a.n,w=b.sd*b.sd/b.n,se=Math.sqrt(v+w);if(!(se>0))throw Error("Varianță totală zero; TOST nedefinit");const df=(v+w)**2/(v*v/(a.n-1)+w*w/(b.n-1)),diff=a.m-b.m,crit90=tquantile(.95,df),crit95=tquantile(.975,df),pLower=ttail((diff+margin)/se,df),pUpper=ttail((margin-diff)/se,df);
return {diff,se,df,margin,low90:diff-crit90*se,high90:diff+crit90*se,low95:diff-crit95*se,high95:diff+crit95*se,pLower,pUpper,pTOST:Math.max(pLower,pUpper),equivalent:pLower<.05&&pUpper<.05};}
// OLS with reorthogonalized modified Gram-Schmidt QR; HC3 sandwich variance.
function ancova(rows,adjustCohort=false,endpoint='score'){
 if(!['score','brier'].includes(endpoint))throw Error('Endpoint nevalid');const upper=endpoint==='score'?7:1;
 if(!Array.isArray(rows)||typeof adjustCohort!=="boolean")throw Error("Date nevalide");
 for(const r of rows)if(!r||!["text","interactive"].includes(r.arm)||!["AB","BA"].includes(r.order)||!["G1","G2","G3"].includes(r.cohort)||![r.pre,r.post].every(x=>Number.isFinite(x)&&x>=0&&x<=upper&&(endpoint==='brier'||Number.isInteger(x))))throw Error("Sesiune nevalidă");
 const n=rows.length,nInteractive=rows.filter(r=>r.arm==="interactive").length,nText=n-nInteractive,cohorts=[...new Set(rows.map(r=>r.cohort))].sort();
 const terms=["intercept","interactive_vs_text",endpoint==="brier"?"brier_pre":"pre_score","BA_vs_AB",...(adjustCohort?cohorts.slice(1).map(c=>c+"_vs_"+cohorts[0]):[])],p=terms.length,df=n-p;
 if(df<2||Math.min(nInteractive,nText)<2)throw Error("Lot insuficient: minimum două sesiuni per braț și cel puțin două grade de libertate reziduale.");
 const X=rows.map(r=>[1,Number(r.arm==="interactive"),r.pre,Number(r.order==="BA"),...(adjustCohort?cohorts.slice(1).map(c=>Number(r.cohort===c)):[])]),y=rows.map(r=>r.post);
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),q=[],R=Array.from({length:p},()=>Array(p).fill(0));
 for(let j=0;j<p;j++){let v=X.map(r=>r[j]);const scale=Math.sqrt(dot(v,v));for(let pass=0;pass<2;pass++)for(let k=0;k<j;k++){const a=dot(q[k],v);R[k][j]+=a;v=v.map((x,i)=>x-a*q[k][i])}const norm=Math.sqrt(dot(v,v));if(!(norm>1e-10*Math.max(1,scale)))throw Error("Model neidentificabil: coliniaritate sau covariată constantă.");R[j][j]=norm;q.push(v.map(x=>x/norm))}
 const solve=b=>{const x=Array(p).fill(0);for(let i=p-1;i>=0;i--){let a=b[i];for(let j=i+1;j<p;j++)a-=R[i][j]*x[j];x[i]=a/R[i][i]}return x};
 const beta=solve(q.map(v=>dot(v,y))),fitted=X.map(x=>dot(x,beta)),res=y.map((x,i)=>x-fitted[i]),h=y.map((_,i)=>q.reduce((s,v)=>s+v[i]*v[i],0)),sse=dot(res,res),meanY=y.reduce((a,b)=>a+b,0)/n,sst=y.reduce((s,x)=>s+(x-meanY)**2,0);
 if(!(sse>1e-20)||!(sst>0))throw Error("Varianță reziduală nulă; inferență nedefinită.");
 if(h.some(x=>x>=1-1e-10))throw Error("Leverage unitar; erorile robuste HC3 nu sunt estimabile.");
 const invCols=Array.from({length:p},(_,j)=>solve(Array.from({length:p},(_,i)=>Number(i===j))));
 const influence=y.map((_,i)=>solve(q.map(v=>v[i])));
 const crit=tquantile(.975,df),coefficients=terms.map((term,j)=>{const se=Math.sqrt(influence.reduce((s,v,i)=>s+(v[j]*res[i]/(1-h[i]))**2,0));const classicalSE=Math.sqrt(sse/df*invCols.reduce((s,col)=>s+col[j]**2,0));const t=se>1e-12?beta[j]/se:null;return {term,estimate:beta[j],se:se>1e-12?se:null,low95:t===null?null:beta[j]-crit*se,high95:t===null?null:beta[j]+crit*se,p:t===null?null:2*ttail(Math.abs(t),df),classicalSE}});
 const diagnostics={n,nInteractive,nText,df,p,adjustCohort,endpoint,cohortReference:adjustCohort?cohorts[0]:"none",r2:1-sse/sst,adjustedR2:1-(sse/df)/(sst/(n-1)),rmse:Math.sqrt(sse/df),maxLeverage:Math.max(...h),highLeverageN:h.filter(x=>x>2*p/n).length,outOfRangeN:fitted.filter(x=>x< -1e-10||x>upper+1e-10).length};
 return {coefficients,diagnostics,residuals:rows.map((r,i)=>({fitted:fitted[i],residual:res[i],leverage:h[i]}))};
}
const api={plan,welch,ancova};if(typeof module==="object"&&module.exports)module.exports=api;else root.NaliaGRIStats=api;
})(typeof globalThis==="undefined"?this:globalThis);
