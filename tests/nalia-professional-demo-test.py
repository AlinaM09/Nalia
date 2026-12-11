import importlib.util, pathlib, tempfile, unittest, uuid, copy
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("prof", ROOT/"server/nalia-professional-demo.py")
prof=importlib.util.module_from_spec(spec);spec.loader.exec_module(prof)
def session(d,answer="A"):
    p={"instrument":prof.CAT[d]["instrument"],"mode":"demo","session_id":str(uuid.uuid4()),"consent_given":True,"consent_version":prof.CONSENT,"records":[{"item_id":i["id"],"response":answer,"confidence_pct":80,"response_ms":1000} for i in prof.CAT[d]["items"]]}
    if d!="AMF":p["stimulus_set"]={"BFKT":"BFKT-clinical-common-0.4.1","AML":"AML-laboratory-convergence-0.2","AMG":"AMG-clinical-endocrine-embryology-0.1.1"}[d]
    return p
class Test(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.s=prof.Store(pathlib.Path(self.tmp.name)/"test.sqlite")
    def tearDown(self): self.tmp.cleanup()
    def test_all_domains(self):
        for d in prof.DOMAINS:
            p=session(d)
            with self.assertRaises(ValueError):self.s.submit(d,p)
            self.s.control(d,"open")
            self.assertTrue(self.s.submit(d,p)["accepted"])
            self.assertTrue(self.s.submit(d,p)["duplicate"])
            conflict=copy.deepcopy(p);conflict["records"][0]["response"]="D"
            with self.assertRaises(ValueError):self.s.submit(d,conflict)
            self.s.submit(d,session(d,"B"))
            v=self.s.view(d)
            self.assertEqual(v["profile"]["n"],2)
            self.assertEqual(v["profile"]["items"][0]["modal"],["A","B"])
            self.assertEqual(v["profile"]["items"][0]["percentages"]["A"],50)
            self.assertEqual(v["profile"]["items"][0]["confidence"]["mean"],80)
            self.assertEqual(v["profile"]["items"][0]["response_ms"]["median"],1000)
            with self.assertRaises(ValueError):self.s.view(d,True)
            self.s.control(d,"paused")
            with self.assertRaises(ValueError):self.s.submit(d,session(d))
            self.s.control(d,"open")
            snap=self.s.control(d,"closed")["snapshot"]
            with self.assertRaises(ValueError):self.s.control(d,"open")
            with self.assertRaises(ValueError):self.s.submit(d,session(d))
            expert=self.s.view(d,True)
            self.assertNotIn("agreement",expert)
            self.assertNotIn(p["session_id"],prof.canon(expert))
            rating={"snapshot":snap,"ratings":{f"EXP0{i}":5 if i!=4 else "NE" for i in range(1,6)},"consent_given":True,"mode":"demo"}
            self.s.rate(d,"DEMO-X",rating)
            self.assertTrue(self.s.rate(d,"DEMO-X",rating)["duplicate"])
            self.assertEqual(self.s.view(d)["expert_n"],1)
            self.assertEqual(self.s.view(d)["agreement"][0]["favorable_pct"],100)
            self.assertIsNone(self.s.view(d)["agreement"][3]["favorable_pct"])
            self.assertEqual(self.s.view(d,True),expert)
    def test_bad_payload(self):
        self.s.control("AMF","open")
        for patch in ({"consent_given":False},{"mode":"real"},{"name":"personal data"},{"records":[]}):
            p=session("AMF");p.update(patch)
            with self.assertRaises(ValueError): self.s.submit("AMF",p)
        self.assertEqual(self.s.view("AMF")["profile"]["n"],0)
    def test_empty(self):
        self.assertIsNone(self.s.view("AMF")["profile"]["items"][0]["percentages"]["A"])
        with self.assertRaises(ValueError):self.s.control("AMF","closed")
if __name__=="__main__":unittest.main()
