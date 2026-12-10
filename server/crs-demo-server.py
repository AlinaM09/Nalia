#!/usr/bin/env python3
"""Loopback-only NALIA CRS synthetic demonstration collector. NOT a production server."""
import hmac
import json
import os
import re
import sqlite3
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
VERSION = "CRS-0.1-demo"
NOTICE = "CRS-DEMO-INFO-0.1"
LIMIT = 16384
TRACKS = {
    "pharma": [("P1a","mecanism"),("P1b","mecanism"),("P2a","siguranta"),("P2b","siguranta"),("P3a","fiv"),("P3b","fiv"),("C1a","incertitudine"),("C1b","comunicare")],
    "embryo": [("E1a","rezerva"),("E1b","rezerva"),("E2a","criostocare"),("E2b","criostocare"),("E3a","embriologie"),("E3b","siguranta"),("C1a","incertitudine"),("C1b","comunicare")],
}
STATIC = {"/crs.html": "crs.html", "/crs-analysis.html": "crs-analysis.html",
          "/nalia-crs-bank.js": "nalia-crs-bank.js", "/crs-governance.html": "crs-governance.html"}

def normalize(v):
    if not isinstance(v, dict) or set(v) != {"id","version","track","records","notice","demo_confirmed"}:
        raise ValueError("Invalid fields")
    if v["version"] != VERSION or v["notice"] != NOTICE or v["demo_confirmed"] is not True:
        raise ValueError("Invalid protocol or acknowledgement")
    if not isinstance(v["id"], str) or not re.fullmatch(r"[a-f0-9]{32}", v["id"]):
        raise ValueError("Invalid session code")
    if not isinstance(v["track"], str) or v["track"] not in TRACKS:
        raise ValueError("Invalid track")
    if not isinstance(v["records"], list) or len(v["records"]) != 8:
        raise ValueError("Invalid record count")
    records = {}
    for r in v["records"]:
        if not isinstance(r, dict) or set(r) != {"item","domain","answer","confidence_pct","response_ms"}:
            raise ValueError("Invalid item fields")
        if not isinstance(r["item"], str) or r["item"] in records:
            raise ValueError("Duplicate or invalid item")
        for key, lo, hi in (("answer",1,4),("confidence_pct",0,100),("response_ms",0,2**53-1)):
            if type(r[key]) is not int or not lo <= r[key] <= hi:
                raise ValueError("Invalid number")
        if r["confidence_pct"] % 10:
            raise ValueError("Invalid confidence step")
        records[r["item"]] = r
    ordered = []
    for item, domain in TRACKS[v["track"]]:
        if item not in records or records[item]["domain"] != domain:
            raise ValueError("Invalid item/domain")
        ordered.append(records[item])
    return {"id":v["id"],"version":VERSION,"track":v["track"],"records":ordered,
            "notice":NOTICE,"demo_confirmed":True}

def unique_json(pairs):
    out = {}
    for k,v in pairs:
        if k in out:
            raise ValueError("Duplicate JSON key")
        out[k] = v
    return out

