"""Temporary schema setup. No public operations and no participant data.
Only static health status is exposed. Remove service's owner DSN and suspend
the service after verifying the migration. Never use as a participant runtime.
"""
import os
import re
import json
from datetime import datetime, timezone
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


def verify(dsn, cap_digest=None):
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        rows=c.execute("SELECT domain,instrument,stimulus_set,source_blob,item_ids FROM nalia_research.instrument_registry ORDER BY domain").fetchall()
        expected=[(d,*BANKS[d],item_ids(d)) for d in sorted(BANKS)]
        if rows!=expected: raise RuntimeError("Registry mismatch")
        if any(c.execute("SELECT count(*) FROM nalia_research."+t).fetchone()[0]!=0 for t in ("invitations","responses")):
            raise RuntimeError("Database contains invitations or responses; refusing initial enrollment")
        cohorts=c.execute("SELECT domain,capability_digest,capacity FROM nalia_research.cohorts").fetchall()
        if cohorts and cohorts != [("AMF",cap_digest,1)]:
            raise RuntimeError("Unexpected pre-existing cohorts")
        for role in ("nalia_research_writer","nalia_research_reader"):
            if not c.execute("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname=%s AND NOT rolcanlogin)",(role,)).fetchone()[0]:
                raise RuntimeError("Role missing")
        return len(rows),sum(len(row[-1]) for row in rows)

def provision_first_amf(dsn,cap_digest):
    if not isinstance(cap_digest,str) or not re.fullmatch(r"[a-f0-9]{64}",cap_digest):
        raise RuntimeError("AMF capability digest missing")
    with psycopg.connect(dsn,connect_timeout=15) as c:
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        if c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0] != 0:
            raise RuntimeError("Production responses already present")
        row=c.execute("SELECT domain,state,capacity,expires_at>now() FROM nalia_research.cohorts WHERE capability_digest=%s",(cap_digest,)).fetchone()
        if row is None:
            c.execute("INSERT INTO nalia_research.cohorts(domain,capability_digest,state,expires_at,capacity) VALUES ('AMF',%s,'open',now()+interval '48 hours',1)",(cap_digest,))
        elif row!=("AMF","open",1,True):
            raise RuntimeError("Existing AMF cohort does not match")
        count=c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]
        if count!=0: raise RuntimeError("Unexpected responses")
    print("NALIA_AMF_COHORT_PROVISIONED capacity=1 responses=0 expires_hours=48",flush=True)

def provision_recruitment(dsn,config):
    if not isinstance(config,dict) or set(config)!={"cohorts","expires_at","capacities"}:
        raise RuntimeError("Invalid recruitment config")
    groups=config["cohorts"]; expiry=datetime.fromisoformat(config["expires_at"]); capacities=config["capacities"]
    if not isinstance(groups,dict) or not set(groups)<=set(BANKS) or not groups:
        raise RuntimeError("Unknown group")
    if expiry.tzinfo is None or not 0<(expiry-datetime.now(timezone.utc)).total_seconds()<=90*86400 or not isinstance(capacities,dict) or set(capacities)!=set(groups) or any(type(n) is not int or not 1<=n<=30 for n in capacities.values()):
        raise RuntimeError("Invalid recruitment limits")
    if any(not isinstance(d,str) or not re.fullmatch(r"[a-f0-9]{64}",d) for d in groups.values()) or len(set(groups.values()))!=len(groups):
        raise RuntimeError("Invalid cohort digests")
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("SELECT domain,instrument,stimulus_set,source_blob,item_ids FROM nalia_research.instrument_registry ORDER BY domain").fetchall()
        if rows!=[(d,*BANKS[d],item_ids(d)) for d in sorted(BANKS)]:
            raise RuntimeError("Registry mismatch")
        before=c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]
        if before<1: raise RuntimeError("First research response not verified")
        for domain,digest in groups.items():
            capacity=capacities[domain]
            existing=c.execute("SELECT count(r.invitation_id) FROM nalia_research.responses r JOIN nalia_research.cohorts c ON c.id=r.cohort_id WHERE c.domain=%s AND c.capability_digest<>%s",(domain,digest)).fetchone()[0]
            if existing+capacity>30:raise RuntimeError("Domain capacity exceeds 30 including existing responses")
            row=c.execute("SELECT domain,capacity,state,expires_at>now() FROM nalia_research.cohorts WHERE capability_digest=%s",(digest,)).fetchone()
            if row is None:
                c.execute("INSERT INTO nalia_research.cohorts(domain,capability_digest,state,expires_at,capacity) VALUES (%s,%s,'open',%s,%s)",(domain,digest,expiry,capacity))
            elif row!=(domain,capacity,"open",True):
                raise RuntimeError("Pre-existing recruitment cohort mismatch")
        after=c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]
        if after!=before: raise RuntimeError("Concurrent submission; retry configuration")
        counts=c.execute("SELECT c.domain,count(r.invitation_id) FROM nalia_research.cohorts c LEFT JOIN nalia_research.responses r ON c.id=r.cohort_id GROUP BY c.domain ORDER BY 1").fetchall()
    print("NALIA_RECRUITMENT_PROVISIONED domains="+",".join(sorted(groups))+" capacities="+json.dumps(capacities,sort_keys=True)+" expires_at="+expiry.isoformat()+" preserved_responses="+str(before),flush=True)
    print("NALIA_RECRUITMENT_BASELINE "+",".join(d+"="+str(n) for d,n in counts),flush=True)

