import unittest
from prelaunch import application
from collector import validate_manifest, validate_payload, BANKS, item_ids

class Tests(unittest.TestCase):
    def request(self,path,method="GET"):
        result=[]
        data=b"".join(application({"PATH_INFO":path,"REQUEST_METHOD":method},lambda s,h:result.append(s)))
        return result[0],data
    def test_closed(self):
        for path in ("/amg","/amf","/aml","/bfkt"):
            self.assertIn(b"nu este deschis",self.request(path)[1])
        self.assertIn(b'"real_collection": false',self.request("/research/api/status")[1])
        for path in ("/research/api/join","/research/api/submit"):
            self.assertTrue(self.request(path,"POST")[0].startswith("503"))
    def test_consent_draft_all_domains(self):
        for domain in ("amg","aml","amf","bfkt"):
            status, body=self.request("/"+domain)
            page=body.decode("utf-8")
            self.assertTrue(status.startswith("200"))
            self.assertIn("Consimțământ informat pentru participarea la cercetare",page)
            self.assertIn('id="participation-consent" required disabled',page)
            self.assertNotIn(' checked',page)
            self.assertIn("nu afectează notele",page)
            self.assertIn("adresa IP",page)
            self.assertIn("Proiect de informare",page)
    def test_centralizer_prelaunch(self):
        status,body=self.request("/centralizator")
        self.assertTrue(status.startswith("200"))
        self.assertIn(b"AMG",body)
        self.assertIn(b"AML",body)
        self.assertIn(b"AMF",body)
        self.assertIn(b"BFKT",body)
        self.assertIn(b'content="30"',body)
        self.assertIn(b"Preactivare",body)
        for path in ("/admin",*(f"/export/{d}.csv" for d in BANKS),"/research/admin"):
            self.assertTrue(self.request(path)[0].startswith("503"))
    def test_manifest(self):
        with self.assertRaises(ValueError):validate_manifest({})
        with self.assertRaises(ValueError):validate_manifest({"launch_authorized":True})
    def test_payload(self):
        for domain,bank in BANKS.items():
            p={"instrument":bank[0],"stimulus_set":bank[1],"session_id":"0"*32,"mode":"research","consent_given":True,"consent_version":"TEST","records":[{"item_id":i,"response":"A","confidence_pct":None,"response_ms":100} for i in item_ids(domain)]}
            self.assertEqual(validate_payload(domain,p,"TEST"),p)
            with self.assertRaises(ValueError):validate_payload(domain,{**p,"mode":"demo"},"TEST")
            with self.assertRaises(ValueError):validate_payload(domain,{**p,"records":p["records"][:-1]},"TEST")
            with self.assertRaises(ValueError):validate_payload(domain,{**p,"consent_given":False},"TEST")
if __name__=="__main__":unittest.main()
