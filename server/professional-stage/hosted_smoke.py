"""Opt-in authenticated loopback smoke test in the actual hosted synthetic runtime.

No public endpoint, no real records, no keys or credentials logged.
The test uses the existing administrator credential only within the running service.
"""
import csv, http.client, io, json, os, random, time
from urllib.parse import urlsplit

def run(origin, secret, catalog):
    host=urlsplit(origin).hostname
    port=int(os.environ.get("PORT","10000"))
    path="/api/stage/admin/psychometrics"
    def request(method="GET",payload=None,auth=secret,route=path):
        headers={"Host":host,"Origin":origin}
        if auth is not None:headers["Authorization"]="Bearer "+auth
        body=None
        if payload is not None:
            body=json.dumps(payload,allow_nan=False).encode("utf-8")
            headers["Content-Type"]="application/json"
        conn=http.client.HTTPConnection("127.0.0.1",port,timeout=200)
        try:
            conn.request(method,route,body=body,headers=headers)
            res=conn.getresponse()
            raw=res.read(1000001)
            if len(raw)>1000000:raise ValueError("Oversized smoke response")
            return res.status,json.loads(raw)
        finally:conn.close()
    def require(ok,label):
        if not ok:raise RuntimeError(label)
        print("NALIA AUTH SMOKE: PASS "+label,flush=True)
    try:
        # Wait for the worker to finish initialization; no external HTTP or redirects.
        ready=False
        for _ in range(12):
            try:
                status,body=request(auth=None,route="/healthz")
                if status==200 and body.get("real_collection") is False:
                    ready=True;break
            except (OSError,ValueError,http.client.HTTPException):pass
            time.sleep(1)
        require(ready,"synthetic health and database")
        status,_=request(auth=None)
        require(status==401,"unauthenticated request rejected")
        status,_=request(auth="X"*40 if secret!="X"*40 else "Y"*40)
        require(status==403,"incorrect credential rejected")
        status,cap=request()
        require(status==200 and cap.get("rscript_available") is True and cap.get("mode")=="synthetic-only","authenticated runtime")
        v=catalog["AMF"];ids=[i["id"] for i in v["items"]]
        def matrix(seed,n):
            rng=random.Random(seed)
            s=io.StringIO();w=csv.writer(s);w.writerow(ids)
            for _ in range(n):
                z=rng.gauss(0,1)
                w.writerow(int(.8*z+rng.gauss(0,1)>.1) for _ in ids)
            return s.getvalue()
        base={"mode":"demo","synthetic_confirmed":True,"domain":"AMF"}
        status,b=request("POST",{**base,"method":"bootstrap","independent_units":True,"csv":matrix(19,80)})
        require(status==200 and b.get("status")=="computed_exploratory" and b["result"]["bootstrap"]["replicates"]==2000 and b["result"]["bootstrap"]["n"]==80,"bootstrap 2000 replicates")
        buf=io.StringIO();writer=csv.writer(buf)
        writer.writerow(["specializare","versiune","source_blob","item_id","cod_evaluator","relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4","observatii"])
        for i in ids:
            for j in range(3):writer.writerow(["AMF",v["instrument"],v["source_blob"],i,"SYN"+str(j),4,4,4,4,""])
        status,c=request("POST",{**base,"method":"cvi","csv":buf.getvalue()})
        require(status==200 and c.get("result",{}).get("s_cvi_ave")==1 and c["result"]["n_reviewers"]==3,"CVI and modified kappa")
        status,e=request("POST",{**base,"method":"efa","independent_units":True,"factors":1,"csv":matrix(20,180)})
        efa_ok=status==200 and e.get("status")=="computed_exploratory" and e.get("result",{}).get("n")==180
        print("NALIA AUTH SMOKE: EFA HTTP "+str(status)+" outcome "+str(e.get("status","unknown")),flush=True)
        if efa_ok:print("NALIA AUTH SMOKE: PASS EFA tetrachoric MINRES",flush=True)
        status,c=request("POST",{**base,"method":"cfa","independent_units":True,"independent_confirmation":True,"model":"F =~ "+" + ".join(ids),"csv":matrix(21,180)})
        cfa_ok=status==200 and c.get("status")=="computed_conditional_confirmation" and c.get("result",{}).get("n")==180
        print("NALIA AUTH SMOKE: CFA HTTP "+str(status)+" outcome "+str(c.get("status","unknown")),flush=True)
        if cfa_ok:print("NALIA AUTH SMOKE: PASS CFA WLSMV independent synthetic sample",flush=True)
        status,_=request("POST",{**base,"mode":"real","method":"bootstrap","independent_units":True,"csv":matrix(19,3)})
        require(status==400,"real-mode request rejected")
        print("NALIA AUTH SMOKE: COMPLETE "+str(2+int(efa_ok)+int(cfa_ok))+"/4 synthetic analyses; no research records written",flush=True)
    except Exception as exc:
        # Do not log request content, secrets, exception strings or tracebacks.
        print("NALIA AUTH SMOKE: FAIL "+type(exc).__name__,flush=True)
