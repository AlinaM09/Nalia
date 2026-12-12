"use strict";
const NaliaSUS=(()=>{
function score(values){if(!Array.isArray(values)||values.length!==10||values.some(v=>!Number.isInteger(v)||v<1||v>5))throw Error("Sunt necesare exact 10 răspunsuri întregi între 1 și 5.");return 2.5*values.reduce((s,v,i)=>s+(i%2===0?v-1:5-v),0)}
function summarize(rows){if(!Array.isArray(rows)||!rows.length)throw Error("Nu există chestionare.");const scores=rows.map(score),n=scores.length,mean=scores.reduce((a,b)=>a+b,0)/n,sorted=[...scores].sort((a,b)=>a-b);return {n,mean,sd:n>1?Math.sqrt(scores.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)):null,median:(sorted[Math.floor((n-1)/2)]+sorted[Math.ceil((n-1)/2)])/2,min:sorted[0],max:sorted[n-1]}}
return {score,summarize,version:"NALIA-SUS-RO-candidate-1.0"};
})();if(typeof module!=="undefined")module.exports=NaliaSUS;
