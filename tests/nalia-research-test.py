import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from nalia_statistics import *
from nalia_research import Workspace, Error, digest
from itertools import product

class StatisticsTests(unittest.TestCase):
    def test_numeric(self):
        d=describe([1,2,3,4]);self.assertEqual(d["median"],2.5)
        self.assertAlmostEqual(d["sd"],(5/3)**.5)
        w=wilson(16,20);self.assertAlmostEqual(w["ci95"][0],.5839826,places=6)
        self.assertAlmostEqual(w["ci95"][1],.9193423,places=6)
        self.assertEqual(bh([.01,.04,.03,.002]),[.02,.04,.04,.008])
        mw=mann_whitney([1,2,3],[4,5,6]);self.assertEqual(mw["u"],0)
        self.assertAlmostEqual(mw["p"],.1)
        self.assertAlmostEqual(mw["rank_biserial"],-1)
        s=spearman([1,2,3,4],[4,3,2,1])
        self.assertAlmostEqual(s["rho"],-1);self.assertAlmostEqual(s["p"],2/24)
        w=wilcoxon([2,4,6],[1,2,3]);self.assertAlmostEqual(w["p"],.25)
        self.assertAlmostEqual(w["rank_biserial"],1)
    def test_permutation_reference(self):
        d=[1,2,-1,3];obs=abs(sum(d))
        manual=sum(abs(sum(x*y for x,y in zip(d,s)))>=obs for s in product([-1,1],repeat=4))/16
        self.assertAlmostEqual(paired_permutation(d,[0]*4)["p"],manual)
        self.assertEqual(paired_permutation([1,1],[1,1])["p"],1)
        self.assertEqual(wilcoxon([1,1],[1,1])["p"],1)
        self.assertEqual(spearman([1,1,1],[1,2,3])["status"],"not_estimable")
        self.assertEqual(paired_permutation([],[])["status"],"not_estimable")
        self.assertEqual(bootstrap_mean([2,2])["ci95"],[2,2])
        with self.assertRaises(ValueError):paired_permutation([1],[1,2])
        with self.assertRaises(ValueError):describe([float("nan")])
    def test_seed(self):
        a=list(range(15));b=[x+(-1)**x for x in a]
        self.assertEqual(paired_permutation(a,b),paired_permutation(a,b))

class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.token="x"*40
        self.path=Path(self.tmp.name)/"demo.sqlite"
        self.w=Workspace(self.path,self.token)
    def tearDown(self):self.tmp.cleanup()
    def test_lifecycle(self):
        t=self.token;w=self.w
        with self.assertRaises(Error):w.create("bad")
        s=w.create(t)["id"]
        with self.assertRaises(Error):w.create(t)
        with self.assertRaises(Error):w.record_demo(t,s,"AMG")
        w.transition(t,s,"resume");w.record_demo(t,s,"AMG")
        w.transition(t,s,"pause")
        with self.assertRaises(Error):w.record_demo(t,s,"AMG")
        w=Workspace(self.path,t)
        self.assertEqual(w.list(t)["sessions"][0]["results"]["groups"]["AMG"]["n"],1)
        w.transition(t,s,"resume");w.record_demo(t,s,"AMG")
        w.transition(t,s,"close")
        a=w.archive(t,s);self.assertEqual(digest(a["snapshot"]),a["sha256"])
        data=json.loads(a["snapshot"]);self.assertEqual(len(data["responses"]),2)
        self.assertTrue(data["results"]["final"])
        for action in ("resume","pause","close"):
            with self.assertRaises(Error):w.transition(t,s,action)
        with self.assertRaises(Error):w.record_demo(t,s,"AMG")
        s2=w.create(t)["id"];w.transition(t,s2,"resume");w.record_demo(t,s2,"AML")
        self.assertEqual(w.archive(t,s),a)
        self.assertEqual(w.list(t)["sessions"][1]["results"]["groups"]["AML"]["n"],1)
    def test_concurrent(self):
        s=self.w.create(self.token)["id"];self.w.transition(self.token,s,"resume")
        with ThreadPoolExecutor(max_workers=4) as ex:
            list(ex.map(lambda _:self.w.record_demo(self.token,s,"AMF"),range(12)))
        self.assertEqual(self.w.list(self.token)["sessions"][0]["results"]["groups"]["AMF"]["n"],12)
        self.assertFalse(self.w.list(self.token)["sessions"][0]["results"]["final"])
        self.w.transition(self.token,s,"close")
        self.assertEqual(len(json.loads(self.w.archive(self.token,s)["snapshot"])["responses"]),12)
if __name__=="__main__":unittest.main()
