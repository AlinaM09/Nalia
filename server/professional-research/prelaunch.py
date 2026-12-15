"""Online prelaunch reservation only. Never accepts participant data.
The production HTTP integration, governance and security tests remain separate."""
import json
from html import escape
from centralizer_prelaunch import dashboard
from consent_draft import draft_panel

def application(env, start_response):
    path=env.get("PATH_INFO","/")
    method=env.get("REQUEST_METHOD","GET")
    status="200 OK"
    headers=[("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")]
    if method not in ("GET","HEAD"):
        status="503 Service Unavailable"; kind="application/json"; body=json.dumps({"accepted":False,"error":"Research enrollment not open"})
    elif path in ("/healthz","/research/api/status"):
        kind="application/json"; body=json.dumps({"status":"prelaunch","real_collection":False})
    elif path in ("/centralizator","/centralizator/"):
        kind="text/html; charset=utf-8"; body=dashboard()
    elif path.startswith(("/admin","/export/","/research/admin")):
        status="503 Service Unavailable"; kind="application/json"; body=json.dumps({"error":"Private researcher access not configured","real_collection":False})
    elif path in ("/","/amg","/amf","/aml","/bfkt"):
        kind="text/html; charset=utf-8"
        domain=escape(path[1:].upper() if path!="/" else "AMG / AMF / AML / BFKT")
        body=f"""<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NALIA — {domain}</title><style>body{{font:17px/1.6 Georgia,serif;background:#faf5f2;color:#593c49;margin:0}}main{{max-width:680px;margin:12vh auto;padding:32px;background:#fff;border:1px solid #e4d6db;border-radius:20px}}h1{{font-weight:normal}}small{{color:#6e5960}}</style><main><small>NALIA MOLECULAR INTELLIGENCE LAB</small><h1>{domain} · Cercetare</h1><p>Colectarea pentru cercetare nu este deschisă.</p><p>Nu sunt solicitate și nu sunt salvate răspunsuri în această etapă.</p>{draft_panel() if path != '/' else ''}<p><a href='/centralizator'>Stadiul centralizatorului AMG–AMF–AML–BFKT</a></p></main></html>"""
    else:
        status="404 Not Found";kind="application/json";body='{"error":"Not found"}'
    data=body.encode("utf-8")
    start_response(status,headers+[("Content-Type",kind),("Content-Length",str(len(data)))])
    return [b"" if method=="HEAD" else data]
