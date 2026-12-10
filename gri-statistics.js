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
const api={plan,welch};if(typeof module==="object"&&module.exports)module.exports=api;else root.NaliaGRIStats=api;
})(typeof globalThis==="undefined"?this:globalThis);
