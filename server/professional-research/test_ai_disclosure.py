import unittest
from ai_disclosure import validate, VERSION, OPTIONS, ATTEST, TEXTS
class DisclosureTest(unittest.TestCase):
    def make(self,used="Nu"):
        d={k:[] for k in ("tools","nature","items","verification","privacy")}
        d.update({k:"" for k in TEXTS})
        d.update(used=used,extent="",independence="Integral",conflict="Nu identific conflicte",attest=[True]*len(ATTEST),version=VERSION)
        if used!="Nu":
            for k in ("tools","nature","items","verification","privacy"):d[k]=[OPTIONS[k][0]]
            d["extent"]=OPTIONS["extent"][0]
        return d
    def test_no_ai(self):self.assertEqual(validate(self.make())["used"],"Nu")
    def test_ai(self):self.assertEqual(validate(self.make("Da"))["used"],"Da")
    def test_unknown(self):validate(self.make("Nu pot preciza cu certitudine"))
    def test_attestation(self):
        d=self.make();d["attest"][0]=False
        with self.assertRaises(ValueError):validate(d)
    def test_missing(self):
        d=self.make("Da");d["nature"]=[]
        with self.assertRaises(ValueError):validate(d)
    def test_conflict(self):
        d=self.make();d["conflict"]="Există potențiale conflicte"
        with self.assertRaises(ValueError):validate(d)
    def test_no_ai_inconsistent(self):
        d=self.make();d["tools"]=["ChatGPT"]
        with self.assertRaises(ValueError):validate(d)
