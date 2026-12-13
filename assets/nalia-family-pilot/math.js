'use strict';
// CDC f4–6. Own eggs, first course, reason for infertility unknown.
function ivf(age,bmi,p,b){
 if(![age,bmi,p,b].every(Number.isFinite)||!Number.isInteger(age)||age<20||age>50||bmi<17||bmi>45||![0,1,2].includes(p)||![0,1,2].includes(b)||b>p)return null
 let remaining=1
 return [
 [-7.5545223,.37931798,-.0003752,2.763313,.08057661,-.0015304,.02240271,-.054699,.16421628,.05435658],
 [-7.2779142,.35034389,-.0003308,2.768118,.05271285,-.0010342,.017446,-.012032,.07632398,-.0482572],
 [-9.4264037,.42699089,-.0003753,2.764885,.06305985,-.0012397,.07047497,-.049649,-.0177138,-.1355878]
 ].map(c=>{const z=c[0]+age*c[1]+c[2]*age**c[3]+bmi*c[4]+c[5]*bmi*bmi+(p?c[5+p]:0)+(b?c[7+b]:0);remaining*=1-1/(1+Math.exp(-z));return 1-remaining})
}
function posterior(prior,lr){
 if(!(prior>=0&&prior<=1&&lr>=0&&Number.isFinite(lr)))return null
 const den=1-prior+prior*lr
 return den?prior*lr/den:null
}
function inherit(a,b){return [(1-a)*(1-b),a*(1-b)+(1-a)*b,a*b]}
function mix(p,c,n){return p*c+(1-p)*n}
if(typeof module!=='undefined')module.exports={inherit,posterior,ivf,mix}
