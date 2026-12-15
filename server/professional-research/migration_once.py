"""Temporary schema setup. No public operations and no participant data.
Only static health status is exposed. Remove service's owner DSN and suspend
the service after verifying the migration. Never use as a participant runtime.
"""
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
import psycopg
from bootstrap_empty import initialize
from collector import BANKS,item_ids

def verify(dsn):
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        rows=c.execute("SELECT domain,instrument,stimulus_set,source_blob,item_ids FROM nalia_research.instrument_registry ORDER BY domain").fetchall()
        expected=[(d,*BANKS[d],item_ids(d)) for d in sorted(BANKS)]
        if rows!=expected: raise RuntimeError("Registry mismatch")
        if any(c.execute("SELECT count(*) FROM nalia_research."+t).fetchone()[0]!=0 for t in ("cohorts","invitations","responses")):
            raise RuntimeError("Database is not empty")
        for role in ("nalia_research_writer","nalia_research_reader"):
            if not c.execute("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=%s AND NOT rolcanlogin)",(role,)).fetchone()[0]:
                raise RuntimeError("Role missing")
        return len(rows),sum(len(row[-1]) for row in rows)

def main():
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        try:
            initialize(dsn)
        except RuntimeError as e:
            if "already exists" not in str(e): raise
        n,m=verify(dsn)
        print(f"RESEARCH_SCHEMA_VERIFIED domains={n} items={m} cohorts=0 invitations=0 responses=0 collection=closed")
    except Exception as e:
        print("RESEARCH_SCHEMA_SETUP_FAILED "+type(e).__name__)
        raise SystemExit(1)
    finally:
        del dsn
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200 if self.path=="/healthz" else 404)
            self.send_header("Content-Type","text/plain")
            self.send_header("Cache-Control","no-store")
            self.end_headers()
            self.wfile.write(b"ok" if self.path=="/healthz" else b"Not found")
        def log_message(self,*args): pass
    HTTPServer(("0.0.0.0",int(os.environ.get("PORT","10000"))),Handler).serve_forever()
if __name__=="__main__":main()
