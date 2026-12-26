import sys,unittest
from pathlib import Path
from fastapi.testclient import TestClient
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from app import app
class ApiTests(unittest.TestCase):
 def setUp(self):self.client=TestClient(app)
 def test_health_and_assets(self):
  self.assertEqual(self.client.get("/healthz").json()["scope"],"research_prototype_no_patients")
  for path in ["/","/static/app.js","/static/style.css","/examples/SYNTHETIC_signal.csv","/examples/SYNTHETIC_panel.csv"]:
   self.assertEqual(self.client.get(path).status_code,200)
 def test_full_signal_request(self):
  raw=(ROOT/"examples/SYNTHETIC_signal.csv").read_text()
  meta={"source":"synthetic","species":"synthetic","protocol":"test","kind":"synthetic","biological_level":"single_recording"}
  res=self.client.post("/api/analyze/signal",json={"csv":raw,"meta":meta})
  self.assertEqual(res.status_code,200);self.assertEqual(res.json()["metrics"]["event_count"],20)
  self.assertEqual(res.headers["cache-control"],"no-store")
 def test_full_panel_request(self):
  raw=(ROOT/"examples/SYNTHETIC_panel.csv").read_text()
  meta={"source":"synthetic","species":"synthetic","protocol":"test","kind":"synthetic","biological_level":"cell","matched":True}
  res=self.client.post("/api/analyze/panel",json={"csv":raw,"meta":meta})
  self.assertEqual(res.status_code,200);self.assertEqual(res.json()["twin_count"],1)
 def test_known_demo_cannot_be_experimental(self):
  raw=(ROOT/"examples/SYNTHETIC_signal.csv").read_text()
  meta={"source":"claimed","species":"declared","protocol":"test","kind":"experimental","biological_level":"single_recording"}
  self.assertEqual(self.client.post("/api/analyze/signal",json={"csv":raw,"meta":meta}).status_code,400)
 def test_invalid_request(self):
  self.assertEqual(self.client.post("/api/analyze/signal",json={"csv":"bad","meta":{}}).status_code,400)
  self.assertEqual(self.client.post("/api/analyze/nope",json={}).status_code,404)
if __name__=="__main__":unittest.main()
