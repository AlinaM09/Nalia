#!/usr/bin/env python3
"""Synthetic, loopback-only engineering prototype. No real GRI/CRS items or participants."""
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSION = "NALIA-SYNTHETIC-0.1"
ROOT = Path(__file__).resolve().parents[1]
MODES = {"gri", "crs-pharma", "crs-embryo"}
def token(): return secrets.token_urlsafe(32)
def digest(s): return hashlib.sha256(s.encode()).hexdigest()
def now(): return time.time_ns() // 1_000_000

class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status

class Core:
    def __init__(self, path, admin):
        self.path = Path(path).expanduser().resolve()
        if self.path.is_relative_to(ROOT) or not self.path.parent.is_dir():
            raise ValueError("Use a private directory outside the repository")
        if os.name == "posix" and self.path.parent.stat().st_mode & 0o077:
            raise ValueError("Private directory must have mode 0700")
        if not isinstance(admin, str) or len(admin) < 32:
            raise ValueError("Use a random admin token of at least 32 characters")
        self.admin_hash = digest(admin)
        with self.tx() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS invites (hash TEXT PRIMARY KEY, mode TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, auth TEXT UNIQUE NOT NULL, mode TEXT NOT NULL, form_order TEXT NOT NULL, arm TEXT NOT NULL, phase TEXT NOT NULL, pos INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0);
            CREATE TABLE IF NOT EXISTS tasks (sid TEXT NOT NULL, phase TEXT NOT NULL, pos INTEGER NOT NULL, item TEXT NOT NULL, prompt TEXT NOT NULL, options TEXT NOT NULL, key INTEGER NOT NULL, issued INTEGER, PRIMARY KEY(sid,phase,pos));
            CREATE TABLE IF NOT EXISTS answers (sid TEXT NOT NULL, phase TEXT NOT NULL, pos INTEGER NOT NULL, item TEXT NOT NULL, answer INTEGER NOT NULL, confidence INTEGER NOT NULL, elapsed_ms INTEGER NOT NULL, correct INTEGER NOT NULL, PRIMARY KEY(sid,phase,pos), UNIQUE(sid,item));
            """)
        if os.name == "posix":
            os.chmod(self.path, 0o600)
    @contextmanager
    def tx(self):
        db = sqlite3.connect(self.path, timeout=10)
        db.row_factory = sqlite3.Row
        try:
            db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()
    def admin(self, supplied):
        if not hmac.compare_digest(self.admin_hash, digest(supplied)):
            raise ApiError(401, "Access denied")
    def session(self, db, supplied):
        row = db.execute("SELECT * FROM sessions WHERE auth=?", (digest(supplied),)).fetchone()
        if not row or row["revoked"]:
            raise ApiError(401, "Access denied")
        return row
    def invite(self, supplied, mode):
        self.admin(supplied)
        if not isinstance(mode, str) or mode not in MODES:
            raise ApiError(400, "Invalid synthetic mode")
        secret = token()
        with self.tx() as db:
            db.execute("INSERT INTO invites(hash,mode) VALUES(?,?)", (digest(secret),mode))
        return {"invitation":secret,"version":VERSION,"synthetic_only":True}
    def enroll(self, invitation):
        auth, sid = token(), secrets.token_hex(16)
        with self.tx() as db:
            inv = db.execute("SELECT * FROM invites WHERE hash=?", (digest(invitation),)).fetchone()
            if not inv or inv["used"]:
                raise ApiError(401, "Invalid or consumed invitation")
            mode = inv["mode"]
            order = secrets.choice(("AB","BA")) if mode == "gri" else "-"
            arm = secrets.choice(("text","interactive")) if mode == "gri" else "-"
            phase = "pre" if mode == "gri" else "crs"
            db.execute("UPDATE invites SET used=1 WHERE hash=?", (digest(invitation),))
            db.execute("INSERT INTO sessions(id,auth,mode,form_order,arm,phase,pos) VALUES(?,?,?,?,?,?,0)", (sid,digest(auth),mode,order,arm,phase))
            for stage, count, form in ([("pre",7,order[0]),("post",7,order[1])] if mode == "gri" else [("crs",8,"S")]):
                for i in range(count):
                    a,b = secrets.randbelow(30)+2,secrets.randbelow(30)+2
                    result = a+b
                    choices = [result,result+1,result+2,result-1]
                    secrets.SystemRandom().shuffle(choices)
                    db.execute("INSERT INTO tasks(sid,phase,pos,item,prompt,options,key) VALUES(?,?,?,?,?,?,?)", (sid,stage,i,form+str(i+1),f"SYNTHETIC arithmetic fixture: {a} + {b} = ?",json.dumps(choices),choices.index(result)+1))
        return {"session_token":auth,"version":VERSION,"synthetic_only":True}
    def current(self, supplied):
        with self.tx() as db:
            s = self.session(db,supplied)
            data = {"version":VERSION,"synthetic_only":True,"mode":s["mode"],"phase":s["phase"],"position":s["pos"]}
            if s["phase"] == "training":
                data.update(arm=s["arm"],message="Synthetic workflow only; no educational efficacy claim.")
            elif s["phase"] != "done":
                q = db.execute("SELECT * FROM tasks WHERE sid=? AND phase=? AND pos=?", (s["id"],s["phase"],s["pos"])).fetchone()
                if q["issued"] is None:
                    db.execute("UPDATE tasks SET issued=? WHERE sid=? AND phase=? AND pos=?", (now(),s["id"],s["phase"],s["pos"]))
                data.update(item=q["item"],prompt=q["prompt"],options=json.loads(q["options"]))
            return data
    def answer(self, supplied, item, answer, confidence):
        if not isinstance(item,str) or type(answer) is not int or not 1<=answer<=4 or type(confidence) is not int or not 0<=confidence<=100 or confidence%10:
            raise ApiError(400,"Invalid response")
        with self.tx() as db:
            s = self.session(db,supplied)
            old = db.execute("SELECT answer,confidence FROM answers WHERE sid=? AND item=?", (s["id"],item)).fetchone()
            if old:
                if old["answer"]==answer and old["confidence"]==confidence:
                    return {"status":"already_stored"}
                raise ApiError(409,"Conflicting replay")
            q = db.execute("SELECT * FROM tasks WHERE sid=? AND phase=? AND pos=?", (s["id"],s["phase"],s["pos"])).fetchone()
            if not q or q["item"]!=item or q["issued"] is None:
                raise ApiError(409,"Item not issued or out of sequence")
            db.execute("INSERT INTO answers VALUES(?,?,?,?,?,?,?,?)", (s["id"],s["phase"],s["pos"],item,answer,confidence,max(0,now()-q["issued"]),int(answer==q["key"])))
            count = 8 if s["phase"]=="crs" else 7
            if s["pos"]+1 == count:
                stage = "training" if s["phase"]=="pre" else "done"
                db.execute("UPDATE sessions SET phase=?,pos=0 WHERE id=?", (stage,s["id"]))
            else:
                db.execute("UPDATE sessions SET pos=pos+1 WHERE id=?", (s["id"],))
            return {"status":"stored"}
    def training_complete(self, supplied):
        with self.tx() as db:
            s = self.session(db,supplied)
            if s["phase"]!="training":
                raise ApiError(409,"Training phase not available")
            db.execute("UPDATE sessions SET phase='post',pos=0 WHERE id=?", (s["id"],))
        return {"status":"advanced"}
    def revoke(self, supplied, sid):
        self.admin(supplied)
        if not isinstance(sid,str):
            raise ApiError(400,"Invalid session")
        with self.tx() as db:
            db.execute("UPDATE sessions SET revoked=1 WHERE id=?", (sid,))
        return {"status":"revocation_requested"}
    def export(self, supplied):
        self.admin(supplied)
        with self.tx() as db:
            sessions = [dict(r) for r in db.execute("SELECT id,mode,form_order,arm,phase,revoked FROM sessions ORDER BY id")]
            answers = [dict(r) for r in db.execute("SELECT * FROM answers ORDER BY sid,phase,pos")]
        return {"version":VERSION,"synthetic_only":True,"sessions":sessions,"answers":answers}

def make_server(core, port=8767):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args): pass
        def send_json(self,status,payload):
            body=json.dumps(payload,ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type","application/json; charset=utf-8")
            self.send_header("Content-Length",str(len(body)))
            self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff")
            self.end_headers(); self.wfile.write(body)
        def guard(self):
            if self.headers.get("Host") not in {f"127.0.0.1:{self.server.server_port}",f"localhost:{self.server.server_port}"} or self.headers.get("Origin"):
                raise ApiError(403,"Loopback API clients only")
            auth=self.headers.get("Authorization","")
            return auth[7:] if auth.startswith("Bearer ") else ""
        def do_GET(self):
            try:
                auth=self.guard()
                if self.path=="/api/status": out={"version":VERSION,"synthetic_only":True,"production":False}
                elif self.path=="/api/session": out=core.current(auth)
                elif self.path=="/api/admin/export": out=core.export(auth)
                else: raise ApiError(404,"Not found")
                self.send_json(200,out)
            except ApiError as e: self.send_json(e.status,{"error":str(e)})
        def do_POST(self):
            try:
                auth=self.guard()
                if self.headers.get("Content-Type","").split(";")[0]!="application/json":
                    raise ApiError(415,"JSON required")
                size=int(self.headers.get("Content-Length","0"))
                if not 0<size<=4096: raise ApiError(413,"Request too large")
                data=json.loads(self.rfile.read(size))
                routes={
                    "/api/admin/invite": ({"mode"},lambda:core.invite(auth,data["mode"])),
                    "/api/enroll": (set(),lambda:core.enroll(auth)),
                    "/api/answer": ({"item","answer","confidence"},lambda:core.answer(auth,**data)),
                    "/api/training-complete": (set(),lambda:core.training_complete(auth)),
                    "/api/admin/revoke": ({"sid"},lambda:core.revoke(auth,data["sid"])),
                }
                if self.path not in routes: raise ApiError(404,"Not found")
                keys,fn=routes[self.path]
                if not isinstance(data,dict) or set(data)!=keys: raise ApiError(400,"Invalid fields")
                self.send_json(200,fn())
            except ApiError as e: self.send_json(e.status,{"error":str(e)})
            except (ValueError,TypeError,UnicodeError,RecursionError): self.send_json(400,{"error":"Invalid request"})
    return ThreadingHTTPServer(("127.0.0.1",port),Handler)

if __name__=="__main__":
    os.umask(0o077)
    core=Core(os.environ["NALIA_SYNTHETIC_DB"],os.environ["NALIA_SYNTHETIC_ADMIN"])
    server=make_server(core,int(os.environ.get("NALIA_SYNTHETIC_PORT","8767")))
    print("SYNTHETIC LOOPBACK ONLY",flush=True)
    server.serve_forever()
