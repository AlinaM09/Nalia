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


def repair_amf_access_alias(dsn,config):
    import hashlib,secrets
    from pathlib import Path
    domain=config.get("domain"); cap=config.get("digest")
    if domain!="AMF" or not isinstance(cap,str) or not re.fullmatch(r"[a-f0-9]{64}",cap):
        raise RuntimeError("Invalid repair target")
    original=(Path(__file__).resolve().parent/"003-writer.sql").read_text(encoding="utf-8")
    start=original.index("CREATE FUNCTION nalia_research.issue_invitation")
    end=original.index("CREATE FUNCTION nalia_research.save_response")
    issue=original[start:end].strip()
    old="WHERE domain=p_domain AND capability_digest=p_cap AND state='open' AND expires_at>now() FOR UPDATE;"
    new="""WHERE domain=p_domain AND state='open' AND expires_at>now() AND
      id=COALESCE((SELECT cohort_id FROM nalia_research.cohort_access_aliases WHERE domain=p_domain AND alias_digest=p_cap),
                  (SELECT id FROM nalia_research.cohorts WHERE domain=p_domain AND capability_digest=p_cap))
      FOR UPDATE;"""
    if issue.count(old)!=1: raise RuntimeError("Unexpected writer function")
    issue=issue.replace("CREATE FUNCTION","CREATE OR REPLACE FUNCTION",1).replace(old,new,1)
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research": raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("""SELECT id,capability_digest,capacity,state,expires_at>now(),
             (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=c.id),
             (SELECT count(*) FROM nalia_research.responses r WHERE r.cohort_id=c.id)
             FROM nalia_research.cohorts c WHERE domain='AMF' ORDER BY id FOR UPDATE""").fetchall()
        pilot=[r for r in rows if r[1]==cap and r[2]==1 and r[3]=="open" and r[4] and r[5]==1 and r[6]==1]
        group=[r for r in rows if r[1]!=cap and r[2]==29 and r[3]=="open" and r[4] and r[5]+2<=r[2]]
        if len(pilot)!=1 or len(group)!=1: raise RuntimeError("Unexpected cohort state")
        target=group[0]; before=sum(r[6] for r in rows)
        c.execute("""CREATE TABLE IF NOT EXISTS nalia_research.cohort_access_aliases (
           alias_digest text PRIMARY KEY CHECK(alias_digest ~ '^[a-f0-9]{64}$'),
           domain text NOT NULL CHECK(domain IN ('AMG','AMF','AML','BFKT')),
           cohort_id bigint NOT NULL REFERENCES nalia_research.cohorts(id)
        )""")
        c.execute("REVOKE ALL ON nalia_research.cohort_access_aliases FROM PUBLIC,nalia_research_writer,nalia_research_reader")
        c.execute("INSERT INTO nalia_research.cohort_access_aliases(alias_digest,domain,cohort_id) VALUES (%s,%s,%s) ON CONFLICT(alias_digest) DO NOTHING",(cap,domain,target[0]))
        if c.execute("SELECT domain,cohort_id FROM nalia_research.cohort_access_aliases WHERE alias_digest=%s",(cap,)).fetchone()!=(domain,target[0]): raise RuntimeError("Alias mismatch")
        c.execute(issue)
        c.execute("SAVEPOINT invitation_check")
        for code in (cap,target[1]):
            test_digest=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
            if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",(domain,code,test_digest,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True: raise RuntimeError("Invitation test failed")
            if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test_digest,)).fetchone()!=(target[0],): raise RuntimeError("Wrong group")
        c.execute("ROLLBACK TO SAVEPOINT invitation_check")
        c.execute("RELEASE SAVEPOINT invitation_check")
        if c.execute("SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s",(target[0],)).fetchone()[0]!=target[5]: raise RuntimeError("Test rollback failed")
        if c.execute("SELECT count(*) FROM nalia_research.responses r JOIN nalia_research.cohorts c ON c.id=r.cohort_id WHERE c.domain='AMF'").fetchone()[0]!=before: raise RuntimeError("Responses changed")
    print("NALIA_AMF_ACCESS_ALIAS_VERIFIED "+json.dumps({"preserved_completed":before,"group_capacity":target[2],"group_issued":target[5],"group_remaining":target[2]-target[5],"both_links_verified":True,"test_invitations_rolled_back":True}),flush=True)


def release_unsubmitted_amg(dsn, config):
    """Authorized operational cleanup; never delete a saved response."""
    import hashlib,secrets
    domain=config.get("domain"); cap=config.get("digest")
    if domain!="AMG" or not isinstance(cap,str) or not re.fullmatch(r"[a-f0-9]{64}",cap):
        raise RuntimeError("Invalid cleanup target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        cohort=c.execute("""SELECT id,capacity FROM nalia_research.cohorts
          WHERE domain='AMG' AND capability_digest=%s AND state='open'
            AND expires_at>now() FOR UPDATE""",(cap,)).fetchone()
        if not cohort or cohort[1]!=30:
            raise RuntimeError("Unexpected AMG cohort")
        cid,capacity=cohort
        before=c.execute("SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s",(cid,)).fetchone()[0]
        issued=c.execute("SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s",(cid,)).fetchone()[0]
        if issued!=capacity or before>=capacity:
            raise RuntimeError("Cleanup only allowed for a full cohort with unsubmitted invitations")
        removed=c.execute("""DELETE FROM nalia_research.invitations i
          WHERE i.cohort_id=%s AND NOT EXISTS
            (SELECT 1 FROM nalia_research.responses r WHERE r.invitation_id=i.id)
          """,(cid,)).rowcount
        after=c.execute("SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s",(cid,)).fetchone()[0]
        remaining=c.execute("SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s",(cid,)).fetchone()[0]
        if after!=before or removed!=issued-before or remaining!=before:
            raise RuntimeError("Preservation check failed")
        c.execute("SAVEPOINT invitation_check")
        test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
        if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",(domain,cap,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
            raise RuntimeError("Invitation verification failed")
        c.execute("ROLLBACK TO SAVEPOINT invitation_check")
        c.execute("RELEASE SAVEPOINT invitation_check")
        if c.execute("SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s",(cid,)).fetchone()[0]!=remaining:
            raise RuntimeError("Test rollback failed")
    print("NALIA_AMG_UNSUBMITTED_RELEASED "+json.dumps({"complete_preserved":before,"unsubmitted_removed":removed,"capacity":capacity,"remaining":capacity-remaining,"original_link_verified":True,"test_rolled_back":True}),flush=True)

def release_unsubmitted_amf(dsn, config):
    """Release at most one unanswered AMF invitation after explicit authorization."""
    import hashlib,secrets
    domain=config.get("domain"); cap=config.get("digest")
    if domain!="AMF" or not isinstance(cap,str) or not re.fullmatch(r"[a-f0-9]{64}",cap):
        raise RuntimeError("Invalid AMF cleanup target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        cohorts=c.execute("""SELECT id,capacity,state,expires_at>now() FROM nalia_research.cohorts
          WHERE domain='AMF' ORDER BY id FOR UPDATE""").fetchall()
        if len(cohorts)!=2 or sorted(row[1] for row in cohorts)!=[1,29]:
            raise RuntimeError("Unexpected AMF cohort structure")
        pilot=next(row for row in cohorts if row[1]==1)
        group=next(row for row in cohorts if row[1]==29)
        cid=group[0]
        def counts():
            return c.execute("""SELECT co.id,
                (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=co.id),
                (SELECT count(*) FROM nalia_research.responses r WHERE r.cohort_id=co.id)
                FROM nalia_research.cohorts co WHERE domain='AMF' ORDER BY id""").fetchall()
        before=counts()
        total=sum(row[2] for row in before)
        if total==30:
            print("NALIA_AMF_RELEASE_SKIPPED completed=30",flush=True)
            return
        if total!=29 or group[2]!="open" or not group[3]:
            raise RuntimeError("Unexpected AMF completion or state")
        if c.execute("""SELECT cohort_id FROM nalia_research.cohort_access_aliases
              WHERE alias_digest=%s AND domain='AMF'""",(cap,)).fetchone()!=(cid,):
            raise RuntimeError("Original link does not target AMF group")
        p=next(r for r in before if r[0]==pilot[0])
        g=next(r for r in before if r[0]==cid)
        if p[1:]!=(1,1) or g[2]!=28 or g[1] not in (28,29):
            raise RuntimeError("Unexpected AMF reservation counts")
        removed=0
        if g[1]==29:
            removed=c.execute("""DELETE FROM nalia_research.invitations i
                WHERE i.cohort_id=%s AND NOT EXISTS
                  (SELECT 1 FROM nalia_research.responses r WHERE r.invitation_id=i.id)""",(cid,)).rowcount
            if removed!=1: raise RuntimeError("Unexpected deletion count")
        after=counts()
        if sum(r[2] for r in after)!=29 or next(r for r in after if r[0]==cid)[1:]!=(28,28):
            raise RuntimeError("Response preservation check failed")
        c.execute("SAVEPOINT invitation_check")
        test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
        if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",("AMF",cap,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
            raise RuntimeError("Invitation verification failed")
        if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test,)).fetchone()!=(cid,):
            raise RuntimeError("Wrong cohort")
        c.execute("ROLLBACK TO SAVEPOINT invitation_check")
        c.execute("RELEASE SAVEPOINT invitation_check")
        if counts()!=after: raise RuntimeError("Test rollback failed")
    print("NALIA_AMF_UNSUBMITTED_RELEASED "+json.dumps({"complete_preserved":29,"unsubmitted_removed":removed,"capacity":30,"remaining":1,"original_link_verified":True,"test_rolled_back":True}),flush=True)


def release_unsubmitted_bfkt(dsn, config):
    """Authorized BFKT reservation release, preserving every completed response."""
    import hashlib,secrets
    if config.get("domain")!="BFKT":
        raise RuntimeError("Invalid BFKT cleanup target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("""SELECT id,capacity,state,expires_at>now(),capability_digest
          FROM nalia_research.cohorts WHERE domain='BFKT' ORDER BY id FOR UPDATE""").fetchall()
        if len(rows)!=1 or rows[0][1]!=30:
            raise RuntimeError("Unexpected BFKT cohort structure")
        cid,capacity,state,valid,original=rows[0]
        def counts():
            return c.execute("""SELECT (SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s),
                (SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s)""",(cid,cid)).fetchone()
        issued,completed=counts()
        if completed==30:
            print("NALIA_BFKT_RELEASE_SKIPPED completed=30",flush=True)
            return
        if completed not in (28,29) or state!="open" or not valid or not completed<=issued<=capacity:
            raise RuntimeError("Unexpected BFKT completion or state")
        removed=0
        if issued==capacity:
            removed=c.execute("""DELETE FROM nalia_research.invitations i
                WHERE i.cohort_id=%s AND NOT EXISTS
                  (SELECT 1 FROM nalia_research.responses r WHERE r.invitation_id=i.id)""",(cid,)).rowcount
            if removed!=issued-completed or removed>2:
                raise RuntimeError("Unexpected BFKT deletion count")
        after=counts()
        if after!=(issued-removed,completed) or after[0]>=capacity:
            raise RuntimeError("Response preservation check failed")
        aliases=c.execute("""SELECT alias_digest FROM nalia_research.cohort_access_aliases
              WHERE cohort_id=%s AND domain='BFKT'""",(cid,)).fetchall()
        for code in dict.fromkeys([original]+[row[0] for row in aliases]):
            c.execute("SAVEPOINT invitation_check")
            test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
            if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",("BFKT",code,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
                raise RuntimeError("BFKT invitation verification failed")
            if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test,)).fetchone()!=(cid,):
                raise RuntimeError("Wrong BFKT cohort")
            c.execute("ROLLBACK TO SAVEPOINT invitation_check")
            c.execute("RELEASE SAVEPOINT invitation_check")
        if counts()!=after: raise RuntimeError("Test rollback failed")
    print("NALIA_BFKT_UNSUBMITTED_RELEASED "+json.dumps({"complete_preserved":completed,"unsubmitted_removed":removed,"capacity":30,"remaining":capacity-after[0],"verified_links":1+len(aliases),"test_rolled_back":True}),flush=True)


def release_unsubmitted_aml(dsn, config):
    """Authorized AML reservation release, preserving every completed response."""
    import hashlib,secrets
    if config.get("domain")!="AML":
        raise RuntimeError("Invalid AML cleanup target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("""SELECT id,capacity,state,expires_at>now(),capability_digest
          FROM nalia_research.cohorts WHERE domain='AML' ORDER BY id FOR UPDATE""").fetchall()
        if len(rows)!=1 or rows[0][1]!=30:
            raise RuntimeError("Unexpected AML cohort structure")
        cid,capacity,state,valid,original=rows[0]
        def counts():
            return c.execute("""SELECT (SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s),
                (SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s)""",(cid,cid)).fetchone()
        issued,completed=counts()
        if completed==30:
            print("NALIA_AML_RELEASE_SKIPPED completed=30",flush=True)
            return
        if completed not in (27,28,29) or state!="open" or not valid or not completed<=issued<=capacity:
            raise RuntimeError("Unexpected AML completion or state")
        removed=0
        if issued==capacity:
            removed=c.execute("""DELETE FROM nalia_research.invitations i
                WHERE i.cohort_id=%s AND NOT EXISTS
                  (SELECT 1 FROM nalia_research.responses r WHERE r.invitation_id=i.id)""",(cid,)).rowcount
            if removed!=issued-completed or removed>3:
                raise RuntimeError("Unexpected AML deletion count")
        after=counts()
        if after!=(issued-removed,completed) or after[0]>=capacity:
            raise RuntimeError("Response preservation check failed")
        aliases=c.execute("""SELECT alias_digest FROM nalia_research.cohort_access_aliases
              WHERE cohort_id=%s AND domain='AML'""",(cid,)).fetchall()
        for code in dict.fromkeys([original]+[row[0] for row in aliases]):
            c.execute("SAVEPOINT invitation_check")
            test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
            if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",("AML",code,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
                raise RuntimeError("AML invitation verification failed")
            if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test,)).fetchone()!=(cid,):
                raise RuntimeError("Wrong AML cohort")
            c.execute("ROLLBACK TO SAVEPOINT invitation_check")
            c.execute("RELEASE SAVEPOINT invitation_check")
        if counts()!=after: raise RuntimeError("Test rollback failed")
    print("NALIA_AML_UNSUBMITTED_RELEASED "+json.dumps({"complete_preserved":completed,"unsubmitted_removed":removed,"capacity":30,"remaining":capacity-after[0],"verified_links":1+len(aliases),"test_rolled_back":True}),flush=True)


def issue_bfkt_distribution_alias(dsn, config):
    """Add a replacement distribution link to the existing BFKT cohort only."""
    import hashlib,secrets
    digest=config.get("digest")
    if config.get("domain")!="BFKT" or not isinstance(digest,str) or not re.fullmatch(r"[a-f0-9]{64}",digest):
        raise RuntimeError("Invalid BFKT alias target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("""SELECT id,capacity,state,expires_at>now(),
           (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=co.id),
           (SELECT count(*) FROM nalia_research.responses r WHERE r.cohort_id=co.id)
           FROM nalia_research.cohorts co WHERE domain='BFKT' FOR UPDATE""").fetchall()
        if len(rows)!=1 or rows[0][1]!=30 or rows[0][2]!="open" or not rows[0][3] or rows[0][4]>=30:
            raise RuntimeError("BFKT cohort not uniquely open with remaining protocol capacity")
        cid,capacity,state,valid,issued,completed=rows[0]
        if c.execute("SELECT count(*) FROM nalia_research.cohorts WHERE capability_digest=%s",(digest,)).fetchone()[0]:
            raise RuntimeError("Alias collides with existing cohort")
        c.execute("INSERT INTO nalia_research.cohort_access_aliases(alias_digest,domain,cohort_id) VALUES (%s,'BFKT',%s) ON CONFLICT(alias_digest) DO NOTHING",(digest,cid))
        if c.execute("SELECT domain,cohort_id FROM nalia_research.cohort_access_aliases WHERE alias_digest=%s",(digest,)).fetchone()!=("BFKT",cid):
            raise RuntimeError("Alias mismatch")
        c.execute("SAVEPOINT invitation_check")
        test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
        if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",("BFKT",digest,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
            raise RuntimeError("BFKT alias invitation check failed")
        if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test,)).fetchone()!=(cid,):
            raise RuntimeError("Wrong cohort")
        c.execute("ROLLBACK TO SAVEPOINT invitation_check")
        c.execute("RELEASE SAVEPOINT invitation_check")
        after=c.execute("SELECT (SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s),(SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s)",(cid,cid)).fetchone()
        if after!=(issued,completed): raise RuntimeError("BFKT data preservation failed")
    print("NALIA_BFKT_ALIAS_VERIFIED "+json.dumps({"capacity":capacity,"issued":issued,"completed":completed,"remaining":capacity-issued,"test_rolled_back":True,"original_link_preserved":True}),flush=True)


def issue_aml_distribution_alias(dsn, config):
    """Add a replacement distribution link to the existing AML cohort only."""
    import hashlib,secrets
    digest=config.get("digest")
    if config.get("domain")!="AML" or not isinstance(digest,str) or not re.fullmatch(r"[a-f0-9]{64}",digest):
        raise RuntimeError("Invalid AML alias target")
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        rows=c.execute("""SELECT id,capacity,state,expires_at>now(),
           (SELECT count(*) FROM nalia_research.invitations i WHERE i.cohort_id=co.id),
           (SELECT count(*) FROM nalia_research.responses r WHERE r.cohort_id=co.id)
           FROM nalia_research.cohorts co WHERE domain='AML' FOR UPDATE""").fetchall()
        if len(rows)!=1 or rows[0][1]!=30 or rows[0][2]!="open" or not rows[0][3] or rows[0][4]>=30:
            raise RuntimeError("AML cohort not uniquely open with remaining protocol capacity")
        cid,capacity,state,valid,issued,completed=rows[0]
        if c.execute("SELECT count(*) FROM nalia_research.cohorts WHERE capability_digest=%s",(digest,)).fetchone()[0]:
            raise RuntimeError("Alias collides with existing cohort")
        c.execute("INSERT INTO nalia_research.cohort_access_aliases(alias_digest,domain,cohort_id) VALUES (%s,'AML',%s) ON CONFLICT(alias_digest) DO NOTHING",(digest,cid))
        if c.execute("SELECT domain,cohort_id FROM nalia_research.cohort_access_aliases WHERE alias_digest=%s",(digest,)).fetchone()!=("AML",cid):
            raise RuntimeError("Alias mismatch")
        c.execute("SAVEPOINT invitation_check")
        test=hashlib.sha256(secrets.token_bytes(32)).hexdigest()
        if c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",("AML",digest,test,"INTERNAL-ROLLBACK-CHECK")).fetchone()[0] is not True:
            raise RuntimeError("AML alias invitation check failed")
        if c.execute("SELECT cohort_id FROM nalia_research.invitations WHERE token_digest=%s",(test,)).fetchone()!=(cid,):
            raise RuntimeError("Wrong cohort")
        c.execute("ROLLBACK TO SAVEPOINT invitation_check")
        c.execute("RELEASE SAVEPOINT invitation_check")
        after=c.execute("SELECT (SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s),(SELECT count(*) FROM nalia_research.responses WHERE cohort_id=%s)",(cid,cid)).fetchone()
        if after!=(issued,completed): raise RuntimeError("AML data preservation failed")
    print("NALIA_AML_ALIAS_VERIFIED "+json.dumps({"capacity":capacity,"issued":issued,"completed":completed,"remaining":capacity-issued,"test_rolled_back":True,"original_link_preserved":True}),flush=True)



def install_expert_review(dsn):
    """Separate retrospective review store; only approved role grants, no student mutation."""
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":raise RuntimeError("Wrong database")
        before=c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]
        c.execute("""
            CREATE SCHEMA IF NOT EXISTS nalia_expert;
            REVOKE ALL ON SCHEMA nalia_expert FROM PUBLIC;
            CREATE TABLE IF NOT EXISTS nalia_expert.reviews (
              domain text NOT NULL CHECK(domain IN ('AMF','AMG','AML','BFKT')),
              code text NOT NULL CHECK(code ~ '^[A-Za-z0-9_-]{1,40}$'),
              checksum text NOT NULL CHECK(checksum ~ '^[a-f0-9]{64}$'),
              received_at timestamptz NOT NULL DEFAULT now(),
              payload jsonb NOT NULL,
              PRIMARY KEY(domain,code)
            );
            REVOKE ALL ON TABLE nalia_expert.reviews FROM PUBLIC,nalia_research_writer,nalia_research_reader;
            GRANT USAGE ON SCHEMA nalia_expert TO nalia_research_writer,nalia_research_reader;
            GRANT SELECT ON TABLE nalia_expert.reviews TO nalia_research_reader;
            CREATE OR REPLACE FUNCTION nalia_expert.is_submitted(d text, cd text)
            RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
              SELECT EXISTS(SELECT 1 FROM nalia_expert.reviews WHERE domain=d AND code=cd)
            $$;
            CREATE OR REPLACE FUNCTION nalia_expert.save_review(d text, cd text, ck text, p jsonb)
            RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
            DECLARE old text;
            BEGIN
              IF d NOT IN ('AMF','AMG','AML','BFKT') OR cd !~ '^[A-Za-z0-9_-]{1,40}$' OR ck !~ '^[a-f0-9]{64}$'
                OR p IS NULL OR octet_length(p::text)>100000 OR p->>'mode' IS DISTINCT FROM 'retrospective_expert_review'
                OR p->>'domain' IS DISTINCT FROM d OR p->>'code' IS DISTINCT FROM cd OR p->'consent' IS DISTINCT FROM 'true'::jsonb
                OR jsonb_typeof(p->'rows') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'rows')<>10
              THEN RETURN 'rejected'; END IF;
              INSERT INTO nalia_expert.reviews(domain,code,checksum,payload) VALUES(d,cd,ck,p)
                ON CONFLICT(domain,code) DO NOTHING;
              IF FOUND THEN RETURN 'accepted'; END IF;
              SELECT checksum INTO old FROM nalia_expert.reviews WHERE domain=d AND code=cd;
              IF old=ck THEN RETURN 'duplicate'; END IF;
              RETURN 'rejected';
            END $$;
            REVOKE ALL ON FUNCTION nalia_expert.is_submitted(text,text),nalia_expert.save_review(text,text,text,jsonb) FROM PUBLIC,nalia_research_reader;
            GRANT EXECUTE ON FUNCTION nalia_expert.is_submitted(text,text),nalia_expert.save_review(text,text,text,jsonb) TO nalia_research_writer;
        """)
        if c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]!=before:
            raise RuntimeError("Student response count changed")
        if c.execute("SELECT has_table_privilege('nalia_research_writer','nalia_expert.reviews','SELECT')").fetchone()[0]:
            raise RuntimeError("Unexpected writer read privilege")
        if not c.execute("SELECT has_table_privilege('nalia_research_reader','nalia_expert.reviews','SELECT')").fetchone()[0]:
            raise RuntimeError("Reader access missing")
        count=c.execute("SELECT count(*) FROM nalia_expert.reviews").fetchone()[0]
    print("NALIA_EXPERT_STORAGE_READY student_responses_preserved="+str(before)+" expert_reviews="+str(count),flush=True)

def install_ai_disclosure(dsn):
    """Add separate append-only declaration store; never update previous evaluations."""
    with psycopg.connect(dsn,connect_timeout=15,options="-c statement_timeout=15000 -c lock_timeout=5000") as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":raise RuntimeError("Wrong database")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        before=c.execute("SELECT (SELECT count(*) FROM nalia_research.responses),(SELECT count(*) FROM nalia_expert.reviews)").fetchone()
        c.execute("""
            CREATE TABLE IF NOT EXISTS nalia_expert.ai_disclosures (
              domain text NOT NULL,
              code text NOT NULL,
              revision integer NOT NULL DEFAULT 1 CHECK(revision>=1),
              checksum text NOT NULL CHECK(checksum ~ '^[a-f0-9]{64}
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        recruitment=os.environ.pop("NALIA_RECRUITMENT_CONFIG",None)
        reader_password=os.environ.pop("NALIA_READER_PASSWORD",None)
        diagnostic=os.environ.pop("NALIA_ACCESS_DIAGNOSTIC",None)
        if diagnostic:
            config=json.loads(diagnostic)
            if config.get("install_ai_disclosure") is True:
                install_ai_disclosure(dsn)
            elif config.get("install_expert_review") is True:
                install_expert_review(dsn)
            elif config.get("aml_distribution_alias") is True:
                issue_aml_distribution_alias(dsn,config)
            elif config.get("bfkt_distribution_alias") is True:
                issue_bfkt_distribution_alias(dsn,config)
            elif config.get("release_unsubmitted_aml") is True:
                release_unsubmitted_aml(dsn,config)
            elif config.get("release_unsubmitted_bfkt") is True:
                release_unsubmitted_bfkt(dsn,config)
            elif config.get("release_unsubmitted_amf") is True:
                release_unsubmitted_amf(dsn,config)
            elif config.get("release_unsubmitted") is True:
                release_unsubmitted_amg(dsn,config)
            elif config.get("repair") is True:
                repair_amf_access_alias(dsn,config)
            else:
                diagnose_access(dsn,config)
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
),
              received_at timestamptz NOT NULL DEFAULT now(),
              payload jsonb NOT NULL,
              PRIMARY KEY(domain,code,revision),
              FOREIGN KEY(domain,code) REFERENCES nalia_expert.reviews(domain,code)
            );
            REVOKE ALL ON TABLE nalia_expert.ai_disclosures FROM PUBLIC,nalia_research_writer,nalia_research_reader;
            GRANT SELECT ON TABLE nalia_expert.ai_disclosures TO nalia_research_reader;
            CREATE OR REPLACE FUNCTION nalia_expert.ai_is_submitted(d text, cd text)
            RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $
              SELECT EXISTS(SELECT 1 FROM nalia_expert.ai_disclosures WHERE domain=d AND code=cd)
            $;
            CREATE OR REPLACE FUNCTION nalia_expert.save_ai_disclosure(d text, cd text, ck text, p jsonb)
            RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $
            DECLARE old text;
            BEGIN
              IF d NOT IN ('AMF','AMG','AML','BFKT') OR cd !~ '^[A-Za-z0-9_-]{1,40}
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        recruitment=os.environ.pop("NALIA_RECRUITMENT_CONFIG",None)
        reader_password=os.environ.pop("NALIA_READER_PASSWORD",None)
        diagnostic=os.environ.pop("NALIA_ACCESS_DIAGNOSTIC",None)
        if diagnostic:
            config=json.loads(diagnostic)
            if config.get("install_expert_review") is True:
                install_expert_review(dsn)
            elif config.get("aml_distribution_alias") is True:
                issue_aml_distribution_alias(dsn,config)
            elif config.get("bfkt_distribution_alias") is True:
                issue_bfkt_distribution_alias(dsn,config)
            elif config.get("release_unsubmitted_aml") is True:
                release_unsubmitted_aml(dsn,config)
            elif config.get("release_unsubmitted_bfkt") is True:
                release_unsubmitted_bfkt(dsn,config)
            elif config.get("release_unsubmitted_amf") is True:
                release_unsubmitted_amf(dsn,config)
            elif config.get("release_unsubmitted") is True:
                release_unsubmitted_amg(dsn,config)
            elif config.get("repair") is True:
                repair_amf_access_alias(dsn,config)
            else:
                diagnose_access(dsn,config)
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
 OR ck !~ '^[a-f0-9]{64}
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        recruitment=os.environ.pop("NALIA_RECRUITMENT_CONFIG",None)
        reader_password=os.environ.pop("NALIA_READER_PASSWORD",None)
        diagnostic=os.environ.pop("NALIA_ACCESS_DIAGNOSTIC",None)
        if diagnostic:
            config=json.loads(diagnostic)
            if config.get("install_expert_review") is True:
                install_expert_review(dsn)
            elif config.get("aml_distribution_alias") is True:
                issue_aml_distribution_alias(dsn,config)
            elif config.get("bfkt_distribution_alias") is True:
                issue_bfkt_distribution_alias(dsn,config)
            elif config.get("release_unsubmitted_aml") is True:
                release_unsubmitted_aml(dsn,config)
            elif config.get("release_unsubmitted_bfkt") is True:
                release_unsubmitted_bfkt(dsn,config)
            elif config.get("release_unsubmitted_amf") is True:
                release_unsubmitted_amf(dsn,config)
            elif config.get("release_unsubmitted") is True:
                release_unsubmitted_amg(dsn,config)
            elif config.get("repair") is True:
                repair_amf_access_alias(dsn,config)
            else:
                diagnose_access(dsn,config)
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

                OR p IS NULL OR octet_length(p::text)>35000 OR p->>'mode' IS DISTINCT FROM 'retrospective_ai_disclosure'
                OR p->>'domain' IS DISTINCT FROM d OR p->>'code' IS DISTINCT FROM cd
                OR p->>'version' IS DISTINCT FROM 'NALIA-AI-RETRO-1.0'
                OR p->'attest' IS DISTINCT FROM '[true,true,true,true,true]'::jsonb
                OR p->>'used' NOT IN ('Nu','Da','Nu pot preciza cu certitudine')
                OR NOT EXISTS(SELECT 1 FROM nalia_expert.reviews WHERE domain=d AND code=cd)
              THEN RETURN 'rejected'; END IF;
              INSERT INTO nalia_expert.ai_disclosures(domain,code,checksum,payload) VALUES(d,cd,ck,p)
                ON CONFLICT(domain,code,revision) DO NOTHING;
              IF FOUND THEN RETURN 'accepted'; END IF;
              SELECT checksum INTO old FROM nalia_expert.ai_disclosures WHERE domain=d AND code=cd AND revision=1;
              IF old=ck THEN RETURN 'duplicate'; END IF;
              RETURN 'rejected';
            END $;
            REVOKE ALL ON FUNCTION nalia_expert.ai_is_submitted(text,text),nalia_expert.save_ai_disclosure(text,text,text,jsonb) FROM PUBLIC,nalia_research_reader;
            GRANT EXECUTE ON FUNCTION nalia_expert.ai_is_submitted(text,text),nalia_expert.save_ai_disclosure(text,text,text,jsonb) TO nalia_research_writer;
        """)
        if c.execute("SELECT (SELECT count(*) FROM nalia_research.responses),(SELECT count(*) FROM nalia_expert.reviews)").fetchone()!=before:raise RuntimeError("Existing data changed")
        if any(c.execute("SELECT has_table_privilege('nalia_research_writer','nalia_expert.ai_disclosures',%s)",(p,)).fetchone()[0] for p in ("SELECT","INSERT","UPDATE","DELETE","TRUNCATE")):raise RuntimeError("Writer privilege unexpected")
        if not c.execute("SELECT has_table_privilege('nalia_research_reader','nalia_expert.ai_disclosures','SELECT')").fetchone()[0]:raise RuntimeError("Reader access missing")
    print("NALIA_AI_DISCLOSURE_STORAGE_READY existing_responses_and_reviews_preserved=true",flush=True)


def main():
    dsn=os.environ.pop("NALIA_MIGRATION_DSN",None)
    if not dsn: raise SystemExit("Private database reference missing")
    try:
        recruitment=os.environ.pop("NALIA_RECRUITMENT_CONFIG",None)
        reader_password=os.environ.pop("NALIA_READER_PASSWORD",None)
        diagnostic=os.environ.pop("NALIA_ACCESS_DIAGNOSTIC",None)
        if diagnostic:
            config=json.loads(diagnostic)
            if config.get("install_expert_review") is True:
                install_expert_review(dsn)
            elif config.get("aml_distribution_alias") is True:
                issue_aml_distribution_alias(dsn,config)
            elif config.get("bfkt_distribution_alias") is True:
                issue_bfkt_distribution_alias(dsn,config)
            elif config.get("release_unsubmitted_aml") is True:
                release_unsubmitted_aml(dsn,config)
            elif config.get("release_unsubmitted_bfkt") is True:
                release_unsubmitted_bfkt(dsn,config)
            elif config.get("release_unsubmitted_amf") is True:
                release_unsubmitted_amf(dsn,config)
            elif config.get("release_unsubmitted") is True:
                release_unsubmitted_amg(dsn,config)
            elif config.get("repair") is True:
                repair_amf_access_alias(dsn,config)
            else:
                diagnose_access(dsn,config)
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
