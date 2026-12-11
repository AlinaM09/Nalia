import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_predictive_studio as s
import numpy as np
class Test(unittest.TestCase):
    def test_synthetic_arithmetic(self):
        f=s.d.fp("CCO");v=np.array(s.d.descriptors("CCO"))
        b={"coef":np.zeros(2048),"intercept":2.,"refs":[f],"lo":v,"hi":v,"threshold":.9,"width":1.,"model_sha256":"synthetic","domain_sha256":"synthetic"}
        r=s.predict("CCO",{"MAOB":b})["endpoints"]["MAOB"]
        self.assertEqual(r["prediction"],2.);self.assertEqual(r["interval"],[1.,3.])
        self.assertIsNone(s.predict("c1ccccc1",{"MAOB":b})["endpoints"]["MAOB"]["prediction"])
        b["intercept"]=0.;self.assertEqual(s.predict("CCO",{"BBB":b})["endpoints"]["BBB"]["prediction"],.5)
    def test_invalid(self):
        self.assertIn("error",s.analyze([{"id":"x","smiles":"invalid"}],{})["records"][0])
        with self.assertRaises(ValueError):s.analyze([], {})
if __name__=="__main__":unittest.main()
