import importlib.util, pathlib, tempfile, unittest, uuid, copy, sys, json, threading, urllib.request, urllib.error
from http.server import ThreadingHTTPServer
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"server"))
import nalia_professional_scoring as scoring
spec=importlib.util.spec_from_file_location("prof", ROOT/"server/nalia-professional-demo.py")
prof=importlib.util.module_from_spec(spec);spec.loader.exec_module(prof)
def session(d,answer="A"):
    p={"instrument":prof.CAT[d]["instrument"],"mode":"demo","session_id":str(uuid.uuid4()),"consent_given":True,"consent_version":prof.CONSENT,"records":[{"item_id":i["id"],"response":answer,"confidence_pct":80,"response_ms":1000} for i in prof.CAT[d]["items"]]}
    if d!="AMF":p["stimulus_set"]={"BFKT":"BFKT-clinical-common-0.4.1","AML":"AML-laboratory-convergence-0.2.2-visual","AMG":"AMG-clinical-endocrine-embryology-0.1.1"}[d]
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

    def test_scoring_and_privacy(self):
        # Deliberately artificial key: this is not the scientific answer key.
        candidate={"schema":scoring.KEY_SCHEMA,"status":"candidate-demo","domains":{d:{"instrument":b["instrument"],"source_blob":b["source_blob"],"answers":{i["id"]:"A" for i in b["items"]}} for d,b in prof.CAT.items()}}
        keys=scoring.validate_keys(candidate,prof.CAT)
        d="BFKT"
        self.s=prof.Store(pathlib.Path(self.tmp.name)/"scored.sqlite",keys)
        self.s.control(d,"open")
        for a in ("A","B","A","B"):
            self.s.submit(d,session(d,a))
        sc=self.s.view(d)["candidate_scoring"]
        self.assertEqual(sc["score_mean"],5)
        self.assertEqual(sc["score_distribution"]["10"],2)
        self.assertAlmostEqual(sc["kr20_exploratory"],1)
        self.assertAlmostEqual(sc["item_statistics"][0]["corrected_item_total_r"],1)
        self.assertAlmostEqual(sc["brier_descriptive"],.34)
        self.assertEqual(sc["item_statistics"][0]["p_correct"],.5)
        self.assertEqual(sc["brier_n_responses"],40)
        self.s.control(d,"closed")
        self.assertNotIn("candidate_scoring",self.s.view(d,True))
        wrong=copy.deepcopy(candidate);wrong["domains"][d]["source_blob"]="bad"
        with self.assertRaises(ValueError):scoring.validate_keys(wrong,prof.CAT)
        with self.assertRaises(ValueError):scoring.load_keys(ROOT/"server/professional-catalog-demo.json",prof.CAT,ROOT)
    def test_aml_visual_release_alignment(self):
        import hashlib, re
        raw=(ROOT/"nalia-aml-demo.html").read_bytes()
        html=raw.decode("utf-8")
        bank=json.loads(re.search(r'<script[^>]*id="bank"[^>]*>([\s\S]*?)</script>',html).group(1))
        blob=hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest()
        self.assertEqual(prof.CAT["AML"]["items"],bank)
        self.assertEqual(prof.CAT["AML"]["source_blob"],blob)
        current=session("AML")
        self.assertEqual(prof.validate_session("AML",current)["stimulus_set"],"AML-laboratory-convergence-0.2.2-visual")
        for old in ("AML-laboratory-convergence-0.2","AML-laboratory-convergence-0.2.1"):
            with self.assertRaises(ValueError):
                prof.validate_session("AML",{**current,"stimulus_set":old})
        for item in bank:
            for visual in item["visuals"]:
                if visual[0].startswith("assets/"):
                    self.assertTrue((ROOT/visual[0]).is_file(),visual[0])
    def test_visual_catalog(self):
        for d,b in prof.CAT.items():
            self.assertEqual(len(b["items"]),10)
            self.assertEqual(len(b["blocks"]),5)
            self.assertEqual([x for block in b["blocks"] for x in block["items"]],[i["id"] for i in b["items"]])
            for i in b["items"]:
                self.assertTrue(i["visuals"] or i["extra"].get("svg") or i["extra"].get("table"))
    def test_http_roles_and_state(self):
        admin="admin-"+"a"*40
        participants={d:d+"-"+"p"*40 for d in prof.DOMAINS}
        experts={d:{"DEMO-X":d+"-"+"e"*40} for d in prof.DOMAINS}
        httpd=ThreadingHTTPServer(("127.0.0.1",0),prof.handler(self.s,(admin,participants,experts)))
        worker=threading.Thread(target=httpd.serve_forever,daemon=True);worker.start()
        root="http://127.0.0.1:"+str(httpd.server_address[1])
        def request(path,token="",payload=None,origin=True):
            hdr={"Host":"127.0.0.1:8768","Authorization":"Bearer "+token}
            if payload is not None:
                hdr["Content-Type"]="application/json"
                if origin:hdr["Origin"]="http://127.0.0.1:8768"
            req=urllib.request.Request(root+path,data=None if payload is None else json.dumps(payload).encode(),headers=hdr)
            try:
                with urllib.request.urlopen(req,timeout=5) as response:return response.status,json.load(response)
            except urllib.error.HTTPError as ex:return ex.code,json.load(ex)
        try:
            self.assertEqual(request("/api/prof/status")[1]["real_collection"],False)
            for d in prof.DOMAINS:
                q="?domain="+d
                self.assertEqual(request("/api/prof/admin"+q,participants[d])[0],403)
                self.assertEqual(request("/api/prof/control"+q,admin,{"phase":"open"},False)[0],403)
                self.assertEqual(request("/api/prof/control"+q,admin,{"phase":"open"})[0],200)
                self.assertEqual(request("/api/prof/submit"+q,participants[d],session(d))[0],200)
                self.assertEqual(request("/api/prof/expert"+q,experts[d]["DEMO-X"])[0],400)
                self.assertEqual(request("/api/prof/admin"+q,admin)[1]["profile"]["n"],1)
                snap=request("/api/prof/control"+q,admin,{"phase":"closed"})[1]["snapshot"]
                p=request("/api/prof/expert"+q,experts[d]["DEMO-X"])[1]
                self.assertEqual(p["snapshot"],snap)
                self.assertNotIn("candidate_scoring",p)
                self.assertNotIn("agreement",p)
                self.assertEqual(request("/api/prof/rate"+q,experts[d]["DEMO-X"],{"snapshot":snap,"ratings":{f"EXP0{i}":4 for i in range(1,6)},"consent_given":True,"mode":"demo"})[0],200)
                self.assertEqual(request("/api/prof/admin"+q,admin)[1]["agreement"][0]["favorable_pct"],100)
            self.assertEqual(request("/server/professional-catalog-demo.json",admin)[0],404)
        finally:
            httpd.shutdown();httpd.server_close();worker.join(timeout=3)

if __name__=="__main__":unittest.main()