def make_server(db_path, admin, participant, port=8766):
    if not all(isinstance(t,str) and re.fullmatch(r"[A-Za-z0-9_-]{32,128}",t) for t in (admin,participant)) or admin==participant:
        raise ValueError("Use separate random tokens (32–128 URL-safe characters)")
    db_path = Path(db_path).expanduser().resolve()
    if db_path.is_relative_to(ROOT):
        raise ValueError("Database must be outside public repository")
    if not db_path.parent.is_dir():
        raise ValueError("Create a private data directory first")
    if os.name == "posix" and db_path.parent.stat().st_mode & 0o077:
        raise ValueError("Data directory must have mode 0700")
    def connect():
        return sqlite3.connect(db_path,timeout=10)
    with connect() as db:
        db.execute("CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, payload TEXT NOT NULL, conflict INTEGER NOT NULL DEFAULT 0)")
    if os.name == "posix":
        os.chmod(db_path,0o600)
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass  # no access-log identifiers in demo
        def respond(self,status,payload,kind="application/json; charset=utf-8"):
            if isinstance(payload,dict): payload=json.dumps(payload,ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type",kind)
            self.send_header("Content-Length",str(len(payload)))
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
            self.end_headers()
            self.wfile.write(payload)
        def trusted_host(self):
            return self.headers.get("Host") in (f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}")
        def auth(self,token):
            supplied=self.headers.get("Authorization","")
            return hmac.compare_digest(supplied.encode(),("Bearer "+token).encode())
        def do_GET(self):
            if not self.trusted_host():
                return self.respond(403,{"error":"Host rejected"})
            path=urlsplit(self.path).path
            if path=="/api/status":
                return self.respond(200,{"mode":"local-demo","version":VERSION,"notice":NOTICE,"real_collection":False})
            if path=="/api/sessions":
                if not self.auth(admin): return self.respond(401,{"error":"Access denied"})
                with connect() as db:
                    rows=db.execute("SELECT payload FROM sessions WHERE conflict=0 ORDER BY id").fetchall()
                    conflicts=db.execute("SELECT count(*) FROM sessions WHERE conflict=1").fetchone()[0]
                return self.respond(200,{"sessions":[json.loads(r[0]) for r in rows],"conflicts":conflicts})
            if path=="/": path="/crs.html"
            if path in STATIC:
                p=ROOT/STATIC[path]
                return self.respond(200,p.read_bytes(),"text/javascript; charset=utf-8" if p.suffix==".js" else "text/html; charset=utf-8")
            return self.respond(404,{"error":"Not found"})
        def do_POST(self):
            if not self.trusted_host() or self.headers.get("Origin")!="http://"+self.headers.get("Host",""):
                return self.respond(403,{"error":"Origin rejected"})
            if self.path!="/api/submit": return self.respond(404,{"error":"Not found"})
            if not self.auth(participant): return self.respond(401,{"error":"Access denied"})
            if self.headers.get("Content-Type","").split(";")[0]!="application/json":
                return self.respond(415,{"error":"JSON required"})
            try:
                size=int(self.headers.get("Content-Length","0"))
                if not 0<size<=LIMIT: return self.respond(413,{"error":"Invalid request size"})
                v=normalize(json.loads(self.rfile.read(size),object_pairs_hook=unique_json))
            except (ValueError,TypeError,UnicodeError,RecursionError):
                return self.respond(400,{"error":"Invalid demo session"})
            canon=json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(",",":"))
            with connect() as db:
                db.execute("BEGIN IMMEDIATE")
                row=db.execute("SELECT payload,conflict FROM sessions WHERE id=?",(v["id"],)).fetchone()
                if row is None:
                    db.execute("INSERT INTO sessions(id,payload) VALUES(?,?)",(v["id"],canon))
                    result=(201,{"status":"stored","id":v["id"]})
                elif row[1]:
                    result=(409,{"error":"Session quarantined"})
                elif row[0]==canon:
                    result=(200,{"status":"already_stored","id":v["id"]})
                else:
                    db.execute("UPDATE sessions SET conflict=1 WHERE id=?",(v["id"],))
                    result=(409,{"error":"Conflicting session quarantined"})
            return self.respond(*result)
    return ThreadingHTTPServer(("127.0.0.1",port),Handler)

if __name__=="__main__":
    os.umask(0o077)
    server=make_server(os.environ["NALIA_DEMO_DB"],os.environ["NALIA_ADMIN_TOKEN"],os.environ["NALIA_PARTICIPANT_TOKEN"],int(os.environ.get("NALIA_DEMO_PORT","8766")))
    print("Synthetic demo only: http://127.0.0.1:"+str(server.server_port)+"/crs.html",flush=True)
    server.serve_forever()
