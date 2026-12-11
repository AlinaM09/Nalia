/* NALIA export utilities; no external resources. */
const NaliaReport=(()=>{
"use strict";
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const fmt=v=>v==null?"—":typeof v==="number"?Number.isInteger(v)?String(v):v.toPrecision(7):String(v);
function csv(rows){if(!rows.length)throw Error("Fără rezultate.");const keys=[...new Set(rows.flatMap(Object.keys))],cell=v=>{let s=v==null?"":String(v);if(typeof v==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [keys.map(cell).join(","),...rows.map(r=>keys.map(k=>cell(r[k])).join(","))].join("\r\n")}
function flatten(o,p="",out=[]){for(const [k,v] of Object.entries(o)){if(v!==null&&typeof v==="object")flatten(v,p+k+" / ",out);else out.push({indicator:p+k,value:v})}return out}
function svg(report){
 const genomic=report.method==="normalized_log2_expression_welch_bh";let points;
 if(genomic)points=report.rows.filter(r=>r.q!==null&&Number.isFinite(r.log2_difference)).map(r=>({x:r.log2_difference,y:-Math.log10(Math.max(r.q,1e-300)),label:r.gene,hit:r.q<=.05}));
 else if(report.method==="experimental_ic50_conversion"){points=report.rows.filter(r=>r.pic50!==null).map((r,i)=>({x:i+1,y:r.pic50,label:r.compound,hit:false}))}
 else return null;
 if(!points.length)return null;
 const w=780,h=450,l=92,r=26,t=56,b=76,pw=w-l-r,ph=h-t-b;
 let xmin=genomic?Math.min(0,...points.map(p=>p.x)):0,xmax=Math.max(...points.map(p=>p.x)),ymin=genomic?0:Math.min(...points.map(p=>p.y)),ymax=Math.max(genomic?1.30103:ymin,...points.map(p=>p.y));
 if(xmax===xmin){xmin-=1;xmax+=1}if(ymax===ymin){ymin-=1;ymax+=1}const dx=(xmax-xmin)*.05,dy=(ymax-ymin)*.05;xmin-=dx;xmax+=dx;if(!genomic)ymin-=dy;ymax+=dy;
 const X=x=>l+(x-xmin)/(xmax-xmin)*pw,Y=y=>t+ph-(y-ymin)/(ymax-ymin)*ph;
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/><g font-family="Georgia, serif" fill="#193f3e" font-size="12"><text x="390" y="29" text-anchor="middle" font-size="20">'+(genomic?"Differential expression · adjusted p":"Experimental pIC50")+'</text>';
 for(let i=0;i<=5;i++){const x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;s+='<path d="M'+l+' '+Y(y)+' H'+(w-r)+'" stroke="#e1e9e3"/><text x="'+(l-9)+'" y="'+(Y(y)+4)+'" text-anchor="end">'+esc(fmt(y))+'</text><text x="'+X(x)+'" y="'+(h-b+21)+'" text-anchor="middle">'+esc(fmt(x))+'</text>'}
 s+='<path d="M'+l+' '+t+' V'+(h-b)+' H'+(w-r)+'" stroke="#40574e" fill="none"/>';
 if(genomic)s+='<path d="M'+l+' '+Y(1.30103)+' H'+(w-r)+'" stroke="#99744b" stroke-dasharray="5 4"/>';
 for(const p of points)s+='<circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="3.6" fill="'+(p.hit?"#176758":"#94a79a")+'" opacity=".8"><title>'+esc(p.label)+'</title></circle>';
 return s+'<text x="390" y="427" text-anchor="middle">'+(genomic?"Mean log2 expression difference (case − control)":"Compound index (input order)")+'</text><text transform="translate(21 220) rotate(-90)" text-anchor="middle">'+(genomic?"−log10 BH q (zero clipped at 300)":"pIC50")+'</text></g></svg>';
}
function html(report,rows,figure=null){const keys=[...new Set(rows.flatMap(Object.keys))],meta=Object.fromEntries(Object.entries(report).filter(([k])=>k!=="rows"&&k!=="metrics"));return '<!doctype html><html lang="en"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>NALIA research report</title><style>body{font:15px Georgia,serif;color:#193f3e;margin:32px}h1{font-weight:normal}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border-bottom:1px solid #d2dfd7;padding:7px;text-align:left;overflow-wrap:anywhere}svg{max-width:100%;height:auto}pre{white-space:pre-wrap;overflow-wrap:anywhere}thead{display:table-header-group}@media print{body{margin:0}tr{break-inside:avoid}}</style><h1>NALIA — Research report</h1><p>Generated '+esc(new Date().toISOString())+'</p><pre>'+esc(JSON.stringify(meta,null,2))+'</pre>'+(figure||"")+'<table><thead><tr>'+keys.map(k=>'<th>'+esc(k)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+keys.map(k=>'<td>'+esc(fmt(r[k]))+'</td>').join("")+'</tr>').join("")+'</tbody></table></html>'}
function save(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
return {csv,flatten,svg,html,save};
})();if(typeof module!=="undefined")module.exports=NaliaReport;
