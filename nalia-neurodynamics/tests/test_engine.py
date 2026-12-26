import unittest, math, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from engine import analyze_signal,analyze_panel,relation,crossing
ROOT=Path(__file__).resolve().parents[1]
META=dict(kind="synthetic",source="NALIA-SYNTHETIC",species="synthetic",protocol="deterministic test",biological_level="single_recording")
PANEL={**META,"biological_level":"cell","matched":True}
SIG=(ROOT/"examples/SYNTHETIC_signal.csv").read_text()
SERIES=(ROOT/"examples/SYNTHETIC_panel.csv").read_text()
class EngineTests(unittest.TestCase):
 def test_signal_known_count(self):
  r=analyze_signal(SIG,META);m=r["metrics"]
  self.assertEqual(m["samples"],10001)
  self.assertEqual(m["event_count"],20)
  self.assertAlmostEqual(m["event_rate_hz"],4)
  self.assertAlmostEqual(m["mean_isi_ms"],250,places=2)
  self.assertLess(m["isi_cv"],1e-4)
  self.assertAlmostEqual(m["sampling_hz"],2000)
  self.assertEqual(r["provenance"]["kind"],"synthetic")
 def test_signal_requires_time_order(self):
  bad=SIG.replace("0.0005,","0.0000,",1)
  with self.assertRaises(ValueError):analyze_signal(bad,META)
 def test_nonfinite_rejected(self):
  bad="time_s,voltage_mV\n0,NaN\n"
  with self.assertRaises(ValueError):analyze_signal(bad,META)
 def test_signal_metadata(self):
  with self.assertRaises(ValueError):analyze_signal(SIG,{**META,"kind":""})
 def test_panel_temporal_and_twins(self):
  r=analyze_panel(SERIES,PANEL);self.assertEqual(len(r["units"]),3)
  a=next(x for x in r["units"] if x["unit_id"]=="SYN-A")
  self.assertEqual(a["temporal_relations"]["ros_au"],{"status":"biochemical_before_electrical","lag_interval_h":[2.0,6.0]})
  self.assertGreater(r["twin_count"],0)
  self.assertGreater(r["reverse_count"],0)
  self.assertTrue(any(x["unit_a"]=="SYN-A" and x["unit_b"]=="SYN-B" and x["marker"]=="ros_au" and x["time_h"]==4 for x in r["twin_candidates"]))
 def test_forbid_unmatched(self):
  with self.assertRaises(ValueError):analyze_panel(SERIES,{**PANEL,"matched":False})
 def test_forbid_duplicate(self):
  with self.assertRaises(ValueError):analyze_panel(SERIES+SERIES.splitlines()[1]+"\n",PANEL)
 def test_different_conditions_no_pair(self):
  changed=SERIES.replace("SYN-B,SYN-PFF","SYN-B,SYN-control")
  r=analyze_panel(changed,PANEL)
  self.assertFalse(any("SYN-B" in (x["unit_a"],x["unit_b"]) for x in r["twin_candidates"]))
 def test_missing_and_zero_baseline(self):
  raw="unit_id,condition,time_h,firing_hz,ros_au,atp_au,alpha_syn_au\nA,X,0,10,0,,100\nA,X,1,7,40,3,200\n"
  a=analyze_panel(raw,PANEL)["units"][0]
  self.assertIsNone(a["changes_pct"][1]["ros_au"])
  self.assertIsNone(a["changes_pct"][1]["atp_au"])
  self.assertEqual(a["temporal_relations"]["ros_au"]["status"],"undetermined")
 def test_adjacency_not_definite(self):
  b=crossing([(0,0),(2,30)],1,20)
  e=crossing([(0,0),(2,0),(4,-30)],-1,20)
  self.assertEqual(relation(b,e)["status"],"intervals_touch_or_overlap")
 def test_no_crossing_no_invented_lag(self):
  a=crossing([(0,0),(1,10)],1,20)
  b=crossing([(0,0),(1,-30)],-1,20)
  self.assertIsNone(relation(a,b)["lag_interval_h"])
 def test_extreme_config_reject(self):
  with self.assertRaises(ValueError):analyze_panel(SERIES,PANEL,{"change_threshold_pct":"NaN"})
if __name__=="__main__":unittest.main()
