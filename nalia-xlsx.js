/* NALIA XLSX reader: bounded, local, values only, no network. */
const NaliaXLSX=(()=>{
"use strict";
const fail=m=>{throw Error(m)}, decoder=new TextDecoder("utf-8",{fatal:true});
const xml=s=>{if(/<!DOCTYPE|<!ENTITY/i.test(s))fail("XML nesigur.");const d=new DOMParser().parseFromString(s,"application/xml");if(d.getElementsByTagName("parsererror").length)fail("XML invalid.");return d};
const all=(d,n)=>Array.from(d.getElementsByTagNameNS("*",n)),first=(d,n)=>all(d,n)[0];
const crcTable=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(a){let c=0xffffffff;for(const b of a)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
async function archive(buffer){
 const a=new Uint8Array(buffer),v=new DataView(buffer),u16=i=>v.getUint16(i,true),u32=i=>v.getUint32(i,true);
 if(a.length>10000000||a.length<22)fail("Dimensiune XLSX invalidă.");
 let end=-1;for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===a.length){end=i;break}
 if(end<0||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))fail("ZIP invalid sau multipart.");
 const count=u16(end+10),start=u32(end+16),size=u32(end+12);if(count>1000||start+size!==end)fail("Arhivă incompatibilă.");
 let pos=start,total=0;const entries=new Map();
 for(let i=0;i<count;i++){
  if(pos+46>end||u32(pos)!==0x02014b50)fail("Director ZIP invalid.");
  const flags=u16(pos+8),method=u16(pos+10),checksum=u32(pos+16),compressed=u32(pos+20),plain=u32(pos+24),nl=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),off=u32(pos+42);
  if(pos+46+nl+extra+comment>end||flags&1||![0,8].includes(method)||u16(pos+34)||plain>25000000||compressed>10000000)fail("ZIP incompatibil.");
  const name=decoder.decode(a.subarray(pos+46,pos+46+nl));pos+=46+nl+extra+comment;
  if(name.includes("\\")||name.startsWith("/")||name.split("/").includes("..")||entries.has(name)||/vbaProject|externalLinks|embeddings/i.test(name))fail("Arhivă cu extensii nesuportate.");
  total+=plain;if(total>60000000)fail("Arhivă decomprimată prea mare.");
  if(off+30>start||u32(off)!==0x04034b50||u16(off+8)!==method||u16(off+6)&1)fail("Antet ZIP invalid.");
  const n=u16(off+26),e=u16(off+28),data=off+30+n+e;
  if(data+compressed>start||decoder.decode(a.subarray(off+30,off+30+n))!==name)fail("Intrare ZIP invalidă.");
  entries.set(name,{method,checksum,plain,data,compressed});
 }
 if(pos!==end)fail("Director ZIP inconsistent.");
 return async name=>{
  const e=entries.get(name);if(!e)return null;let bytes=a.subarray(e.data,e.data+e.compressed);
  if(e.method===8){const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")),r=stream.getReader();let parts=[],n=0;try{for(;;){let x=await r.read();if(x.done)break;n+=x.value.length;if(n>e.plain||n>25000000){await r.cancel();fail("Decompresie excesivă.");}parts.push(x.value)}}finally{r.releaseLock()}bytes=new Uint8Array(n);let p=0;for(const z of parts){bytes.set(z,p);p+=z.length}}
  if(bytes.length!==e.plain||crc(bytes)!==e.checksum)fail("Integritate ZIP invalidă.");return decoder.decode(bytes);
 };
}
async function open(buffer){
 const read=await archive(buffer),wb=xml(await read("xl/workbook.xml")||fail("Workbook lipsă.")),rels=xml(await read("xl/_rels/workbook.xml.rels")||fail("Relații workbook lipsă."));
 const map=new Map(all(rels,"Relationship").map(r=>[r.getAttribute("Id"),r]));
 const sheets=all(wb,"sheet").filter(s=>!s.getAttribute("state")||s.getAttribute("state")==="visible").map(s=>{
 const id=s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id"),r=map.get(id);if(!r||r.getAttribute("TargetMode")==="External"||!r.getAttribute("Type").endsWith("/worksheet"))fail("Foaie incompatibilă.");
 const target=r.getAttribute("Target"),path=target.startsWith("/")?target.slice(1):"xl/"+target;
 if(!/^xl\/worksheets\/[A-Za-z0-9_.-]+\.xml$/.test(path))fail("Cale foaie invalidă.");return {name:s.getAttribute("name"),path};
 });
 if(!sheets.length||sheets.length>100)fail("Număr de foi incompatibil.");
 const ss=await read("xl/sharedStrings.xml"),shared=ss?all(xml(ss),"si").map(s=>all(s,"t").map(x=>x.textContent).join("")):[];
 const st=await read("xl/styles.xml");let formats=[];
 if(st){const d=xml(st),custom=new Map(all(d,"numFmt").map(x=>[Number(x.getAttribute("numFmtId")),x.getAttribute("formatCode")]));const xf=first(d,"cellXfs");formats=xf?all(xf,"xf").map(x=>{const n=Number(x.getAttribute("numFmtId")||0),fmt=custom.get(n)||"";return [14,15,16,17,18,19,20,21,22,27,28,29,30,31,32,33,34,35,36,45,46,47,50,51,52,53,54,55,56,57,58].includes(n)||/[ydhs]|\bm+\b/i.test(fmt.replace(/"[^"]*"|\\./g,""))}):[]}
 async function sheet(i){
 const s=sheets[i];if(!s)fail("Selectați foaia.");const d=xml(await read(s.path)||fail("Foaie lipsă."));
 if(all(d,"mergeCell").length)fail("Eliminați celulele îmbinate.");
 const rows=[];let width=0,previous=0;
 for(const r of all(d,"row")){
 const rn=Number(r.getAttribute("r"));if(!Number.isInteger(rn)||rn<=previous||rn>100001)fail("Rând invalid sau limită depășită.");previous=rn;
 const row=[],seen=new Set();
 for(const c of all(r,"c")){
 const addr=/^([A-Z]+)([1-9]\d*)$/.exec(c.getAttribute("r")||"");if(!addr||Number(addr[2])!==rn)fail("Adresă celulă invalidă.");
 let col=0;for(const z of addr[1])col=col*26+z.charCodeAt(0)-64;col--;if(col>=250||seen.has(col))fail("Coloană invalidă sau duplicată.");seen.add(col);
 const type=c.getAttribute("t")||"n",val=first(c,"v")?.textContent??"",style=Number(c.getAttribute("s")||0);
 if(first(c,"f"))fail("Formula Excel detectată. Copiați și lipiți numai valorile înainte de import.");
 if(type==="e"||type==="d"||(type==="n"&&val!==""&&formats[style]))fail("Celulă de eroare sau dată Excel. Convertiți datele în text ISO.");
 let value;
 if(type==="s"){const n=Number(val);if(val===""||!Number.isInteger(n)||n<0||n>=shared.length)fail("Șir partajat invalid.");value=shared[n]}
 else if(type==="inlineStr")value=all(c,"t").map(x=>x.textContent).join("");
 else if(type==="b"){if(!["0","1"].includes(val))fail("Boolean invalid.");value=val}
 else if(["n","str"].includes(type))value=val;else fail("Tip de celulă nesuportat.");
 if(value.length>10000)fail("Celulă prea mare.");row[col]=value;if(value.trim())width=Math.max(width,col+1);
 }
 if(row.some(v=>v.trim()))rows.push(row);
 }
 if(rows.length<2||!width||rows.length*width>2000000)fail("Foaie goală sau prea mare.");
 const filled=rows.map(r=>Array.from({length:width},(_,i)=>r[i]??""));
 const header=filled.shift().map(x=>x.trim());if(header.some(x=>!x)||new Set(header).size!==header.length)fail("Antet gol sau duplicat.");
 return {header,rows:filled,worksheet:s.name};
 }
 return {sheets:sheets.map(s=>s.name),sheet};
}
return {open};
})();
