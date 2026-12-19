"""Disposable CI database and artificial payloads only; never use a real DSN."""
import hashlib
import io
import json
import os
import secrets
import unittest
from pathlib import Path
import psycopg
from collector import BANKS, digest, item_ids
from research_http import build, git_blob

HERE=Path(__file__).resolve().parent
ORIGIN="https://nalia-ci.invalid"
CONSENT="SYNTHETIC CI ONLY — not an approved participant notice."
VERSION="SYNTHETIC-TEST-CONSENT"
def manifest():
    return dict(launch_authorized=True,approval_reference="SYNTHETIC-CI-NOT-AN-APPROVAL",
        consent_version=VERSION,operator="CI disposable test",retention_policy="destroy CI DB",
        withdrawal_policy="synthetic test only",hosting_authorization="CI only",
        bank_blobs={d:b[2] for d,b in BANKS.items()},
        consent_sha256=hashlib.sha256(CONSENT.encode()).hexdigest(),
        shared_cohort_recruitment_authorized=True)
def payload(d,sid):
    return dict(instrument=BANKS[d][0],stimulus_set=BANKS[d][1],session_id=sid,
      mode="research",consent_given=True,consent_version=VERSION,
      records=[dict(item_id=item,response="ABCD"[i%4],confidence_pct=75,response_ms=1000+i) for i,item in enumerate(item_ids(d),1)])
