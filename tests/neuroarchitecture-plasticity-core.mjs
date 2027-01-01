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
// Floating-point regressions: exact rational spike-count means in 300-s bins.
const bins=(counts,phases)=>counts.map((c,i)=>({group_id:'precision',unit_id:'synthetic',condition:'synthetic',time_h:i/12,phase:phases[i],firing_hz:c/300}));
const b36=Array(36).fill(1);const zeroDef=analyzePlasticity('homeostatic',bins([...b36,1,2,2],[...Array(36).fill('baseline'),'perturbation','followup','followup'])).rows[0];
assert.equal(zeroDef.distance_restored_pct,null,'Mathematically zero perturbation must be undefined, not huge negative');
const band=analyzePlasticity('homeostatic',bins([...Array(36).fill(10),20,11,9],[...Array(36).fill('baseline'),'perturbation','followup','followup'])).rows[0];
assert.equal(band.within_10pct_at_last_two,true,'Both exact 10% endpoints included');approx(band.first_observed_sustained_return_h,1/12);
const outside=analyzePlasticity('homeostatic',bins([...Array(36).fill(10),20,12,9],[...Array(36).fill('baseline'),'perturbation','followup','followup'])).rows[0];assert.equal(outside.within_10pct_at_last_two,false);assert.equal(outside.first_observed_sustained_return_h,null);
const tiny=analyzePlasticity('homeostatic', [{group_id:'p',unit_id:'u',condition:'c',time_h:0,phase:'baseline',firing_hz:1e-12},{group_id:'p',unit_id:'u',condition:'c',time_h:1,phase:'baseline',firing_hz:1e-12},{group_id:'p',unit_id:'u',condition:'c',time_h:2,phase:'perturbation',firing_hz:2e-12},{group_id:'p',unit_id:'u',condition:'c',time_h:3,phase:'followup',firing_hz:1e-12},{group_id:'p',unit_id:'u',condition:'c',time_h:4,phase:'followup',firing_hz:1e-12}]).rows[0];approx(tiny.distance_restored_pct,100);
console.log('PASS: precision regression cases, exact zero and inclusive threshold; small nonzero values retained.');

await import('./neuroarchitecture-homeostatic-core.mjs');
