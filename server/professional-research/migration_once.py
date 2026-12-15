"""Temporary schema setup. No public operations and no participant data.
Only static health status is exposed. Remove service's owner DSN and suspend
the service after verifying the migration. Never use as a participant runtime.
"""
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
import psycopg
from bootstrap_empty import initialize
from collector import BANKS,item_ids
from psycopg import sql

def provision_writer(dsn,password):
    if not password or len(password)<32: raise RuntimeError('Missing generated writer credential')
    name='nalia_research_ingest'
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!='nalia_research': raise RuntimeError('Wrong database')
        c.execute('SELECT pg_advisory_xact_lock(31841926)')
        exists=c.execute('SELECT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=%s)',(name,)).fetchone()[0]
        if exists:
            c.execute(sql.SQL('ALTER ROLE {} LOGIN PASSWORD {}').format(sql.Identifier(name),sql.Literal(password)))
        else:
            c.execute(sql.SQL('CREATE ROLE {} LOGIN INHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD {}').format(sql.Identifier(name),sql.Literal(password)))
        c.execute(sql.SQL('GRANT nalia_research_writer TO {}').format(sql.Identifier(name)))
        c.execute(sql.SQL('GRANT CONNECT ON DATABASE nalia_research TO {}').format(sql.Identifier(name)))
        flags=c.execute('SELECT rolsuper,rolcreatedb,rolcreaterole,rolreplication FROM pg_roles WHERE rolname=%s',(name,)).fetchone()
        if flags!=(False,False,False,False) or c.execute("SELECT pg_has_role(%s,'nalia_research_reader','member')",(name,)).fetchone()[0]: raise RuntimeError('Unexpected role permissions')
        for table in ('responses','invitations','cohorts'):
            if any(c.execute('SELECT has_table_privilege(%s,%s,%s)',(name,'nalia_research.'+table,p)).fetchone()[0] for p in ('SELECT','INSERT','UPDATE','DELETE','TRUNCATE')): raise RuntimeError('Unexpected direct data permission')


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
        provision_writer(dsn,os.environ.pop("NALIA_WRITER_PASSWORD",None))
        print("RESEARCH_WRITER_PROVISIONED restricted=true collection=closed")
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
