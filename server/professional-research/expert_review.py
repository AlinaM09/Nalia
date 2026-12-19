"""Retrospective AMF, BFKT, AMG and AML expert reviews; no student records are read or written."""
import hashlib, hmac, json, os, re, threading, time
from pathlib import Path
from urllib.parse import urlsplit
from collections import deque
from psycopg import connect
from psycopg.conninfo import make_conninfo
from psycopg.types.json import Jsonb
ORIGIN=os.environ.get("NALIA_AMF_ORIGIN","").rstrip("/")
HOST=urlsplit(ORIGIN).netloc
VERSION="NALIA-EXPERT-RETRO-1.0"
CONFIG=json.loads(os.getenv("NALIA_EXPERT_CONFIG","{}"))
if os.getenv("NALIA_EXPERT_AML_CONFIG"):
    CONFIG["AML"]=json.loads(os.environ["NALIA_EXPERT_AML_CONFIG"])
LOCK=threading.Lock()
HITS=deque()
def digest(s):return hashlib.sha256(s.encode("utf-8")).hexdigest()
def db():
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=os.environ["NALIA_DB_PORT"],dbname="nalia_research",user="nalia_research_ingest",password=os.environ["NALIA_WRITER_PASSWORD"],sslmode="require",connect_timeout=5)
    return connect(dsn,options="-c statement_timeout=10000")
def live_page(app,domain):
    status=[]
    b=b"".join(app({"REQUEST_METHOD":"GET","PATH_INFO":"/"+domain.lower(),"HTTP_HOST":HOST},lambda s,h:status.append(s))).decode()
    if status!=["200 OK"]:raise RuntimeError("Questionnaire unavailable")
    return b
def bank(app,domain="AMF"):
    b=live_page(app,domain)
    if domain in ("AMG","AML"):
        m=re.search(r'<script type="application/json" id="bank">(.*?)</script>',b,re.S)
        v=re.search(r"const version='([^']+)'",b)
        if not m or not v:raise RuntimeError("AMG bank missing")
        rows=json.loads(m[1])
        if [row["id"] for row in rows]!=[domain+"%02d"%i for i in range(1,11)]:raise RuntimeError("AMG bank mismatch")
        items=[dict(id=row["id"],title=row["title"],context=row["context"],question=row["question"],options=row["options"],visuals=row["visuals"],extra=row["extra"],images=[]) for row in rows]
        return {"instrument":v[1],"bank_hash":digest(json.dumps({"items":items,"visual_sha256":digest(amg_visual(b))},ensure_ascii=False,sort_keys=True,separators=(",",":"))),"items":items}
    if domain=="BFKT":
        m=re.search(r'const version="([^"]+)",items=(\[\[.*?\]\]);',b,re.S)
        if not m:raise RuntimeError("BFKT bank missing")
        v,rows=m[1],json.loads(m[2])
        if [row[0] for row in rows]!=["BFKT%02d"%i for i in range(1,7)]+["COM%02d"%i for i in range(7,11)]:raise RuntimeError("BFKT bank mismatch")
        visual=bfkt_visual(b)
        items=[dict(id=row[0],title=row[1],context=row[3],question=row[4],options=row[5],visual=row[2],images=[]) for row in rows]
        return {"instrument":v,"bank_hash":digest(json.dumps({"items":items,"visual_sha256":digest(visual)},ensure_ascii=False,sort_keys=True,separators=(",",":"))),"items":items}
    m=re.search(r'const version="([^"]+)",items=(\[\[.*?\]\]),mol=(\{.*?\});',b,re.S)
    if not m:raise RuntimeError("AMF bank missing")
    v,rows,mols=m[1],json.loads(m[2]),json.loads(m[3])
    if len(rows)!=10 or [row[0] for row in rows]!=["AMF%02d"%i for i in range(1,11)]:raise RuntimeError("Bank mismatch")
    items=[dict(id=row[0],title=row[1],context=row[3],question=row[4],options=row[5],images=[dict(name=n,cid=mols[n]) for n in row[2].split("|")]) for row in rows]
    return {"instrument":v,"bank_hash":digest(json.dumps(items,ensure_ascii=False,sort_keys=True,separators=(",",":"))),"items":items}
