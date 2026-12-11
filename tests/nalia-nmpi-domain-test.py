import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_nmpi_domain as d
import numpy as np
class Test(unittest.TestCase):
    def test_self(self):
        f=d.fp("CCO")
        self.assertEqual(d.nearest(f,[f]),1.)
    def test_exclusion(self):
        f=d.fp("CCO")
        self.assertLess(d.nearest(f,[f,d.fp("c1ccccc1")],[True,False]),1.)
        with self.assertRaises(ValueError):d.nearest(f,[f],[True])
    def test_flags(self):
        f=d.fp("CCO")
        vals=np.asarray(d.descriptors("CCO"))
        self.assertTrue(d.classify("CCO",[f],.9,vals,vals)["inside_operational_domain"])
        self.assertFalse(d.classify("c1ccccc1",[f],.9,vals,vals)["inside_operational_domain"])
    def test_binary_brier(self):
        self.assertAlmostEqual(d.metrics("BBB",np.array([0,1]),np.array([.2,.7]),{})["brier"],.065)
        self.assertAlmostEqual(d.metrics("AMES",np.array([1]),np.array([.7]),{})["brier"],.09)
    def test_empty(self):
        self.assertEqual(d.metrics("BBB",np.array([]),np.array([]),{}),{"n":0})
if __name__=="__main__":unittest.main()
