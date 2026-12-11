import copy, importlib.util, os, pathlib, unittest, uuid
import psycopg
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("nalia_stage_core",ROOT/"server/professional-stage/stage.py")
stage=importlib.util.module_from_spec(spec);spec.loader.exec_module(stage)
DSN=os.environ["NALIA_STAGE_TEST_DSN"]
def session(domain,answer="A"):
    p={"instrument":stage.CAT[domain]["instrument"],"mode":"demo","session_id":str(uuid.uuid4()),"consent_given":True,"consent_version":stage.demo.CONSENT,"records":[{"item_id":i["id"],"response":answer,"confidence_pct":75,"response_ms":1000} for i in stage.CAT[domain]["items"]]}
    if domain!="AMF":p["stimulus_set"]={"BFKT":"BFKT-clinical-common-0.4.1","AML":"AML-laboratory-convergence-0.2","AMG":"AMG-clinical-endocrine-embryology-0.1.1"}[domain]
    return p
class Test(unittest.TestCase):
    def setUp(self):self.s=stage.Stage(DSN)
    def test_all_domains(self):
        for d in stage.CAT:
            cid=self.s.create(d);iid,t=self.s.issue(cid)
            p=session(d)
            with self.assertRaises(ValueError):self.s.submit(cid,t,p)
            self.s.control(cid,"open")
            self.assertFalse(self.s.submit(cid,t,p)["duplicate"])
            self.assertTrue(self.s.submit(cid,t,p)["duplicate"])
            with self.assertRaises(ValueError):self.s.submit(cid,t,session(d))
            for j in range(9):
                _,tok=self.s.issue(cid)
                self.s.submit(cid,tok,session(d,"A" if j<4 else "B"))
            self.assertEqual(self.s.view_admin(cid)["profile"]["n"],10)
            snap=self.s.control(cid,"closed")
            with self.assertRaises(ValueError):self.s.control(cid,"open")
            with self.assertRaises(ValueError):self.s.assign(cid,"DEMO-X")
            self.assertEqual(self.s.release(cid),snap)
            aid,et=self.s.assign(cid,"DEMO-X")
            e=self.s.view_expert(et)
            self.assertEqual(e["snapshot"],str(snap))
            self.assertEqual(e["profile"]["items"][0]["counts"],{"A":5,"B":5,"C":0,"D":0})
            self.assertNotIn("confidence",e["profile"]["items"][0])
            self.assertNotIn("response_ms",e["profile"]["items"][0])
            self.assertNotIn(p["session_id"],stage.demo.canon(e))
            r={"snapshot":str(snap),"mode":"demo","consent_given":True,"ratings":{f"EXP0{i}":4 for i in range(1,6)}}
            self.assertFalse(self.s.rate(et,r)["duplicate"])
            self.assertTrue(self.s.rate(et,r)["duplicate"])
            self.assertEqual(self.s.view_admin(cid)["agreement"][0]["favorable_pct"],100)
            self.s.revoke_expert(cid,aid)
            with self.assertRaises(ValueError):self.s.view_expert(et)
    def test_privacy_and_tokens(self):
        c=self.s.create("AMF");other=self.s.create("AMF");self.s.control(c,"open");self.s.control(other,"open")
        iid,t=self.s.issue(c)
        with self.assertRaises(ValueError):self.s.submit(other,t,session("AMF"))
        self.s.revoke(c,iid)
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        iid,t=self.s.issue(c)
        with self.s.connect() as db:db.execute("UPDATE nalia_stage.invitations SET expires_at=now()-interval '1 hour' WHERE id=%s",(iid,))
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        iid,t=self.s.issue(c);self.s.submit(c,t,session("AMF"));self.s.withdraw(c,t)
        self.assertEqual(self.s.view_admin(c)["profile"]["n"],0)
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        with self.s.connect() as db:
            self.assertEqual(db.execute("SELECT token_digest FROM nalia_stage.invitations WHERE id=%s",(iid,)).fetchone()[0],stage.token_hash(t))
        for j in range(10):
            _,tok=self.s.issue(c);p=session("AMF","A" if j<9 else "B")
            # Only first item has a rare cell. All others have a balanced distribution.
            for row in p["records"][1:]:row["response"]="A" if j<5 else "B"
            self.s.submit(c,tok,p)
        snap=self.s.control(c,"closed");self.s.release(c);_,et=self.s.assign(c,"DEMO-Y")
        profile=self.s.view_expert(et)["profile"]
        self.assertTrue(profile["items"][0]["suppressed"])
        self.assertIsNone(profile["items"][0]["counts"])
        self.assertIsNone(profile["items"][0]["percentages"])
        self.assertFalse(profile["items"][1]["suppressed"])
        r={"snapshot":str(snap),"mode":"demo","consent_given":True,"ratings":{f"EXP0{i}":5 for i in range(1,6)}}
        with self.assertRaises(ValueError):self.s.rate(et,r)
        r["ratings"]["EXP01"]="NE";self.s.rate(et,r)
        self.assertIsNone(self.s.view_admin(c)["agreement"][0]["favorable_pct"])
    def test_small_cohort(self):
        c=self.s.create("AML");self.s.control(c,"open");_,t=self.s.issue(c);self.s.submit(c,t,session("AML"));self.s.control(c,"closed")
        with self.assertRaises(ValueError):self.s.release(c)
if __name__=="__main__":unittest.main()
