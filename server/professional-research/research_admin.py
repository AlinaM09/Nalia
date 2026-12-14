"""Private researcher application candidate; never mount on participant service.
Caller must provide an independently reviewed signed identity/MFA verifier.
There is no default verifier or login bypass."""
import csv
import html
import io
import json
from collector import BANKS

def build_admin(dsn, verify_identity, allowed_subjects):
    if not callable(verify_identity) or not allowed_subjects:
        raise ValueError("Approved researcher identity configuration required")
    allow=frozenset(allowed_subjects)
    if not all(isinstance(s,str) and s for s in allow):
        raise ValueError("Invalid researcher allowlist")
    def connect():
        import psycopg
        c=psycopg.connect(dsn,connect_timeout=5,options="-c default_transaction_read_only=on -c statement_timeout=10000")
        db,member,superuser=c.execute("SELECT current_database(),pg_has_role(current_user,'nalia_research_reader','member'),(SELECT rolsuper FROM pg_roles WHERE rolname=current_user)").fetchone()
        if db!="nalia_research" or not member or superuser:
            c.close()
            raise RuntimeError("Restricted reader login required")
        return c
    def app(env,start):
        def respond(code,body,kind="text/plain; charset=utf-8",extra=()):
            data=body if isinstance(body,bytes) else body.encode("utf-8")
            start(code,[("Content-Type",kind),("Content-Length",str(len(data))),("Cache-Control","private, no-store, max-age=0"),("Pragma","no-cache"),("X-Content-Type-Options","nosniff"),("X-Frame-Options","DENY"),("Referrer-Policy","no-referrer"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"),*extra])
            return [data]
        try:
            identity=verify_identity(env)
            if not isinstance(identity,dict) or identity.get("mfa_verified") is not True or identity.get("subject") not in allow:
                return respond("403 Forbidden","Access denied")
        except Exception:
            return respond("403 Forbidden","Access denied")
        if env.get("REQUEST_METHOD","GET")!="GET":
            return respond("405 Method Not Allowed","Unavailable")
        path=env.get("PATH_INFO","")
        try:
            if path=="/":
                with connect() as c:
                    rows=c.execute("SELECT cohort_id,domain,state,completed_sessions,latest_received_at FROM nalia_research.cohort_summary ORDER BY domain,cohort_id").fetchall()
                esc=lambda x:html.escape(str(x) if x is not None else "—")
                tr="".join("<tr>"+"".join("<td>"+esc(x)+"</td>" for x in row)+ "</tr>" for row in rows)
                totals={d:sum(row[3] for row in rows if row[1]==d) for d in BANKS}
                links=" ".join('<a href="/export/'+d+'.'+fmt+'">'+d.upper()+' '+fmt.upper()+'</a>' for d in (*BANKS,"all") for fmt in ("csv","json"))
                body='<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="30"><title>NALIA — Cercetare</title><style>body{font:16px/1.6 system-ui;color:#47343e;background:#faf5f2;max-width:950px;margin:40px auto;padding:20px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #d9c9ce;padding:9px;text-align:left}a{margin-right:15px;color:#76465b}</style><h1>NALIA — Centralizator privat</h1><p>'+' · '.join(d+': '+str(totals[d])+' sesiuni' for d in BANKS)+'</p><p>Actualizare la 30 de secunde. Sesiunile nu reprezintă automat persoane distincte.</p><table><thead><tr><th>Lot</th><th>Domeniu</th><th>Stare</th><th>Sesiuni confirmate</th><th>Ultima salvare</th></tr></thead><tbody>'+tr+'</tbody></table><p>'+links+'</p><p>Exporturile conțin date pseudonimizate; păstrați-le numai în spațiul aprobat.</p></html>'
                return respond("200 OK",body,"text/html; charset=utf-8")
            if path in tuple("/export/"+d+"."+fmt for d in (*BANKS,"all") for fmt in ("csv","json")):
                domain,fmt=path.rsplit("/",1)[1].split(".")
                with connect() as c:
                    rows=c.execute("SELECT domain,cohort_id,session_id,source_blob,consent_sha256,payload_digest,received_at,payload FROM nalia_research.response_export WHERE (%s='all' OR domain=%s) ORDER BY domain,cohort_id,session_id",(domain,domain)).fetchall()
                if fmt=="json":
                    result=[dict(domain=d,cohort_id=cohort,session_id=sid,source_blob=blob,consent_sha256=consent_hash,payload_digest=payload_hash,received_at=received.isoformat(),payload=p) for d,cohort,sid,blob,consent_hash,payload_hash,received,p in rows]
                    return respond("200 OK",json.dumps(result,ensure_ascii=False,allow_nan=False,separators=(",",":")),"application/json; charset=utf-8",(("Content-Disposition",'attachment; filename="NALIA-'+domain+'.json"'),))
                out=io.StringIO(newline="")
                w=csv.writer(out)
                w.writerow(["domain","cohort_id","session_id","instrument","stimulus_set","source_blob","consent_version","consent_sha256","payload_digest","received_at","item_id","response","confidence_pct","response_ms"])
                for d,cohort,sid,blob,consent_hash,payload_hash,received,p in rows:
                    for item in p["records"]:
                        vals=[d,cohort,sid,p["instrument"],p["stimulus_set"],blob,p["consent_version"],consent_hash,payload_hash,received.isoformat(),item["item_id"],item["response"],item["confidence_pct"],item["response_ms"]]
                        w.writerow(["'"+v if isinstance(v,str) and v.lstrip().startswith(("=","+","-","@","\t","\r")) else v for v in vals])
                return respond("200 OK","\ufeff"+out.getvalue(),"text/csv; charset=utf-8",(("Content-Disposition",'attachment; filename="NALIA-'+domain+'.csv"'),))
            return respond("404 Not Found","Unavailable")
        except Exception:
            return respond("503 Service Unavailable","Data access unavailable")
    return app
