"""Loopback-only browser harness for PostgreSQL synthetic staging.
Never expose this development server on the Internet.
"""
import json, mimetypes, os, re, secrets, sys
from pathlib import Path
from wsgiref.simple_server import make_server, WSGIRequestHandler
from api import make_app
from stage import token_hash, CAT
from nalia_professional_scoring import load_keys
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
PORT=8770
ORIGIN=f"http://127.0.0.1:{PORT}"
DOMAINS=("amf","bfkt","aml","amg")
def browser_app(dsn,admin_digest,keys=None):
    backend=make_app(dsn,admin_digest,ORIGIN,keys)
    def app(env,start):
        path=env.get("PATH_INFO","")
        def respond(status,body,content_type):
            start(status,[("Content-Type",content_type),("Content-Length",str(len(body))),("Cache-Control","no-store"),("Referrer-Policy","no-referrer"),("X-Content-Type-Options","nosniff"),("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")])
            return [body]
        if env.get("HTTP_HOST")!=f"127.0.0.1:{PORT}":
            return respond("403 Forbidden",b"Invalid host","text/plain")
        if path.startswith("/api/stage/"):return backend(env,start)
        if env.get("REQUEST_METHOD")!="GET":return respond("405 Method Not Allowed",b"Method unavailable","text/plain")
        if path=="/stage/precollection":
                return respond("200 OK",(HERE/"precollection.html").read_bytes(),"text/html; charset=utf-8")
            if path in ("/stage/admin","/stage/expert","/"):
            return respond("200 OK",(HERE/"ui.html").read_bytes(),"text/html; charset=utf-8")
        if path in ("/stage/ui.js","/stage/participant.js"):
            return respond("200 OK",(HERE/path.rsplit("/",1)[1]).read_bytes(),"text/javascript; charset=utf-8")
        if path in tuple(f"/nalia-{d}-demo.html" for d in DOMAINS):
            html=(ROOT/path[1:]).read_text(encoding="utf-8")
            old='src="nalia-prof-client-demo.js"'
            if html.count(old)!=1:return respond("503 Service Unavailable",b"Participant adapter incompatible","text/plain")
            html=html.replace(old,'src="/stage/participant.js"')
            html=html.replace("Aceste informații rămân în sesiunea locală și pot fi exportate la alegerea respondentului.","În această interfață de test, informațiile sintetice pot fi transmise serverului demonstrativ numai cu acordul suplimentar și invitația de test. Exportul local rămâne disponibil.")
            html=html.replace("Răspunsurile sunt păstrate local în sesiune și pot fi exportate în formate CSV și JSON.","Răspunsurile sintetice pot fi transmise către baza PostgreSQL de test cu invitație și acord suplimentar.")
            html=html.replace("răspunsurile rămân local în sesiune și pot fi exportate ca date de test.","răspunsurile sintetice pot fi transmise către baza PostgreSQL de test cu invitație și acord suplimentar.")
            return respond("200 OK",html.encode(),"text/html; charset=utf-8")
        if path.startswith("/assets/"):
            file=(ROOT/path.lstrip("/")).resolve()
            if file.is_relative_to(ROOT/"assets") and file.suffix.lower() in (".png",".jpg",".jpeg",".webp",".svg",".gif") and file.is_file():
                return respond("200 OK",file.read_bytes(),mimetypes.guess_type(file.name)[0] or "application/octet-stream")
        return respond("404 Not Found",b"Unavailable","text/plain")
    return app
class QuietHandler(WSGIRequestHandler):
    def log_message(self,*args):pass
if __name__=="__main__":
    dsn=os.environ["NALIA_STAGE_TEST_DSN"]
    token=os.environ.get("NALIA_STAGE_ADMIN_TOKEN") or secrets.token_urlsafe(32)
    print("SYNTHETIC STAGING ONLY. Use isolated test DB. Never expose this server.",flush=True)
    print("Private administrator test token: "+token,flush=True)
    print(ORIGIN+"/stage/admin",flush=True)
    with make_server("127.0.0.1",PORT,browser_app(dsn,token_hash(token),load_keys(os.environ['NALIA_STAGE_KEYS'],CAT,ROOT) if os.environ.get('NALIA_STAGE_KEYS') else None),handler_class=QuietHandler) as server:
        server.serve_forever()