def bfkt_visual(page):
    # Reuse the active participant version's exact chart and image rendering code.
    first=page.index("const C=")
    last=page.index("const $=id",first)
    visual=page[first:last]
    old='function drawVisual(id){const host=$("signals");'
    if visual.count(old)!=1:raise RuntimeError("BFKT visual renderer mismatch")
    return visual.replace(old,"function drawVisual(id,host){",1)
def amg_visual(page):
    first=page.index("function caption(")
    last=page.index("function render(",first)
    visual=page[first:last]
    old="function visuals(item){const host=$('visuals');"
    if visual.count(old)!=1:raise RuntimeError("AMG visual renderer mismatch")
    return visual.replace(old,"function visuals(item,host){",1)
def expert_html(app,domain):
    body=Path(__file__).with_name("expert_amf.html").read_text()
    if domain=="AMG":
        body=body.replace("AMF","AMG").replace("Farmacie ·","Obstetrică-ginecologie ·").replace("Farmacist","Medic specialist obstetrică-ginecologie").replace("raționament farmacologic","raționament clinic, endocrinologic și reproductiv").replace("/expert/amf/","/expert/amg/")
        body=body.replace('imgs.className="images";','imgs.className="amg-visual";visuals(item,imgs);')
        body=body.replace("</style>",".amg-visual figure{margin:12px 0}.amg-visual svg,.amg-visual img{max-width:100%;height:auto}.amg-visual table{border-collapse:collapse;width:100%}.amg-visual td,.amg-visual th{border:1px solid #ccc;padding:6px}.amg-visual .figgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.amg-visual img{display:block;width:100%;object-fit:contain}</style>")
        body=body.replace('"use strict";','"use strict";\n'+amg_visual(live_page(app,domain)),1)
    if domain=="AML":
        body=body.replace("AMF","AML").replace("Farmacie ·","Medicină de laborator ·").replace("Farmacist","Medic de laborator").replace("raționament farmacologic","raționament biologic și de laborator").replace("/expert/amf/","/expert/aml/")
        body=body.replace('imgs.className="images";','imgs.className="amg-visual";visuals(item,imgs);')
        body=body.replace("</style>",".amg-visual figure{margin:12px 0}.amg-visual svg,.amg-visual img{max-width:100%;height:auto}.amg-visual table{border-collapse:collapse;width:100%}.amg-visual td,.amg-visual th{border:1px solid #ccc;padding:6px}.amg-visual .figgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.amg-visual img{display:block;width:100%;object-fit:contain}</style>")
        body=body.replace('"use strict";','"use strict";\n'+amg_visual(live_page(app,domain)),1)
    if domain=="BFKT":
        body=body.replace("AMF","BFKT").replace("Farmacie ·","Kinetoterapie ·").replace("Farmacist","Kinetoterapeut").replace("raționament farmacologic","raționament clinico-funcțional integrativ").replace("/expert/amf/","/expert/bfkt/")
        body=body.replace("imgs.className=\"images\";","imgs.className=\"bfkt-visual\";drawVisual(item.visual,imgs);")
        body=body.replace("</style>",".bfkt-visual figure{margin:12px 0}.bfkt-visual svg,.bfkt-visual img{max-width:100%;height:auto}.bfkt-visual table{border-collapse:collapse;width:100%}.bfkt-visual td,.bfkt-visual th{border:1px solid #ccc;padding:6px}.bfkt-visual .molgrid,.bfkt-visual .atlasgrid{display:flex;flex-wrap:wrap;gap:12px}.bfkt-visual .molgrid img{max-width:180px}</style>")
        body=body.replace('"use strict";','"use strict";\n'+bfkt_visual(live_page(app,domain)),1)
    return body.encode("utf-8")
