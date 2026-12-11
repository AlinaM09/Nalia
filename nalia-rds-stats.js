/* NALIA inferential core: Welch, paired t, classical one-way ANOVA, simple OLS */
const NaliaRDSStats=(()=>{
"use strict";
const version="NALIA-RDS-0.2.0",missing=s=>["","na","n/a","nan","null"].includes(String(s).trim().toLowerCase());
function number(s,dec){if(missing(s))return null;let a=String(s).trim();if(dec===",")a=a.replace(",",".");if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(a))throw Error("Valoare numerică invalidă.");let x=Number(a);if(!Number.isFinite(x)||Math.abs(x)>1e50)throw Error("Valoare numerică în afara limitei.");return x}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length,ss=(a,m)=>a.reduce((s,x)=>s+(x-m)**2,0),variance=a=>ss(a,mean(a))/(a.length-1);
function lg(z){const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-lg(1-z);z--;let a=.9999999999998099;for(let i=0;i<p.length;i++)a+=p[i]/(z+i+1);let t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(a)}
function fraction(a,b,x){const tiny=1e-300,eps=3e-14;let c=1,d=1-(a+b)*x/(a+1);if(Math.abs(d)<tiny)d=tiny;d=1/d;let h=d;for(let m=1;m<=1000;m++){let k=2*m,aa=m*(b-m)*x/((a+k-1)*(a+k));d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;h*=d*c;aa=-(a+m)*(a+b+m)*x/((a+k)*(a+k+1));d=1+aa*d;if(Math.abs(d)<tiny)d=tiny;c=1+aa/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;let delta=d*c;h*=delta;if(Math.abs(delta-1)<eps)return h}throw Error("Calcul probabilistic neconvergent.")}
function ibeta(x,a,b){if(x<=0)return 0;if(x>=1)return 1;const t=Math.exp(lg(a+b)-lg(a)-lg(b)+a*Math.log(x)+b*Math.log1p(-x));return Math.max(0,Math.min(1,x<(a+1)/(a+b+2)?t*fraction(a,b,x)/a:1-t*fraction(b,a,1-x)/b))}
const tp=(t,df)=>ibeta(df/(df+t*t),df/2,.5);
function critical(df){let l=0,h=20;while(tp(h,df)>.05)h*=2;for(let i=0;i<80;i++){let m=(l+h)/2;if(tp(m,df)>.05)l=m;else h=m}return(l+h)/2}
function tresult(diff,se,df){if(!(se>0&&df>0&&Number.isFinite(se)&&Number.isFinite(df)))throw Error("Varianță sau grade de libertate insuficiente.");const t=diff/se,k=critical(df);if(!Number.isFinite(t))throw Error("Statistică neestimabilă.");return {estimate:diff,standard_error:se,t,df,p_two_sided:tp(t,df),ci95_lower:diff-k*se,ci95_upper:diff+k*se}}
function analyze(d,method,a,b,decimal="."){
 const i=d.header.indexOf(a),j=d.header.indexOf(b);if(i<0||j<0||i===j)throw Error("Selectați variabile distincte.");
 const group=["welch","anova"].includes(method),x=[],y=[],g=new Map();let excluded=0;
 for(const r of d.rows){if(missing(r[i])||missing(r[j])){excluded++;continue}let u=number(r[i],decimal),v=group?String(r[j]).trim():number(r[j],decimal);x.push(u);y.push(v);if(group){if(!g.has(v))g.set(v,[]);g.get(v).push(u)}}
 let m,groups;const n=x.length;
 if(group){groups=[...g.entries()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);if(groups.length<2||groups.length>20||groups.some(z=>z[1].length<2))throw Error("Sunt necesare 2–20 grupuri, minimum 2 observații per grup.");}
 if(method==="welch"){if(groups.length!==2)throw Error("Welch necesită exact două grupuri.");let [u,v]=groups.map(z=>z[1]),a=variance(u)/u.length,b=variance(v)/v.length;let df=(a+b)**2/(a*a/(u.length-1)+b*b/(v.length-1));m={group1:groups[0][0],group2:groups[1][0],n1:u.length,n2:v.length,mean1:mean(u),mean2:mean(v),...tresult(mean(u)-mean(v),Math.sqrt(a+b),df)}}
 else if(method==="paired_t"){if(n<2)throw Error("Minimum 2 perechi.");let v=y.map((z,k)=>z-x[k]);m={n,mean_before:mean(x),mean_after:mean(y),...tresult(mean(v),Math.sqrt(variance(v)/n),n-1)}}
 else if(method==="anova"){let k=groups.length,gm=mean(x),between=groups.reduce((s,z)=>s+z[1].length*(mean(z[1])-gm)**2,0),within=groups.reduce((s,z)=>s+ss(z[1],mean(z[1])),0);if(!(within>0))throw Error("Varianță reziduală nulă.");let f=(between/(k-1))/(within/(n-k));m={groups:groups.map(([label,values])=>({label,n:values.length,mean:mean(values),sd:Math.sqrt(variance(values))})),f,df1:k-1,df2:n-k,p:ibeta((n-k)/(n-k+(k-1)*f),(n-k)/2,(k-1)/2),eta_squared:between/(between+within)}}
 else if(method==="ols"){if(n<3)throw Error("Minimum 3 perechi.");const mx=mean(x),my=mean(y),xx=ss(x,mx),yy=ss(y,my);if(!(xx>0&&yy>0))throw Error("Variabilitate insuficientă.");const slope=x.reduce((s,v,k)=>s+(v-mx)*(y[k]-my),0)/xx,intercept=my-slope*mx,sse=y.reduce((s,v,k)=>s+(v-intercept-slope*x[k])**2,0);m={n,intercept,r2:1-sse/yy,...tresult(slope,Math.sqrt(sse/(n-2)/xx),n-2)}}
 else throw Error("Metodă necunoscută.");
 return {engine:version,method,columns:[a,b],total:d.rows.length,eligible:n,excluded_missing:excluded,decimal,metrics:m,assumptions:method==="welch"?"Independent groups; approximately normal sampling distribution.":method==="paired_t"?"Independent pairs; approximately normal differences.":method==="anova"?"Independent groups; normal residuals and equal variances.":"Independent observations; linear conditional mean, constant variance and approximately normal residuals for inference."};
}
return {analyze};
})();if(typeof module!=="undefined")module.exports=NaliaRDSStats;
