import sys
import unittest
import json
import tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_statistics_extended as e
import nalia_statistics as v1
from nalia_research import Workspace,jsonstr

class ExtendedTests(unittest.TestCase):
    def test_paired(self):
        r=e.mcnemar([1]*8+[0]*2+[1],[0]*8+[1]*2+[1])
        self.assertEqual(r["table"],[[0,2],[8,1]])
        self.assertAlmostEqual(r["p"],.109375)
        self.assertAlmostEqual(r["paired_risk_difference"],6/11)
        self.assertEqual(e.mcnemar([1,0],[1,0])["p"],1)
        with self.assertRaises(ValueError):e.mcnemar([.5,1],[0,1])
        r=e.sign_test([1,2,3,4,0],[0,0,0,0,0])
        self.assertEqual(r["nonzero_n"],4);self.assertAlmostEqual(r["p"],.125)
        r=e.loo_mean_difference([1,2,3],[0,0,0])
        self.assertEqual(r["leave_one_out_min"],1.5);self.assertEqual(r["leave_one_out_max"],2.5)
    def test_independent(self):
        r=e.fisher_exact([[1,9],[11,3]])
        self.assertAlmostEqual(r["p"],.0027594561852200836)
        self.assertAlmostEqual(r["sample_odds_ratio"],1/33)
        self.assertEqual(e.fisher_exact([[0,0],[1,2]])["status"],"not_estimable")
        r=e.fisher_exact([[3,0],[0,3]])
        self.assertTrue(r["unbounded_upper"]);self.assertIsNone(r["conditional_odds_ratio"])
        r=e.kruskal([1,2],[3,4],[5,6])
        self.assertAlmostEqual(r["h"],32/7);self.assertAlmostEqual(r["p"],6/90)
        self.assertEqual(e.kruskal([1,1],[1,1],[1,1])["status"],"not_estimable")
    def test_agreement(self):
        r=e.kappa([0,0,1,1],[0,1,1,1],[0,1])
        self.assertAlmostEqual(r["kappa"],.5)
        self.assertAlmostEqual(r["exact_agreement"],.75)
        self.assertAlmostEqual(e.kappa([1,2,3],[1,2,3],[1,2,3],"quadratic")["kappa"],1)
        self.assertEqual(e.kappa([1,1],[1,1],[1,2])["status"],"not_estimable")
        r=e.content_validity([[4,4,3],[3,2,4],[1,2,3]])
        self.assertEqual(r["i_cvi"],[1,2/3,1/3]);self.assertAlmostEqual(r["s_cvi_ave"],2/3)
        self.assertAlmostEqual(r["s_cvi_ua"],1/3)
        self.assertEqual(e.content_validity([[4]])["status"],"not_estimable")
        with self.assertRaises(ValueError):e.content_validity([[4,0]])
    def test_calibration(self):
        self.assertAlmostEqual(e.brier([.8,.2],[1,0])["brier"],.04)
        with self.assertRaises(ValueError):e.brier([.8],[.5])
        self.assertEqual(e.holm([.01,.04,.03,.002]),[.03,.06,.06,.008])
        r=e.kendall([1,2,3,4],[4,3,2,1])
        self.assertAlmostEqual(r["tau_b"],-1);self.assertAlmostEqual(r["p"],2/24)
        r=e.spearman_ci(list(range(10)),list(range(10)))
        self.assertEqual(r["status"],"ok")
        self.assertAlmostEqual(r["ci95"][0],1);self.assertAlmostEqual(r["ci95"][1],1)
        self.assertEqual(e.spearman_ci([1]*5,list(range(5)))["status"],"not_estimable")
    def test_integration(self):
        rows=[{"group":"AMG","interactive":1.,"static":.5,"interactive_seconds":40,"static_seconds":50,"confidence":.8} for _ in range(5)]
        live=e.analyze(rows)
        self.assertNotIn("accuracy_sign_sensitivity",live["groups"]["AMG"])
        self.assertNotIn("improved_ci",live["groups"]["AMG"]["accuracy_direction"])
        final=e.analyze(rows,True)
        self.assertAlmostEqual(final["groups"]["AMG"]["accuracy_sign_sensitivity"]["p"],.0625)
        self.assertIn("q_bh",final["groups"]["AMG"]["accuracy_sign_sensitivity"])
        self.assertEqual(e.analyze_for_config(v1.CONFIG,rows),v1.analyze(rows))
        json.dumps(final,allow_nan=False)
    def test_legacy_and_new_session(self):
        with tempfile.TemporaryDirectory() as d:
            token="a"*40;w=Workspace(Path(d)/"db.sqlite",token)
            sid=w.create(token)["id"]
            # Model a session created by v0.1 before upgrading.
            with w.tx() as db:
                db.execute("UPDATE studies SET config=?,current=? WHERE id=?",(jsonstr(v1.CONFIG),jsonstr(v1.analyze([])),sid))
            w.transition(token,sid,"resume");w.record_demo(token,sid,"AMG")
            w.transition(token,sid,"close")
            archived=w.archive(token,sid)
            self.assertEqual(json.loads(archived["snapshot"])["results"]["engine"],v1.VERSION)
            sid2=w.create(token)["id"];w.transition(token,sid2,"resume")
            w.record_demo(token,sid2,"AML");w.transition(token,sid2,"close")
            self.assertEqual(json.loads(w.archive(token,sid2)["snapshot"])["results"]["engine"],e.VERSION)
            self.assertEqual(w.archive(token,sid),archived)
if __name__=="__main__":unittest.main()
