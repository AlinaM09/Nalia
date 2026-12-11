import json
import os
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
from research_demo_core import Core, ApiError, make_server, token

class TestCore(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.admin=token()
        self.core=Core(Path(self.tmp.name)/"test.sqlite",self.admin)
    def tearDown(self):
        self.tmp.cleanup()
    def enroll(self, mode):
        inv=self.core.invite(self.admin,mode)["invitation"]
        t=self.core.enroll(inv)["session_token"]
        with self.assertRaises(ApiError): self.core.enroll(inv)
        return t
    def solve(self,t,count):
        for i in range(count):
            q=self.core.current(t)
            self.assertNotIn("key",q); self.assertNotIn("correct",q); self.assertNotIn("arm",q)
            a,b=map(int,q["prompt"].split(": ")[1].split(" =")[0].split(" + "))
            answer=q["options"].index(a+b)+1
            r=self.core.answer(t,q["item"],answer,70)
            self.assertEqual(r,{"status":"stored"})
            self.assertEqual(self.core.answer(t,q["item"],answer,70),{"status":"already_stored"})
            with self.assertRaises(ApiError): self.core.answer(t,q["item"],answer,80)
    def test_gri_state_machine(self):
        t=self.enroll("gri")
        with self.assertRaises(ApiError): self.core.training_complete(t)
        with self.assertRaises(ApiError): self.core.answer(t,"A1",1,70)
        self.solve(t,7)
        self.assertIn(self.core.current(t)["arm"],("text","interactive"))
        self.core.training_complete(t)
        self.solve(t,7)
        self.assertEqual(self.core.current(t)["phase"],"done")
        out=self.core.export(self.admin)
        self.assertEqual(len(out["answers"]),14)
        self.assertTrue(all(r["correct"]==1 for r in out["answers"]))
        self.assertNotIn("auth",out["sessions"][0])
        self.assertEqual(len({r["item"] for r in out["answers"]}),14)
        with self.assertRaises(ApiError): self.core.export(t)
        self.core.revoke(self.admin,out["sessions"][0]["id"])
        with self.assertRaises(ApiError): self.core.current(t)
    def test_crs_tracks_and_persistence(self):
        for mode in ("crs-pharma","crs-embryo"):
            t=self.enroll(mode)
            self.solve(t,8)
            self.assertEqual(self.core.current(t)["phase"],"done")
        restored=Core(self.core.path,self.admin)
        self.assertEqual(len(restored.export(self.admin)["answers"]),16)
        with self.assertRaises(ApiError): restored.invite("wrong","gri")
        with self.assertRaises(ApiError): restored.invite(self.admin,"real-research")
    def test_http_roles(self):
        server=make_server(self.core,0)
        th=threading.Thread(target=server.serve_forever,daemon=True); th.start()
        base=f"http://127.0.0.1:{server.server_port}"
        def request(path,auth="",data=None):
            headers={"Authorization":"Bearer "+auth}
            raw=None
            if data is not None:
                headers["Content-Type"]="application/json"
                raw=json.dumps(data).encode()
            with urlopen(Request(base+path,data=raw,headers=headers),timeout=4) as r:
                return json.load(r)
        try:
            self.assertFalse(request("/api/status")["production"])
            with self.assertRaises(HTTPError): request("/api/admin/export","bad")
            inv=request("/api/admin/invite",self.admin,{"mode":"gri"})["invitation"]
            t=request("/api/enroll",inv,{})["session_token"]
            q=request("/api/session",t)
            self.assertNotIn("key",q)
            with self.assertRaises(HTTPError): request("/api/admin/export",t)
            with self.assertRaises(HTTPError): request("/api/answer",t,{"item":q["item"],"answer":1,"confidence":70,"correct":1})
        finally:
            server.shutdown();server.server_close();th.join(timeout=3)
if __name__=="__main__": unittest.main()
