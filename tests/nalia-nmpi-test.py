import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_nmpi as n
class Test(unittest.TestCase):
    def test_quantile(self):
        self.assertEqual(n.quantile(range(1,11)),10)
        with self.assertRaises(ValueError):n.quantile([1,2])
    def test_curation(self):
        rows,c=n.curate_binary([{"Drug":"CCO","Y":"1"},{"Drug":"OCC","Y":"1"},{"Drug":"CCN","Y":"0"},{"Drug":"NCC","Y":"1"},{"Drug":"bad","Y":"0"}])
        self.assertEqual(len(rows),1);self.assertEqual(c["conflicting_connectivity"],1);self.assertEqual(c["invalid"],1)
    def test_external_gate(self):
        with self.assertRaises(ValueError):n.external_evaluation({},[],{})
if __name__=="__main__":unittest.main()
