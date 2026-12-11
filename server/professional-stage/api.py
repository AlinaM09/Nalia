"""Synthetic-only WSGI staging API. No public deployment or real-data switch."""
import hashlib,hmac,json,re,uuid
from stage import Stage,token_hash
MAX_BODY=65536
def make_app(dsn,admin_digest,origin,keys=None):
    if not re.fullmatch(r"[a-f0-9]{64}",admin_digest):raise ValueError("Invalid administrator digest")
    if not isinstance(origin,str) or not re.fullmatch(r"https://[A-Za-z0-9.-]+(?::[0-9]+)?|http://127\.0\.0\.1:[0-9]+",origin):raise ValueError("Invalid staging origin")
    store=Stage(dsn,keys)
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
                if not 0<length<=MAX_BODY or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":raise ValueError()
                data=json.loads(env["wsgi.input"].read(length))
                if not isinstance(data,dict):raise ValueError()
            def fields(*names):
                if set(data)!=set(names):raise ValueError()
            def cid(s):return uuid.UUID(s)
            if path=="/api/stage/admin/create" and method=="POST":
                fields("domain");out={"cohort":str(store.create(data["domain"]))}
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
