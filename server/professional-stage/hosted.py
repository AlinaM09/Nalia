"""Hosted synthetic-only research sandbox for Render. Not a real-data service."""
import hashlib, json, mimetypes, os, re, threading, time
from pathlib import Path
from urllib.parse import urlsplit
import psycopg
from api import make_app
from stage import CAT
from nalia_professional_scoring import load_keys
from psychometrics import readiness as psychometric_readiness
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
DOMAINS=("amf","bfkt","aml","amg")

def original_image_origins():
    """Only HTTPS image hosts recorded in the unchanged frozen catalog."""
    hosts=set()
    for catalog in CAT.values():
        for item in catalog["items"]:
            for visual in item.get("visuals",[]):
                src=visual[0]
                u=urlsplit(src)
                if u.scheme=="https" and u.hostname and not u.username and not u.password and not u.port and re.fullmatch(r"[A-Za-z0-9.-]+",u.hostname):
                    hosts.add("https://"+u.hostname)
    return tuple(sorted(hosts))

IMAGE_ORIGINS=original_image_origins()
PAGE_CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: "+" ".join(IMAGE_ORIGINS)+"; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"

def build_app(dsn,origin,secret,access_master=None,keys=None):
    u=urlsplit(origin)
    if u.scheme!="https" or not u.hostname or not u.hostname.endswith(".onrender.com") or u.path not in ("","/") or u.port or u.query or u.fragment or u.username:
        raise RuntimeError("Expected Render HTTPS origin")
    origin="https://"+u.hostname
    if not isinstance(secret,str) or not re.fullmatch(r"[A-Za-z0-9_+/=-]{32,128}",secret):
        raise RuntimeError("A private generated admin secret is required")
    core=make_app(dsn,hashlib.sha256(secret.encode("ascii")).hexdigest(),origin,keys=keys,access_master=access_master)
    print("NALIA synthetic psychometric runtime: R packages "+("available" if psychometric_readiness()["rscript_available"] else "unavailable"),flush=True)
    # A bounded, process-local protective throttle for the test sandbox only.
    lock=threading.Lock()
    times=[]
    def limited():
        now=time.monotonic()
        with lock:
            times[:]=[t for t in times if now-t<60]
            if len(times)>=180:return True
            times.append(now)
            return False
    def app(env,start):
        path=env.get("PATH_INFO","")
        method=env.get("REQUEST_METHOD","")
        def respond(status,body,kind="text/plain; charset=utf-8",csp=PAGE_CSP):
            start(status,[("Content-Type",kind),("Content-Length",str(len(body))),("Cache-Control","no-store"),("Referrer-Policy","no-referrer"),("X-Content-Type-Options","nosniff"),("X-Robots-Tag","noindex, nofollow, noarchive"),("X-Frame-Options","DENY"),("Strict-Transport-Security","max-age=31536000"),("Content-Security-Policy",csp)])
            return [body]
        if env.get("HTTP_HOST")!=u.hostname:
            return respond("403 Forbidden",b"Invalid host")
        if path=="/healthz" and method=="GET":
            try:
                with psycopg.connect(dsn,connect_timeout=3) as c:
                    c.execute("SELECT 1 FROM nalia_stage.cohorts LIMIT 1")
                return respond("200 OK",b'{"status":"ok","mode":"synthetic-only","real_collection":false}',"application/json")
            except Exception:
                return respond("503 Service Unavailable",b'{"status":"unavailable"}',"application/json")
        if path.startswith("/api/stage/"):
            if limited():return respond("429 Too Many Requests",b'{"error":"Synthetic test limit reached"}',"application/json")
            def secure_start(status,headers,exc_info=None):
                return start(status,headers+[("Strict-Transport-Security","max-age=31536000"),("X-Robots-Tag","noindex, nofollow, noarchive"),("X-Frame-Options","DENY")],exc_info)
            return core(env,secure_start)
        if method!="GET":return respond("405 Method Not Allowed",b"Method unavailable")
        if path=="/robots.txt":return respond("200 OK",b"User-agent: *\nDisallow: /\n")
        if path in ("/stage/local-expert-analysis","/nalia-local-expert-analysis.html"):
            # Standalone offline calculator; never posts imported files to this service.
            return respond("200 OK",(ROOT/"nalia-local-expert-analysis.html").read_bytes(),"text/html; charset=utf-8","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        if path=="/stage/precollection":
            return respond("200 OK",(HERE/"precollection.html").read_bytes(),"text/html; charset=utf-8")
        if path in ("/stage/admin","/stage/expert","/"):
            html=(HERE/"ui.html").read_text(encoding="utf-8")
            html=html.replace("Interfață de testare exclusiv cu date sintetice.","Interfață online izolată, exclusiv cu date sintetice. Nu invitați participanți reali. Stimulii vizuali originali sunt afișați din sursele documentate ale instrumentelor.")
            return respond("200 OK",html.encode(),"text/html; charset=utf-8")
        if path=="/stage/ui.js":
            return respond("200 OK",(HERE/"ui.js").read_bytes(),"text/javascript; charset=utf-8")
        if path=="/stage/participant.js":
            js=(HERE/"participant.js").read_text(encoding="utf-8")
            old='if(!["127.0.0.1","localhost"].includes(location.hostname))return;'
            if js.count(old)!=1:return respond("503 Service Unavailable",b"Adapter incompatible")
            js=js.replace(old,"if(location.protocol!==\"https:\"||!location.hostname.endsWith(\".onrender.com\"))return;")
            return respond("200 OK",js.encode(),"text/javascript; charset=utf-8")
        if path in tuple(f"/nalia-{d}-demo.html" for d in DOMAINS):
            html=(ROOT/path[1:]).read_text(encoding="utf-8")
            old='src="nalia-prof-client-demo.js"'
            if html.count(old)!=1:return respond("503 Service Unavailable",b"Adapter incompatible")
            html=html.replace(old,'src="/stage/participant.js"')
            html=html.replace("Aceste informații rămân în sesiunea locală și pot fi exportate la alegerea respondentului.","În această versiune online de test, răspunsurile fictive pot fi transmise serverului demonstrativ numai cu invitație și acord suplimentar. Nu introduceți răspunsuri reale. Datele de test sunt temporare.")
            html=html.replace("Răspunsurile sunt păstrate local în sesiune și pot fi exportate în formate CSV și JSON.","Răspunsurile fictive pot fi transmise bazei de test online cu invitație și acord suplimentar.")
            html=html.replace("răspunsurile rămân local în sesiune și pot fi exportate ca date de test.","răspunsurile fictive pot fi transmise bazei de test online cu invitație și acord suplimentar.")
            html=html.replace("<body>","<body><div style=\"padding:12px;background:#fff3df;color:#513827;text-align:center\"><strong>NALIA — EXCLUSIV TEST SINTETIC ONLINE</strong><br>Utilizați exclusiv răspunsuri fictive.</div>",1)
            return respond("200 OK",html.encode(),"text/html; charset=utf-8")
        if path.startswith("/assets/"):
            f=(ROOT/path.lstrip("/")).resolve()
            if f.is_relative_to(ROOT/"assets") and f.suffix.lower() in (".png",".jpg",".jpeg",".webp",".svg",".gif") and f.is_file():
                return respond("200 OK",f.read_bytes(),mimetypes.guess_type(f.name)[0] or "application/octet-stream")
        return respond("404 Not Found",b"Unavailable")
    return app

def create_hosted_app():
    if os.environ.get("NALIA_HOSTED_MODE")!="synthetic-only":
        raise RuntimeError("Only synthetic hosting is supported")
    dsn=os.environ["DATABASE_URL"]
    # Startup migration on the dedicated disposable test database only.
    with psycopg.connect(dsn,connect_timeout=15,autocommit=True) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_synthetic":
            raise RuntimeError("Wrong database for hosted synthetic service")
        c.execute((HERE/"001-schema.sql").read_text(encoding="utf-8"))
    # Optional synthetic-only candidate key, supplied as a private secret file outside Git.
    # Invalid or version-mismatched files fail closed. No approved real key is created here.
    key_path=os.environ.get("NALIA_STAGE_KEYS")
    keys=load_keys(key_path,CAT,ROOT) if key_path else None
    origin=os.environ["RENDER_EXTERNAL_URL"].rstrip("/")
    secret=os.environ["NALIA_STAGE_ADMIN_TOKEN"]
    app=build_app(dsn,origin,secret,os.environ.get("NALIA_STAGE_ACCESS_MASTER"),keys=keys)
    if os.environ.get("NALIA_STAGE_PANEL_SMOKE")=="1":
        from panel_smoke import run as run_panel
        threading.Thread(target=run_panel,args=(origin,secret,CAT,dsn),name="synthetic-panel-smoke",daemon=True).start()
    if os.environ.get("NALIA_STAGE_AUTH_SMOKE")=="1":
        from hosted_smoke import run
        threading.Thread(target=run,args=(origin,secret,CAT),name="synthetic-auth-smoke",daemon=True).start()
    return app
