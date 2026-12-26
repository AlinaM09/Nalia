import json,sys,unittest,hashlib
from pathlib import Path
from fastapi.testclient import TestClient
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from app import app
from engine import analyze_spikes,burst_summary
MANIFEST=json.loads((ROOT/'examples'/'experimental_manifest.json').read_text())
class ExperimentalTests(unittest.TestCase):
 def setUp(self):self.client=TestClient(app)
 def req(self,mode,kind='experimental',config=None):
  item=MANIFEST[mode];raw=(ROOT/'examples'/item['file']).read_text()
  self.assertEqual(hashlib.sha256(raw.encode()).hexdigest(),item['sha256_csv'])
  return self.client.post('/api/analyze/'+mode,json={'csv':raw,'meta':{**item['meta'],'kind':kind},'config':config or {}})
 def test_real_waveform_reference(self):
  r=self.req('signal');self.assertEqual(r.status_code,200);v=r.json();m=v['metrics']
  self.assertEqual(m['samples'],100000);self.assertAlmostEqual(m['sampling_hz'],20000,places=4)
  self.assertEqual(m['event_count'],24);self.assertAlmostEqual(m['duration_s'],4.99995)
  ref=MANIFEST['signal']['reference']['peak_times_s']
  self.assertEqual(len(ref),len(v['event_times_s']))
  self.assertTrue(all(0<=p-t<0.005 for p,t in zip(ref,v['event_times_s'])))
  self.assertTrue(v['provenance']['source_verified'])
 def test_real_timestamps_numpy_reference(self):
  result=self.req('spikes');self.assertEqual(result.status_code,200);v=result.json()
  self.assertTrue(v['provenance']['source_verified']);self.assertEqual(len(v['units']),9)
  ref=MANIFEST['spikes']['reference']['units']
  self.assertEqual(v['metrics']['events'],sum(u['event_count'] for u in ref))
  for a,b in zip(v['units'],ref):
   self.assertEqual(a['unit_id'],b['unit_id']);self.assertEqual(a['event_count'],b['event_count'])
   for f in ['span_s','span_rate_hz','isi_cv']:self.assertAlmostEqual(a[f],b[f],places=9)
 def test_real_cannot_be_synthetic(self):
  self.assertEqual(self.req('signal','synthetic').status_code,400)
 def test_assets_and_manifest(self):
  for mode,item in MANIFEST.items():
   r=self.client.get('/examples/'+item['file'])
   self.assertEqual(r.status_code,200)
   self.assertEqual(hashlib.sha256(r.content).hexdigest(),item['sha256_csv'])
 def test_burst_boundary_and_terminal(self):
  r=burst_summary([0,.079,.238,.398,.450])
  self.assertEqual(r['burst_count_complete'],1);self.assertEqual(r['observed_spikes_in_bursts'],5)
  self.assertTrue(r['terminal_burst_censored'])
 def test_invalid_timestamps(self):
  meta=MANIFEST['spikes']['meta']
  for raw in ['unit_id,time_s\na,1\na,1\n','unit_id,time_s\na,2\na,1\n','unit_id,time_s\na,-1\na,1\n']:
   with self.assertRaises(ValueError):analyze_spikes(raw,meta)
 def test_uploaded_data_not_verified(self):
  meta=MANIFEST['spikes']['meta']
  r=self.client.post('/api/analyze/spikes',json={'csv':'unit_id,time_s\nx,0\nx,1\nx,2\n','meta':meta})
  self.assertEqual(r.status_code,200);self.assertFalse(r.json()['provenance']['source_verified'])
 def test_known_metadata_canonical(self):
  item=MANIFEST['spikes'];raw=(ROOT/'examples'/item['file']).read_text()
  r=self.client.post('/api/analyze/spikes',json={'csv':raw,'meta':{'kind':'experimental','source':'fake source','species':'Danio rerio'}})
  self.assertEqual(r.status_code,200);self.assertEqual(r.json()['provenance']['species'],'Mus musculus')
  self.assertEqual(r.json()['provenance']['source'],item['meta']['source'])
if __name__=='__main__':unittest.main()
