"""NALIA professional workflow — local synthetic-data sandbox ONLY."""
import json, os, re, secrets, sqlite3, statistics, uuid, hmac, hashlib
from nalia_professional_scoring import load_keys, analyze as analyze_scores
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs

ROOT = Path(__file__).resolve().parents[1]
CAT = json.loads((ROOT / "server/professional-catalog-demo.json").read_text(encoding="utf-8"))
DOMAINS = tuple(CAT)
CONSENT = "NALIA-DEMO-CONSENT-1.0"
VERSION = "NALIA-PROF-DEMO-0.1"
MAX_BYTES = 65536
PORT = 8768

def validate_session(domain, p):
    expected = {"instrument","mode","session_id","records","consent_given","consent_version"}
    if domain != "AMF":
        expected.add("stimulus_set")
    if not isinstance(p, dict) or set(p) != expected or p["mode"] != "demo" or p["consent_given"] is not True or p["consent_version"] != CONSENT or p["instrument"] != CAT[domain]["instrument"]:
        raise ValueError("Schemă sau acord incompatibil.")
    sid = p["session_id"]
    if not isinstance(sid, str) or not re.fullmatch(r"[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",sid):
        raise ValueError("Cod de sesiune invalid.")
    if domain != "AMF" and p["stimulus_set"] != {"BFKT":"BFKT-clinical-common-0.4.1","AML":"AML-laboratory-convergence-0.2.2-visual","AMG":"AMG-clinical-endocrine-embryology-0.1.1"}[domain]:
        raise ValueError("Versiune stimuli incompatibilă.")
    rows=p["records"]
    ids=[i["id"] for i in CAT[domain]["items"]]
    if not isinstance(rows,list) or len(rows)!=10:
        raise ValueError("Sesiune incompletă.")
    by_id={}
    for r in rows:
        if not isinstance(r,dict) or set(r)!={"item_id","response","confidence_pct","response_ms"}:
            raise ValueError("Structură item invalidă.")
        i=r["item_id"]
        c=r["confidence_pct"]
        t=r["response_ms"]
        if not isinstance(i,str) or i not in ids or i in by_id or r["response"] not in ("A","B","C","D") or (c is not None and (type(c) is not int or not 0<=c<=100)) or type(t) is not int or not 0<=t<=86400000:
            raise ValueError("Valori item invalide.")
        by_id[i]=r
    return {**p,"records":[by_id[i] for i in ids]}

def describe(values):
    if not values:
        return {"n":0,"mean":None,"median":None,"sd":None,"q1":None,"q3":None}
    a=sorted(values)
    def quantile(p):
        j=(len(a)-1)*p; k=int(j)
        return a[k]+(a[min(k+1,len(a)-1)]-a[k])*(j-k)
    return {"n":len(a),"mean":statistics.mean(a),"median":statistics.median(a),"sd":statistics.stdev(a) if len(a)>1 else None,"q1":quantile(.25),"q3":quantile(.75)}

def aggregate(domain, sessions):
    n=len(sessions)
    rows=[]
    for i, item in enumerate(CAT[domain]["items"]):
        rr=[p["records"][i] for p in sessions]
        counts={a:sum(r["response"]==a for r in rr) for a in "ABCD"}
        modal=[a for a in counts if n and counts[a]==max(counts.values())]
        rows.append({**item,"n":n,"counts":counts,"percentages":{a:100*v/n if n else None for a,v in counts.items()},"modal":modal,"confidence":describe([r["confidence_pct"] for r in rr if r["confidence_pct"] is not None]),"response_ms":describe([r["response_ms"] for r in rr])})
    return {"domain":domain,"instrument":CAT[domain]["instrument"],"source_blob":CAT[domain]["source_blob"],"n":n,"items":rows,"blocks":CAT[domain]["blocks"]}

def canon(p):
    return json.dumps(p,ensure_ascii=False,sort_keys=True,separators=(",",":"))

