import unittest,datetime,json
import numpy as np
from advanced import advanced,auc,efa,kr,bootstrap
from collector import BANKS,item_ids
class Advanced(unittest.TestCase):
    def data(self,n):
        rng=np.random.default_rng(42);d="AMG";ids=item_ids(d);rows=[]
        for j in range(n):
            records=[dict(item_id=i,response="A" if rng.random()<.3+.5*j/max(n,1) else "B",confidence_pct=int(rng.integers(30,100)),response_ms=int(rng.integers(1000,10000))) for i in ids]
            rows.append((d,datetime.datetime(2026,1,1,tzinfo=datetime.timezone.utc),dict(instrument=BANKS[d][0],stimulus_set=BANKS[d][1],records=records)))
        return rows,{d:{i:"A" for i in ids}}
    def test_empty(self):
        a=advanced([],{});self.assertEqual(len(a["no_data"]),4)
    def test_small(self):
        a=advanced(*self.data(1));self.assertEqual(a["tests_in_family"],0);self.assertIsNone(a["groups"][0]["bootstrap"]);json.dumps(a,allow_nan=False)
    def test_full(self):
        a=advanced(*self.data(30));g=a["groups"][0];self.assertEqual(g["bootstrap"]["replicates"],10000);self.assertIn("cronbach_alpha_binary",g["psychometrics"]);self.assertIn("score_median_ci95",g["bootstrap"]);self.assertGreater(a["tests_in_family"],0);self.assertTrue(all(t["p_holm"]>=t["p"] for t in g["tests"] if t.get("p") is not None));self.assertTrue(any("EFA" in t["method"] and t["status"]=="în așteptare" for t in g["tests"]));json.dumps(a,allow_nan=False)
    def test_auc(self):
        self.assertEqual(auc([0,0,1,1],[.1,.2,.3,.4]),1)
        self.assertEqual(auc([0,1],[.5,.5]),.5)
    def test_kr(self):
        self.assertIsNone(auc([1,1],[.1,.2]));self.assertAlmostEqual(float(kr(np.array([[0,0],[1,1],[1,1]]))),1.0)
    def test_auth(self):
        try:from admin_app import app
        except ModuleNotFoundError:self.skipTest("local dependencies unavailable")
        c=app.test_client()
        for u in ["/advanced.json","/tests.csv","/report"]:self.assertEqual(c.get(u).status_code,403)

    def test_login_form_security(self):
        try:import admin_app as admin
        except ModuleNotFoundError:self.skipTest("local dependencies unavailable")
        from unittest.mock import patch
        from flask import session
        site="https://nalia.example"
        with patch.object(admin,"origin",site):
            for source,token,expected in [(site,"valid",True),("https://other.example","valid",False),("null","valid",False),(site,"wrong",False)]:
                with admin.app.test_request_context("/login",method="POST",data={"csrf":token},headers={"Origin":source}):
                    session["csrf"]="valid"
                    self.assertEqual(admin.form_valid(),expected)
        self.assertEqual(admin.app.test_client().get("/healthz").headers["Referrer-Policy"],"same-origin")

    def test_efa_synthetic(self):
        try:import factor_analyzer
        except ModuleNotFoundError:self.skipTest("local factor dependency unavailable")
        rng=np.random.default_rng(42);latent=rng.normal(size=(180,1));m=(latent+rng.normal(scale=.9,size=(180,6))>0).astype(int)
        a=efa(m);self.assertEqual(a["status"],"calculat");self.assertEqual(len(a["loadings"]),6);json.dumps(a,allow_nan=False)

    def test_extensions(self):
        from stat_extensions import interval, rank_biserial, clustered_auc, factor_diagnostics
        rng=np.random.default_rng(42);x=rng.normal(size=20)
        ix=rng.integers(0,20,(10000,20))
        j=np.array([np.delete(x,i).mean() for i in range(len(x))])
        z=interval(x[ix].mean(axis=1),x.mean(),j)
        self.assertEqual(z["method"],"BCa");self.assertLess(z["ci95"][0],z["ci95"][1])
        self.assertIsNone(interval(np.ones(10000),1,np.ones(20))["ci95"])
        self.assertAlmostEqual(rank_biserial(np.array([1.,2.,-3.])),0)
        self.assertEqual(rank_biserial(np.array([0.,1.,2.])),1)
        m=rng.integers(0,2,(20,4));c=rng.random((20,4))
        self.assertIsNotNone(clustered_auc(m,c)["ci95"])
        diag=factor_diagnostics(rng.integers(0,2,(150,6)))
        self.assertEqual(diag["status"],"calculat")
    def test_version_gate(self):
        from analytics import version_scoring
        rows,keys=self.data(30)
        d=rows[0][0];v,stim,_=BANKS[d]
        self.assertTrue(version_scoring(d,v,stim,keys[d])["scoring_allowed"])
        self.assertFalse(version_scoring(d,"unknown",stim,keys[d])["scoring_allowed"])
        self.assertEqual(version_scoring(d,v+"-wording-r7",stim,keys[d])["status"],"scorare provizorie pe versiune istorică")
    def test_extended_group(self):
        g=advanced(*self.data(30))["groups"][0]
        self.assertIn("intervals",g["bootstrap"])
        self.assertIn("auc_bootstrap",g["calibration"])
        self.assertIn("ece_5_bins",g["calibration"])
        self.assertTrue(any("diagnostics" in t for t in g["tests"]))
        self.assertTrue(any("bootstrap_interval" in t for t in g["tests"]))
        json.dumps(g,allow_nan=False)
