"""Candidate HTTP integration, closed unless an approved private release is supplied.
Never use with the synthetic service. Production rollout requires separate review."""
import hashlib
import html
import json
import re
import threading
import time
from pathlib import Path
from urllib.parse import urlsplit
from collector import BANKS, Receiver, validate_manifest, AMG_WORDING_REVISION
from prelaunch import application as closed
ROOT = Path(__file__).resolve().parents[2] if len(Path(__file__).resolve().parents)>2 else Path(__file__).resolve().parent
HERE = Path(__file__).resolve().parent

def git_blob(data):
    return hashlib.sha1(("blob %d\0" % len(data)).encode()+data).hexdigest()

def once(s, old, new):
    if s.count(old)!=1:
        raise ValueError("Frozen page structure mismatch")
    return s.replace(old,new,1)

def research_page(domain, consent, version, path):
    raw=Path(path).read_bytes()
    if git_blob(raw)!=BANKS[domain][2]:
        raise ValueError("Frozen instrument changed")
    s=raw.decode("utf-8")
    s=once(s,"<body>",'<body data-research-domain="'+domain+'" data-research-consent-version="'+html.escape(version,quote=True)+'">')
    s,n=re.subn(r'<p class="note">.*?</p>', '<p class="note">Participare voluntară la cercetarea NALIA. Rezultatele se transmit automat numai după acordul informat și finalizarea evaluării.</p>',s,count=1,flags=re.S)
    if n!=1: raise ValueError("Missing version note")
    replacement='<fieldset class="consent-panel"><legend>Informare și consimțământ</legend><div style="white-space:pre-wrap">'+html.escape(consent)+'</div><label class="consent-choice" for="participation-consent"><input type="checkbox" id="participation-consent" required autocomplete="off"><span>Confirm că am citit informarea aprobată și accept voluntar participarea și transmiterea răspunsurilor conform acesteia.</span></label></fieldset>'
    s,n=re.subn(r'<fieldset class="consent-panel".*?</fieldset>',lambda _:replacement,s,count=1,flags=re.S)
    if n!=1: raise ValueError("Missing consent panel")
    s=once(s,"Începe evaluarea demonstrativă","Începe evaluarea")
    quote = '"' if domain in ("AMF","BFKT") else "'"
    s=once(s,"Au fost înregistrate "+quote+"+records.length+"+quote+" răspunsuri demonstrative.","Au fost completate "+quote+"+records.length+"+quote+" răspunsuri. Se așteaptă confirmarea serverului.")
    note = "Exportați răspunsurile demonstrative pentru verificarea fluxului de colectare. Baremul este gestionat separat."
    if domain in ("AMF","BFKT"): note = note[:-1]+" de interfața participantului."
    s=once(s,note,"Nu închideți pagina înaintea confirmării salvării.")
    s=once(s,'<button id="json">Export JSON</button><button id="csv">Export CSV</button>','<button id="json" hidden disabled>Export JSON</button><button id="csv" hidden disabled>Export CSV</button>')
    s=once(s,'<button id="reset" class="secondary">Sesiune nouă</button>','<button id="reset" class="secondary" hidden>Sesiune nouă</button>')
    s=once(s,'const consentVersion="NALIA-DEMO-CONSENT-1.0";','const consentVersion='+json.dumps(version,ensure_ascii=True)+';')
    s=once(s,"mode:"+quote+"demo"+quote,"mode:"+quote+"research"+quote)
    if domain=="AMF":
        s=once(s,'mode:"research",session_id:session','mode:"research",stimulus_set:'+json.dumps(BANKS[domain][1])+',session_id:session')
    s=once(s,'<script src="nalia-prof-client-demo.js" defer></script>','<script src="/research/participant.js" defer></script>')
    s=once(s,'<script src="nalia-home-navigation.js" defer></script>','')
    # AMG01 wording-only revision; frozen source, options and visuals unchanged.
    # Previous open pages retain the original instrument identifier and remain accepted.
    if domain == "AMG":
        s=once(s,'În cadrul unui protocol FIV, gonadotropinele exogene susțin dezvoltarea unei cohorte de foliculi antrali. Într-un scenariu clinic, monitorizarea succesivă evidențiază creșterea mai multor foliculi în cursul stimulării.','Într-un protocol de fertilizare in vitro (FIV), tratamentul cu gonadotropine stimulează dezvoltarea mai multor foliculi antrali (foliculi ovarieni cu o cavitate plină cu lichid, numită antru). La monitorizările succesive se observă că mai mulți foliculi cresc.')
        s=once(s,'Care este semnificația clinică a acestei evoluții?','Ce importanță are creșterea mai multor foliculi pentru procedura FIV?')
        s=once(s,"const version='AMG-0.1.1-demo',", "const version='"+AMG_WORDING_REVISION+"',")
    return s.encode("utf-8")

