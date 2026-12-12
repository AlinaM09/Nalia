"""Synthetic-only WSGI staging API. No public deployment or real-data switch."""
import hashlib,hmac,json,re,uuid
from stage import Stage,token_hash
from access_word import access_word
from precollection import Panels
from psychometrics import run as psychometric_run, readiness as psychometric_readiness
import csv, io
MAX_BODY=65536
def make_app(dsn,admin_digest,origin,keys=None,access_master=None):
    if not re.fullmatch(r"[a-f0-9]{64}",admin_digest):raise ValueError("Invalid administrator digest")
    if not isinstance(origin,str) or not re.fullmatch(r"https://[A-Za-z0-9.-]+(?::[0-9]+)?|http://127\.0\.0\.1:[0-9]+",origin):raise ValueError("Invalid staging origin")
    store=Stage(dsn,keys)
    panels=Panels(store)
    def share_signature(cid,domain):
        return hmac.new(bytes.fromhex(admin_digest),("NALIA-SYNTHETIC-LINK-1|"+str(cid)+"|"+domain).encode("ascii"),hashlib.sha256).hexdigest()
    if access_master is not None and not re.fullmatch(r"[a-f0-9]{64}",access_master):raise ValueError("Invalid stable access master")
    domains=("AMF","AML","BFKT","AMG")
    def stable_code(role,domain):
        return hmac.new(bytes.fromhex(access_master),("NALIA-STABLE-1|"+role+"|"+domain).encode("ascii"),hashlib.sha256).hexdigest()[:32]
    def stable_registry():
        rows=[]
        for d in domains:
            row={"domain":d}
            for role in ("participant","expert"):
                code=stable_code(role,d)
                url=origin+("/nalia-"+d.lower()+"-demo.html#stable=1&access="+code if role=="participant" else "/stage/expert#domain="+d+"&access="+code)
                try:target=str(store.stable_cohort(role,d))
                except ValueError:target=None
                row[role]={"code":code,"url":url,"cohort":target,"active":target is not None}
            rows.append(row)
        return rows
    def app(env,start):
        def send(status,obj):
            body=json.dumps(obj,ensure_ascii=False,separators=(",",":")).encode()
            start(status,[("Content-Type","application/json; charset=utf-8"),("Content-Length",str(len(body))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer"),("Content-Security-Policy","default-src 'none'; frame-ancestors 'none'")])
            return [body]
        method=env.get("REQUEST_METHOD","")
        path=env.get("PATH_INFO","")
        if path=="/api/stage/status" and method=="GET":
            return send("200 OK",{"mode":"synthetic-staging","real_collection":False,"version":"NALIA-PROF-STAGE-0.1"})
        if method not in ("GET","POST"):return send("405 Method Not Allowed",{"error":"Method unavailable"})
        if method=="POST" and env.get("HTTP_ORIGIN")!=origin:return send("403 Forbidden",{"error":"Origin refused"})
        if path in ("/api/stage/participant/stable-join","/api/stage/expert/stable-join") and method=="POST":
            try:
                if access_master is None:raise ValueError()
                length=int(env.get("CONTENT_LENGTH") or "0")
                if not 0<length<=2048 or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":raise ValueError()
                data=json.loads(env["wsgi.input"].read(length))
                if not isinstance(data,dict) or set(data)!={"domain","code","consent_given","mode"} or data["mode"]!="demo" or data["consent_given"] is not True:raise ValueError()
                role="participant" if "/participant/" in path else "expert"
                domain=data["domain"];code=data["code"]
                if domain not in domains or not isinstance(code,str) or not re.fullmatch(r"[a-f0-9]{32}",code) or not hmac.compare_digest(code,stable_code(role,domain)):raise ValueError()
                if role=="participant":
                    cid=store.stable_cohort(role,domain);iid,t=store.auto_invite(cid,domain)
                    out={"cohort":str(cid),"invitation":str(iid),"token":t}
                else:
                    aid,t=store.auto_expert(domain);out={"assignment":str(aid),"token":t}
                return send("200 OK",out)
            except (ValueError,TypeError,KeyError,AttributeError,OverflowError):
                return send("400 Bad Request",{"error":"Acces DEMO indisponibil. Verificați specializarea, codul și activarea lotului."})
            except Exception:
                return send("503 Service Unavailable",{"error":"Serviciul de test este temporar indisponibil."})
        if path=="/api/stage/participant/join" and method=="POST":
            try:
                length=int(env.get("CONTENT_LENGTH") or "0")
                if not 0<length<=2048 or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":raise ValueError()
                data=json.loads(env["wsgi.input"].read(length))
                if not isinstance(data,dict) or set(data)!={"cohort","domain","signature","consent_given","mode"} or data["mode"]!="demo" or data["consent_given"] is not True:raise ValueError()
                cid=uuid.UUID(data["cohort"])
                domain=data["domain"]
                sig=data["signature"]
                if domain not in ("AMF","BFKT","AML","AMG") or not isinstance(sig,str) or not re.fullmatch(r"[a-f0-9]{64}",sig) or not hmac.compare_digest(sig,share_signature(cid,domain)):raise ValueError()
                iid,token=store.auto_invite(cid,domain)
                return send("200 OK",{"cohort":str(cid),"invitation":str(iid),"token":token})
            except (ValueError,TypeError,KeyError,AttributeError,OverflowError):
                return send("400 Bad Request",{"error":"Link indisponibil, lot suspendat/închis sau limită de test atinsă."})
            except Exception:
                return send("503 Service Unavailable",{"error":"Serviciul de test este temporar indisponibil."})
        auth=env.get("HTTP_AUTHORIZATION","")
        try:
            if not auth.startswith("Bearer "):raise ValueError()
            token=auth[7:]
            if not 32<=len(token)<=128 or not re.fullmatch(r'[A-Za-z0-9_+/=-]+',token):raise ValueError()
            th=hashlib.sha256(token.encode('ascii')).hexdigest()
        except ValueError:return send("401 Unauthorized",{"error":"Credential required"})
        is_admin=hmac.compare_digest(th,admin_digest)
        if path.startswith("/api/stage/admin/") and not is_admin:return send("403 Forbidden",{"error":"Access refused"})
        try:
            data={}
            if method=="POST":
                length=int(env.get("CONTENT_LENGTH") or "0")
                limit=262144 if path=="/api/stage/precollection/submit" else MAX_BODY
                if not 0<length<=limit or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":raise ValueError()
                data=json.loads(env["wsgi.input"].read(length))
                if not isinstance(data,dict):raise ValueError()
            def fields(*names):
                if set(data)!=set(names):raise ValueError()
            def cid(s):return uuid.UUID(s)
            if path=="/api/stage/admin/access-word" and method=="GET":
                if not access_master:raise ValueError()
                body=access_word(token,origin,stable_registry())
                start("200 OK",[("Content-Type","application/vnd.openxmlformats-officedocument.wordprocessingml.document"),("Content-Disposition",'attachment; filename="NALIA_Registru_acces_standard.docx"'),("Content-Length",str(len(body))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer"),("Content-Security-Policy","default-src 'none'; frame-ancestors 'none'")])
                return [body]
            elif path=="/api/stage/admin/access-registry" and method=="GET":
                out={"enabled":access_master is not None,"routes":stable_registry() if access_master else []}
            elif path=="/api/stage/admin/bind-access" and method=="POST":
                fields("role","cohort")
                if not access_master:raise ValueError()
                out={"domain":store.bind_access(data["role"],cid(data["cohort"]))}
            elif path=="/api/stage/admin/cohorts" and method=="GET":
                out={"cohorts":store.list_cohorts()}
            elif path=="/api/stage/admin/create" and method=="POST":
                fields("domain");out={"cohort":str(store.create(data["domain"]))}
            elif path=="/api/stage/admin/share-link" and method=="POST":
                fields("cohort");c=cid(data["cohort"]);d=store.share_domain(c)
                out={"url":origin+"/nalia-"+d.lower()+"-demo.html#lot="+str(c)+"&access="+share_signature(c,d),"domain":d,"automatic_limit":200}
            elif path=="/api/stage/admin/invite" and method=="POST":
                fields("cohort","hours");iid,t=store.issue(cid(data["cohort"]),data["hours"]);out={"invitation":str(iid),"token":t}
            elif path=="/api/stage/admin/revoke" and method=="POST":
                fields("cohort","invitation");store.revoke(cid(data["cohort"]),cid(data["invitation"]));out={"revoked":True}
            elif path=="/api/stage/admin/control" and method=="POST":
                fields("cohort","phase");s=store.control(cid(data["cohort"]),data["phase"]);out={"phase":data["phase"],"snapshot":str(s) if s else None}
            elif path=="/api/stage/admin/release" and method=="POST":
                fields("cohort","minimum_n","minimum_cell");out={"snapshot":str(store.release(cid(data["cohort"]),data["minimum_n"],data["minimum_cell"]))}
            elif path=="/api/stage/admin/assign" and method=="POST":
                fields("cohort","code","hours");a,t=store.assign(cid(data["cohort"]),data["code"],data["hours"]);out={"assignment":str(a),"token":t}
            elif path=="/api/stage/admin/revoke-expert" and method=="POST":
                fields("cohort","assignment");store.revoke_expert(cid(data["cohort"]),cid(data["assignment"]));out={"revoked":True}
            elif path=="/api/stage/admin/precollection-panels" and method=="GET":
                out={"panels":panels.list(),"mode":"synthetic-only"}
            elif path=="/api/stage/admin/precollection-create" and method=="POST":
                fields("domain","target");out=panels.create(data["domain"],data["target"])
                for invitation in out["invitations"]:
                    invitation["url"]=origin+"/stage/precollection#token="+invitation.pop("token")
            elif path=="/api/stage/admin/precollection-report" and method=="POST":
                fields("panel");out=panels.detail(cid(data["panel"]))
            elif path=="/api/stage/admin/precollection-cancel" and method=="POST":
                fields("panel");panels.cancel(cid(data["panel"]));out={"cancelled":True}
            elif path=="/api/stage/precollection/profile" and method=="GET":
                out=panels.profile(token)
            elif path=="/api/stage/precollection/submit" and method=="POST":
                out=panels.submit(token,data)
            elif path=="/api/stage/admin/psychometrics" and method=="GET":
                from stage import CAT
                out={**psychometric_readiness(),"closed_cohort_scoring_configured":bool(store.keys),"instruments":{d:{"instrument":v["instrument"],"source_blob":v["source_blob"],"items":[i["id"] for i in v["items"]]} for d,v in CAT.items()}}
            elif path=="/api/stage/admin/psychometrics" and method=="POST":
                from stage import CAT
                if data.get("mode")!="demo" or data.get("synthetic_confirmed") is not True:raise ValueError()
                provenance={"source":"uploaded_synthetic_csv"}
                if "source_cohort" in data:
                    if "csv" in data or data.get("method")=="cvi" or data.get("domain") not in CAT:raise ValueError()
                    ids,matrix,provenance=store.psychometric_matrix(cid(data.pop("source_cohort")),data["domain"])
                    buffer=io.StringIO();csv.writer(buffer).writerows([ids,*matrix]);data["csv"]=buffer.getvalue()
                    provenance={"source":"closed_synthetic_cohort",**provenance}
                out={**psychometric_run(data,CAT),"provenance":provenance}
            elif path=="/api/stage/admin/profile" and method=="POST":
                fields("cohort");out=store.view_admin(cid(data["cohort"]))
            elif path=="/api/stage/participant/submit" and method=="POST":
                fields("cohort","payload");out=store.submit(cid(data["cohort"]),token,data["payload"])
            elif path=="/api/stage/participant/withdraw" and method=="POST":
                fields("cohort");store.withdraw(cid(data["cohort"]),token);out={"withdrawn":True}
            elif path=="/api/stage/expert/profile" and method=="GET":
                out=store.view_expert(token)
            elif path=="/api/stage/expert/rate" and method=="POST":
                out=store.rate(token,data)
            else:return send("404 Not Found",{"error":"Route unavailable"})
            return send("200 OK",out)
        except (ValueError,TypeError,KeyError,AttributeError,OverflowError):
            return send("400 Bad Request",{"error":"Request incompatible with staging protocol or current state"})
        except Exception:
            return send("503 Service Unavailable",{"error":"Staging operation unavailable"})
    return app
