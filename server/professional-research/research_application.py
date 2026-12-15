"""Candidate WSGI assembly. Missing/invalid launch configuration fails closed."""
import json
import mimetypes
import os
from pathlib import Path
from collector import Receiver, BANKS
from http_candidate import build_application
from prelaunch import application as prelaunch
from research_ui import check_manifest, render_bank

HERE = Path(__file__).resolve().parent
ROUTES = {"/"+d.lower():d for d in BANKS}
IMAGE_EXT = {".png",".jpg",".jpeg",".webp",".svg",".gif",".avif"}

def build_research_app(receiver, origin, bank_root, manifest):
    m = check_manifest(manifest)
    if receiver.m != m:
        raise ValueError("Receiver manifest differs from displayed consent")
    root = Path(bank_root).resolve()
    # Render and hash-check all four instruments before enabling any.
    pages = {route:render_bank(d,root,m).encode("utf-8") for route,d in ROUTES.items()}
    client = (HERE/"research-client.js").read_bytes()
    api = build_application(receiver, origin)

    def app(env, start_response):
        path = env.get("PATH_INFO","/")
        method = env.get("REQUEST_METHOD","GET")
        def send(status, data, kind):
            headers=[("Content-Type",kind),("Content-Length",str(len(data))),
                ("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),
                ("Referrer-Policy","no-referrer"),("X-Robots-Tag","noindex, nofollow"),
                ("Content-Security-Policy","default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")]
            start_response(status,headers)
            return [b"" if method=="HEAD" else data]
        if path in ("/research/api/join","/research/api/submit"):
            return api(env,start_response)
        if method not in ("GET","HEAD"):
            return send("405 Method Not Allowed",b"Not allowed","text/plain")
        if path in pages:
            return send("200 OK",pages[path],"text/html; charset=utf-8")
        if path=="/research/client.js":
            return send("200 OK",client,"text/javascript; charset=utf-8")
        if path.startswith("/assets/"):
            folder=(root/"assets").resolve()
            file=(root/path.lstrip("/")).resolve()
            if file.is_relative_to(folder) and file.is_file() and file.suffix.lower() in IMAGE_EXT:
                return send("200 OK",file.read_bytes(),mimetypes.guess_type(file)[0] or "application/octet-stream")
            return send("404 Not Found",b"Not found","text/plain")
        if path=="/healthz":
            return send("200 OK",b'{"status":"research_configured"}',"application/json")
        if path=="/research/api/status":
            return send("200 OK",b'{"status":"research_configured","cohort_authorization_required":true}',"application/json")
        # No public export, database credentials, scores, or participant records.
        return prelaunch(env,start_response)
    return app

def configured_application():
    # Environment configuration is provided privately by the authorized operator.
    # No default open state, no placeholder approval or test data.
    if os.environ.get("NALIA_RESEARCH_LAUNCH")!="authorized":
        return prelaunch
    from psycopg.conninfo import make_conninfo
    manifest=check_manifest(json.loads(os.environ["NALIA_RESEARCH_MANIFEST"]))
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=os.environ["NALIA_DB_PORT"],
        dbname="nalia_research",user="nalia_research_ingest",password=os.environ["NALIA_WRITER_PASSWORD"],
        sslmode="require",connect_timeout=5)
    receiver=Receiver(dsn,manifest)
    with receiver.connect() as c:
        c.execute("SELECT 1").fetchone()
    return build_research_app(receiver,os.environ["NALIA_RESEARCH_ORIGIN"],
        os.environ["NALIA_BANK_ROOT"],manifest)

application=configured_application()