class Store:
    def __init__(self,path,keys=None):
        self.path=path
        self.keys=keys
        self.key_digest=hashlib.sha256(canon(keys).encode('utf-8')).hexdigest() if keys else None
        with self.connect() as c:
            c.executescript("""CREATE TABLE IF NOT EXISTS state(domain TEXT PRIMARY KEY, phase TEXT NOT NULL, snapshot TEXT, profile TEXT);
            CREATE TABLE IF NOT EXISTS responses(domain TEXT, sid TEXT, data TEXT NOT NULL, PRIMARY KEY(domain,sid));
            CREATE TABLE IF NOT EXISTS ratings(domain TEXT, snapshot TEXT, evaluator TEXT, data TEXT NOT NULL, PRIMARY KEY(domain,snapshot,evaluator));""")
            c.executemany("INSERT OR IGNORE INTO state(domain,phase) VALUES (?,'paused')",[(d,) for d in DOMAINS])
            # Never mix responses from earlier AML stimuli with this catalog.
            for (raw,) in c.execute("SELECT data FROM responses WHERE domain='AML'"):
                if json.loads(raw).get("stimulus_set") != "AML-laboratory-convergence-0.2.2-visual":
                    raise RuntimeError("AML: use a new synthetic database for the current stimulus release; preserve the old database unchanged.")
    def connect(self):
        return sqlite3.connect(self.path,timeout=10)
    def state(self,c,d):
        return c.execute("SELECT phase,snapshot,profile FROM state WHERE domain=?",(d,)).fetchone()
    def profiles(self,c,d):
        return aggregate(d,[json.loads(row[0]) for row in c.execute("SELECT data FROM responses WHERE domain=? ORDER BY sid",(d,))])
    def submit(self,d,p):
        p=validate_session(d,p)
        data=canon(p)
        with self.connect() as c:
            c.execute("BEGIN IMMEDIATE")
            old=c.execute("SELECT data FROM responses WHERE domain=? AND sid=?",(d,p["session_id"])).fetchone()
            if old:
                if old[0]!=data: raise ValueError("Cod de sesiune conflictual.")
                return {"accepted":True,"duplicate":True}
            if self.state(c,d)[0]!="open": raise ValueError("Colectarea este suspendată sau închisă.")
            c.execute("INSERT INTO responses VALUES (?,?,?)",(d,p["session_id"],data))
        return {"accepted":True,"duplicate":False}
    def control(self,d,phase):
        if phase not in ("open","paused","closed"): raise ValueError("Stare invalidă.")
        with self.connect() as c:
            c.execute("BEGIN IMMEDIATE")
            current,snapshot,_=self.state(c,d)
            if current=="closed": raise ValueError("Lotul închis rămâne imuabil.")
            if phase=="closed":
                profile=self.profiles(c,d)
                if not profile["n"]: raise ValueError("Lot fără sesiuni.")
                snapshot=str(uuid.uuid4())
                c.execute("UPDATE state SET phase=?,snapshot=?,profile=? WHERE domain=?",(phase,snapshot,canon(profile),d))
            else:
                c.execute("UPDATE state SET phase=? WHERE domain=?",(phase,d))
        return {"phase":phase,"snapshot":snapshot}
    def view(self,d,expert=False):
        with self.connect() as c:
            c.execute("BEGIN")
            phase,snapshot,profile=self.state(c,d)
            if expert and phase!="closed": raise ValueError("Evaluarea necesită un lot închis.")
            a=json.loads(profile) if profile else self.profiles(c,d)
            # Expert gets only frozen aggregates, never respondent identifiers or other expert ratings.
            result={"phase":phase,"snapshot":snapshot,"profile":a}
            if not expert:
                rr=[json.loads(r[0]) for r in c.execute("SELECT data FROM ratings WHERE domain=? AND snapshot=?",(d,snapshot))]
                result["expert_n"]=len(rr)
                if self.keys:
                    sessions=[json.loads(row[0]) for row in c.execute("SELECT data FROM responses WHERE domain=? ORDER BY sid",(d,))]
                    result["candidate_scoring"]=analyze_scores(d,sessions,self.keys[d]["answers"],CAT[d]["items"])
                    result["candidate_scoring"]["key_digest"]=self.key_digest
                else:
                    result["candidate_scoring"]={"status":"unavailable","reason":"Barem candidat privat neconfigurat."}
                result["agreement"]=[]
                for b in a["blocks"]:
                    vals=[r["ratings"][b["id"]] for r in rr]
                    numeric=[v for v in vals if type(v) is int]
                    summary=describe(numeric)
                    result["agreement"].append({"block":b["id"],"counts":{str(v):vals.count(v) for v in [1,2,3,4,5,"NE"]},"n_evaluable":len(numeric),"median":summary["median"],"q1":summary["q1"],"q3":summary["q3"],"iqr":summary["q3"]-summary["q1"] if numeric else None,"favorable_pct":100*sum(v>=4 for v in numeric)/len(numeric) if numeric else None})
            return result
    def rate(self,d,evaluator,p):
        if not isinstance(p,dict) or set(p)!={"snapshot","ratings","consent_given","mode"} or p["mode"]!="demo" or p["consent_given"] is not True or not isinstance(p["ratings"],dict) or set(p["ratings"])!={b["id"] for b in CAT[d]["blocks"]} or any(not (type(v) is int and 1<=v<=5 or v=="NE") for v in p["ratings"].values()):
            raise ValueError("Evaluare sau acord invalid.")
        data=canon(p)
        with self.connect() as c:
            c.execute("BEGIN IMMEDIATE")
            phase,snap,_=self.state(c,d)
            if phase!="closed" or p["snapshot"]!=snap: raise ValueError("Lot indisponibil sau versiune diferită.")
            old=c.execute("SELECT data FROM ratings WHERE domain=? AND snapshot=? AND evaluator=?",(d,snap,evaluator)).fetchone()
            if old:
                if old[0]!=data: raise ValueError("Evaluarea a fost deja transmisă.")
                return {"accepted":True,"duplicate":True}
            c.execute("INSERT INTO ratings VALUES (?,?,?,?)",(d,snap,evaluator,data))
        return {"accepted":True,"duplicate":False}