class Integration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if os.environ.get("NALIA_DISPOSABLE_CI")!="yes":
            raise RuntimeError("Only disposable CI may run this suite")
        cls.dsn=os.environ["NALIA_RESEARCH_CI_DSN"]
        with psycopg.connect(cls.dsn,autocommit=True) as c:
            if c.execute("SELECT current_database(),current_user").fetchone()!=("nalia_research","nalia_ci"):
                raise RuntimeError("Incorrect test database")
            if c.execute("SELECT to_regnamespace('nalia_research')").fetchone()[0] is not None:
                raise RuntimeError("Expected fresh database")
            c.execute((HERE/"001-schema.sql").read_text())
            c.execute((HERE/"002-researcher-views.sql").read_text())
            c.execute((HERE/"003-writer.sql").read_text())
            c.execute("CREATE ROLE nalia_ci_writer LOGIN PASSWORD 'local_ci_writer_only'")
            c.execute("GRANT nalia_research_writer TO nalia_ci_writer")
            c.execute("CREATE ROLE nalia_ci_reader LOGIN PASSWORD 'local_ci_reader_only'")
            c.execute("GRANT nalia_research_reader TO nalia_ci_reader")
        cls.writer_dsn="postgresql://nalia_ci_writer:local_ci_writer_only@127.0.0.1:5432/nalia_research"
        cls.app=staticmethod(build(manifest(),CONSENT,cls.writer_dsn,ORIGIN))
        cls.codes={d:secrets.token_urlsafe(32) for d in BANKS}
        with psycopg.connect(cls.dsn) as c:
            for d,code in cls.codes.items():
                c.execute("INSERT INTO nalia_research.cohorts(domain,capability_digest,state,expires_at,capacity) VALUES(%s,%s,'open',now()+interval '1 hour',20)",(d,digest(code)))
    def request(self,path,body=None,token=None,origin=ORIGIN,host="nalia-ci.invalid"):
        raw=json.dumps(body).encode() if body is not None else b""
        env=dict(PATH_INFO=path,REQUEST_METHOD="POST" if body is not None else "GET",
            HTTP_HOST=host,HTTP_ORIGIN=origin,CONTENT_TYPE="application/json",CONTENT_LENGTH=str(len(raw)))
        env["wsgi.input"]=io.BytesIO(raw)
        if token:env["HTTP_AUTHORIZATION"]="Bearer "+token
        status=[]
        result=b"".join(self.app(env,lambda s,h:status.append((s,h))))
        return int(status[0][0][:3]),result
    def join(self,d,code):
        return self.request("/research/api/join",dict(domain=d,capability=code,consent_given=True,consent_version=VERSION))
    def test_01_pages_and_rejection(self):
        for d in BANKS:
            status,page=self.request("/"+d.lower())
            self.assertEqual(status,200)
            self.assertIn(b'data-research-domain="'+d.encode()+b'"',page)
            self.assertIn(CONSENT.encode(),page)
            self.assertIn(b'/research/participant.js',page)
            self.assertNotIn(b'nalia-prof-client-demo.js',page)
            original=(HERE.parents[1]/("nalia-"+d.lower()+"-demo.html")).read_bytes()
            self.assertEqual(git_blob(original),BANKS[d][2])
            import re
            if d in ("AMG","AML"):
                bank=lambda x: re.search(rb'<script[^>]*id="bank"[^>]*>(.*?)</script>',x,re.S).group(1)
            else:
                # These legacy forms declare items as a JSON-compatible JS array;
                # parse just that array, not the subsequent consent/client code.
                def bank(x):
                    marker=re.search(rb'const version="[^"]+",items=',x)
                    return json.JSONDecoder().raw_decode(x[marker.end():].decode("utf-8"))[0]
            self.assertEqual(bank(page),bank(original))
        self.assertEqual(self.request("/research/api/status",host="bad.invalid")[0],403)
        self.assertEqual(self.join("AML",self.codes["AMG"])[0],400)
        self.assertEqual(self.request("/research/api/join",dict(domain="AMG",capability=self.codes["AMG"],consent_given=False,consent_version=VERSION))[0],400)
        self.assertEqual(self.request("/research/api/join",{},origin="https://other.invalid")[0],403)
        self.assertEqual(self.request("/research/api/submit")[0],404)
    def test_02_submit_retry_and_isolation(self):
        for d in BANKS:
            status,raw=self.join(d,self.codes[d])
            self.assertEqual(status,200)
            token=json.loads(raw)["token"]
            p=payload(d,secrets.token_hex(16))
            other="AMG" if d=="AML" else "AML"
            self.assertEqual(self.request("/research/api/submit",dict(domain=other,payload=payload(other,p["session_id"])),token)[0],400)
            self.assertEqual(self.request("/research/api/submit",dict(domain=d,payload={**p,"mode":"demo"}),token)[0],400)
            self.assertEqual(self.request("/research/api/submit",dict(domain=d,payload={**p,"records":p["records"][:-1]}),token)[0],400)
            data=dict(domain=d,payload=p)
            status,raw=self.request("/research/api/submit",data,token)
            self.assertEqual((status,json.loads(raw)),(200,dict(accepted=True,duplicate=False)))
            status,raw=self.request("/research/api/submit",data,token)
            self.assertEqual((status,json.loads(raw)),(200,dict(accepted=True,duplicate=True)))
            changed={**p,"records":[{**x,"response":"A"} for x in p["records"]]}
            self.assertEqual(self.request("/research/api/submit",dict(domain=d,payload=changed),token)[0],400)
            second=json.loads(self.join(d,self.codes[d])[1])["token"]
            self.assertEqual(self.request("/research/api/submit",data,second)[0],400)
        with psycopg.connect(self.dsn) as c:
            rows=c.execute("SELECT c.domain,count(*) FROM nalia_research.responses r JOIN nalia_research.cohorts c ON c.id=r.cohort_id GROUP BY c.domain ORDER BY c.domain").fetchall()
            self.assertEqual(rows,[(d,1) for d in sorted(BANKS)])
            c.execute("UPDATE nalia_research.cohorts SET state='closed'")
        for d in BANKS:self.assertEqual(self.join(d,self.codes[d])[0],400)
    def test_03_private_centralizer(self):
        from research_admin import build_admin
        reader_dsn="postgresql://nalia_ci_reader:local_ci_reader_only@127.0.0.1:5432/nalia_research"
        # CI identity fixture, not a deployable identity gateway.
        app=build_admin(reader_dsn,lambda env:env.get("ci_verified_identity"),{"ci-researcher"})
        def request(path,identity=None):
            status=[]
            body=b"".join(app({"PATH_INFO":path,"REQUEST_METHOD":"GET","ci_verified_identity":identity},lambda s,h:status.append(s)))
            return int(status[0][:3]),body
        allowed={"subject":"ci-researcher","mfa_verified":True}
        for path in ("/",*(f"/export/{d}.{fmt}" for d in (*BANKS,"all") for fmt in ("csv","json"))):
            self.assertEqual(request(path)[0],403)
            self.assertEqual(request(path,{"subject":"ci-researcher","mfa_verified":False})[0],403)
            self.assertEqual(request(path,{"subject":"other","mfa_verified":True})[0],403)
        status,body=request("/",allowed)
        self.assertEqual(status,200)
        self.assertIn(b"AMG: 1",body)
        self.assertIn(b"AML: 1",body)
        self.assertIn(b"AMF: 1",body)
        self.assertIn(b"BFKT: 1",body)
        import csv,io
        for d in BANKS:
            status,body=request("/export/"+d+".csv",allowed)
            self.assertEqual(status,200)
            rows=list(csv.DictReader(io.StringIO(body.decode("utf-8-sig"))))
            self.assertEqual(len(rows),10)
            self.assertEqual({r["domain"] for r in rows},{d})
            self.assertEqual({r["item_id"] for r in rows},set(item_ids(d)))
            status,body=request("/export/"+d+".json",allowed)
            self.assertEqual(status,200)
            result=json.loads(body)
            self.assertEqual(len(result),1)
            self.assertEqual(result[0]["domain"],d)
            self.assertEqual({item["item_id"] for item in result[0]["payload"]["records"]},set(item_ids(d)))
        status,body=request("/export/all.csv",allowed)
        self.assertEqual(status,200)
        combined=list(csv.DictReader(io.StringIO(body.decode("utf-8-sig"))))
        self.assertEqual(len(combined),40)
        for d in BANKS:
            self.assertEqual({r["item_id"] for r in combined if r["domain"]==d},set(item_ids(d)))
        status,body=request("/export/all.json",allowed)
        self.assertEqual(status,200)
        combined_json=json.loads(body)
        self.assertEqual(len(combined_json),4)
        self.assertEqual({r["domain"] for r in combined_json},set(BANKS))
        self.assertEqual(sum(len(r["payload"]["records"]) for r in combined_json),40)
        with psycopg.connect(reader_dsn,autocommit=True) as c:
            with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                c.execute("SELECT token_digest FROM nalia_research.invitations")
            with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                c.execute("UPDATE nalia_research.cohorts SET state='open'")
    def test_035_writer_restrictions(self):
        with psycopg.connect(self.writer_dsn,autocommit=True) as c:
            for stmt in ("SELECT payload FROM nalia_research.responses","SELECT token_digest FROM nalia_research.invitations","UPDATE nalia_research.cohorts SET state='open'","DELETE FROM nalia_research.responses"):
                with self.assertRaises(psycopg.errors.InsufficientPrivilege):c.execute(stmt)
        from collector import Receiver
        with self.assertRaises(RuntimeError):Receiver(self.dsn,manifest()).connect()
    def test_04_browser_automatic_submit_and_retry(self):
        # Real Chromium DOM and JS against the actual WSGI app + disposable
        # PostgreSQL. All network requests are intercepted in CI; no live data.
        from playwright.sync_api import sync_playwright, expect
        from urllib.parse import urlsplit
        codes={d:secrets.token_urlsafe(32) for d in BANKS}
        with psycopg.connect(self.dsn) as c:
            for d,code in codes.items():
                c.execute("INSERT INTO nalia_research.cohorts(domain,capability_digest,state,expires_at,capacity) VALUES(%s,%s,'open',now()+interval '1 hour',20)",(d,digest(code)))
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for domain,code in codes.items():
                ctx=browser.new_context()
                page=ctx.new_page()
                submissions=[]
                def route_request(route):
                    req=route.request
                    url=urlsplit(req.url)
                    if url.scheme!="https" or url.netloc!="nalia-ci.invalid":
                        route.abort()
                        return
                    raw=req.post_data_buffer or b""
                    env=dict(PATH_INFO=url.path,REQUEST_METHOD=req.method,HTTP_HOST=url.netloc,
                             HTTP_ORIGIN=req.headers.get("origin",""),
                             CONTENT_TYPE=req.headers.get("content-type",""),CONTENT_LENGTH=str(len(raw)))
                    env["wsgi.input"]=io.BytesIO(raw)
                    env["HTTP_AUTHORIZATION"]=req.headers.get("authorization","")
                    result=[]
                    data=b"".join(self.app(env,lambda status,headers:result.append((status,headers))))
                    status,headers=result[0]
                    if url.path=="/research/api/submit" and req.method=="POST":
                        submissions.append((int(status[:3]),json.loads(data)))
                        if domain=="AML" and len(submissions)==1:
                            # Server committed, but client never receives confirmation.
                            route.abort()
                            return
                    route.fulfill(status=int(status[:3]),headers={k:v for k,v in headers if k.lower()!="content-length"},body=data)
                ctx.route("**/*",route_request)
                page.goto(ORIGIN+"/"+domain.lower()+"#access="+code)
                expect(page.locator("#start")).to_be_disabled()
                page.locator("#participation-consent").check()
                expect(page.locator("#start")).to_be_enabled()
                page.locator("#start").click()
                expect(page.locator("#assessment")).to_be_visible()
                for i in range(10):
                    expect(page.locator("#counter")).to_contain_text("Întrebarea "+str(i+1).zfill(2)+" / 10")
                    page.locator('input[name="answer"][value="A"]').check()
                    page.locator("#confidence").select_option("75")
                    page.locator("#next").click()
                expect(page.locator("#finish")).to_be_visible()
                if domain=="AML":
                    expect(page.get_by_text("Salvare neconfirmată.",exact=False)).to_be_visible()
                    page.get_by_role("button",name="Reîncearcă salvarea").click()
                expect(page.get_by_text("Răspunsurile au fost salvate și confirmate.",exact=False)).to_be_visible()
                self.assertEqual(submissions[0],(200,{"accepted":True,"duplicate":False}))
                if domain=="AML":
                    self.assertEqual(submissions[1],(200,{"accepted":True,"duplicate":True}))
                else:self.assertEqual(len(submissions),1)
                ctx.close()
            browser.close()
        with psycopg.connect(self.dsn) as c:
            rows=c.execute("SELECT c.domain,count(*) FROM nalia_research.responses r JOIN nalia_research.cohorts c ON c.id=r.cohort_id GROUP BY c.domain ORDER BY c.domain").fetchall()
            self.assertEqual(rows,[(d,2) for d in sorted(BANKS)])
            c.execute("UPDATE nalia_research.cohorts SET state='closed'")
if __name__=="__main__":unittest.main(verbosity=2)