def provision_reader(dsn,password):
    if not password or len(password)<48: raise RuntimeError("Missing generated reader credential")
    name="nalia_research_inspect"
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research": raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        exists=c.execute("SELECT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=%s)",(name,)).fetchone()[0]
        if exists: raise RuntimeError("Reader login already exists; refusing credential rotation")
        c.execute(sql.SQL("CREATE ROLE {} LOGIN INHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD {}").format(sql.Identifier(name),sql.Literal(password)))
        c.execute(sql.SQL("GRANT nalia_research_reader TO {}").format(sql.Identifier(name)))
        c.execute(sql.SQL("GRANT CONNECT ON DATABASE nalia_research TO {}").format(sql.Identifier(name)))
        c.execute(sql.SQL("ALTER ROLE {} SET default_transaction_read_only TO on").format(sql.Identifier(name)))
        flags=c.execute("SELECT rolsuper,rolcreatedb,rolcreaterole,rolreplication,pg_has_role(rolname,'nalia_research_writer','member'),pg_has_role(rolname,'nalia_research_reader','member') FROM pg_roles WHERE rolname=%s",(name,)).fetchone()
        if flags!=(False,False,False,False,False,True): raise RuntimeError("Unexpected reader permissions")
        for table in ("responses","invitations","cohorts"):
            if any(c.execute("SELECT has_table_privilege(%s,%s,%s)",(name,"nalia_research."+table,p)).fetchone()[0] for p in ("SELECT","INSERT","UPDATE","DELETE","TRUNCATE")): raise RuntimeError("Unexpected direct data permission")
        for view in ("cohort_summary","response_export"):
            if not c.execute("SELECT has_table_privilege(%s,%s,'SELECT')",(name,"nalia_research."+view)).fetchone()[0]:raise RuntimeError("Read permission absent")
            if any(c.execute("SELECT has_table_privilege(%s,%s,%s)",(name,"nalia_research."+view,p)).fetchone()[0] for p in ("INSERT","UPDATE","DELETE","TRUNCATE")):raise RuntimeError("Unexpected view write permission")
    print("NALIA_PRIVATE_READER_PROVISIONED readonly=true direct_table_access=false",flush=True)

def diagnose_access(dsn, config):
    # Private read-only diagnostic: no invite or response creation; never emit access digests.
    domain=config.get("domain"); cap=config.get("digest")
    if domain not in BANKS or not isinstance(cap,str) or not re.fullmatch(r"[a-f0-9]{64}",cap):
        raise RuntimeError("Invalid diagnostic target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c default_transaction_read_only=on -c statement_timeout=10000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research": raise RuntimeError("Wrong database")
        rows=c.execute("""SELECT c.capability_digest=%s AS matches,c.state,c.expires_at>now() AS valid,c.capacity,
           (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=c.id) AS issued,
           (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=c.id AND i.expires_at>now() AND NOT EXISTS(SELECT 1 FROM nalia_research.responses r WHERE r.invitation_id=i.id)) AS active_unanswered,
           (SELECT count(*) FROM nalia_research.responses r WHERE r.cohort_id=c.id) AS complete
           FROM nalia_research.cohorts c WHERE c.domain=%s ORDER BY c.id""",(cap,domain)).fetchall()
    print("NALIA_ACCESS_DIAGNOSTIC "+json.dumps({"domain":domain,"cohorts":[dict(zip(("matches","state","valid","capacity","issued","active_unanswered","complete"),row)) for row in rows]}),flush=True)

def main():
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        recruitment=os.environ.pop("NALIA_RECRUITMENT_CONFIG",None)
        reader_password=os.environ.pop("NALIA_READER_PASSWORD",None)
        diagnostic=os.environ.pop("NALIA_ACCESS_DIAGNOSTIC",None)
        if diagnostic:
            diagnose_access(dsn,json.loads(diagnostic))
            serve_health()
            return
        if reader_password and recruitment: raise RuntimeError("Select exactly one task")
        if reader_password:
            provision_reader(dsn,reader_password)
        elif recruitment:
            provision_recruitment(dsn,json.loads(recruitment))
        else:
            initialize_initial(dsn)
    except Exception as e:
        print("RESEARCH_SCHEMA_SETUP_FAILED "+type(e).__name__)
        raise SystemExit(1)
    finally:
        del dsn
    serve_health()

def initialize_initial(dsn):
        try:
            initialize(dsn)
        except RuntimeError as e:
            if "already exists" not in str(e): raise
        cap=os.environ.pop("NALIA_AMF_COHORT_DIGEST",None)
        n,m=verify(dsn,cap)
        provision_writer(dsn,os.environ.pop("NALIA_WRITER_PASSWORD",None))
        if cap: provision_first_amf(dsn,cap)
        print("RESEARCH_WRITER_PROVISIONED restricted=true collection=closed")
        print(f"RESEARCH_SCHEMA_VERIFIED domains={n} items={m} cohorts={1 if cap else 0} invitations=0 responses=0")

def serve_health():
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
