"""Verify exact synthetic research data and access grants after a CI restore."""
import hashlib
import json
import os
import psycopg

def fingerprint(conn, table, order):
    rows=conn.execute(f"SELECT to_jsonb(t)::text FROM nalia_research.{table} t ORDER BY {order}").fetchall()
    return len(rows),hashlib.sha256(json.dumps(rows,ensure_ascii=False,separators=(",",":")).encode()).hexdigest()

def main():
    if os.environ.get("NALIA_DISPOSABLE_CI")!="yes":
        raise RuntimeError("Disposable CI only")
    dsn=os.environ["NALIA_RESEARCH_CI_DSN"]
    restore=dsn.rsplit("/",1)[0]+"/nalia_research_restore"
    with psycopg.connect(dsn) as source,psycopg.connect(restore) as target:
        for c,name in ((source,"nalia_research"),(target,"nalia_research_restore")):
            if c.execute("SELECT current_database(),current_user").fetchone()!=(name,"nalia_ci"):
                raise RuntimeError("Wrong database or owner")
        for table,order in (("cohorts","id"),("invitations","id"),("responses","invitation_id"),("cohort_summary","cohort_id"),("response_export","cohort_id,session_id")):
            before=fingerprint(source,table,order)
            after=fingerprint(target,table,order)
            if before!=after: raise AssertionError(f"Restore differs: {table}")
            if table=="responses" and before[0]!=8:raise AssertionError("Expected exactly eight synthetic sessions")
            print(f"{table}: {before[0]} rows, SHA-256 match {before[1]}")
        for c in (source,target):
            privileges=c.execute("""SELECT
              has_table_privilege('nalia_ci_reader','nalia_research.response_export','SELECT'),
              has_table_privilege('nalia_ci_reader','nalia_research.invitations','SELECT'),
              has_table_privilege('nalia_ci_reader','nalia_research.cohorts','UPDATE')""").fetchone()
            if privileges!=(True,False,False):raise AssertionError("Restore permissions mismatch")
            writer=c.execute("""SELECT
              has_function_privilege('nalia_ci_writer','nalia_research.issue_invitation(text,text,text,text)','EXECUTE'),
              has_table_privilege('nalia_ci_writer','nalia_research.responses','SELECT'),
              has_table_privilege('nalia_ci_writer','nalia_research.responses','DELETE')""").fetchone()
            if writer!=(True,False,False):raise AssertionError("Restore writer grants mismatch")
        print("Synthetic restore and private reader/writer grants verified")
if __name__=="__main__":main()
