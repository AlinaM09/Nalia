import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from nalia_molecular import properties,similarity,panel,report
from nalia_admet import predict_records

class MolecularTests(unittest.TestCase):
    def test_ethanol(self):
        p=properties("CCO")
        self.assertEqual(p["formula"],"C2H6O")
        self.assertAlmostEqual(p["molecular_weight_g_mol"],46.069,places=3)
        self.assertAlmostEqual(p["tpsa_a2"],20.23,places=2)
        self.assertEqual(p["hbd"],1);self.assertEqual(p["hba"],1)
        self.assertEqual(p["inchikey"],"LFQSCWFLJHTTHZ-UHFFFAOYSA-N")
        self.assertEqual(p["lipinski_violations"],0)
    def test_stereo_and_errors(self):
        a=properties("N[C@@H](C)C(=O)O");b=properties("N[C@H](C)C(=O)O")
        self.assertNotEqual(a["inchikey"],b["inchikey"])
        self.assertGreater(properties("NC(C)C(=O)O")["unspecified_stereo_centers"],0)
        for s in ("not-a-smiles","CCO.O",""):
            with self.assertRaises(ValueError):properties(s)
    def test_similarity(self):
        m=similarity(["CCO","OCC","c1ccccc1"])
        self.assertEqual(m[0][1],1.)
        self.assertEqual(m[0][2],m[2][0])
        self.assertLess(m[0][2],1.)
    def test_panel_report(self):
        self.assertEqual(len(panel()["small_molecules"]),14)
        self.assertEqual(len(set(r["cid"] for r in panel()["small_molecules"])),14)
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);r=report([{"name":"<test>","calculated":properties("CCO")}],root)
            self.assertEqual(r["similarity"]["matrix"],[[1.]])
            for name in ("index.html","structure-1.svg","descriptors.csv","similarity.csv","molecular-report.json"):
                self.assertTrue((root/name).is_file())
            self.assertIn("&lt;test&gt;",(root/"index.html").read_text())
    def test_adapter_contract_only(self):
        class FakeModel:
            def predict(self,smiles):return {"fixture_endpoint":.25}
        rows=predict_records({"records":[{"name":"fixture","calculated":properties("CCO")},{"name":"ambiguous","calculated":properties("NC(C)C(=O)O")}]},FakeModel())
        self.assertEqual(rows[0]["predictions"],{"fixture_endpoint":.25})
        self.assertEqual(rows[1]["status"],"not_predicted")
if __name__=="__main__":unittest.main()
