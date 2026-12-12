"""Synthetic-only validation workflow tests; no actual participant data or authorization."""
import json, tempfile, subprocess, sys, unittest, csv, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"server"))
from nalia_validation_workbench import check_bank,validate_release,make_html,digest,CATALOG
from nalia_validation_pipeline import main_report,pilot_report,expert_report,load_key,report_table

from nalia_finalize_key import key_from_decisions
class Validation(unittest.TestCase):
    def setUp(self):
        self.bank={"instrument":"SYNTHETIC-TEST","source_blob":"synthetic-only","items":[{"id":f"I{i}","title":"Synthetic","context":"Synthetic","question":"Synthetic?","options":["A","B","C","D"],"visuals":[],"extra":{}} for i in range(10)]}
        self.ids=[i["id"] for i in self.bank["items"]]
        self.key={i:"A" for i in self.ids}
        self.m={"schema":"NALIA-RELEASE-1","decision":"approved","phase":"main","domain":"AMF","instrument":self.bank["instrument"],"source_blob":self.bank["source_blob"],"approval_ref":"TEST-NOT-AN-APPROVAL","protocol_version":"TEST","consent_version":"TEST","responsible_role":"SYNTHETIC TEST","decision_date":"TEST","information_text":"SYNTHETIC TEST INFORMATION","private_transfer_method":"TEST","privacy_review_ref":"TEST","offline_workflow_approved":True,"expert_review_ref":"TEST","pilot_report_ref":"TEST","freeze_ref":"TEST","analysis_plan_ref":"TEST","approved_key_sha256":"a"*64,"sampling":"independent","sampling_design_ref":"TEST"}
    def session(self,code,mode="main",miss=False,visual=False):
        records=[{"item_id":i,"response":"A" if j%2==0 else "B","confidence_pct":80} for j,i in enumerate(self.ids)]
        if miss:records[0]["response"]=None
        return {"schema":"NALIA-LOCAL-REVIEW-1","status":"private-release","mode":mode,**{k:self.m[k] for k in ("domain","instrument","source_blob","approval_ref","consent_version","protocol_version")},"code":code,"records":records,"visual_problems":[self.ids[1]] if visual else [],"complete":not(miss or visual)}
    def test_release_and_build(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td);cat=p/"catalog.json";cat.write_text(json.dumps({"AMF":self.bank}))
            self.m["catalog_sha256"]=digest(cat)
            self.assertEqual(validate_release(self.m,cat,{"AMF":self.bank}),self.bank)
            for mod in ({"decision":"pending"},{"catalog_sha256":"bad"},{"pilot_report_ref":""},{"offline_workflow_approved":False}):
                with self.assertRaises(ValueError):validate_release({**self.m,**mod},cat,{"AMF":self.bank})
            manifest=p/"release.json";manifest.write_text(json.dumps(self.m))
            subprocess.run([sys.executable,str(ROOT/"server/nalia_validation_workbench.py"),"--catalog",str(cat),"--release",str(manifest),"--out",str(p/"private")],check=True)
            html=(p/"private/NALIA-AMF-main.html").read_text()
            self.assertIn("SYNTHETIC TEST INFORMATION",html)
            self.assertIn('"status":"private-release"',html)
            self.assertNotIn("approved_key_sha256",html)
            self.assertNotIn("/*NALIA_BUNDLE*/null",html)
            subprocess.run([sys.executable,str(ROOT/"server/nalia_validation_workbench.py"),"--synthetic","--out",str(p/"demo")],check=True)
            self.assertEqual(len(list((p/"demo").glob("*.html"))),12)
    def test_main_separation_and_missing(self):
        s=[self.session("TEST001"),self.session("TEST002",miss=True),self.session("TEST003",visual=True)]
        r,ids,matrix=main_report(s,self.m,self.bank,self.key,True,20)
        self.assertEqual((r["n_received"],r["n_complete"],r["n_excluded"],r["n_visual_failure"],r["n_omission"]),(3,1,2,1,1))
        self.assertEqual(matrix,[[1,0]*5])
        self.assertEqual(ids,self.ids)
        self.assertEqual(r["distractors"][0]["counts"]["A"],1)
        self.assertNotIn("TEST001",json.dumps(r))
        for bad in (dict(s[0],status="synthetic-only"),dict(s[0],mode="pilot"),dict(s[0],instrument="wrong"),dict(s[0],complete=False),dict(s[0],code="DEMO-123")):
            with self.assertRaises(ValueError):main_report([bad],self.m,self.bank,self.key,True,20)
        with self.assertRaises(ValueError):main_report([s[0],dict(s[0],code="test001")],self.m,self.bank,self.key,True,20)
        r,_,_=main_report(s,self.m,self.bank,self.key,False,20)
        self.assertEqual(r["bootstrap"]["status"],"not_run")
        self.assertIsNone(r["psychometrics"]["item_statistics"][0]["wilson_95"])
    def test_pilot_report(self):
        s=self.session("PILOT001","pilot",visual=True)
        s["records"][0]["understanding"]="partial"
        r=pilot_report([s],self.m,self.bank)
        self.assertEqual(r["item_counts"]["I0"]["partial"],1)
        self.assertEqual(r["item_counts"]["I1"]["visual_problem"],1)
        with self.assertRaises(ValueError):pilot_report([self.session("MAIN001")],self.m,self.bank)
    def test_expert_csv_and_key_digest(self):
        with tempfile.TemporaryDirectory() as td:
            p=Path(td);files=[]
            for e in range(3):
                path=p/f"expert-{e}.csv";files.append(path);rows=[]
                for i in self.ids:rows.append({"specializare":"AMF","versiune":self.m["instrument"],"source_blob":self.m["source_blob"],"item_id":i,"cod_evaluator":f"EXP-{e}","relevanta_1_4":"4","claritate_1_4":"4","corectitudine_1_4":"4","adecvare_vizuala_1_4":"NA","observatii":"Synthetic no visual","raspuns_corect_A_D":"B" if e==0 else "A","justificare":"Synthetic","sursa":"Synthetic","mode":"expert","status":"private-release","approval_ref":self.m["approval_ref"],"protocol_version":self.m["protocol_version"],"consent_version":self.m["consent_version"]})
                with path.open("w",newline="") as out:
                    w=csv.DictWriter(out,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
            r=expert_report(files,self.m,self.bank)
            self.assertEqual(r["s_cvi_ave"],1)
            self.assertEqual(r["key_review"][0]["n_distinct_proposals"],2)
            with self.assertRaises(ValueError):expert_report([files[0],files[0]],self.m,self.bank)
            keyfile=p/"key.json";keyfile.write_text(json.dumps({"schema":"NALIA-APPROVED-KEY-1","domain":"AMF","instrument":self.m["instrument"],"source_blob":self.m["source_blob"],"answers":self.key}))
            self.m["approved_key_sha256"]=digest(keyfile)
            self.assertEqual(load_key(keyfile,self.m,self.ids),self.key)
            with self.assertRaises(ValueError):load_key(keyfile,{**self.m,"approved_key_sha256":"bad"},self.ids)
    def test_aggregate_rendering(self):
        table,page=report_table({"a":"<script>unsafe</script>","b":"=HYPERLINK(1)","c":-0.3,"d":None,"provenance":{"secret":"PRIVATE"}})
        self.assertIn("&lt;script&gt;",page)
        self.assertNotIn("<script>unsafe",page)
        self.assertIn("'=HYPERLINK(1)",table)
        self.assertIn("-0.3",table)
        self.assertIn("neestimabil",table)
        self.assertNotIn("PRIVATE",page+table)
    def test_key_adjudication(self):
        rows=[{"specializare":"AMF","versiune":self.bank["instrument"],"source_blob":self.bank["source_blob"],"item_id":i,"raspuns_adjudecat":"A","decizie":"approved","justificare":"synthetic","sursa":"synthetic","referinta_adjudecare":"synthetic","data_decizie":"synthetic"} for i in self.ids]
        self.assertEqual(key_from_decisions(rows,"AMF",self.bank)["answers"],self.key)
        with self.assertRaises(ValueError):key_from_decisions(rows[:-1],"AMF",self.bank)
        with self.assertRaises(ValueError):key_from_decisions([dict(rows[0],decizie="pending")]+rows[1:],"AMF",self.bank)
        with self.assertRaises(ValueError):key_from_decisions(rows+[rows[0]],"AMF",self.bank)
if __name__=="__main__":unittest.main(verbosity=2)
