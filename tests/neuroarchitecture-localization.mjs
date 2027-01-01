import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzePlasticity,MODES} from '../nalia-neuroplasticity.mjs';
import {domains,domainAnalysis} from '../nalia-neuro-domain.mjs';
import {messageLabel,localizeNeuroRecord,localizeResearch,fieldLabel,reportText} from '../nalia-neuro-localization.mjs';
import {pdf,xlsx,recoveryExportCSV} from '../nalia-neuro-export.mjs';
const fixtures=JSON.parse(readFileSync(new URL('./neuroarchitecture-plasticity-fixtures.json',import.meta.url)));
for(const [mode,rows] of Object.entries(fixtures)){
 const canonical=analyzePlasticity(mode,rows),snapshot=JSON.stringify(canonical);
 const ro=localizeResearch(canonical,'ro'),en=localizeResearch(ro,'en');
 assert.deepEqual(ro.rows,canonical.rows);
 assert.deepEqual(ro.summary,canonical.summary);
 assert.deepEqual(ro.model,canonical.model);
 assert.deepEqual(en,canonical);
 assert.equal(JSON.stringify(canonical),snapshot);
 assert.notEqual(ro.limitations[0],canonical.limitations[0]);
 assert.notEqual(fieldLabel(MODES[mode].metric,'ro'),MODES[mode].metric);
 const csv=recoveryExportCSV(canonical.rows);
 assert.ok(csv.includes(MODES[mode].metric));
}
for(const domain of Object.values(domains))assert.notEqual(messageLabel(domain.method,'ro'),domain.method);
for(const source of ['nalia-neuroplasticity.mjs','nalia-neurorecovery-core.js','nalia-neurorecovery-extensions.mjs']){
 const content=readFileSync(new URL('../'+source,import.meta.url),'utf8');
 for(const [,msg] of content.matchAll(/throw Error\(['"]([^'"]+)['"]\)/g))assert.notEqual(messageLabel(msg,'ro'),msg,source+': '+msg);
}
const original={modules:[{module:'neurodynamics',rows:[{metric:'event_count',value:20}],source_payload:{type:'signal',provenance:{species:'Sintetic, fără specie biologică',source:'ID',sha256_csv:'SHA'},warnings:['Înregistrare scurtă; estimarea ratei poate fi instabilă.'],metrics:{event_count:20}}},{module:'recovery',method:domains.recovery.method,rows:[{sample:'No external validation',recovered_pct:50}],research_result:{limitations:['No external validation']}}]};
const before=JSON.stringify(original),ro=localizeNeuroRecord(original,'ro'),en=localizeNeuroRecord(original,'en');
assert.equal(ro.modules[1].rows[0].sample,'No external validation');
assert.equal(ro.modules[1].rows[0].recovered_pct,50);
assert.equal(ro.modules[1].research_result.limitations[0],'Fără validare externă.');
assert.equal(en.modules[0].source_payload.provenance.source,'ID');
assert.equal(en.modules[0].source_payload.provenance.sha256_csv,'SHA');
assert.equal(en.modules[0].source_payload.warnings[0],'Short recording; rate estimation may be unstable.');
assert.equal(JSON.stringify(original),before);
const report=reportText(ro,'ro');assert.match(report,/Deficit recuperat/);assert.match(report,/Fără validare externă/);
const r={predictions:[{neuron:'șoarece',log2FoldChange:1.234}],limitations:['No external validation']};
const zipText=new TextDecoder().decode(xlsx(r,{module:'recovery',report_language:'ro'}));
assert.match(zipText,/name="Rezultate"/);assert.match(zipText,/name="Metadate"/);assert.match(zipText,/name="Sinteză"/);assert.match(zipText,/name="Glosar"/);
assert.match(zipText,/log2FoldChange/);assert.match(zipText,/șoarece/);
assert.match(new TextDecoder().decode(xlsx(r,{module:'recovery',report_language:'en'})),/name="Results"/);
assert.doesNotMatch(new TextDecoder().decode(xlsx(r,{module:'recovery'})),/name="Glossary"/);
for(const lang of ['ro','en']){const p=new TextDecoder().decode(pdf(r,{module:'recovery',report_language:lang}));assert.ok(p.startsWith('%PDF-1.4'));assert.match(p,/\/ToUnicode/);assert.ok(p.endsWith('%%EOF'));}
console.log('PASS: bilingual algorithm errors, six analyses, domain methods, reports, atlas, workbook names, canonical values and Unicode PDF.');
