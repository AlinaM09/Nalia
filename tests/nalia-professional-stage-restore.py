"""Verify restoration of synthetic data in the isolated CI PostgreSQL instance."""
import hashlib
import os
import psycopg
from psycopg import sql
from psycopg.conninfo import conninfo_to_dict, make_conninfo

dsn=os.environ["NALIA_STAGE_TEST_DSN"]
params=conninfo_to_dict(dsn)
assert params.get("dbname")=="nalia_test", "Refuse any non-CI source"
assert params.get("host")=="127.0.0.1", "Refuse any non-loopback source"
restored=make_conninfo(dsn,dbname="nalia_restore")
tables=("cohorts","invitations","responses","snapshots","releases","expert_assignments","ratings","audit","precollection_panels","precollection_reviews")
def table_digest(c,table):
    q=sql.SQL("SELECT to_jsonb(t)::text FROM nalia_stage.{} AS t ORDER BY to_jsonb(t)::text").format(sql.Identifier(table))
    sha=hashlib.sha256()
    n=0
    for (row,) in c.execute(q):
        sha.update(row.encode("utf-8"));sha.update(b"\n");n+=1
    return n,sha.hexdigest()
with psycopg.connect(dsn) as source, psycopg.connect(restored) as target:
    for t in tables:
        original=table_digest(source,t);copy=table_digest(target,t)
        assert original==copy, "Restore mismatch: "+t
        assert original[0]>0, "Empty test table: "+t
        print("PASS restore",t,"rows",original[0])
    for c in (source,target):
        c.execute("SET ROLE nalia_stage_runtime")
        assert not c.execute("SELECT has_table_privilege(current_user,'nalia_stage.snapshots','UPDATE')").fetchone()[0]
        assert not c.execute("SELECT has_table_privilege(current_user,'nalia_stage.ratings','UPDATE')").fetchone()[0]
print("PASS: synthetic restore matches all ten tested tables; restricted snapshot privileges retained.")
