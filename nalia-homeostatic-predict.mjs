/* NALIA EM | Fixed, exploratory homeostatic predictor. No follow-up input is used. */
import {MODEL} from './nalia-homeostatic-model.mjs?v=20270102-1';
export const HOMEOSTATIC_MODEL_VERSION='0.1.0';
export {MODEL};
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const counts=v=>{
 if(typeof v==='string'){try{v=JSON.parse(v)}catch{throw Error('Each spike-count window must contain 36 nonnegative integers')}}
 if(!Array.isArray(v)||v.length!==36||v.some(x=>!Number.isSafeInteger(x)||x<0||x>1e9))throw Error('Each spike-count window must contain 36 nonnegative integers');
 return v;
};
const cv=(a,m)=>Math.sqrt(mean(a.map(v=>(v-m)**2)))/m;
const slope=a=>{const xmean=17.5;return a.reduce((s,v,i)=>s+(i-xmean)*Math.log1p(v),0)/a.reduce((s,_,i)=>s+(i-xmean)**2,0)};
export function earlyFeatures(baseline,stimulation){
 const q=counts(baseline),t=counts(stimulation),b=mean(q),s=mean(t);
 if(b<=0||s<=0)throw Error('Both early-window mean counts must be positive');
 return {b,s,x:[Math.log2(b),Math.log2(s/b),cv(q,b),cv(t,s),slope(q),slope(t),mean(q.map(v=>Number(v===0))),mean(t.map(v=>Number(v===0)))]};
}
const linear=(m,x)=>m.intercept+x.reduce((s,v,i)=>s+(v-m.mean[i])/m.scale[i]*m.coef[i],0);
const sigmoid=z=>z>=0?1/(1+Math.exp(-z)):Math.exp(z)/(1+Math.exp(z));
export function predictHomeostasis(rows){
 const seen=new Set();
 const out=rows.map(r=>{
  if(r.condition!=='PTX')throw Error('The fixed model accepts only PTX protocol data');
  const key=JSON.stringify([r.group_id,r.unit_id]);if(seen.has(key))throw Error('Duplicate group and unit ID');seen.add(key);
  const {b,s,x}=earlyFeatures(r.baseline_counts,r.stimulation_counts);
  const outside=x.some((v,i)=>v<MODEL.training_feature_min[i]-1e-10||v>MODEL.training_feature_max[i]+1e-10);
  const y=outside?null:linear(MODEL.ridge,x),fold=y===null?null:2**y;
  const hri=fold===null||b===s?null:100*(1-Math.abs(b*fold-b)/Math.abs(s-b));
  return {group_id:r.group_id,unit_id:r.unit_id,condition:r.condition,baseline_mean_hz:b/300,perturbation_mean_hz:s/300,estimated_final_mean_hz:fold===null?null:b*fold/300,predicted_log2_final_baseline:y,predicted_final_fold_change:fold,predicted_hri_pct:hri,score_within_factor_1_3:outside?null:sigmoid(linear(MODEL.logistic.strict,x)),score_within_factor_2:outside?null:sigmoid(linear(MODEL.logistic.broad,x)),out_of_training_range:outside};
 });
 return {rows:out,summary:{n_units:out.length,n_groups:new Set(out.map(r=>r.group_id)).size,predictions_available:out.filter(r=>!r.out_of_training_range).length,predictions_withheld:out.filter(r=>r.out_of_training_range).length},model:{model_version:HOMEOSTATIC_MODEL_VERSION,source_doi:MODEL.source_doi,source_sha256:MODEL.source_sha256,training_units:MODEL.units,training_groups:MODEL.groups,ridge_alpha:MODEL.ridge.alpha,validation:MODEL.validation,features:MODEL.features},limitations:[
 'Exploratory fixed model for selected spike-sorted units from neonatal mouse cortical MEA cultures exposed to PTX; external validation is absent.',
 'The original study selected units using sustained activity over follow-up. Retrospective group-split accuracy is conditional on that selected population.',
 'Two uncalibrated logistic scores are separate exploratory estimates, not clinical or survival probabilities; they need not be mutually ordered.',
 'Window indices were reconstructed from the Figure 1-1 spreadsheet and published protocol. The final target is the mean in the reconstructed 27–30 h window.',
 'Predicted HRI is derived from the estimated endpoint and early mean perturbation, not an observed recovery measurement. HRI can be negative.',
 'Predictions are withheld outside individual training feature ranges; being within those ranges does not establish applicability.'
 ]};
}
