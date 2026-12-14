"""Run empty-schema bootstrap against an isolated fresh disposable CI database."""
import os
import psycopg
from bootstrap_empty import initialize

if os.environ.get("NALIA_DISPOSABLE_CI")!="yes":
    raise RuntimeError("Disposable CI only")
dsn=os.environ["NALIA_RESEARCH_CI_DSN"]
with psycopg.connect(dsn) as c:
    if c.execute("SELECT current_database(),current_user").fetchone()!=("nalia_research","nalia_ci"):
        raise RuntimeError("Wrong test database")
    if c.execute("SELECT to_regnamespace('nalia_research')").fetchone()[0] is not None:
        raise RuntimeError("Test requires fresh database")
try:
    entries=initialize(dsn)
    assert entries==[("AMF",10),("AMG",10),("AML",10),("BFKT",10)]
    with psycopg.connect(dsn) as c:
        assert c.execute("SELECT count(*) FROM nalia_research.responses").fetchone()[0]==0
        assert c.execute("SELECT count(*) FROM nalia_research.invitations").fetchone()[0]==0
        assert c.execute("SELECT count(*) FROM nalia_research.cohorts").fetchone()[0]==0
    try:
        initialize(dsn)
    except RuntimeError as e:
        assert "already exists" in str(e)
    else:
        raise AssertionError("Reinitialization should be refused")
    print("Four-domain empty bootstrap verified; zero participant records; repeat rejected.")
finally:
    # Only the disposable CI schema; following integration tests require a fresh schema.
    with psycopg.connect(dsn) as c:
        c.execute("DROP SCHEMA IF EXISTS nalia_research CASCADE")
