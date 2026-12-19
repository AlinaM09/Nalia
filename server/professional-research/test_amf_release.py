import os, io, json, hashlib, unittest
from pathlib import Path
from collector import BANKS
from research_http import build
from amf_release import load_media

class ReceiverStub:
    def join(self,*a): return {"token":"stub","consent_version":"TEST"}
    def submit(self,*a):return {"accepted":True,"duplicate":True}

class Tests(unittest.TestCase):
    def setUp(self):
        consent="Technical test only"
        m={"launch_authorized":True,"approval_reference":"TEST","consent_version":"TEST","operator":"TEST","retention_policy":"TEST","withdrawal_policy":"TEST","hosting_authorization":"TEST","bank_blobs":{d:b[2] for d,b in BANKS.items()},"consent_sha256":hashlib.sha256(consent.encode()).hexdigest(),"shared_cohort_recruitment_authorized":True}
        self.app=build(m,consent,"not connected","https://example.test",bank_root=Path(__file__).parent,receiver=ReceiverStub(),domains=("AMF",),media=load_media())
    def request(self,path,body=None):
        data=json.dumps(body).encode() if body is not None else b''
        env=dict(PATH_INFO=path,REQUEST_METHOD="POST" if body is not None else "GET",HTTP_HOST="example.test",HTTP_ORIGIN="https://example.test",CONTENT_TYPE="application/json",CONTENT_LENGTH=str(len(data)))
        env["wsgi.input"]=io.BytesIO(data)
        status=[]
        resp=b''.join(self.app(env,lambda x,y:status.append(x)))
        return status[0],resp
    def test_amf_form_and_media(self):
        status,body=self.request("/amf")
        self.assertTrue(status.startswith("200"))
        self.assertIn(b'/research/media/amf/',body)
        self.assertNotIn(b'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/',body)
        for cid in load_media():
            status,body=self.request("/research/media/amf/"+cid+"/PNG")
            self.assertTrue(status.startswith("200"))
            self.assertTrue(body.startswith(b'\x89PNG'))
    def test_isolation(self):
        for d in ("amg","aml","bfkt"):self.assertTrue(self.request("/"+d)[0].startswith("404"))
        self.assertTrue(self.request("/research/api/join",{"domain":"AMG"})[0].startswith("400"))
        self.assertTrue(self.request("/healthz")[0].startswith("200"))
    def test_receipt_adapter(self):
        self.assertIn(b'pending.session_id',self.request("/research/participant.js")[1])
if __name__=="__main__":unittest.main()
