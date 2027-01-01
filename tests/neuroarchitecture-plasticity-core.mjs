import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {analyzePlasticity,MODES} from '../nalia-neuroplasticity.mjs';
const f=JSON.parse(await readFile(new URL('./neuroarchitecture-plasticity-fixtures.json',import.meta.url),'utf8'));
const approx=(a,b)=>assert(Math.abs(a-b)<1e-8);
for(const [mode,expected] of Object.entries({synaptic:50,intrinsic:.01,homeostatic:100,structural:50,molecular:1}))
 approx(analyzePlasticity(mode,f[mode]).rows[0][MODES[mode].metric],expected);
const r=analyzePlasticity('prediction',f.prediction);assert.equal(r.summary.calibration_groups,9);assert(Number.isFinite(r.summary.halfwidth));assert.equal(r.summary.train_groups,4);assert.equal(r.summary.test_groups,1);
const changed=structuredClone(f.prediction);for(const row of changed)if(row.split==='test')row.followup+=5;
assert.deepEqual(analyzePlasticity('prediction',changed).rows.map(r=>r.predicted_restoration_pct),r.rows.map(r=>r.predicted_restoration_pct));
assert.equal(analyzePlasticity('prediction',f.prediction.filter(r=>r.group_id!=='g12')).summary.halfwidth,null);
assert.throws(()=>analyzePlasticity('synaptic',[...f.synaptic,f.synaptic[0]]),/Duplicate/);
assert.throws(()=>analyzePlasticity('homeostatic',f.homeostatic.map((r,i)=>i===0?{...r,firing_hz:-1}:r)),/Negative/);
assert.throws(()=>analyzePlasticity('intrinsic',f.intrinsic.slice(0,-1)),/matching current/);
assert.throws(()=>analyzePlasticity('structural',f.structural.map(r=>({...r,metric:'branch_count',value:1.5}))),/integer/);
const leak=structuredClone(f.prediction);leak[0].split='test';assert.throws(()=>analyzePlasticity('prediction',leak),/leakage/);
const late=structuredClone(f.prediction);late[0].feature_time_h=20;assert.throws(()=>analyzePlasticity('prediction',late),/temporal ordering/);
assert.throws(()=>analyzePlasticity('molecular',f.molecular.map((r,i)=>({...r,unit:i?'pg':'ng'}))),/Mixed unit/);
console.log('PASS: 16 synthetic calculation, partitioning and rejection checks; not biological validation.');
