import {validRecord,loadResults,saveResults} from './nalia-neuro-storage.mjs?v=20270102-homeostasis-1';
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const flat=(x)=>Object.fromEntries(Object.entries(x).filter(([k,v])=>v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v)));
export function externalRecord(module,payload,source){
 if(!obj(payload)||JSON.stringify(payload).length>3_000_000)throw Error('external_format');
 let rows,method,count;
 if(module==='neurodynamics'){
  if(!['signal','spikes','panel'].includes(payload.type)||!obj(payload.provenance)||typeof payload.provenance.engine_version!=='string'||!Array.isArray(payload.warnings))throw Error('external_format');
  if(payload.type==='signal'){
   if(!obj(payload.metrics)||!Number.isSafeInteger(payload.metrics.samples)||payload.metrics.samples<=0)throw Error('external_format');
   rows=Object.entries(flat(payload.metrics)).map(([metric,value])=>({metric,value}));count=payload.metrics.samples;
  }else{
   if(!Array.isArray(payload.units)||!payload.units.length||!payload.units.every(obj))throw Error('external_format');
   rows=payload.units.map(flat);count=rows.length;
  }
  method='NeuroDynamics '+payload.provenance.engine_version+' / '+payload.type+' (engine output; no recalculation)';
 }else if(module==='pharmacology'){
  if(Array.isArray(payload.records)&&payload.records.length&&payload.records.every(obj)){
   rows=payload.records.flatMap(r=>r.error?[{id:String(r.id??''),error:String(r.error)}]:[{id:String(r.id??''),...flat(r.properties||{}),endpoints_json:JSON.stringify(r.endpoints||{})}]);count=payload.records.length;method='Predictive pharmacology / molecular engine output';
  }else if(payload.engine==='ADMET-AI'&&Array.isArray(payload.results)&&payload.results.length&&payload.results.every(r=>obj(r)&&obj(r.properties))){
   rows=payload.results.flatMap(r=>Object.entries(flat(r.properties)).map(([endpoint,value])=>({smiles:String(r.smiles??''),endpoint,value,version:String(payload.version??'')})));count=payload.results.length;method='ADMET-AI / predicted properties (not clinical diagnosis)';
  }else throw Error('external_format');
 }else throw Error('external_format');
 const record={schema_version:'0.2.0',module,method,generated_at:new Date().toISOString(),input_count:count,rows,external_source:source,source_payload:payload};
 if(!rows.length||!validRecord(record))throw Error('external_format');return record;
}
export function storeExternal(storage,module,payload,source){
 const state=loadResults(storage);if(!state.ok)return false;
 const record=externalRecord(module,payload,source);state.records.set(module,record);return saveResults(storage,state.records);
}