def load_config():
    admin=os.environ.get("NALIA_PROF_ADMIN","")
    participant=json.loads(os.environ.get("NALIA_PROF_PARTICIPANTS","{}"))
    experts=json.loads(os.environ.get("NALIA_PROF_EXPERTS","{}"))
    if set(participant)!=set(DOMAINS) or set(experts)!=set(DOMAINS) or any(not isinstance(experts[d],dict) or not experts[d] for d in DOMAINS):
        raise RuntimeError("Configurați tokenurile distincte pentru toate domeniile.")
    for d in DOMAINS:
        if any(not re.fullmatch(r"DEMO-[A-Z0-9-]{1,24}",k) for k in experts[d]): raise RuntimeError("Folosiți doar coduri DEMO.")
    tokens=[admin,*participant.values(),*(t for group in experts.values() for t in group.values())]
    if any(not isinstance(t,str) or len(t)<32 or not t.isascii() for t in tokens) or len(set(tokens))!=len(tokens):
        raise RuntimeError("Tokenuri ASCII unice de minimum 32 caractere.")
    return admin,participant,experts

def handler(store, config):
    admin,participants,experts=config
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def send_json(self,status,p):
            body=canon(p).encode("utf-8")
            self.send_response(status);self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)
        def allowed_host(self):
            return self.headers.get("Host") in (f"127.0.0.1:{PORT}",f"localhost:{PORT}")
        def route(self,method):
            if not self.allowed_host(): return self.send_json(403,{"error":"Host invalid."})
            uri=urlsplit(self.path); path=uri.path
            if method=="GET" and path=="/api/prof/status":
                return self.send_json(200,{"version":VERSION,"mode":"local-demo","real_collection":False})
            if method=="GET" and not path.startswith("/api/"):
                return self.static(path)
            if method=="POST" and self.headers.get("Origin") not in (f"http://127.0.0.1:{PORT}",f"http://localhost:{PORT}"):
                return self.send_json(403,{"error":"Origine invalidă."})
            d=parse_qs(uri.query).get("domain",[""])[0]
            if d not in DOMAINS: return self.send_json(400,{"error":"Domeniu invalid."})
            token=self.headers.get("Authorization","").removeprefix("Bearer ")
            def eq(t): return hmac.compare_digest(token.encode(),t.encode())
            if path in ("/api/prof/admin","/api/prof/control"):
                ok=eq(admin)
            elif path=="/api/prof/submit":
                ok=eq(participants[d])
            elif path in ("/api/prof/expert","/api/prof/rate"):
                evaluator=next((k for k,t in experts[d].items() if eq(t)),None);ok=evaluator is not None
            else: return self.send_json(404,{"error":"Ruta indisponibilă."})
            if not ok: return self.send_json(403,{"error":"Acces refuzat."})
            try:
                if method=="GET" and path=="/api/prof/admin": result=store.view(d)
                elif method=="GET" and path=="/api/prof/expert": result=store.view(d,True)
                elif method=="POST" and path in ("/api/prof/submit","/api/prof/control","/api/prof/rate"):
                    length=int(self.headers.get("Content-Length","0"))
                    if not 0<length<=MAX_BYTES or self.headers.get("Content-Type","").split(";")[0]!="application/json": raise ValueError("Cerere invalidă.")
                    p=json.loads(self.rfile.read(length))
                    if path=="/api/prof/submit": result=store.submit(d,p)
                    elif path=="/api/prof/rate": result=store.rate(d,evaluator,p)
                    else:
                        if not isinstance(p,dict) or set(p)!={"phase"}: raise ValueError("Comandă invalidă.")
                        result=store.control(d,p["phase"])
                else: return self.send_json(405,{"error":"Metodă invalidă."})
                return self.send_json(200,result)
            except (ValueError,TypeError,KeyError,OverflowError): return self.send_json(400,{"error":"Cerere incompatibilă cu protocolul sau starea lotului."})
        def static(self,path):
            allowed={f"/nalia-{d.lower()}-demo.html" for d in DOMAINS}|{"/nalia-prof-admin-demo.html","/nalia-prof-expert-demo.html","/nalia-prof-client-demo.js","/nalia-research-studio.html"}
            # No directory listings or server/database paths.
            f=(ROOT / path.lstrip("/")).resolve()
            if not (path in allowed or (path.startswith("/assets/") and f.is_relative_to(ROOT/"assets") and f.suffix.lower() in (".png",".jpg",".jpeg",".webp",".svg",".gif"))) or not f.is_file():
                return self.send_json(404,{"error":"Fișier indisponibil."})
            import mimetypes
            body=f.read_bytes();self.send_response(200);self.send_header("Content-Type",mimetypes.guess_type(f.name)[0] or "application/octet-stream");self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Referrer-Policy","no-referrer");self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)
        def do_GET(self): self.route("GET")
        def do_POST(self): self.route("POST")
    return Handler

if __name__=="__main__":
    os.umask(0o077)
    config=load_config()
    path=Path(os.environ["NALIA_PROF_DB"]).expanduser().resolve()
    if path.is_relative_to(ROOT) or not path.parent.is_dir(): raise RuntimeError("Baza DEMO trebuie să fie într-un director privat, în afara depozitului.")
    if path.exists() and os.name=="posix" and path.stat().st_mode & 0o077: raise RuntimeError("Permisiuni prea largi.")
    print("NALIA — date sintetice exclusiv. http://127.0.0.1:8768/nalia-prof-admin-demo.html")
    ThreadingHTTPServer(("127.0.0.1",PORT),handler(Store(path,load_keys(os.environ["NALIA_PROF_KEYS"],CAT,ROOT) if os.environ.get("NALIA_PROF_KEYS") else None),config)).serve_forever()
