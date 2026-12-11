#!/usr/bin/env python3
"""Loopback-only synthetic research workspace. No real recruitment."""
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from nalia_statistics import GROUPS, CONFIG as V1_CONFIG
from nalia_statistics_extended import analyze, analyze_for_config, CONFIG

ROOT=Path(__file__).resolve().parents[1]
VERSION="NALIA-RESEARCH-DEMO-0.1.0"
def jsonstr(x):return json.dumps(x,ensure_ascii=False,allow_nan=False,sort_keys=True,separators=(",",":"))
def digest(x):return hashlib.sha256(x.encode("utf-8")).hexdigest()
def now():return time.time_ns()//1000000
class Error(Exception):
    def __init__(self,status,message):super().__init__(message);self.status=status

class Workspace:
    def __init__(self,path,admin):
        self.path=Path(path).expanduser().resolve()
        if self.path.is_relative_to(ROOT) or not self.path.parent.is_dir():
            raise ValueError("Private directory outside repository required")
        if os.name=="posix" and self.path.parent.stat().st_mode & 0o077:
            raise ValueError("Private directory must have mode 0700")
        if not isinstance(admin,str) or len(admin)<32:raise ValueError("Random admin token required")
        self.admin_hash=digest(admin)
        with self.tx() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS studies(id TEXT PRIMARY KEY, created INTEGER NOT NULL,
             status TEXT NOT NULL CHECK(status IN ('paused','open','closed')), config TEXT NOT NULL,
             current TEXT NOT NULL, snapshot TEXT, sha256 TEXT);
            CREATE UNIQUE INDEX IF NOT EXISTS one_active ON studies((1)) WHERE status!='closed';
            CREATE TABLE IF NOT EXISTS responses(id TEXT PRIMARY KEY, study TEXT NOT NULL REFERENCES studies(id),
             data TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY, study TEXT NOT NULL REFERENCES studies(id),
             event TEXT NOT NULL, at INTEGER NOT NULL);
            """)
        if os.name=="posix":os.chmod(self.path,0o600)
    @contextmanager
    def tx(self):
        db=sqlite3.connect(self.path,timeout=30)
        db.row_factory=sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        try:
            db.execute("BEGIN IMMEDIATE");yield db;db.commit()
        except BaseException:db.rollback();raise
        finally:db.close()
    def auth(self,token):
        if not hmac.compare_digest(self.admin_hash,digest(token)):raise Error(401,"Access denied")
    def study(self,db,sid):
        row=db.execute("SELECT * FROM studies WHERE id=?",(sid,)).fetchone()
        if not row:raise Error(404,"Unknown study")
        return row
    def rows(self,db,sid):
        return [json.loads(r[0]) for r in db.execute("SELECT data FROM responses WHERE study=? ORDER BY id",(sid,))]
    def event(self,db,sid,event):
        db.execute("INSERT INTO audit(study,event,at) VALUES(?,?,?)",(sid,event,now()))
    def create(self,token):
        self.auth(token)
        with self.tx() as db:
            if db.execute("SELECT 1 FROM studies WHERE status!='closed'").fetchone():raise Error(409,"Close existing session before creating another")
            sid="S-"+secrets.token_hex(8)
            db.execute("INSERT INTO studies(id,created,status,config,current) VALUES(?,?,?,?,?)",
                (sid,now(),"paused",jsonstr(CONFIG),jsonstr(analyze([]))))
            self.event(db,sid,"created_paused")
        return {"id":sid,"status":"paused"}
    def transition(self,token,sid,action):
        self.auth(token)
        with self.tx() as db:
            row=self.study(db,sid);state=row["status"]
            if row["config"] not in (jsonstr(CONFIG),jsonstr(V1_CONFIG)):raise Error(409,"Protocol version changed; migration review required")
            if action=="resume" and state=="paused":new="open"
            elif action=="pause" and state=="open":new="paused"
            elif action=="close" and state in ("paused","open"):new="closed"
            else:raise Error(409,"Invalid transition; closed sessions are immutable")
            self.event(db,sid,action)
            if new=="closed":
                rows=self.rows(db,sid)
                results=analyze_for_config(json.loads(row["config"]),rows,final=True)
                payload=jsonstr({"version":VERSION,"synthetic_only":True,"id":sid,
                    "created":row["created"],"closed":now(),"responses":rows,"results":results,
                    "audit":[dict(r) for r in db.execute("SELECT event,at FROM audit WHERE study=? ORDER BY id",(sid,))]})
                db.execute("UPDATE studies SET status=?,current=?,snapshot=?,sha256=? WHERE id=?",
                    (new,jsonstr(results),payload,digest(payload),sid))
            else:db.execute("UPDATE studies SET status=? WHERE id=?",(new,sid))
        return {"id":sid,"status":new}
    def record_demo(self,token,sid,group):
        """Generate synthetic participant summaries only; no uploaded or real respondent data."""
        self.auth(token)
        if group not in GROUPS:raise Error(400,"Unknown group")
        with self.tx() as db:
            row=self.study(db,sid)
            if row["status"]!="open":raise Error(409,"Collection is not open")
            if row["config"] not in (jsonstr(CONFIG),jsonstr(V1_CONFIG)):raise Error(409,"Protocol version mismatch")
            pid=secrets.token_hex(16)
            r={"id":pid,"group":group,"static":secrets.randbelow(5)/4,
               "interactive":secrets.randbelow(5)/4,"static_seconds":30+secrets.randbelow(91),
               "interactive_seconds":30+secrets.randbelow(91),"confidence":secrets.randbelow(11)/10}
            db.execute("INSERT INTO responses VALUES(?,?,?)",(pid,sid,jsonstr(r)))
            # The transaction guarantees the data and the refreshed summary are committed together.
            db.execute("UPDATE studies SET current=? WHERE id=?",
                (jsonstr(analyze_for_config(json.loads(row["config"]),self.rows(db,sid))),sid))
            self.event(db,sid,"synthetic_response")
        return {"id":pid,"synthetic_only":True}
    def list(self,token):
        self.auth(token)
        with self.tx() as db:
            return {"version":VERSION,"synthetic_only":True,"sessions":[
                {"id":r["id"],"status":r["status"],"created":r["created"],
                 "results":json.loads(r["current"]),"sha256":r["sha256"]}
                for r in db.execute("SELECT * FROM studies ORDER BY created,id")]}
    def archive(self,token,sid):
        self.auth(token)
        with self.tx() as db:
            r=self.study(db,sid)
            if r["status"]!="closed":raise Error(409,"Close session before export")
            if digest(r["snapshot"])!=r["sha256"]:raise Error(500,"Snapshot integrity failure")
            return {"snapshot":r["snapshot"],"sha256":r["sha256"]}

def make_server(workspace,port=8768):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def send(self,status,data,mime="application/json; charset=utf-8"):
            raw=(jsonstr(data) if mime.startswith("application/json") else data).encode("utf-8")
            self.send_response(status);self.send_header("Content-Type",mime)
            self.send_header("Content-Length",str(len(raw)));self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("X-Frame-Options","DENY")
            self.send_header("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
            self.end_headers();self.wfile.write(raw)
        def guard(self):
            hosts={f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}"}
            if self.headers.get("Host") not in hosts or self.headers.get("Origin") not in (None,*["http://"+h for h in hosts]):
                raise Error(403,"Loopback only")
            a=self.headers.get("Authorization","")
            return a[7:] if a.startswith("Bearer ") else ""
        def do_GET(self):
            try:
                token=self.guard()
                if self.path=="/":self.send(200,(ROOT/"server/nalia_research_console.html").read_text(encoding="utf-8"),"text/html; charset=utf-8");return
                if self.path=="/api/sessions":self.send(200,workspace.list(token));return
                raise Error(404,"Not found")
            except Error as e:self.send(e.status,{"error":str(e)})
        def do_POST(self):
            try:
                token=self.guard();workspace.auth(token)
                if self.headers.get("Content-Type","").split(";")[0]!="application/json":raise Error(415,"JSON required")
                n=int(self.headers.get("Content-Length","0"))
                if not 0<n<=4096:raise Error(413,"Invalid size")
                d=json.loads(self.rfile.read(n))
                if not isinstance(d,dict):raise Error(400,"Object required")
                routes={"/api/create":(set(),lambda:workspace.create(token)),
                  "/api/transition":({"sid","action"},lambda:workspace.transition(token,d["sid"],d["action"])),
                  "/api/demo-response":({"sid","group"},lambda:workspace.record_demo(token,d["sid"],d["group"])),
                  "/api/archive":({"sid"},lambda:workspace.archive(token,d["sid"]))}
                if self.path not in routes:raise Error(404,"Not found")
                fields,fn=routes[self.path]
                if set(d)!=fields or not all(isinstance(v,str) for v in d.values()):raise Error(400,"Invalid fields")
                self.send(200,fn())
            except Error as e:self.send(e.status,{"error":str(e)})
            except (ValueError,TypeError,UnicodeError,RecursionError):self.send(400,{"error":"Invalid request"})
    return ThreadingHTTPServer(("127.0.0.1",port),Handler)

if __name__=="__main__":
    os.umask(0o077)
    workspace=Workspace(os.environ["NALIA_DEMO_DB"],os.environ["NALIA_DEMO_ADMIN"])
    server=make_server(workspace,int(os.environ.get("NALIA_DEMO_PORT","8768")))
    print("SYNTHETIC LOOPBACK ONLY: http://127.0.0.1:"+str(server.server_port),flush=True)
    server.serve_forever()
