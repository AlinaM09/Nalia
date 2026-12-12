"""One-off synthetic panel verification on the deployed HTTP service.
Cleanup is limited to the exact randomly generated test panel in nalia_synthetic.
No credentials, invitation URLs or payloads are logged.
"""
import http.client,json,os,time,uuid
from urllib.parse import urlsplit
import psycopg
def run(origin,secret,catalog,dsn):
    panel=None
    def req(path,token=None,data=None):
        host=urlsplit(origin).hostname
        headers={"Host":host,"Origin":origin}
        if token is not None:headers["Authorization"]="Bearer "+token
        body=None
        if data is not None:
            headers["Content-Type"]="application/json"
            body=json.dumps(data).encode()
        c=http.client.HTTPConnection("127.0.0.1",int(os.environ.get("PORT","10000")),timeout=15)
        try:
            c.request("POST" if data is not None else "GET",path,body=body,headers=headers)
            r=c.getresponse();raw=r.read(8000000)
            return r.status,raw
        finally:c.close()
    def api(path,token=None,data=None):
        s,b=req("/api/stage/"+path,token,data)
        return s,json.loads(b)
    def check(v,label):
        if not v:raise RuntimeError(label)
        print("NALIA PANEL SMOKE: PASS "+label,flush=True)
    try:
        for _ in range(20):
            try:
                status,body=req("/healthz")
                if status==200 and json.loads(body)["real_collection"] is False:break
            except (OSError,ValueError,http.client.HTTPException):pass
            time.sleep(1)
        else:raise RuntimeError("health")
        from pathlib import Path
        status,body=req("/nalia-local-expert-analysis.html")
        expected=(Path(__file__).resolve().parents[2]/"nalia-local-expert-analysis.html").read_bytes()
        check(status==200 and body==expected,"standalone calculator served byte-identical")
        check(api("admin/precollection-panels")[0]==401,"unauthenticated rejected")
        status,p=api("admin/precollection-create",secret,{"domain":"AMF","target":3})
        if status==200:panel=uuid.UUID(p["panel"])
        check(status==200 and len(p["invitations"])==3,"three individual invitations")
        tokens=[i["url"].split("#token=")[1] for i in p["invitations"]]
        check(len(set(tokens))==3,"unique invitation credentials")
        status,body=req("/stage/precollection")
        check(status==200 and b"Finalizeaz" in body and b"precollection/" in body,"hosted expert form")
        check(api("admin/precollection-panels",tokens[0])[0]==403,"reviewer cannot access researcher report")
        def current():
            status,v=api("admin/precollection-panels",secret)
            if status!=200:raise RuntimeError("panel list")
            return next(x for x in v["panels"] if x["panel"]==str(panel))["report"]
        ids=[i["id"] for i in catalog["AMF"]["items"]]
        def review(j):
            return {"mode":"demo","consent_given":True,"records":[{"item_id":i,"relevanta_1_4":"2" if j==0 and k==0 else "4","claritate_1_4":"4","corectitudine_1_4":"4","adecvare_vizuala_1_4":"NA","raspuns_corect_A_D":"B" if j==0 and k==0 else "A","justificare":"Synthetic smoke only","sursa":"Synthetic smoke only","observatii":"Synthetic smoke only"} for k,i in enumerate(ids)]}
        check(current() is None,"empty panel")
        check(api("precollection/submit",tokens[0],{**review(0),"mode":"real"})[0]==400,"real-mode rejected")
        for j,t in enumerate(tokens):
            status,v=api("precollection/profile",t)
            check(status==200 and v["submitted"] is False,"individual profile "+str(j+1))
            status,v=api("precollection/submit",t,review(j))
            check(status==200 and v["accepted"] and not v["duplicate"],"submission "+str(j+1))
            r=current()
            check(r["completed"]==j+1 and r["panel_complete"]==(j==2),"automatic progress "+str(j+1)+"/3")
            if j<2:check(r["cvi"]["s_cvi_ave"] is None,"final CVI withheld "+str(j+1))
            check(api("precollection/submit",t,review(j))==(200,{"accepted":True,"duplicate":True}),"idempotent retry "+str(j+1))
        r=current()
        check(abs(r["cvi"]["s_cvi_ave"]-(9+2/3)/10)<1e-12 and r["cvi"]["s_cvi_ua"]==.9,"automatic final CVI numerical reference")
        check(all(i["final_answer"] is None for i in r["items"]),"no automatic approved keys")
        status,full=api("admin/precollection-report",secret,{"panel":str(panel)})
        check(status==200 and len(full["review_evidence"])==30,"private report")
        check(api("precollection/submit",tokens[0],review(1))[0]==400,"changed retry rejected")
        print("NALIA PANEL SMOKE: COMPLETE automatic synthetic panel 3/3",flush=True)
    except Exception as e:
        print("NALIA PANEL SMOKE: FAIL "+type(e).__name__,flush=True)
    finally:
        if panel:
            try:
                with psycopg.connect(dsn,connect_timeout=10) as c:
                    if c.execute("SELECT current_database()").fetchone()[0]!="nalia_synthetic":raise RuntimeError()
                    c.execute("DELETE FROM nalia_stage.precollection_reviews WHERE panel_id=%s",(panel,))
                    c.execute("DELETE FROM nalia_stage.precollection_panels WHERE id=%s",(panel,))
                print("NALIA PANEL SMOKE: PASS isolated test panel removed",flush=True)
            except Exception:
                print("NALIA PANEL SMOKE: CLEANUP NOT CONFIRMED",flush=True)
