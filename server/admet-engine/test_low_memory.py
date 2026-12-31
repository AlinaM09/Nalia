import unittest
from types import SimpleNamespace
import low_memory

class AdapterTest(unittest.TestCase):
    def test_adapter_preserves_order_values_and_restores_loader(self):
        calls=[]
        u=SimpleNamespace()
        class Model:
            def __init__(self,num_workers,cache_molecules):
                assert num_workers==0 and not cache_molecules
                self.model_lists=[[u.load_checkpoint(path=str(i),device="cpu").eval() for i in [1,2,3]]]
            def predict(self,smiles):
                return [u.predict(model=m,data_loader=smiles) for m in self.model_lists[0]]
        class Weight:
            def __init__(self,path):self.path=path
            def eval(self):return self
        def loader(path,device):
            calls.append(path)
            return Weight(path)
        def pred(model,data_loader):return int(model.path)+len(data_loader)
        u.ADMETModel=Model;u.load_checkpoint=loader;u.load_args=lambda *a:None;u.load_scalers=lambda *a:None;u.predict=pred
        m=low_memory.initialize(u)
        self.assertEqual(calls,[])
        self.assertIs(u.load_checkpoint,loader)
        self.assertEqual(low_memory.predict(u,m,"CCO"),[4,5,6])
        self.assertEqual(calls,["1","2","3"])
        self.assertIs(u.predict,pred)
        def broken(*a,**kw):raise ValueError("failure")
        u.predict=broken
        with self.assertRaises(ValueError):low_memory.predict(u,m,"CCO")
        self.assertIs(u.predict,broken)
if __name__=="__main__":unittest.main()
