#!/usr/bin/env python3
"""Synthetic end-to-end HTTP tests for local demo collector."""
import importlib.util
import json
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("collector",ROOT/"server/crs-demo-server.py")
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)

class Collector(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.admin="A"*40; self.participant="P"*40
        self.db=Path(self.tmp.name)/"test.sqlite"
        self.server=mod.make_server(self.db,self.admin,self.participant,0)
        self.origin=f"http://127.0.0.1:{self.server.server_port}"
        self.worker=threading.Thread(target=self.server.serve_forever,daemon=True);self.worker.start()
    def tearDown(self):
        self.server.shutdown();self.server.server_close();self.worker.join();self.tmp.cleanup()
    def req(self,path,token=None,data=None,origin=None):
        headers={}
        if token: headers["Authorization"]="Bearer "+token
        if data is not None:
            headers.update({"Content-Type":"application/json","Origin":origin or self.origin})
        req=Request(self.origin+path,headers=headers,data=None if data is None else json.dumps(data).encode())
        try:
            with urlopen(req,timeout=5) as r:return r.status,r.read(),r.headers
        except HTTPError as e:return e.code,e.read(),e.headers
    def fixture(self,track="pharma",sid="1"*32):
        return {"id":sid,"version":mod.VERSION,"track":track,"notice":mod.NOTICE,"demo_confirmed":True,
                "records":[{"item":i,"domain":d,"answer":1,"confidence_pct":0,"response_ms":100} for i,d in mod.TRACKS[track]]}
    def test_submit_and_restricted_read(self):
        v=self.fixture()
        self.assertEqual(self.req("/api/submit",data=v)[0],401)
        self.assertEqual(self.req("/api/submit",self.admin,v)[0],401)
        self.assertEqual(self.req("/api/submit",self.participant,v,"https://external.example")[0],403)
        self.assertEqual(self.req("/api/submit",self.participant,v)[0],201)
        self.assertEqual(self.req("/api/submit",self.participant,v)[0],200)
        self.assertEqual(self.req("/api/sessions")[0],401)
        self.assertEqual(self.req("/api/sessions",self.participant)[0],401)
        code,body,h=self.req("/api/sessions",self.admin)
        self.assertEqual(code,200);self.assertEqual(h["Cache-Control"],"no-store")
        self.assertEqual(json.loads(body)["sessions"],[v])
        other=self.fixture("embryo","2"*32)
        self.assertEqual(self.req("/api/submit",self.participant,other)[0],201)
        v["records"][0]["answer"]=2
        self.assertEqual(self.req("/api/submit",self.participant,v)[0],409)
        self.assertEqual(self.req("/api/submit",self.participant,v)[0],409)
        data=json.loads(self.req("/api/sessions",self.admin)[1])
        self.assertEqual(data,{"sessions":[other],"conflicts":1})
    def test_strict_data_minimization(self):
        for edit in (lambda v:v.update(name="unexpected"),lambda v:v.update(demo_confirmed=False),
                     lambda v:v.update(version="CRS-real"),lambda v:v["records"][0].update(answer=True),
                     lambda v:v["records"][0].update(confidence_pct=15),lambda v:v["records"].pop(),
                     lambda v:v["records"][0].update(item="unknown")):
            v=self.fixture();edit(v)
            self.assertEqual(self.req("/api/submit",self.participant,v)[0],400)
        self.assertEqual(json.loads(self.req("/api/sessions",self.admin)[1])["sessions"],[])
    def test_static_and_status(self):
        self.assertFalse(json.loads(self.req("/api/status")[1])["real_collection"])
        for path in ("/crs.html","/crs-analysis.html","/crs-governance.html","/nalia-crs-bank.js"):
            self.assertEqual(self.req(path)[0],200)
        for path in ("/server/crs-demo-server.py","/test.sqlite","/../.git/config"):
            self.assertEqual(self.req(path)[0],404)
        self.assertEqual(self.server.server_address[0],"127.0.0.1")
        self.assertRaises(ValueError,mod.make_server,ROOT/"test.sqlite",self.admin,self.participant,0)
        self.assertRaises(ValueError,mod.make_server,self.db,self.admin,self.admin,0)
if __name__=="__main__":unittest.main()
