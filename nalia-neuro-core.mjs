/* NALIA EM | Neuroarchitecture. Research calculations run locally in the browser. */
export const VERSION = '0.2.0';
export const LIMIT = 20000;
export function parseCSV(raw) {
  raw = String(raw).replace(/^\uFEFF/, '');
  const first = raw.split(/\r?\n/,1)[0];
  const delimiter = first.includes(';') && !first.includes(',') ? ';' : first.includes('\t') && !first.includes(',') ? '\t' : ',';
  const rows=[]; let row=[], cell='', quoted=false, ended=false;
  const pushCell=()=>{row.push(cell.trim()); cell=''; ended=false;};
  const pushRow=()=>{pushCell(); if(row.some(Boolean)) rows.push(row); row=[];};
  for(let i=0;i<raw.length;i++){
    const c=raw[i];
    if(quoted){if(c==='"' && raw[i+1]==='"'){cell+='"';i++;}else if(c==='"'){quoted=false;ended=true;}else cell+=c;continue;}
    if(c==='"' && !cell && !ended){quoted=true;continue;}
    if(c===delimiter){pushCell();continue;}
    if(c==='\n'||c==='\r'){if(c==='\r'&&raw[i+1]==='\n')i++;pushRow();continue;}
    if(ended && !/\s/.test(c))throw Error('csv_quote');
    if(c==='"')throw Error('csv_quote');
    cell+=c;
  }
  if(quoted)throw Error('csv_quote');
  if(cell||row.length)pushRow();
  if(rows.length<2)throw Error('empty');
  if(rows.length>LIMIT+1)throw Error('limit');
  const headers=rows.shift().map(x=>x.toLowerCase());
  if(headers.some(x=>!x)||new Set(headers).size!==headers.length)throw Error('headers');
  if(rows.some(r=>r.length!==headers.length))throw Error('columns');
  return {headers, rows:rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]])))};
}
const requireColumns=(data,keys)=>{if(keys.some(k=>!data.headers.includes(k)))throw Error('schema');};
const num=(x,err='number')=>{if(x==null||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(String(x).trim())||!Number.isFinite(Number(x)))throw Error(err);return Number(x)};
const name=x=>{if(!x||String(x).length>150)throw Error('label');return String(x)};
// Only absolute cell-outcome proportions have a biological [0,100] or [0,1] bound.
// Relative changes, percent of control, assay intensity and fold change are not proportions.
const labelKey=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[_-]/g,' ').replace(/\s+/g,' ').trim();
const absoluteCellOutcomes=new Set([
 'viability','cell viability','neuronal viability','neuron viability','viable cells','viable neurons','live cells','live neurons',
 'survival','cell survival','neuronal survival','neuron survival','surviving cells','surviving neurons',
 'apoptosis','cell apoptosis','neuronal apoptosis','apoptotic cells','apoptotic neurons','cell death','neuronal death','dead cells','dead neurons',
 'viabilitate','viabilitate celulara','viabilitate neuronala','celule viabile','neuroni viabili','celule vii','neuroni vii',
 'supravietuire','supravietuire celulara','supravietuire neuronala','celule supravietuitoare','neuroni supravietuitori',
 'apoptoza','apoptoza celulara','apoptoza neuronala','celule apoptotice','neuroni apoptotici','moarte celulara','moarte neuronala','celule moarte','neuroni morti'
]);
const percentageUnits=new Set(['%','percent','percentage','pct','procent','procente']);
const fractionUnits=new Set(['fraction','proportion','fractie','proportie']);
function validateBiologicalValue(endpoint,unit,value){
 const u=labelKey(unit);
 const e=labelKey(endpoint).replace(/\s*\(\s*(%|percent|percentage|procent|fraction|proportion|fractie|proportie)\s*\)$/, '').replace(/^(percentage of|percent of|procent(ul)? de|proportia de|fraction of|proportion of)\s+/, '').replace(/\s+(percentage|percent|procent|fraction|proportion|fractie|proportie)$/, '').trim();
 if(!absoluteCellOutcomes.has(e))return;
 if(percentageUnits.has(u)&&(value<0||value>100))throw Error('biological_percent');
 if(fractionUnits.has(u)&&(value<0||value>1))throw Error('biological_fraction');
}

export function summary(data){
  requireColumns(data,['group','endpoint','value','unit']);
  const map=new Map();
  for(const r of data.rows){
    const group=name(r.group), endpoint=name(r.endpoint), unit=name(r.unit), value=num(r.value);
    validateBiologicalValue(endpoint,unit,value);
    const key=JSON.stringify([endpoint,unit,group]);if(!map.has(key))map.set(key,{endpoint,unit,group,values:[]});
    map.get(key).values.push(value);
  }
  return [...map.values()].map(({endpoint,unit,group,values:v})=>{
    const n=v.length, mean=v.reduce((s,x)=>s+x/n,0), sd=n>1?Math.sqrt(v.reduce((s,x)=>s+(x-mean)**2/(n-1),0)):null;
    const min=Math.min(...v),max=Math.max(...v);
    if(!Number.isFinite(mean)||sd!==null&&!Number.isFinite(sd))throw Error('range');
    return {endpoint,unit,group,n,mean,sd,min,max};
  });
}
export function bh(p){
  const n=p.length, ranked=p.map((x,i)=>[x,i]).sort((a,b)=>a[0]-b[0]), q=Array(n);let next=1;
  for(let k=n-1;k>=0;k--){const [x,i]=ranked[k];next=Math.min(next,x*n/(k+1),1);q[i]=next;}
  return q;
}
export function transcriptome(data){
  requireColumns(data,['gene','control_mean','condition_mean','p_value']);
  const used=new Set();
  const rows=data.rows.map(r=>{
    const gene=name(r.gene);if(used.has(gene))throw Error('duplicate');used.add(gene);
    const control_mean=num(r.control_mean), condition_mean=num(r.condition_mean), p_value=num(r.p_value,'pvalue');
    if(control_mean<=0||condition_mean<=0)throw Error('expression');
    if(p_value<0||p_value>1)throw Error('pvalue');
    const log2fc=Math.log2(condition_mean)-Math.log2(control_mean);
    return {gene,control_mean,condition_mean,log2fc,p_value};
  });
  const corrected=bh(rows.map(r=>r.p_value));
  return rows.map((r,i)=>({...r,q_value:corrected[i]}));
}
export function csv(rows){
  if(!rows.length)return '';
  const keys=[...new Set(rows.flatMap(Object.keys))];
  const escape=v=>{if(v===null||v===undefined)return '';let s=String(v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
  return [keys.join(','),...rows.map(r=>keys.map(k=>escape(r[k])).join(','))].join('\r\n')+'\r\n';
}

