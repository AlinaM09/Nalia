import copy, importlib.util, os, pathlib, unittest, uuid, sys, json, io, secrets
import psycopg
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("nalia_stage_core",ROOT/"server/professional-stage/stage.py")
stage=importlib.util.module_from_spec(spec);spec.loader.exec_module(stage)
sys.path.insert(0,str(ROOT/"server/professional-stage"))
from api import make_app
DSN=os.environ["NALIA_STAGE_TEST_DSN"]
def session(domain,answer="A"):
    p={"instrument":stage.CAT[domain]["instrument"],"mode":"demo","session_id":str(uuid.uuid4()),"consent_given":True,"consent_version":stage.demo.CONSENT,"records":[{"item_id":i["id"],"response":answer,"confidence_pct":75,"response_ms":1000} for i in stage.CAT[domain]["items"]]}
    if domain!="AMF":p["stimulus_set"]={"BFKT":"BFKT-clinical-common-0.4.1","AML":"AML-laboratory-convergence-0.2.2-visual","AMG":"AMG-clinical-endocrine-embryology-0.1.1"}[domain]
    return p
class Test(unittest.TestCase):
    def setUp(self):self.s=stage.Stage(DSN)
    def test_hosted_original_visual_policy(self):
        from hosted import build_app, IMAGE_ORIGINS
        from urllib.parse import urlsplit
        origin="https://nalia-test.onrender.com"
        app=build_app(DSN,origin,secrets.token_urlsafe(32))
        expected={"https://"+urlsplit(v[0]).hostname for b in stage.CAT.values() for item in b["items"] for v in item.get("visuals",[]) if v[0].startswith("https://")}
        self.assertEqual(set(IMAGE_ORIGINS),expected)
        self.assertIn("https://pubchem.ncbi.nlm.nih.gov",expected)
        self.assertIn("https://upload.wikimedia.org",expected)
        for d in stage.CAT:
            result={}
            def start(status,headers):result.update(status=status,headers=dict(headers))
            html=b"".join(app({"REQUEST_METHOD":"GET","PATH_INFO":"/nalia-"+d.lower()+"-demo.html","HTTP_HOST":"nalia-test.onrender.com"},start)).decode()
            self.assertEqual(result["status"],"200 OK")
            csp=result["headers"]["Content-Security-Policy"]
            img=next(x.strip().split()[1:] for x in csp.split(";") if x.strip().startswith("img-src "))
            self.assertEqual(set(img),expected|{"'self'","data:"})
            self.assertEqual(result["headers"]["Referrer-Policy"],"no-referrer")
            self.assertNotIn("Imaginile externe sunt blocate",html)
            self.assertIn('/stage/participant.js',html)
            original=(ROOT/("nalia-"+d.lower()+"-demo.html")).read_text(encoding="utf-8")
            # Full original embedded visual bytes and literal external URLs survive hosting.
            for item in stage.CAT[d]["items"]:
                for v in item.get("visuals",[]):
                    if v[0] in original:self.assertIn(v[0],html)
            self.assertIn("EXCLUSIV TEST SINTETIC ONLINE",html)
    def test_all_domains(self):
        for d in stage.CAT:
            cid=self.s.create(d);iid,t=self.s.issue(cid)
            p=session(d)
            with self.assertRaises(ValueError):self.s.submit(cid,t,p)
            self.s.control(cid,"open")
            self.assertFalse(self.s.submit(cid,t,p)["duplicate"])
            self.assertTrue(self.s.submit(cid,t,p)["duplicate"])
            with self.assertRaises(ValueError):self.s.submit(cid,t,session(d))
            for j in range(9):
                _,tok=self.s.issue(cid)
                self.s.submit(cid,tok,session(d,"A" if j<4 else "B"))
            self.assertEqual(self.s.view_admin(cid)["profile"]["n"],10)
            snap=self.s.control(cid,"closed")
            with self.assertRaises(ValueError):self.s.control(cid,"open")
            with self.assertRaises(ValueError):self.s.assign(cid,"DEMO-X")
            self.assertEqual(self.s.release(cid),snap)
            aid,et=self.s.assign(cid,"DEMO-X")
            e=self.s.view_expert(et)
            self.assertEqual(e["snapshot"],str(snap))
            self.assertEqual(e["profile"]["items"][0]["counts"],{"A":5,"B":5,"C":0,"D":0})
            self.assertNotIn("confidence",e["profile"]["items"][0])
            self.assertNotIn("response_ms",e["profile"]["items"][0])
            self.assertNotIn(p["session_id"],stage.demo.canon(e))
            r={"snapshot":str(snap),"mode":"demo","consent_given":True,"ratings":{f"EXP0{i}":4 for i in range(1,6)}}
            self.assertFalse(self.s.rate(et,r)["duplicate"])
            self.assertTrue(self.s.rate(et,r)["duplicate"])
            self.assertEqual(self.s.view_admin(cid)["agreement"][0]["favorable_pct"],100)
            _,et2=self.s.assign(cid,"DEMO-EXTENDED")
            r2={**r,"ratings":{f"EXP0{i}":{"agreement":4,"scientific_accuracy":5,"visual_relevance":3,"notes":"Observație fictivă"} for i in range(1,6)}}
            invalid=copy.deepcopy(r2);invalid["ratings"]["EXP01"]["notes"]="x"*501
            with self.assertRaises(ValueError):self.s.rate(et2,invalid)
            self.assertFalse(self.s.rate(et2,r2)["duplicate"])
            self.assertTrue(self.s.rate(et2,r2)["duplicate"])
            report=self.s.view_admin(cid)
            self.assertEqual(report["expert_n"],2)
            self.assertEqual(report["visual_assessment"][0]["median"],5)
            self.assertEqual(report["visual_assessment"][0]["n_missing"],1)
            self.assertEqual(report["visual_assessment"][1]["median"],3)
            self.assertEqual(len(report["expert_notes"]),5)
            self.s.revoke_expert(cid,aid)
            with self.assertRaises(ValueError):self.s.view_expert(et)
    def test_privacy_and_tokens(self):
        c=self.s.create("AMF");other=self.s.create("AMF");self.s.control(c,"open");self.s.control(other,"open")
        iid,t=self.s.issue(c)
        with self.assertRaises(ValueError):self.s.submit(other,t,session("AMF"))
        self.s.revoke(c,iid)
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        iid,t=self.s.issue(c)
        with self.s.connect() as db:db.execute("UPDATE nalia_stage.invitations SET expires_at=now()-interval '1 hour' WHERE id=%s",(iid,))
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        iid,t=self.s.issue(c);self.s.submit(c,t,session("AMF"));self.s.withdraw(c,t)
        self.assertEqual(self.s.view_admin(c)["profile"]["n"],0)
        with self.assertRaises(ValueError):self.s.submit(c,t,session("AMF"))
        with self.s.connect() as db:
            self.assertEqual(db.execute("SELECT token_digest FROM nalia_stage.invitations WHERE id=%s",(iid,)).fetchone()[0],stage.token_hash(t))
        for j in range(10):
            _,tok=self.s.issue(c);p=session("AMF","A" if j<9 else "B")
            # Only first item has a rare cell. All others have a balanced distribution.
            for row in p["records"][1:]:row["response"]="A" if j<5 else "B"
            self.s.submit(c,tok,p)
        snap=self.s.control(c,"closed");self.s.release(c);_,et=self.s.assign(c,"DEMO-Y")
        profile=self.s.view_expert(et)["profile"]
        self.assertTrue(profile["items"][0]["suppressed"])
        self.assertIsNone(profile["items"][0]["counts"])
        self.assertIsNone(profile["items"][0]["percentages"])
        self.assertFalse(profile["items"][1]["suppressed"])
        r={"snapshot":str(snap),"mode":"demo","consent_given":True,"ratings":{f"EXP0{i}":5 for i in range(1,6)}}
        with self.assertRaises(ValueError):self.s.rate(et,r)
        r["ratings"]["EXP01"]="NE";self.s.rate(et,r)
        self.assertIsNone(self.s.view_admin(c)["agreement"][0]["favorable_pct"])
    def test_small_cohort(self):
        c=self.s.create("AML");self.s.control(c,"open");_,t=self.s.issue(c);self.s.submit(c,t,session("AML"));self.s.control(c,"closed")
        with self.assertRaises(ValueError):self.s.release(c)

    def test_api_two_clients_and_role_boundary(self):
        admin=secrets.token_urlsafe(32)
        origin="https://staging.example.test"
        app=make_app(DSN,stage.token_hash(admin),origin)
        def request(path,token=None,data=None,origin_value=origin):
            b=json.dumps(data).encode() if data is not None else b""
            env={"REQUEST_METHOD":"POST" if data is not None else "GET","PATH_INFO":"/api/stage/"+path,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(b)),"wsgi.input":io.BytesIO(b),"HTTP_ORIGIN":origin_value,"HTTP_AUTHORIZATION":"Bearer "+token if token else ""}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0]);result["headers"]=dict(headers)
            body=json.loads(b"".join(app(env,start)))
            self.assertEqual(result["headers"]["Cache-Control"],"no-store")
            return result["status"],body
        self.assertFalse(request("status")[1]["real_collection"])
        self.assertEqual(request("admin/create",admin,{"domain":"AMF"},"https://wrong.example")[0],403)
        cid=request("admin/create",admin,{"domain":"AMF"})[1]["cohort"]
        self.assertEqual(request("admin/control",admin,{"cohort":cid,"phase":"open"})[0],200)
        for j in range(10):
            t=request("admin/invite",admin,{"cohort":cid,"hours":24})[1]["token"]
            self.assertEqual(request("admin/profile",t,{"cohort":cid})[0],403)
            p=session("AMF","A" if j<5 else "B")
            self.assertEqual(request("participant/submit",t,{"cohort":cid,"payload":p})[0],200)
            if j==0:
                second=request("admin/invite",admin,{"cohort":cid,"hours":24})[1]["token"]
                self.assertEqual(request("participant/submit",second,{"cohort":cid,"payload":p})[0],400)
        self.assertEqual(request("admin/profile",admin,{"cohort":cid})[1]["profile"]["n"],10)
        snap=request("admin/control",admin,{"cohort":cid,"phase":"closed"})[1]["snapshot"]
        self.assertEqual(request("admin/release",admin,{"cohort":cid,"minimum_n":10,"minimum_cell":5})[0],200)
        et=request("admin/assign",admin,{"cohort":cid,"code":"DEMO-API","hours":24})[1]["token"]
        self.assertEqual(request("expert/profile",t)[0],400)
        self.assertEqual(request("admin/profile",et,{"cohort":cid})[0],403)
        self.assertEqual(request("expert/profile",et)[1]["snapshot"],snap)
        self.assertEqual(request("expert/rate",et,{"snapshot":snap,"ratings":{f"EXP0{i}":4 for i in range(1,6)},"consent_given":True,"mode":"demo"})[0],200)
        self.assertEqual(request("admin/profile",admin,{"cohort":cid})[1]["expert_n"],1)


    def test_automatic_precollection_panel(self):
        admin=secrets.token_urlsafe(32);origin="https://staging.example.test"
        app=make_app(DSN,stage.token_hash(admin),origin)
        def request(path,token=None,data=None):
            raw=json.dumps(data).encode() if data is not None else b""
            env={"REQUEST_METHOD":"POST" if data is not None else "GET","PATH_INFO":"/api/stage/"+path,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(raw)),"wsgi.input":io.BytesIO(raw),"HTTP_ORIGIN":origin,"HTTP_AUTHORIZATION":"Bearer "+token if token else ""}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0])
            body=json.loads(b"".join(app(env,start)))
            return result["status"],body
        status,p=request("admin/precollection-create",admin,{"domain":"AMF","target":3})
        self.assertEqual(status,200)
        tokens=[x["url"].split("#token=")[1] for x in p["invitations"]]
        self.assertEqual(len(set(tokens)),3)
        self.assertEqual(request("admin/precollection-panels",tokens[0])[0],403)
        self.assertEqual(request("precollection/profile")[0],401)
        self.assertEqual(request("precollection/profile",admin)[0],400)
        ids=[i["id"] for i in stage.CAT["AMF"]["items"]]
        def review(j):
            return {"mode":"demo","consent_given":True,"records":[{"item_id":i,"relevanta_1_4":"2" if j==0 and k==0 else "4","claritate_1_4":"4","corectitudine_1_4":"4","adecvare_vizuala_1_4":"NA","raspuns_corect_A_D":"B" if j==0 and k==0 else "A","justificare":"Fictitious","sursa":"Fictitious","observatii":"Fictitious no visual"} for k,i in enumerate(ids)]}
        def current():
            return next(x for x in request("admin/precollection-panels",admin)[1]["panels"] if x["panel"]==p["panel"])["report"]
        self.assertIsNone(current())
        self.assertEqual(request("precollection/submit",tokens[0],{**review(0),"mode":"real"})[0],400)
        self.assertEqual(request("precollection/submit",tokens[0],{**review(0),"records":review(0)["records"][:-1]})[0],400)
        for j,t in enumerate(tokens):
            self.assertEqual(request("precollection/profile",t)[1]["submitted"],False)
            self.assertEqual(request("precollection/submit",t,review(j)),(200,{"accepted":True,"duplicate":False}))
            self.assertEqual(request("precollection/submit",t,review(j)),(200,{"accepted":True,"duplicate":True}))
            self.assertEqual(request("precollection/profile",t)[1]["submitted"],True)
            self.assertEqual(current()["completed"],j+1)
            self.assertEqual(current()["panel_complete"],j==2)
            self.assertNotIn("review_evidence",current())
            if j<2:self.assertIsNone(current()["cvi"]["s_cvi_ave"])
        self.assertAlmostEqual(current()["cvi"]["s_cvi_ave"],(9+2/3)/10)
        self.assertTrue(all(i["final_answer"] is None for i in current()["items"]))
        self.assertEqual(current()["items"][0]["review_signal"],"adjudication_required")
        self.assertEqual(request("precollection/submit",tokens[0],review(1))[0],400)
        self.assertEqual(request("admin/precollection-report",tokens[0],{"panel":p["panel"]})[0],403)
        self.assertEqual(len(request("admin/precollection-report",admin,{"panel":p["panel"]})[1]["review_evidence"]),30)
        self.assertEqual(request("admin/precollection-cancel",admin,{"panel":p["panel"]})[0],400)
        status,p2=request("admin/precollection-create",admin,{"domain":"AML","target":1})
        self.assertEqual(status,200)
        self.assertEqual(request("admin/precollection-cancel",admin,{"panel":p2["panel"]})[0],200)
        self.assertEqual(request("precollection/profile",p2["invitations"][0]["url"].split("#token=")[1])[0],400)

    def test_psychometric_admin_api(self):
        admin=secrets.token_urlsafe(32);origin="https://staging.example.test"
        app=make_app(DSN,stage.token_hash(admin),origin)
        def request(token=None,payload=None,source=origin):
            b=json.dumps(payload).encode() if payload is not None else b""
            env={"REQUEST_METHOD":"POST" if payload is not None else "GET","PATH_INFO":"/api/stage/admin/psychometrics","CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(b)),"wsgi.input":io.BytesIO(b),"HTTP_ORIGIN":source,"HTTP_AUTHORIZATION":"Bearer "+token if token else ""}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0]);self.assertEqual(dict(headers)["Cache-Control"],"no-store")
            return_data=json.loads(b"".join(app(env,start)))
            return result["status"],return_data
        self.assertEqual(request()[0],401)
        self.assertEqual(request(secrets.token_urlsafe(32))[0],403)
        status,cap=request(admin);self.assertEqual(status,200)
        self.assertFalse(cap["closed_cohort_scoring_configured"])
        b=stage.CAT["AMF"];ids=[i["id"] for i in b["items"]]
        self.assertEqual(cap["instruments"]["AMF"]["items"],ids)
        rows=[",".join(ids)]+[",".join(str((i+j)%2) for j in range(len(ids))) for i in range(10)]
        payload={"mode":"demo","synthetic_confirmed":True,"domain":"AMF","method":"bootstrap","csv":"\n".join(rows),"independent_units":True}
        self.assertEqual(request(admin,{**payload,"synthetic_confirmed":False})[0],400)
        self.assertEqual(request(admin,{**payload,"independent_units":False})[0],400)
        self.assertEqual(request(admin,payload,"https://wrong.example")[0],403)
        status,result=request(admin,payload);self.assertEqual(status,200)
        self.assertEqual(result["status"],"computed_exploratory")
        self.assertEqual(result["result"]["bootstrap"]["replicates"],2000)
        self.assertNotIn("matrix",result)
        self.assertEqual(result["provenance"]["source"],"uploaded_synthetic_csv")
        status,result=request(admin,{**payload,"method":"efa","factors":1})
        self.assertEqual(status,200);self.assertEqual(result["status"],"screening_rejected")
        self.assertEqual(request(admin,{**payload,"method":"cfa","model":"F =~ "+" + ".join(ids),"independent_confirmation":False})[0],400)
        self.assertEqual(request(admin,{**payload,"method":"cfa","model":"F =~ system(123)","independent_confirmation":True})[0],400)
        header="specializare,versiune,source_blob,item_id,cod_evaluator,relevanta_1_4,claritate_1_4,corectitudine_1_4,adecvare_vizuala_1_4,observatii"
        ratings=[",".join(["AMF",b["instrument"],b["source_blob"],i,"SYN"+str(j),"4","4","4","4",""]) for i in ids for j in range(3)]
        status,result=request(admin,{"mode":"demo","synthetic_confirmed":True,"domain":"AMF","method":"cvi","csv":"\n".join([header]+ratings)})
        self.assertEqual(status,200);self.assertEqual(result["result"]["s_cvi_ave"],1)
        self.assertEqual(result["result"]["n_reviewers"],3)
        self.assertNotIn("SYN0",json.dumps(result))
    def test_scoring_frozen_and_private(self):
        # Artificial all-A key: does not represent the scientific answer key.
        from nalia_professional_scoring import validate_keys,KEY_SCHEMA
        obj={"schema":KEY_SCHEMA,"status":"candidate-demo","domains":{d:{"instrument":b["instrument"],"source_blob":b["source_blob"],"answers":{i["id"]:"A" for i in b["items"]}} for d,b in stage.CAT.items()}}
        keys=validate_keys(obj,stage.CAT)
        service=stage.Stage(DSN,keys)
        cid=service.create("BFKT");service.control(cid,"open")
        for j in range(10):
            _,t=service.issue(cid);service.submit(cid,t,session("BFKT","A" if j<5 else "B"))
        sc=service.view_admin(cid)["candidate_scoring"]
        self.assertEqual(sc["score_mean"],5)
        self.assertEqual(sc["score_distribution"]["10"],5)
        self.assertAlmostEqual(sc["kr20_exploratory"],1)
        self.assertAlmostEqual(sc["item_statistics"][0]["corrected_item_total_r"],1)
        self.assertEqual(sc["brier_n_responses"],100)
        self.assertAlmostEqual(sc["brier_descriptive"],.3125)
        snap=service.control(cid,"closed")
        ids,matrix,meta=service.psychometric_matrix(cid,"BFKT")
        self.assertEqual(len(matrix),10)
        self.assertEqual(meta["snapshot"],str(snap))
        self.assertEqual(sum(sum(row) for row in matrix),50)
        self.assertRaises(ValueError,stage.Stage(DSN).psychometric_matrix,cid,"BFKT")
        self.assertRaises(ValueError,service.psychometric_matrix,cid,"AMF")
        # A later restart without the keys must not change the frozen report.
        unkeyed=stage.Stage(DSN)
        self.assertEqual(unkeyed.view_admin(cid)["candidate_scoring"],sc)
        service.release(cid);_,t=service.assign(cid,"DEMO-SCORE")
        e=service.view_expert(t)
        self.assertEqual(e["snapshot"],str(snap))
        self.assertNotIn("candidate_scoring",e)
        self.assertNotIn("candidate_scoring",e["profile"])
        self.assertNotIn(sc["key_digest"],stage.demo.canon(e))


    def test_runtime_permissions(self):
        cid=self.s.create("AML")
        with self.s.connect() as c:
            c.execute("SET ROLE nalia_stage_runtime")
            self.assertEqual(c.execute("SELECT domain FROM nalia_stage.cohorts WHERE id=%s",(cid,)).fetchone()[0],"AML")
            c.execute("UPDATE nalia_stage.cohorts SET phase='open' WHERE id=%s",(cid,))
            self.assertTrue(c.execute("SELECT has_table_privilege(current_user,'nalia_stage.responses','DELETE')").fetchone()[0])
            self.assertFalse(c.execute("SELECT has_table_privilege(current_user,'nalia_stage.snapshots','UPDATE')").fetchone()[0])
            self.assertFalse(c.execute("SELECT has_table_privilege(current_user,'nalia_stage.releases','DELETE')").fetchone()[0])
            self.assertFalse(c.execute("SELECT has_table_privilege(current_user,'nalia_stage.ratings','UPDATE')").fetchone()[0])
            self.assertFalse(c.execute("SELECT has_schema_privilege(current_user,'nalia_stage','CREATE')").fetchone()[0])
        for sql in ("UPDATE nalia_stage.snapshots SET digest=digest","DELETE FROM nalia_stage.releases","CREATE TABLE nalia_stage.forbidden(id int)","UPDATE nalia_stage.audit SET event=event"):
            with self.assertRaises(psycopg.errors.InsufficientPrivilege):
                with self.s.connect() as c:
                    c.execute("SET ROLE nalia_stage_runtime");c.execute(sql)


    def test_stable_access(self):
        admin=secrets.token_urlsafe(32);origin="https://staging.example.test"
        app=make_app(DSN,stage.token_hash(admin),origin,access_master=secrets.token_hex(32))
        def req(path,data=None,token=""):
            b=json.dumps(data).encode() if data is not None else b""
            env={"REQUEST_METHOD":"POST" if data is not None else "GET","PATH_INFO":"/api/stage/"+path,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(b)),"wsgi.input":io.BytesIO(b),"HTTP_ORIGIN":origin,"HTTP_AUTHORIZATION":"Bearer "+token if token else ""}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0])
            out=json.loads(b"".join(app(env,start)))
            return result["status"],out
        self.assertEqual(req("admin/access-registry")[0],401)
        reg=req("admin/access-registry",token=admin)[1]["routes"]
        self.assertEqual(len({r[k]["code"] for r in reg for k in ("participant","expert")}),8)
        import zipfile
        env={"REQUEST_METHOD":"GET","PATH_INFO":"/api/stage/admin/access-word","HTTP_AUTHORIZATION":"Bearer "+admin}
        result={}
        def start_word(status,headers):result.update(status=status,headers=dict(headers))
        doc=b"".join(app(env,start_word))
        self.assertEqual(result["status"],"200 OK")
        self.assertEqual(result["headers"]["Cache-Control"],"no-store")
        with zipfile.ZipFile(io.BytesIO(doc)) as z:
            xml=z.read("word/document.xml").decode()
            self.assertIn(admin,xml)
            for row in reg:
                for k in ("participant","expert"):self.assertIn(row[k]["code"],xml)
        d=reg[0]["domain"];cid=self.s.create(d);self.s.control(cid,"open")
        self.assertEqual(req("admin/bind-access",{"role":"participant","cohort":str(cid)},admin)[0],200)
        join={"domain":d,"code":reg[0]["participant"]["code"],"consent_given":True,"mode":"demo"}
        self.assertEqual(req("expert/stable-join",join)[0],400)
        self.assertEqual(req("participant/stable-join",{**join,"domain":"AML"})[0],400)
        a=req("participant/stable-join",join)[1];b=req("participant/stable-join",join)[1]
        self.assertNotEqual(a["token"],b["token"]);self.assertEqual(a["cohort"],str(cid))
        self.s.control(cid,"paused");self.assertEqual(req("participant/stable-join",join)[0],400)
        self.s.control(cid,"open")
        for j in range(10):
            _,t=self.s.issue(cid);self.s.submit(cid,t,session(d,"A" if j<5 else "B"))
        self.s.control(cid,"closed");self.s.release(cid)
        self.assertEqual(req("admin/bind-access",{"role":"expert","cohort":str(cid)},admin)[0],200)
        ej={**join,"code":reg[0]["expert"]["code"]}
        a=req("expert/stable-join",ej)[1];b=req("expert/stable-join",ej)[1]
        self.assertNotEqual(a["token"],b["token"])
        self.assertEqual(req("expert/profile",token=a["token"])[1]["profile"]["domain"],d)
        self.assertEqual(req("admin/access-registry",token=admin)[1]["routes"][0]["expert"]["code"],ej["code"])
        self.assertEqual(req("participant/stable-join",join)[0],400)
    def test_shared_link_automatic_credentials(self):
        from urllib.parse import urlsplit,parse_qs
        admin=secrets.token_urlsafe(32)
        origin="https://staging.example.test"
        app=make_app(DSN,stage.token_hash(admin),origin)
        def request(path,data,token=None,source=origin):
            b=json.dumps(data).encode()
            env={"REQUEST_METHOD":"POST","PATH_INFO":"/api/stage/"+path,"CONTENT_TYPE":"application/json","CONTENT_LENGTH":str(len(b)),"wsgi.input":io.BytesIO(b),"HTTP_ORIGIN":source,"HTTP_AUTHORIZATION":"Bearer "+token if token else ""}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0])
            return_body=json.loads(b"".join(app(env,start)))
            return result["status"],return_body
        cid=request("admin/create",{"domain":"AMF"},admin)[1]["cohort"]
        other=request("admin/create",{"domain":"AML"},admin)[1]["cohort"]
        self.assertNotEqual(cid,other)
        def registry(token):
            env={"REQUEST_METHOD":"GET","PATH_INFO":"/api/stage/admin/cohorts","HTTP_AUTHORIZATION":"Bearer "+token}
            result={}
            def start(status,headers):result["status"]=int(status.split()[0])
            return result,json.loads(b"".join(app(env,start)))
        result,data=registry(admin)
        self.assertEqual(result["status"],200)
        found={x["cohort"]:x["domain"] for x in data["cohorts"]}
        self.assertEqual(found[cid],"AMF")
        self.assertEqual(found[other],"AML")
        result,data=registry(secrets.token_urlsafe(32))
        self.assertEqual(result["status"],403)
        self.assertNotIn("cohorts",data)
        self.assertEqual(request("admin/share-link",{"cohort":cid})[0],401)
        link=request("admin/share-link",{"cohort":cid},admin)[1]["url"]
        sig=parse_qs(urlsplit(link).fragment)["access"][0]
        data={"cohort":cid,"domain":"AMF","signature":sig,"consent_given":True,"mode":"demo"}
        self.assertEqual(request("participant/join",data)[0],400)
        request("admin/control",{"cohort":cid,"phase":"open"},admin)
        self.assertEqual(request("participant/join",{**data,"consent_given":False})[0],400)
        self.assertEqual(request("participant/join",{**data,"domain":"AML"})[0],400)
        self.assertEqual(request("participant/join",data,source="https://other.example")[0],403)
        a=request("participant/join",data)[1];b=request("participant/join",data)[1]
        self.assertNotEqual(a["token"],b["token"])
        self.assertNotEqual(a["invitation"],b["invitation"])
        self.assertEqual(request("participant/submit",{"cohort":cid,"payload":session("AMF")},a["token"])[0],200)
        self.assertEqual(request("admin/profile",{"cohort":cid},admin)[1]["profile"]["n"],1)
        request("admin/control",{"cohort":cid,"phase":"paused"},admin)
        self.assertEqual(request("participant/join",data)[0],400)
        request("admin/control",{"cohort":cid,"phase":"open"},admin)
        request("admin/control",{"cohort":cid,"phase":"closed"},admin)
        self.assertEqual(request("participant/join",data)[0],400)

if __name__=="__main__":unittest.main()