def respond(start,status,data,kind="application/json"):
    if not isinstance(data,bytes):data=json.dumps(data,ensure_ascii=False).encode()
    start(status,[("Content-Type",kind),("Content-Length",str(len(data))),("Cache-Control","no-store"),("Referrer-Policy","no-referrer"),("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")])
    return [data]
def handle(env,start,amf_app,domain="AMF"):
    def out(status,data,kind="application/json"):return respond(start,status,data,kind)
    if not HOST or env.get("HTTP_HOST")!=HOST:return out("403 Forbidden",{"error":"Access unavailable"})
    path=env.get("PATH_INFO")
    prefix="/expert/"+domain.lower()
    if domain not in ("AMF","BFKT","AMG","AML"):return out("404 Not Found",{"error":"Not found"})
    if path==prefix and env.get("REQUEST_METHOD")=="GET":
        return out("200 OK",expert_html(amf_app,domain),"text/html; charset=utf-8")
    if path not in (prefix+"/access",prefix+"/submit") or env.get("REQUEST_METHOD")!="POST":return out("404 Not Found",{"error":"Not found"})
    if env.get("HTTP_ORIGIN")!=ORIGIN or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":return out("403 Forbidden",{"error":"Access unavailable"})
    try:
        with LOCK:
            now=time.monotonic()
            while HITS and now-HITS[0]>60:HITS.popleft()
            if len(HITS)>=100:return out("429 Too Many Requests",{"error":"Retry later"})
            HITS.append(now)
        n=int(env.get("CONTENT_LENGTH","0"))
        if not 0<n<=100000:raise ValueError()
        p=json.loads(env["wsgi.input"].read(n));cfg=CONFIG.get(domain,{})
        cap=p.get("access")
        if not isinstance(cap,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",cap) or not hmac.compare_digest(digest(cap),cfg.get("digest","")):return out("403 Forbidden",{"error":"Access unavailable"})
        code=cfg["code"]
        b=bank(amf_app,domain)
        if path.endswith("/access"):
            with db() as c:
                done=c.execute("SELECT nalia_expert.is_submitted(%s,%s)",(domain,code)).fetchone()[0]
            return out("200 OK",{"code":code,"version":VERSION,"done":done,**b})
        if p.get("consent") is not True or p.get("version")!=VERSION or p.get("instrument")!=b["instrument"] or p.get("bank_hash")!=b["bank_hash"]:raise ValueError()
        rows=p.get("rows")
        if not isinstance(rows,list) or len(rows)!=10:raise ValueError()
        for row,item in zip(rows,b["items"]):
            if set(row)!={"id","answer","why","source","ratings","note"} or row["id"]!=item["id"] or row["answer"] not in ("A","B","C","D"):raise ValueError()
            ratings=row["ratings"]
            if set(ratings)!={"relevance","clarity","accuracy","visual"} or any(type(v) is not int or v not in (1,2,3,4) for v in ratings.values()):raise ValueError()
            for field,limit in (("why",2000),("source",1000),("note",2000)):
                t=row[field]
                if not isinstance(t,str) or len(t)>limit or (field!="note" and not t.strip()):raise ValueError()
        data={"mode":"retrospective_expert_review","domain":domain,"code":code,"consent":True,"version":VERSION,"instrument":b["instrument"],"bank_hash":b["bank_hash"],"rows":rows}
        checksum=digest(json.dumps(data,sort_keys=True,ensure_ascii=False,separators=(",",":")))
        with db() as c:
            result=c.execute("SELECT nalia_expert.save_review(%s,%s,%s,%s)",(domain,code,checksum,Jsonb(data))).fetchone()[0]
        if result not in ("accepted","duplicate"):return out("409 Conflict",{"error":"Review already submitted"})
        if result=="accepted":print("NALIA_EXPERT_REVIEW_COMMITTED domain="+domain,flush=True)
        return out("200 OK",{"accepted":True})
    except (ValueError,TypeError,KeyError,AttributeError):return out("400 Bad Request",{"error":"Incomplete review"})
    except Exception:return out("503 Service Unavailable",{"error":"Save not confirmed"})
