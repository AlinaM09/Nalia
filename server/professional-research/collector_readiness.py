"""Connect to the real database using only the ingestion login.
This deployment intentionally remains prelaunch; no participant writes are enabled.
"""
import os
import time
import psycopg
from prelaunch import application
from psycopg.conninfo import make_conninfo

def verify():
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=os.environ["NALIA_DB_PORT"],dbname="nalia_research",user="nalia_research_ingest",password=os.environ["NALIA_WRITER_PASSWORD"],sslmode="require",connect_timeout=5)
    with psycopg.connect(dsn) as c:
        row=c.execute("""SELECT current_database(),current_user,
          pg_has_role(current_user,'nalia_research_writer','member'),
          pg_has_role(current_user,'nalia_research_reader','member'),
          has_table_privilege(current_user,'nalia_research.responses','SELECT'),
          has_table_privilege(current_user,'nalia_research.responses','INSERT'),
          has_function_privilege(current_user,'nalia_research.save_response(text,text,text,text,text,text,jsonb)','EXECUTE')""").fetchone()
        if row!=("nalia_research","nalia_research_ingest",True,False,False,False,True):
            raise RuntimeError("Restricted writer check failed")
    print("RESEARCH_COLLECTOR_CONNECTED writer=restricted collection=closed",flush=True)

if __name__=="__main__":
    for i in range(24):
        try:
            verify()
            break
        except Exception as e:
            print("RESEARCH_COLLECTOR_PENDING "+type(e).__name__,flush=True)
            if i==23: raise SystemExit(1)
            time.sleep(5)
    os.execvp("gunicorn",["gunicorn","--bind","0.0.0.0:"+os.environ.get("PORT","10000"),"--workers","1","--threads","2","research_application:application"])
