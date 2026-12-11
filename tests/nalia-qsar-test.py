import sys
import unittest
import tempfile
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_qsar as q

class QsarTests(unittest.TestCase):
    def row(self,id,smiles,val,**kw):
        return {"activity_id":id,"assay_chembl_id":"A","target_chembl_id":q.TARGET,
            "standard_type":"IC50","standard_relation":"=","standard_units":"nM",
            "standard_value":val,"standard_flag":1,"canonical_smiles":smiles,**kw}
    def test_curate(self):
        raw={"assays":[{"assay_chembl_id":"A"}],"activities":[
            self.row(1,"CCO",100),self.row(2,"OCC",1000),
            self.row(3,"CCN",10,potential_duplicate=1),
            self.row(4,"CCN",0),self.row(5,"CCC",10),self.row(6,"CCC",100000),
            self.row(7,"CCO",100,assay_chembl_id="B")]}
        rows,c=q.curate(raw)
        self.assertEqual(len(rows),1);self.assertAlmostEqual(rows[0]["pic50"],6.5)
        self.assertEqual(rows[0]["replicates"],2);self.assertEqual(c["discordant_molecules"],1)
    def test_scaffold(self):
        self.assertEqual(q.structure("Cc1ccccc1")[2],q.structure("Oc1ccccc1")[2])
        self.assertEqual(q.features("CCO").shape,(2048,))
        self.assertTrue(np.array_equal(q.features("CCO"),q.features("OCC")))
        with self.assertRaises(ValueError):q.split([{"scaffold":"x"}]*100)
    def test_split(self):
        rows=[{"scaffold":str(i//5)} for i in range(150)]
        dev,test,g=q.split(rows)
        self.assertFalse(set(g[dev])&set(g[test]))
        self.assertEqual(len(dev)+len(test),150)
        self.assertTrue(np.array_equal(dev,q.split(rows)[0]))
    def test_model_contract(self):
        m={"version":q.VERSION,"target":q.TARGET,"coef":[0.]*2048,"intercept":6.2,
            "development_inchikeys":[],"development_scaffolds":[]}
        r=q.experimental_predict("CCO",m);self.assertAlmostEqual(r["pic50"],6.2)
        self.assertEqual(r["status"],"experimental_unvalidated")
        m["coef"]=[0.]
        with self.assertRaises(ValueError):q.experimental_predict("CCO",m)
    def test_metrics(self):
        r=q.metrics(np.array([1.,2.,3.]),np.array([1.,2.,3.]))
        self.assertEqual(r["mae"],0.);self.assertEqual(r["r2"],1.)
if __name__=="__main__":unittest.main()
