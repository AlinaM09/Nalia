"""Private, retrospective AI-use disclosure; no edits to expert reviews."""
import json, os, re, hmac, html
from pathlib import Path
from psycopg.types.json import Jsonb
from expert_review import ORIGIN, HOST, CONFIG, db, digest, respond, LOCK, HITS
import time

VERSION = "NALIA-AI-RETRO-1.0"
DOMAINS = {"AMF":"Farmacie", "BFKT":"Kinetoterapie", "AML":"Medicină de laborator", "AMG":"Obstetrică-ginecologie"}
OPTIONS = {
    "used":["Nu","Da","Nu pot preciza cu certitudine"],
    "tools":["ChatGPT","Gemini","Claude","Copilot","DeepSeek","Perplexity","Alt instrument","Necunoscut"],
    "nature":["Corectură ortografică și gramaticală","Reformulare și stilizare","Adaptare terminologică","Traducere","Structurare","Conceptualizare și argumentare","Generare justificări","Identificare bibliografie","Interpretare biologică sau clinică","Interpretare imagini","Selectarea răspunsurilor","Acordarea calificativelor","Formularea observațiilor","Generare integrală a unor răspunsuri","Altă contribuție","Nu pot preciza"],
    "extent":["Exclusiv lingvistică","Punctuală asupra conținutului","Substanțială asupra conceptualizării","Conținut predominant generat","Variabilă între itemi","Necunoscută retrospectiv"],
    "items":[str(i) for i in range(1,11)]+["Toți itemii","Nu pot identifica retrospectiv"],
    "verification":["Verificare științifică independentă","Verificarea existenței și relevanței referințelor","Adaptare prin expertiză proprie","Verificare personală a răspunsurilor","Verificare personală a calificativelor","Preluare fără verificare independentă completă","Nu pot reconstitui integral verificarea"],
    "privacy":["Informații publice","Enunțuri și variante","Imagini sau materiale ale instrumentului","Materiale de cercetare nepublicate","Date personale sau confidențiale","Nicio informație transmisă","Nu pot preciza"],
    "independence":["Integral","Predominant","Parțial","În măsură redusă","Nu pot aprecia retrospectiv"],
    "conflict":["Nu identific conflicte","Există potențiale conflicte","Nu pot determina cu certitudine"],
}
ATTEST = ["Confirm că declarația reflectă utilizarea efectivă a AI, în limita informațiilor disponibile.","Înțeleg caracterul exploratoriu, fără validare formală prin consens între experți.","Îmi asum responsabilitatea profesională pentru contribuția proprie și limitările declarate.","Confirm primirea și citirea informării aplicabile privind prelucrarea datelor.","Înțeleg utilizarea metodelor de audit și raportarea agregată sau pseudonimizată, potrivit informării primite."]
TEXTS = ["tool_details","nature_details","privacy_details","conflict_details","notes"]
CONFIG_AI = json.loads(os.getenv("NALIA_AI_DISCLOSURE_CONFIG","{}"))
def validate(p):
    required=set(OPTIONS)|set(TEXTS)|{"attest","version"}
    if not isinstance(p,dict) or set(p)!=required or p["version"]!=VERSION: raise ValueError()
    for key in ("used","independence","conflict"):
        if p[key] not in OPTIONS[key]: raise ValueError()
    active=p["used"]!="Nu"
    for key in ("tools","nature","items","verification","privacy"):
        x=p[key]
        if not isinstance(x,list) or any(not isinstance(v,str) or v not in OPTIONS[key] for v in x) or len(set(x))!=len(x) or (active and not x) or (not active and x): raise ValueError()
    if active and p["extent"] not in OPTIONS["extent"] or not active and p["extent"]!="":raise ValueError()
    if len(p["items"])>1 and any(x in p["items"] for x in ("Toți itemii","Nu pot identifica retrospectiv")):raise ValueError()
    if len(p["privacy"])>1 and "Nicio informație transmisă" in p["privacy"]:raise ValueError()
    if p["attest"]!=[True]*len(ATTEST) or any(type(v) is not bool for v in p["attest"]):raise ValueError()
    for key in TEXTS:
        if not isinstance(p[key],str) or len(p[key])>2000:raise ValueError()
    if p["conflict"]=="Există potențiale conflicte" and not p["conflict_details"].strip():raise ValueError()
    return p

