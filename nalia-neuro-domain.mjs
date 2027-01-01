import './nalia-neurorecovery-core.js';
/* Explicit, research-only domain-specific calculations. Each row is an independent
   observation or a documented matched measurement; no clinical classification. */
export const domains={
 mitochondria:{schema:'sample,atp,adp,amp,unit',method:'adenylate energy charge = (ATP + 0.5 ADP)/(ATP + ADP + AMP); ATP/ADP ratio',ro:'Încărcare energetică adenilică și raport ATP/ADP; concentrații în aceeași unitate.',en:'Adenylate energy charge and ATP/ADP ratio; concentrations in the same unit.'},
 inflammation:{schema:'marker,group,control_mean,condition_mean,unit',method:'marker-specific fold change and log2 fold change vs supplied matched control mean',ro:'Modificare relativă per marker inflamator, față de media unui control comparabil.',en:'Marker-specific relative change against a comparable control mean.'},
 fate:{schema:'sample,total_cells,viable_cells,apoptotic_cells',method:'observed viable and apoptotic percentages; separate Wilson 95% binomial intervals',ro:'Proporții observate de celule viabile și apoptotice, cu intervale Wilson 95%; categorii măsurate separat, pot fi suprapuse.',en:'Observed viable and apoptotic proportions, with 95% Wilson intervals; categories measured separately may overlap.'},
 nigrostriatal:{schema:'sample,ipsilateral,contralateral,unit',method:'ipsilateral/contralateral ratio and percentage reduction relative to contralateral hemisphere',ro:'Raport ipsilateral/contralateral și reducere procentuală a markerului; nu stabilește stadiul bolii.',en:'Ipsilateral/contralateral marker ratio and percentage reduction; does not determine disease stage.'},
 recovery:{schema:'sample,baseline,injury,followup,unit,followup_days',method:'fraction of baseline-to-injury deficit restored at follow-up; 100*(followup-injury)/(baseline-injury)',ro:'Procentul deficitului recuperat pe aceeași unitate biologică; pot exista deteriorare și depășirea nivelului inițial.',en:'Percent deficit restored for the same biological unit; deterioration and overshoot are possible.'},
 behavior:{schema:'sample,distance,distance_unit,duration_s,immobile_s',method:'distance/duration (mean speed); immobility fraction; active duration',ro:'Viteză medie, procent de imobilitate și durată activă din observația experimentală.',en:'Mean speed, percentage immobility and active duration from experimental observation.'}
};
const number=(x)=>{if(x==null||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(String(x).trim())||!Number.isFinite(Number(x)))throw Error('number');return Number(x)};
const label=x=>{if(typeof x!=='string'||!x.trim()||x.length>150)throw Error('label');return x};
const nonneg=x=>{x=number(x);if(x<0)throw Error('domain_bounds');return x};
const positive=x=>{x=nonneg(x);if(x===0)throw Error('domain_denominator');return x};
const count=x=>{x=nonneg(x);if(!Number.isSafeInteger(x))throw Error('domain_bounds');return x};
export function wilson(k,n){const p=k/n,z=1.959963984540054,den=1+z*z/n,center=(p+z*z/(2*n))/den,half=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;return [100*Math.max(0,center-half),100*Math.min(1,center+half)]}
export function domainAnalysis(id,data){
 const d=domains[id];if(!d||d.schema.split(',').some(k=>!data.headers.includes(k)))throw Error('schema');
 const seen=new Set();
 return data.rows.map(r=>{
 let out,key;
 if(id==='mitochondria'){
  const sample=label(r.sample),atp=nonneg(r.atp),adp=nonneg(r.adp),amp=nonneg(r.amp),unit=label(r.unit),total=atp+adp+amp;if(total===0)throw Error('domain_denominator');if(!Number.isFinite(total))throw Error('range');
  key=sample;out={sample,unit,atp,adp,amp,energy_charge:(atp+adp/2)/total,atp_adp_ratio:adp===0?null:atp/adp};
 }else if(id==='inflammation'){
  const marker=label(r.marker),group=label(r.group),control_mean=positive(r.control_mean),condition_mean=nonneg(r.condition_mean),unit=label(r.unit),fold_change=condition_mean/control_mean;
  key=JSON.stringify([marker,group,unit]);out={marker,group,unit,control_mean,condition_mean,fold_change,log2fc:condition_mean===0?null:Math.log2(condition_mean)-Math.log2(control_mean),change_pct:100*(fold_change-1)};
 }else if(id==='fate'){
  const sample=label(r.sample),total_cells=count(r.total_cells),viable_cells=count(r.viable_cells),apoptotic_cells=count(r.apoptotic_cells);if(!total_cells||viable_cells>total_cells||apoptotic_cells>total_cells)throw Error('domain_bounds');
  const [viable_ci_low,viable_ci_high]=wilson(viable_cells,total_cells),[apoptotic_ci_low,apoptotic_ci_high]=wilson(apoptotic_cells,total_cells);
  key=sample;out={sample,total_cells,viable_cells,apoptotic_cells,viable_pct:100*viable_cells/total_cells,viable_ci_low,viable_ci_high,apoptotic_pct:100*apoptotic_cells/total_cells,apoptotic_ci_low,apoptotic_ci_high};
 }else if(id==='nigrostriatal'){
  const sample=label(r.sample),ipsilateral=nonneg(r.ipsilateral),contralateral=positive(r.contralateral),unit=label(r.unit),ratio=ipsilateral/contralateral;
  key=sample;out={sample,unit,ipsilateral,contralateral,ratio,reduction_pct:100*(1-ratio)};
 }else if(id==='recovery'){
  const sample=label(r.sample),baseline=number(r.baseline),injury=number(r.injury),followup=number(r.followup),unit=label(r.unit),followup_days=positive(r.followup_days);const recovered_pct=globalThis.NaliaRecoveryCore.recovery(baseline,injury,followup);
  key=JSON.stringify([sample,followup_days]);out={sample,unit,baseline,injury,followup,followup_days,recovered_pct};
 }else{
  const sample=label(r.sample),distance=nonneg(r.distance),distance_unit=label(r.distance_unit),duration_s=positive(r.duration_s),immobile_s=nonneg(r.immobile_s);if(immobile_s>duration_s)throw Error('domain_bounds');
  key=sample;out={sample,distance,distance_unit,duration_s,immobile_s,mean_speed:distance/duration_s,speed_unit:distance_unit+'/s',immobility_pct:100*immobile_s/duration_s,active_s:duration_s-immobile_s};
 }
 if(seen.has(key))throw Error('domain_duplicate');seen.add(key);
 if(Object.values(out).some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('range');
 return out;
 });
}
