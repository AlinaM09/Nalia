export const STORAGE_KEY='nalia.neuroarchitecture.results.v1';
export const LOCAL_MODULES=['transcriptome','mitochondria','inflammation','fate','nigrostriatal','recovery','behavior'];
export const EXTERNAL_MODULES=['neurodynamics','pharmacology'];
const PLASTICITY_MODULES=['synaptic','intrinsic','homeostatic','structural','molecular','prediction','homeostatic_prediction'].map(id=>'plasticity-'+id);
const ids=new Set([...LOCAL_MODULES,...EXTERNAL_MODULES,...PLASTICITY_MODULES]);
export function validRecord(r){
 return !!r&&ids.has(r.module)&&typeof r.method==='string'&&typeof r.generated_at==='string'&&Number.isSafeInteger(r.input_count)&&r.input_count>=0&&Array.isArray(r.rows)&&r.rows.length<=20000&&r.rows.every(row=>row&&typeof row==='object'&&!Array.isArray(row)&&Object.values(row).every(v=>v===null||typeof v==='string'||typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'));
}
export function loadResults(storage){
 try{const raw=storage.getItem(STORAGE_KEY);if(!raw)return {records:new Map(),ok:true};const r=JSON.parse(raw);if(r.version!==1||!Array.isArray(r.records)||!r.records.every(validRecord))throw Error();return {records:new Map(r.records.map(v=>[v.module,v])),ok:true};}catch{return {records:new Map(),ok:false}}
}
export function saveResults(storage,records){try{storage.setItem(STORAGE_KEY,JSON.stringify({version:1,records:[...records.values()]}));return true;}catch{return false}}
export function clearResults(storage){try{storage.removeItem(STORAGE_KEY);return true;}catch{return false}}