def build(manifest, consent, dsn, origin, bank_root=ROOT, receiver=None, domains=None, media=None, shared_media=None, visual_revisions=None):
    m=validate_manifest(manifest)
    if hashlib.sha256(consent.encode("utf-8")).hexdigest()!=m["consent_sha256"]:
        raise ValueError("Consent document digest mismatch")
    u=urlsplit(origin)
    if u.scheme!="https" or not u.hostname or u.username or u.password or u.path not in ("","/") or u.query or u.fragment:
        raise ValueError("HTTPS origin required")
    origin=origin.rstrip("/")
    domains = tuple(domains or BANKS)
    if not domains or not set(domains) <= set(BANKS):
        raise ValueError("Invalid domain release")
    pages={d:research_page(d,consent,m["consent_version"],Path(bank_root)/("nalia-"+d.lower()+"-demo.html")) for d in domains}
    media=media or {}
    if ("AMF" in pages or "BFKT" in pages) and media:
        old=b"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/"
        for domain in ("AMF","BFKT"):
            if domain in pages and pages[domain].count(old)!=1:
                raise ValueError("Molecular image route mismatch")
        if set(media)!={"6047","34359","3052776","119570","54746","5994"}:
            raise ValueError("AMF media incomplete")
        for domain in ("AMF","BFKT"):
            if domain in pages:pages[domain]=pages[domain].replace(old,b"/research/media/amf/")

    shared_media = shared_media or {}
    shared_routes={}
    for src, entry in shared_media.items():
        key,data,mime=entry
        route="/research/media/shared/"+key
        shared_routes[route]=(data,mime)
        for domain in pages:
            pages[domain]=pages[domain].replace(src.encode(),route.encode())
    for domain,entry in (visual_revisions or {}).items():
        if domain not in pages:continue
        for old,new in entry["text_replacements"].items():
            if pages[domain].count(old.encode())!=1: raise ValueError("Visual credit mismatch")
            pages[domain]=pages[domain].replace(old.encode(),new.encode())
        override=m.get("stimulus_overrides",{}).get(domain)
        if override!=BANKS[domain][1]+"-r1":raise ValueError("Missing visual release version")
        if pages[domain].count(BANKS[domain][1].encode())!=1:raise ValueError("Version mismatch")
        pages[domain]=pages[domain].replace(BANKS[domain][1].encode(),override.encode())
    r=receiver or Receiver(dsn,m)
    adapter=(HERE/"participant.js").read_bytes()
    lock=threading.Lock(); hits=[]
    def limited():
        now=time.monotonic()
        with lock:
            hits[:]=[t for t in hits if now-t<60]
            if len(hits)>=240:return True
            hits.append(now)
            return False
    def app(env,start):
        method=env.get("REQUEST_METHOD","GET");path=env.get("PATH_INFO","")
        def respond(status,data,kind="application/json"):
            if not isinstance(data,bytes):data=json.dumps(data,ensure_ascii=False).encode()
            start(status,[("Content-Type",kind),("Content-Length",str(len(data))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer"),("X-Frame-Options","DENY"),("Strict-Transport-Security","max-age=31536000"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")])
            return [data]
        if env.get("HTTP_HOST")!=u.netloc:
            return respond("403 Forbidden",{"error":"Invalid host"})
        if method=="GET":
            if path=="/healthz":return respond("200 OK",{"status":"ready"})
            if path=="/research/api/status":return respond("200 OK",{"real_collection":True,"consent_version":m["consent_version"],"domains":list(domains)})
            if path in shared_routes:
                data,mime=shared_routes[path];return respond("200 OK",data,mime)
            if path.startswith("/research/media/amf/") and path.endswith("/PNG"):
                cid=path.split("/")[-2]
                if cid in media:return respond("200 OK",media[cid],"image/png")
                return respond("404 Not Found",{"error":"Not found"})
            if path=="/research/participant.js":return respond("200 OK",adapter,"text/javascript; charset=utf-8")
            if path in tuple("/"+d.lower() for d in domains):return respond("200 OK",pages[path[1:].upper()],"text/html; charset=utf-8")
            return respond("404 Not Found",{"error":"Not found"})
        if method!="POST" or path not in ("/research/api/join","/research/api/submit"):
            return respond("405 Method Not Allowed",{"error":"Unavailable"})
        if env.get("HTTP_ORIGIN")!=origin or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":
            return respond("403 Forbidden",{"error":"Invalid origin or content"})
        if limited():return respond("429 Too Many Requests",{"error":"Retry later"})
        try:
            n=int(env.get("CONTENT_LENGTH","0"))
            if not 0<n<=32768:raise ValueError()
            data=json.loads(env["wsgi.input"].read(n))
            if not isinstance(data,dict) or data.get("domain") not in domains:raise ValueError()
            if path.endswith("/join"):
                if set(data)!={"domain","capability","consent_given","consent_version"} or data["consent_given"] is not True:raise ValueError()
                out=r.join(data["domain"],data["capability"],data["consent_version"])
            else:
                auth=env.get("HTTP_AUTHORIZATION","")
                if set(data)!={"domain","payload"} or not auth.startswith("Bearer "):raise ValueError()
                out=r.submit(data["domain"],auth[7:],data["payload"])
                if out.get("accepted") is True and out.get("duplicate") is False:
                    print("NALIA_COMMITTED_SUBMISSION domain="+data["domain"],flush=True)
            return respond("200 OK",out)
        except (ValueError,TypeError,KeyError,AttributeError):
            return respond("400 Bad Request",{"error":"Request not accepted"})
        except Exception:
            return respond("503 Service Unavailable",{"error":"Save not confirmed"})
    return app

# No automatic launch based on an environment flag. The approved production
# deployment must explicitly construct build() with its private manifest and
# independently verified consent, persistent DSN and approved media service.
application=closed
