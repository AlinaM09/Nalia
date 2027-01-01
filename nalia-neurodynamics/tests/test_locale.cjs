/* Run with Node; verifies the locale layer independent of the biological engine. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..','static'),l=fs.readFileSync(path.join(root,'locale.js'),'utf8'),a=fs.readFileSync(path.join(root,'app.js'),'utf8');
const dict=l.slice(0,l.indexOf('let ndLang='));
const meta=a.slice(a.indexOf('const curatedMetadata='),a.indexOf('let atlasAck='));
const fn=l.slice(l.indexOf('function ndTranslate'),l.indexOf('const T=value'));
const m=new Function(dict+'\nlet ndLang="en";\n'+fn+'\n'+meta+'\nreturn {ndLocalizedResult,atlasPayload,ndTranslate};')();
const raw={type:'signal',provenance:{kind:'synthetic',species:'Sintetic, fără specie biologică',protocol:'Semnal artificial, 2 kHz, impulsuri periodice',sha256_csv:'source-sha',source:'source-id',engine_version:'0.2'},metrics:{samples:10001,event_count:20,event_rate_hz:4},warnings:['Înregistrare scurtă; estimarea ratei poate fi instabilă.']};
const baseline=JSON.stringify(raw),en=m.ndLocalizedResult(raw,'en'),ro=m.ndLocalizedResult(raw,'ro'),atlas=m.atlasPayload(raw);
assert.equal(en.provenance.species,'Synthetic, no biological species');assert.equal(en.provenance.protocol,'Artificial signal, 2 kHz, periodic pulses');assert.equal(en.warnings[0],'Short recording; rate estimation may be unstable.');
assert.equal(ro.provenance.species,raw.provenance.species);assert.deepEqual(en.metrics,raw.metrics);assert.equal(en.provenance.sha256_csv,raw.provenance.sha256_csv);assert.equal(en.provenance.source,raw.provenance.source);assert.equal(JSON.stringify(raw),baseline);
assert.equal(atlas.localized_metadata.en.provenance.species,en.provenance.species);assert.equal(atlas.localized_metadata.ro.warnings[0],ro.warnings[0]);
assert.equal(m.ndTranslate('Rândul 22: structură CSV invalidă.','en'),'Row 22: invalid CSV structure.');
assert.equal(m.ndTranslate('Rezultat salvat în atlasul NALIA.','en'),'Result saved in the NALIA atlas.');
const user={...raw,provenance:{...raw.provenance,protocol:'Protocol original — măsurători ale autorului'}};assert.equal(m.ndLocalizedResult(user,'en').provenance.protocol,user.provenance.protocol);
console.log('PASS: selected-language NeuroDynamics export, provenance, warnings, atlas metadata and dynamic status; source values preserved.');
