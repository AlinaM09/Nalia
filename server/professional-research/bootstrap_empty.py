"""Initialize an EMPTY dedicated production schema; never insert participant records.
Run only in an authorized private migration environment, not the public web app.
The owner DSN comes from private environment configuration, never GitHub or CLI args.
"""
import os
from pathlib import Path
import psycopg

HERE=Path(__file__).resolve().parent
MIGRATIONS=("001-schema.sql","002-researcher-views.sql","003-writer.sql")
EXPECTED={"AMG","AMF","AML","BFKT"}

def initialize(dsn):
    with psycopg.connect(dsn,connect_timeout=15) as c:
        if c.execute("SELECT current_database()").fetchone()[0]!="nalia_research":
            raise RuntimeError("Incorrect database; initialization refused")
        c.execute("SELECT pg_advisory_xact_lock(31841926)")
        if c.execute("SELECT to_regnamespace('nalia_research')").fetchone()[0] is not None:
            raise RuntimeError("Schema already exists; inspect instead of overwriting")
        for filename in MIGRATIONS:
            # One transaction for all initial migrations, rollback on failure.
            sql=(HERE/filename).read_text(encoding="utf-8")
            sql=sql.replace("BEGIN;","",1)
            sql=sql.rsplit("COMMIT;",1)[0]
            c.execute(sql)
        # Instrument identifiers are schema metadata, NOT respondent records.
        c.execute("""CREATE TABLE nalia_research.instrument_registry (
          domain text PRIMARY KEY CHECK(domain IN ('AMG','AMF','AML','BFKT')),
          instrument text NOT NULL, stimulus_set text NOT NULL,
          source_blob text NOT NULL, item_ids text[] NOT NULL CHECK(cardinality(item_ids)=10)
        )""")
        from collector import BANKS, item_ids
        if set(BANKS)!=EXPECTED: raise RuntimeError("Instrument registry incomplete")
        for d,(version,stimulus,blob) in BANKS.items():
            c.execute("INSERT INTO nalia_research.instrument_registry VALUES (%s,%s,%s,%s,%s)",(d,version,stimulus,blob,item_ids(d)))
        c.execute("REVOKE ALL ON nalia_research.instrument_registry FROM PUBLIC")
        c.execute("GRANT SELECT ON nalia_research.instrument_registry TO nalia_research_reader")
        entries=c.execute("SELECT domain,cardinality(item_ids) FROM nalia_research.instrument_registry ORDER BY domain").fetchall()
        if entries!=[(d,10) for d in sorted(EXPECTED)]:raise RuntimeError("Registry validation failed")
        for table in ("cohorts","invitations","responses"):
            # These are fixed identifiers, not user input.
            if c.execute("SELECT count(*) FROM nalia_research."+table).fetchone()[0]!=0:
                raise RuntimeError("Expected empty research tables")
    return entries

if __name__=="__main__":
    dsn=os.environ.get("NALIA_MIGRATION_DSN")
    if not dsn: raise SystemExit("Private migration configuration required")
    try:
        entries=initialize(dsn)
    except Exception:
        raise SystemExit("Initialization refused or failed; no success asserted. Review privately.")
    print("Schema initialized; metadata: "+", ".join(f"{d}={n}" for d,n in entries)+"; zero participant records.")