def handle(env,start,domain):
    def out(status,data,kind="application/json"):
        return respond(lambda st,headers: start(st, [(k,"same-origin" if k.lower()=="referrer-policy" else v) for k,v in headers]),status,data,kind)
    if domain not in DOMAINS or not HOST or env.get("HTTP_HOST")!=HOST:return out("404 Not Found",{"error":"Indisponibil"})
    path=env.get("PATH_INFO","")
    prefix="/expert-ai/"+domain.lower()
    cfg=CONFIG_AI.get(domain,{})
    # Explicit activation only following approval and verified storage migration.
    enabled=cfg.get("enabled") is True and bool(re.fullmatch(r"[a-f0-9]{64}",cfg.get("digest","")))
    if path==prefix and env.get("REQUEST_METHOD")=="GET":
        if not enabled:return out("503 Service Unavailable",b"Formularul nu este activat pentru colectare.", "text/plain; charset=utf-8")
        data=json.dumps({"options":OPTIONS,"attest":ATTEST,"version":VERSION,"domain":domain,"profession":DOMAINS[domain]},ensure_ascii=False).replace("<","\\u003c")
        page=Path(__file__).with_name("ai_disclosure.html").read_text().replace("__CONFIG__",data)
        return out("200 OK",page.encode(),"text/html; charset=utf-8")
    if not enabled:return out("503 Service Unavailable",{"error":"Colectarea nu este activă."})
    if path not in (prefix+"/access",prefix+"/submit") or env.get("REQUEST_METHOD")!="POST":return out("404 Not Found",{"error":"Indisponibil"})
    if env.get("HTTP_ORIGIN")!=ORIGIN or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":return out("403 Forbidden",{"error":"Acces invalid"})
    try:
        with LOCK:
            now=time.monotonic()
            while HITS and now-HITS[0]>60:HITS.popleft()
            if len(HITS)>=100:return out("429 Too Many Requests",{"error":"Reîncercați mai târziu"})
            HITS.append(now)
        n=int(env.get("CONTENT_LENGTH","0"))
        if not 0<n<=35000:raise ValueError()
        p=json.loads(env["wsgi.input"].read(n));cap=p.pop("access",None)
        if not isinstance(cap,str) or not re.fullmatch(r"[A-Za-z0-9_-]{43,128}",cap) or not hmac.compare_digest(digest(cap),cfg["digest"]):return out("403 Forbidden",{"error":"Link invalid"})
        code=CONFIG[domain]["code"]
        with db() as c:
            if not c.execute("SELECT nalia_expert.is_submitted(%s,%s)",(domain,code)).fetchone()[0]:return out("409 Conflict",{"error":"Evaluarea inițială nu a fost găsită"})
            if path.endswith("/access"):
                if p:raise ValueError()
                done=c.execute("SELECT nalia_expert.ai_is_submitted(%s,%s)",(domain,code)).fetchone()[0]
                return out("200 OK",{"code":code,"done":done})
            validate(p)
            payload={"mode":"retrospective_ai_disclosure","domain":domain,"code":code,**p}
            checksum=digest(json.dumps(payload,ensure_ascii=False,sort_keys=True,separators=(",",":")))
            result=c.execute("SELECT nalia_expert.save_ai_disclosure(%s,%s,%s,%s)",(domain,code,checksum,Jsonb(payload))).fetchone()[0]
        if result not in ("accepted","duplicate"):return out("409 Conflict",{"error":"Declarație deja înregistrată sau neacceptată"})
        return out("200 OK",{"accepted":True})
    except (ValueError,TypeError,KeyError,AttributeError):return out("400 Bad Request",{"error":"Verificați toate câmpurile obligatorii"})
    except Exception:return out("503 Service Unavailable",{"error":"Salvarea nu a fost confirmată. Reîncercați."})
