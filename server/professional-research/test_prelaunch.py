import unittest
from prelaunch import application
from collector import validate_manifest, validate_payload, BANKS, item_ids, AMG_WORDING_REVISION, AMG_PRIOR_WORDING_REVISION, AMG_SECOND_WORDING_REVISION, AMG_THIRD_WORDING_REVISION, AMG_FOURTH_WORDING_REVISION, AMG_FIFTH_WORDING_REVISION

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
    def test_amg_wording_revision(self):
        import json, re
        from pathlib import Path
        from research_http import research_page
        path=Path(__file__).with_name("nalia-amg-demo.html")
        def bank(s):
            return json.loads(re.search(r'<script type="application/json" id="bank">(.*?)</script>',s,re.S)[1])
        old=bank(path.read_text()); rendered=research_page("AMG","test consent","TEST",path).decode(); new=bank(rendered)
        self.assertEqual(len(old),len(new))
        # AMG r4–r6 revised wording, choices and captions without changing positions or image sources.
        permitted = [
          [
            "Caracterizarea receptivității endometriale în raport cu faza luteală.",
            "Evaluarea receptivității endometriale (capacitatea mucoasei uterine de a permite implantarea embrionului) în raport cu faza luteală (perioada ciclului ovarian de după ovulație)."
          ],
          [
            "Creșterea disponibilității foliculilor pentru obținerea ovocitelor.",
            "Creșterea numărului de foliculi disponibili pentru obținerea ovocitelor (celule reproductive feminine)."
          ],
          [
            "Estimarea competenței genetice a gameților prin dimensiunea foliculară.",
            "Estimarea competenței genetice a gameților (calitatea materialului genetic al celulelor reproductive) pe baza dimensiunii foliculilor."
          ],
          [
            "Anticiparea calității embrionare prin numărul foliculilor în creștere.",
            "Estimarea calității embrionilor pe baza numărului de foliculi aflați în creștere."
          ],
          [
            "Organizarea histologică ovariană și distribuția foliculilor în cortex.",
            "Organizarea histologică a ovarului (structura țesuturilor la microscop) și distribuția foliculilor în cortex (zona periferică a ovarului)."
          ],
          [
            "Structura histologică a foliculului antral: ovocit, zona pellucida, granuloasă, antru și teacă internă.",
            "Structura microscopică a foliculului antral: ovocit (celulă reproductivă feminină), zona pellucida (înveliș glicoproteic al ovocitului), granuloasă (strat de celule foliculare), antru (cavitate cu lichid) și teacă internă (strat celular al peretelui foliculului)."
          ]
        ]
        for original,revised_item in zip(old,new):
            expected={k:v for k,v in original.items() if k not in {"context","question"}}
            encoded=json.dumps(expected,ensure_ascii=False)
            for before,after in permitted:
                encoded=encoded.replace(before,after)
            self.assertEqual(json.loads(encoded),{k:v for k,v in revised_item.items() if k not in {"context","question"}})
        self.assertNotIn("Stimularea ovariană (stimularea activității ovarelor) și recrutarea foliculară (intrarea mai multor foliculi în creștere)", rendered)
        self.assertIn("Stimularea ovariană și recrutarea foliculară", json.dumps(new[0],ensure_ascii=False))
        self.assertNotEqual(old[0]["question"],new[0]["question"])
        self.assertIn("(structuri ovariene care conțin un ovocit și o cavitate plină cu lichid, numită antru)",new[0]["context"])
        self.assertIn("FIV, se administrează gonadotropine externe (hormoni administrați din exterior, care acționează asupra ovarelor)",new[0]["context"])
        self.assertNotIn("fertilizare in vitro, adică fecundarea ovocitului în laborator",new[0]["context"])
        self.assertIn("const version='"+AMG_WORDING_REVISION+"'",rendered)
        p={"instrument":BANKS["AMG"][0],"stimulus_set":BANKS["AMG"][1],"session_id":"0"*32,"mode":"research","consent_given":True,"consent_version":"TEST","records":[{"item_id":i,"response":"A","confidence_pct":None,"response_ms":100} for i in item_ids("AMG")]}
        self.assertEqual(validate_payload("AMG",p,"TEST"),p)
        for revision in (AMG_PRIOR_WORDING_REVISION, AMG_SECOND_WORDING_REVISION, AMG_THIRD_WORDING_REVISION, AMG_FOURTH_WORDING_REVISION, AMG_FIFTH_WORDING_REVISION, AMG_WORDING_REVISION):
            revised={**p,"instrument":revision}
            self.assertEqual(validate_payload("AMG",revised,"TEST"),revised)
if __name__=="__main__":unittest.main()
