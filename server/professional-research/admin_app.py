"""Separate password and authenticator researcher service; never mounted on participant collector."""
import csv, io, json, os, html, secrets, time, threading, hmac, re
from collections import deque
from urllib.parse import urlsplit
from datetime import timedelta
from flask import Flask, session, redirect, request, Response, url_for
from werkzeug.security import generate_password_hash, check_password_hash
import pyotp
from psycopg import connect
from psycopg.conninfo import make_conninfo
from analytics import analyze, approved_keys
from advanced import advanced
from collector import BANKS

app=Flask(__name__)
app.config.update(SECRET_KEY=os.getenv("NALIA_ADMIN_SESSION_SECRET") or secrets.token_urlsafe(48),SESSION_COOKIE_NAME="__Host-nalia_research",SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SECURE=True,SESSION_COOKIE_SAMESITE="Lax",PERMANENT_SESSION_LIFETIME=timedelta(hours=1))
origin=(os.getenv("NALIA_ADMIN_ORIGIN") or os.getenv("RENDER_EXTERNAL_URL","")).rstrip("/")
email=os.getenv("NALIA_ADMIN_EMAIL","").strip().lower()
password=os.environ.pop("NALIA_ACCESS_PASSWORD","")
totp_seed=os.environ.pop("NALIA_AUTHENTICATOR_KEY","")
ready=bool(len(password)>=24 and re.fullmatch(r"[A-Z2-7]{32,64}",totp_seed) and origin.startswith("https://") and email and os.getenv("NALIA_ADMIN_SESSION_SECRET") and os.getenv("NALIA_READER_PASSWORD"))
password_hash=generate_password_hash(password) if ready else None
del password
totp=pyotp.TOTP(totp_seed) if ready else None
del totp_seed
app.config.update(MAX_CONTENT_LENGTH=4096, SESSION_COOKIE_SAMESITE="Strict")
login_lock=threading.Lock()
attempts=deque()
last_step=-1
def csrf():
    if "csrf" not in session:session["csrf"]=secrets.token_urlsafe(32)
    return session["csrf"]
def form_valid():
    token=request.form.get("csrf","")
    return request.headers.get("Origin")==origin and bool(session.get("csrf")) and hmac.compare_digest(token,session["csrf"])
def accept_credentials(password,code):
    global last_step
    if not ready:return False
    if not isinstance(password,str) or len(password)>256 or not re.fullmatch(r"[0-9]{6}",code):return False
    with login_lock:
        now=time.monotonic()
        while attempts and now-attempts[0]>300:attempts.popleft()
        if len(attempts)>=8:return False
        attempts.append(now)
        if not check_password_hash(password_hash,password):return False
        step=int(time.time())//totp.interval
        for counter in (step,step-1,step+1):
            if counter>last_step and hmac.compare_digest(code,totp.generate_otp(counter)):
                last_step=counter
                attempts.clear()
                return True
        return False
keys=approved_keys(json.loads(os.getenv("NALIA_APPROVED_KEYS_JSON","null")))
def auth():
    return ready and session.get("authenticated") is True and session.get("email")==email and session.get("sub")=="local-totp"
def db_connection():
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=5432,dbname="nalia_research",user="nalia_research_inspect",password=os.environ["NALIA_READER_PASSWORD"],sslmode="require",connect_timeout=5)
    c=connect(dsn,options="-c default_transaction_read_only=on -c statement_timeout=10000")
    try:
        flags=c.execute("SELECT current_database(),pg_has_role(current_user,'nalia_research_reader','member'),pg_has_role(current_user,'nalia_research_writer','member'),(SELECT rolsuper FROM pg_roles WHERE rolname=current_user),current_setting('transaction_read_only')").fetchone()
        if flags!=("nalia_research",True,False,False,"on"):raise RuntimeError("Restricted reader required")
        return c
    except Exception:
        c.close();raise
def db_rows():
    with db_connection() as c:
        return c.execute("SELECT domain,received_at,payload FROM nalia_research.response_export ORDER BY domain,received_at,session_id").fetchall()
@app.after_request
def headers(r):
    r.headers["Cache-Control"]="private, no-store, max-age=0"
    r.headers["Pragma"]="no-cache"
    r.headers["X-Content-Type-Options"]="nosniff"
    r.headers["X-Frame-Options"]="DENY"
    r.headers["Referrer-Policy"]="same-origin"
    r.headers["X-Robots-Tag"]="noindex, nofollow"
    r.headers["Content-Security-Policy"]="default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    if request.endpoint=="questionnaire_preview" and auth() and r.status_code==200:
        r.headers["Content-Security-Policy"]+="; img-src data:"
    r.headers["Strict-Transport-Security"]="max-age=31536000"
    return r
def esc(x):return html.escape(str(x),quote=True)
def fmt(x):return "—" if x is None else f"{x:.2f}" if isinstance(x,float) else str(x)
def page(body,refresh=False):
    return '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+('<meta http-equiv="refresh" content="30">' if refresh else '')+'<title>NALIA EM — Centralizator privat</title><style>body{font:16px/1.5 "Times New Roman",serif;color:#332c29;background:#fcfaf6;max-width:1180px;margin:36px auto;padding:20px}h1,h2,h3{font-family:Georgia,serif;color:#856023}section{background:white;border:1px solid #e4d8c6;margin:20px 0;padding:18px;border-radius:12px;overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:7px;border-bottom:1px solid #e8dfd1;white-space:nowrap}a{color:#76551e}a.button{display:inline-block;background:#856023;color:white;padding:10px 18px;border-radius:6px;text-decoration:none}.muted{color:#6e6458}.grid{display:flex;flex-wrap:wrap;gap:12px}.metric{border:1px solid #e4d8c6;padding:14px;min-width:120px;border-radius:9px}.metric strong{display:block;font-size:26px}details{margin:12px 0}summary{cursor:pointer}form{display:inline}button,input{font:inherit;padding:9px;border-radius:6px;border:1px solid #d6c6b0}button{background:#856023;color:white;cursor:pointer}input{width:min(340px,90%)}</style></head><body><h1>NALIA EM — Centralizator privat</h1>'+body+'</body></html>'
@app.get("/healthz")
def health():
    return "ok"
if os.getenv("NALIA_READER_PASSWORD") and os.getenv("NALIA_DB_HOST"):
    try:
        with db_connection() as c:
            c.execute("SELECT count(*) FROM nalia_research.cohort_summary").fetchone()
        print("NALIA_ADMIN_READER_CONNECTED readonly=true",flush=True)
        summary=analyze(db_rows(),keys)
        counts={d:sum(g["n"] for g in summary if g["domain"]==d) for d in BANKS}
        print("NALIA_ADMIN_ANALYTICS_VERIFIED counts="+json.dumps(counts,sort_keys=True)+" scored_domains="+str(len(keys)),flush=True)
    except Exception:
        print("NALIA_ADMIN_READER_CONNECTION_FAILED",flush=True)
        raise

def login_page(error=False):
    if not ready:return page("<p>Acces închis până la configurarea autentificării.</p>"),503
    destination='/integrity-compliance' if request.values.get('next')=='integrity' else '/'
    next_field='<input type="hidden" name="next" value="integrity">' if destination=='/integrity-compliance' else ''
    msg='<p role="alert">Date de autentificare invalide sau prea multe încercări. Așteaptă un cod nou și încearcă din nou.</p>' if error else ''
    return page('<section><h2>Autentificare privată</h2><p>Acces rezervat cercetătorului autorizat. Introdu parola NALIA și codul de 6 cifre din aplicația Authenticator.</p>'+msg+'<form method="post" action="/login">'+next_field+'<input type="hidden" name="csrf" value="'+esc(csrf())+'"><p><label>Parolă NALIA<br><input name="password" type="password" autocomplete="current-password" maxlength="256" required></label></p><p><label>Cod de securitate<br><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label></p><button>Conectare</button></form></section>')
@app.get("/login")
def login_get():
    if auth():return redirect("/integrity-compliance" if request.args.get("next")=="integrity" else "/")
    return login_page()
@app.post("/login")
def login_post():
    if not ready:return "Unavailable",503
    if not form_valid():
        print("NALIA_LOGIN_FORM_REJECTED origin_match="+str(request.headers.get("Origin")==origin)+" csrf_present="+str(bool(session.get("csrf"))),flush=True)
        return page('<section><h2>Sesiune expirată sau formular invalid</h2><p>Deschide din nou formularul de autentificare pentru a crea o sesiune validă. Parola și cheia Authenticator nu au fost modificate.</p><a class="button" href="/login'+('?next=integrity' if request.form.get("next")=="integrity" else '')+'">Reîncearcă autentificarea</a></section>'),403
    if not accept_credentials(request.form.get("password",""),request.form.get("code","")):
        return login_page(True),403
    destination="/integrity-compliance" if request.form.get("next")=="integrity" else "/"
    session.clear()
    session.permanent=True;session.update(authenticated=True,email=email,sub="local-totp")
    return redirect(destination)
@app.post("/logout")
def logout():
    if auth() and not form_valid():return "Access denied",403
    session.clear();return redirect("/")
@app.get("/")
def index():
    if not auth():return login_page()
    try: rows=db_rows(); data=analyze(rows,keys)
    except Exception:return page("<p>Citirea datelor este temporar indisponibilă.</p>"),503
    counts={d:sum(g["n"] for g in data if g["domain"]==d) for d in BANKS}
    body='<form method="post" action="/logout"><input type="hidden" name="csrf" value="'+esc(csrf())+'"><button>Deconectare</button></form><p class="muted">Actualizare automată la 30 secunde cât timp pagina este deschisă. Sesiuni anonime/pseudonime; nu dovedesc persoane distincte.</p><div class="grid">'+''.join(f'<div class="metric">{d}<strong>{n}</strong></div>' for d,n in counts.items())+f'<div class="metric">Total<strong>{sum(counts.values())}</strong></div></div><p><a class="button" href="/questionnaires">Descarcă chestionarele integrale</a></p><p><a href="/expert-reviews">Evaluări independente specialiști</a> · <a href="/integrity-compliance">Integritate și conformitate</a> · <a href="/export.csv">Export răspunsuri CSV</a> · <a href="/statistics.json">Export statistic JSON</a> · <a href="/advanced.json">Analize avansate JSON</a> · <a href="/tests.csv">Tabelul tuturor testelor CSV</a> · <a href="/report">Raport științific complet</a></p>'
    if not keys:body+='<section><strong>Barem de scorare neactivat.</strong> Frecvențele, procentele, încrederea și timpii sunt calculați; corectitudinea și psihometria necesită barem aprobat.</section>'
    for g in data:
        body+=f'<section><h2>{esc(g["domain"])} · {g["n"]} sesiuni</h2><p class="muted">{esc(g["instrument"])} / {esc(g["stimulus_set"])}</p><p>Durata totală mediană: {fmt(g["duration_s"]["median"])} s · Încredere mediană: {fmt(g["confidence"]["median"])}%</p>'
        if g["scoring_enabled"]:body+=f'<p>Scor mediu: {fmt(g["score"]["mean"])} · SD: {fmt(g["score"]["sd"])} · KR-20 exploratoriu: {fmt(g["kr20"])} · Brier: {fmt(g["brier"])}</p>'
        body+='<h3>Frecvențe pe item</h3><table><thead><tr><th>Item</th>'+''.join(f'<th>{x} n (%)</th>' for x in "ABCD")+'<th>Încredere medie (%)</th><th>Timp median (s)</th>' + ('<th>Corecte (%)</th><th>Discriminare</th>' if g["scoring_enabled"] else "")+'</tr></thead><tbody>'
        for i in g["items"]:
            body+=f'<tr><td>{esc(i["id"])}</td>'+''.join(f'<td>{x["n"]} ({x["pct"]:.1f}%)</td>' for x in i["options"].values())+f'<td>{fmt(i["confidence"]["mean"])}</td><td>{fmt(i["time_s"]["median"])}</td>'+ (f'<td>{i["proportion_correct"]*100:.1f}%</td><td>{fmt(i["discrimination"])}</td>' if g["scoring_enabled"] else "")+'</tr>'
        body+='</tbody></table><h3>Răspunsuri individuale</h3><table><thead><tr><th>Sesiune</th><th>Salvare</th>'+''.join(f'<th>{esc(i["id"])}</th>' for i in g["items"])+'<th>Scor</th><th>Durată (s)</th></tr></thead><tbody>'
        for s in g["sessions"]:
            body+=f'<tr><td>{s["index"]}</td><td>{esc(s["received_at"])}</td>'+''.join(f'<td>{esc(x)}</td>' for x in s["responses"])+f'<td>{fmt(s["score"])}</td><td>{fmt(s["duration_s"])}</td></tr>'
        body+='</tbody></table><p class="muted">Rezultate descriptive, separate pe instrument și stimuli. Nu se presupune echivalență între specializări/versiuni. Indicatorii de discriminare și KR-20 nu se estimează sub 10 sesiuni; și peste acest prag rămân exploratorii. IC Wilson per item în exportul JSON.</p></section>'
    try:body+=advanced_html(advanced(rows,keys))
    except Exception:body+='<section><p>Analizele avansate sunt temporar indisponibile; rezultatele descriptive rămân intacte.</p></section>'
    return page(body,True)
@app.get("/statistics.json")
def stats():
    if not auth():return "Access denied",403
    try:return Response(json.dumps(analyze(db_rows(),keys),ensure_ascii=False,allow_nan=False),mimetype="application/json",headers={"Content-Disposition":"attachment; filename=NALIA-statistica.json"})
    except Exception:return "Data unavailable",503
@app.get("/export.csv")
def export():
    if not auth():return "Access denied",403
    try:
        out=io.StringIO(newline="");w=csv.writer(out)
        w.writerow(["domain","session_index","session_id","source_blob","instrument","stimulus_set","received_at","item_id","response","confidence_pct","response_ms"])
        counts={}
        for d,when,p in db_rows():
            counts[d]=counts.get(d,0)+1
            for r in p["records"]:
                w.writerow([d,counts[d],p["session_id"],BANKS[d][2],p["instrument"],p["stimulus_set"],when.isoformat(),r["item_id"],r["response"],r["confidence_pct"],r["response_ms"]])
        return Response("\ufeff"+out.getvalue(),mimetype="text/csv",headers={"Content-Disposition":"attachment; filename=NALIA-raspunsuri.csv"})
    except Exception:return "Data unavailable",503

def advanced_html(data):
    h='<section><h2>Analize avansate — exploratorii</h2><p>Plan '+esc(data["plan"])+' · Holm global: '+str(data["tests_in_family"])+' teste calculabile. Toate rezultatele sunt păstrate, indiferent de semnificație.</p>'
    for g in data["groups"]:
        h+='<h3>'+esc(g["domain"])+' · '+esc(g["instrument"])+' · '+esc(g["stimulus_set"])+' · n='+str(g["n"])+'</h3><table><thead><tr><th>Metodă</th><th>Stare</th><th>Statistică</th><th>Efect</th><th>p brut</th><th>p Holm</th><th>Notă</th></tr></thead><tbody>'
        for t in g["tests"]:
            h+='<tr>'+''.join('<td>'+esc(f"{t[x]:.6g}" if x in ("p","p_holm") and t.get(x) is not None else fmt(t.get(x)))+'</td>' for x in ["method","status","statistic","effect","p","p_holm","reason"])+'</tr>'
        h+='</tbody></table>'
        audit=g.get("version_audit",{})
        h+='<p><strong>Audit barem:</strong> '+esc(audit.get("status","—"))+' — '+esc(audit.get("reason",""))+'</p>'
        for note in g.get("psychometrics",{}).get("warnings",[]):h+='<p class="muted">'+esc(note)+'</p>'
        cal=g.get("calibration")
        if cal:
            h+='<h4>Calibrarea încrederii</h4><p>ECE: '+esc(fmt(cal.get("ece_5_bins")))+' · MCE: '+esc(fmt(cal.get("mce_5_bins")))+' · AUC: '+esc(fmt(cal.get("auc_descriptive")))+' · IC 95% AUC: '+esc(str((cal.get("auc_bootstrap") or {}).get("ci95")) )+'</p><p>Albastru = încredere medie; auriu = acuratețe observată. Barele reprezintă proporții 0–100%.</p>'
            for b in cal.get("bins",[]):
                conf=float(b["mean_confidence"]);acc=float(b["observed_accuracy"])
                h+='<p>n='+str(b["n"])+' · încredere '+f'{100*conf:.1f}%'+' · acuratețe '+f'{100*acc:.1f}%'+'</p>'
                for val,color in ((conf,"#416b99"),(acc,"#856023")):
                    h+='<div style="background:#eee;height:12px;margin:3px 0"><div style="height:12px;background:'+color+';width:'+str(100*max(0,min(1,val)))+'%"></div></div>'
        h+='<details><summary>Rezultate detaliate, intervale de încredere, bootstrap și calibrare ROC</summary><pre style="white-space:pre-wrap">'+esc(json.dumps(g,ensure_ascii=False,indent=2,allow_nan=False))+'</pre></details>'
    h+='<p>Fără date: '+esc(", ".join(data["no_data"]) or "—")+'</p><ul>'+''.join('<li>'+esc(x)+'</li>' for x in data["limitations"])+'</ul></section>'
    return h
@app.get("/advanced.json")
def advanced_json():
    if not auth():return "Access denied",403
    try:return Response(json.dumps(advanced(db_rows(),keys),ensure_ascii=False,allow_nan=False),mimetype="application/json",headers={"Content-Disposition":"attachment; filename=NALIA-statistica-avansata.json"})
    except Exception:return "Data unavailable",503
@app.get("/tests.csv")
def advanced_csv():
    if not auth():return "Access denied",403
    try:
        data=advanced(db_rows(),keys);out=io.StringIO(newline="");w=csv.writer(out)
        fields=["method","status","n","statistic","effect","p","p_holm","significant_adjusted","ci95","reason"];w.writerow(["domain","instrument","stimulus_set"]+fields)
        for g in data["groups"]:
            for t in g["tests"]:w.writerow([g["domain"],g["instrument"],g["stimulus_set"]]+[t.get(f) for f in fields])
        return Response("\ufeff"+out.getvalue(),mimetype="text/csv",headers={"Content-Disposition":"attachment; filename=NALIA-teste.csv"})
    except Exception:return "Data unavailable",503
@app.get("/report")
def report():
    if not auth():return "Access denied",403
    try:
        from datetime import datetime,timezone
        rows=db_rows();base=analyze(rows,keys);data=advanced(rows,keys)
        h='<p><a href="/">Centralizator</a> · Imprimare / salvare PDF din browser · <a href="/statistics.json">Date statistice JSON</a> · <a href="/tests.csv">Toate testele CSV</a></p><section><h2>Raport științific intermediar</h2><p>Generat '+esc(datetime.now(timezone.utc).isoformat())+' UTC. Aviz declarat: 6/05.08.2026. Studiu observațional, patru instrumente distincte, rezultate exploratorii.</p>'
        for g in base:
            h+='<h3>'+esc(g["domain"])+' · '+esc(g["instrument"])+' · '+esc(g["stimulus_set"])+' · n='+str(g["n"])+'</h3>'
            if g["scoring_enabled"]:
                h+='<p>Scor: '+esc(json.dumps(g["score"],ensure_ascii=False))+' · KR-20 '+fmt(g["kr20"])+' · Brier '+fmt(g["brier"])+'</p><h4>Distribuția scorurilor</h4>'
                for k,v in g["score_distribution"].items():h+='<div>'+esc(k)+' / 10 · '+str(v)+' <span style="display:inline-block;background:#856023;height:12px;width:'+str(100*v/g["n"])+'%"></span></div>'
            h+='<h4>Rezultate per item</h4><table><tr><th>Item</th><th>Corecte (%)</th><th>Discriminare</th><th>KR-20 fără item</th><th>Încredere</th><th>Timp (s)</th></tr>'
            for i in g["items"]:
                h+='<tr>'+''.join('<td>'+esc(fmt(x))+'</td>' for x in [i["id"],100*i["proportion_correct"] if "proportion_correct" in i else None,i.get("discrimination"),i.get("kr20_without"),i["confidence"]["mean"],i["time_s"]["median"]])+'</tr>'
            h+='</table><details><summary>Statistici descriptive integrale (fără răspunsuri individuale)</summary><pre style="white-space:pre-wrap">'+esc(json.dumps({k:v for k,v in g.items() if k!="sessions"},ensure_ascii=False,indent=2))+'</pre></details>'
        return page(h+'</section>'+advanced_html(data))
    except Exception:return "Data unavailable",503


@app.get("/expert-reviews")
def expert_reviews():
    if not auth():return redirect("/login")
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,received_at,payload FROM nalia_expert.reviews ORDER BY domain,received_at").fetchall()
        body='<p><a href="/">Centralizator</a> · <a class="button" href="/questionnaires">Descarcă chestionarele integrale</a> · <a href="/expert-reviews.json">Export JSON</a> · <a href="/integrity-compliance">Integritate și conformitate</a></p><section><h2>Evaluări retrospective de conținut</h2><p>Rezultate descriptive, fără estimarea acordului inter-evaluator când există un singur specialist per instrument.</p>'
        body+='<p>Evaluări finalizate: '+str(len(rows))+'</p>'
        for domain,code,received,p in rows:
            body+='<h3>'+esc(domain)+' · '+esc(code)+'</h3><p>'+esc(received)+' · '+esc(p.get("instrument"))+'</p><table><tr><th>Item</th><th>Variantă propusă</th><th>Ratinguri</th><th>Justificare</th><th>Sursă</th><th>Observații</th></tr>'
            for r in p["rows"]:
                body+='<tr>'+''.join('<td style="white-space:normal">'+esc(x)+'</td>' for x in (r["id"],r["answer"],r["ratings"],r["why"],r["source"],r["note"]))+'</tr>'
            body+='</table>'
        return page(body+'</section>')
    except Exception:return page('<p>Evaluările specialiștilor nu sunt disponibile.</p>'),503

@app.get("/expert-reviews.json")
def expert_reviews_json():
    if not auth():return redirect("/login")
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,received_at,payload FROM nalia_expert.reviews ORDER BY domain,received_at").fetchall()
        return Response(json.dumps([{"domain":d,"code":code,"received_at":str(t),"payload":p} for d,code,t,p in rows],ensure_ascii=False),mimetype="application/json")
    except Exception:return Response("Unavailable",status=503)


@app.get("/integrity-compliance")
@app.get("/ai-disclosures")
def ai_disclosures():
    if not auth():return redirect("/login?next=integrity")
    body='<p><a href="/">Centralizator</a> · <a href="/expert-reviews">Evaluări specialiști</a> · <a href="/integrity-compliance/disclosures.json">Export confidențial JSON</a></p><section><h2>Integritate și conformitate</h2><p>Registru privat, accesibil exclusiv titularului autorizat NALIA EM prin autentificare cu parolă și cod temporar. Evaluări exploratorii; declarațiile retrospective privind utilizarea AI se păstrează separat, cu data înregistrării și revizia, fără modificarea evaluărilor inițiale.</p><h3>Declarații individuale privind utilizarea AI</h3>'
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,revision,received_at,payload FROM nalia_expert.ai_disclosures ORDER BY domain,revision").fetchall()
    except Exception:return page(body+'<p>Registrul declarațiilor nu este încă activat sau disponibil.</p></section>'),503
    body+='<p>Declarații înregistrate (inclusiv revizii): '+str(len(rows))+' · Evaluatori cu cel puțin o declarație: '+str(len({(d,code) for d,code,_,_,_ in rows}))+'</p>'
    if not rows:body+='<p>Nicio declarație înregistrată. Nu se presupune utilizarea sau neutilizarea AI în absența unei declarații.</p>'
    for d,code,rev,when,p in rows:
        body+='<details><summary>'+esc(d)+' · '+esc(code)+' · revizia '+esc(rev)+' · '+esc(when)+'</summary><pre style="white-space:pre-wrap">'+esc(json.dumps(p,ensure_ascii=False,indent=2))+'</pre></details>'
    return page(body+'</section>')

@app.get("/integrity-compliance/disclosures.json")
@app.get("/ai-disclosures.json")
def ai_disclosures_json():
    if not auth():return "Access denied",403
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,revision,received_at,payload FROM nalia_expert.ai_disclosures ORDER BY domain,revision").fetchall()
        return Response(json.dumps([{"domain":d,"code":code,"revision":rev,"received_at":str(t),"payload":p} for d,code,rev,t,p in rows],ensure_ascii=False),mimetype="application/json",headers={"Content-Disposition":"attachment; filename=NALIA-AI-disclosures.json"})
    except Exception:return Response("Unavailable",status=503)


# Export endpoints use only restricted reader connection and check existing MFA session.
# Limit the memory-intensive PDF renderer to one request at a time.
pdf_lock=threading.Lock()

def questionnaire_links(kind,token,label):
    preview=url_for("questionnaire_preview",kind=kind,token=str(token),as_pdf=False)
    pdf=url_for("questionnaire_preview",kind=kind,token=str(token),as_pdf=True)
    en=' · <a href="'+esc(preview)+'?lang=en">English</a> · <a href="'+esc(pdf)+'?lang=en">PDF EN</a>' if kind in ("participant","blank","expert","expert_blank") else ""
    return '<a href="'+esc(preview)+'">'+esc(label)+'</a> · <a href="'+esc(pdf)+'" aria-label="Descarcă PDF — '+esc(label)+'">Descarcă PDF</a>'+en

def download_links(domain):
    base="/questionnaires/export/"+domain
    en="/questionnaires/en/export/"+domain
    return '<a class="button" href="'+base+'.zip">Arhivă integrală ZIP</a> · <a href="'+base+'.xlsx">Excel</a> · <a href="'+base+'.json">JSON</a><br><a class="button" href="'+en+'.zip">Completed and blank questionnaires + specialist evaluations — English ZIP</a> · <a href="'+en+'.xlsx">Excel EN</a> · <a href="'+en+'.json">JSON EN</a>'
def questionnaire_data():
    with db_connection() as c:
        rows=c.execute("SELECT domain,cohort_id,session_id,source_blob,consent_sha256,payload_digest,received_at,payload FROM nalia_research.response_export ORDER BY domain,received_at,session_id").fetchall()
        experts=c.execute("SELECT domain,code,received_at,payload FROM nalia_expert.reviews ORDER BY domain,received_at").fetchall()
    return rows,experts

@app.get("/questionnaires")
def questionnaire_index():
    if not auth():return redirect("/login")
    from questionnaire_exports import CATALOG,entry_id,current
    try:rows,experts=questionnaire_data()
    except Exception:return page("<p>Datele de cercetare sunt temporar indisponibile.</p>"),503
    body='<p><a href="/">Centralizator</a> · <a href="/expert-reviews">Evaluări specialiști</a></p><section><h2>Chestionare integrale — arhivare privată</h2><p>Descărcați documente PDF individuale cu întrebări, variante, imagini și răspunsuri; arhiva ZIP conține versiunile HTML pentru consultare offline, Excel, JSON, bareme și manifest SHA-256. Imaginile istorice neconfirmate sunt semnalate, nu înlocuite.</p><h3>Toate specializările</h3><p>'+download_links("ALL")+'</p>'
    for d in BANKS:
        sessions=[r for r in rows if r[0]==d]; reviews=[r for r in experts if r[0]==d]
        body+='<h3>'+esc(d)+'</h3><p>'+str(len(sessions))+' sesiuni · '+str(len(reviews))+' evaluări specialiști</p><p>'+download_links(d)+'</p><p>'+questionnaire_links("blank",entry_id(current(d)),"Chestionar necompletat")+'</p><p>'+questionnaire_links("expert_blank",d,"Formular specialist necompletat")+'</p><details><summary>Chestionare completate și versiuni istorice</summary><ul>'
        for i,r in enumerate(sessions,1):
            body+='<li>'+questionnaire_links("participant",r[2],"Sesiunea "+str(i)+" · "+str(r[6]))+'</li>'
        for i,r in enumerate(reviews,1):
            token=__import__('hashlib').sha256((d+'|'+str(r[1])+'|'+str(r[2])).encode()).hexdigest()
            body+='<li>'+questionnaire_links("expert",token,"Evaluarea specialistului "+str(r[1]))+'</li>'
        for bank in CATALOG:
            if bank['domain']==d:body+='<li>'+questionnaire_links("blank",entry_id(bank),"Original "+bank['instrument']+" / "+bank['stimulus']+" · "+bank['commit'][:10])+'</li>'
        body+='</ul></details>'
    return page(body+'</section>')

@app.get("/questionnaires/export/<domain>.zip")
def questionnaire_zip(domain):
    if not auth():return "Access denied",403
    if domain not in (*BANKS,"ALL"):return "Not found",404
    from flask import send_file
    from questionnaire_exports import export_zip
    try:
        # Keep the archive in an unlinked temporary file, not shared or persistent storage.
        rows,experts=questionnaire_data()
        handle=export_zip(rows,experts,domain,keys)
        response=send_file(handle,mimetype="application/zip",as_attachment=True,download_name="NALIA_EM_chestionare_integrale_"+domain+".zip")
        response.call_on_close(handle.close)
        return response
    except Exception:
        return "Export temporar indisponibil. Datele de cercetare nu au fost modificate.",503

@app.get("/questionnaires/export/<domain>.<fmt>")
def questionnaire_structured(domain,fmt):
    if not auth():return "Access denied",403
    if domain not in (*BANKS,"ALL") or fmt not in ("json","xlsx"):return "Not found",404
    from flask import send_file
    from questionnaire_exports import select_domain, raw_dataset, dump, workbook
    try:
        rows,experts=select_domain(*questionnaire_data(),domain)
        data=(dump(raw_dataset(rows,experts)).encode("utf-8") if fmt=="json"
              else workbook(rows,experts,domain,keys))
        mime="application/json" if fmt=="json" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        return send_file(io.BytesIO(data),mimetype=mime,as_attachment=True,download_name="NALIA_EM_"+domain+"."+fmt)
    except Exception:
        return "Export temporar indisponibil. Datele de cercetare nu au fost modificate.",503

@app.get("/questionnaires/en/export/<domain>.<fmt>")
def questionnaire_english_export(domain,fmt):
    if not auth():return "Access denied",403
    if domain not in (*BANKS,"ALL") or fmt not in ("zip","json","xlsx"):return "Not found",404
    from flask import send_file
    from questionnaire_exports import select_domain,dump
    from questionnaire_exports_en import export_zip_en,dataset_en,workbook_en
    try:
        rows,experts=select_domain(*questionnaire_data(),domain)
        name="NALIA_EM_integral_EN_"+domain+"."+fmt
        if fmt=="zip":
            handle=export_zip_en(rows,domain,keys,experts=experts)
            response=send_file(handle,mimetype="application/zip",as_attachment=True,download_name=name)
            response.call_on_close(handle.close)
            return response
        data=dump(dataset_en(rows,keys,experts)).encode("utf-8") if fmt=="json" else workbook_en(rows,keys,experts)
        mime="application/json" if fmt=="json" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        return send_file(io.BytesIO(data),mimetype=mime,as_attachment=True,download_name=name)
    except Exception:return "English export temporarily unavailable. Original research data have not been modified.",503

@app.get("/questionnaires/view/<kind>/<token>",defaults={"as_pdf":False})
@app.get("/questionnaires/pdf/<kind>/<token>",defaults={"as_pdf":True})
def questionnaire_preview(kind,token,as_pdf):
    if not auth():return "Access denied",403
    from questionnaire_exports import CATALOG,entry_id,current,participant_bank,expert_bank,render,Assets,render_pdf
    english=request.args.get("lang")=="en"
    if english:
        if kind not in ("participant","blank","expert","expert_blank"):return "Not found",404
        from questionnaire_exports_en import render_en as render, EnglishAssets as Assets
    if as_pdf and not pdf_lock.acquire(blocking=False):return "O altă descărcare PDF este în curs. Reîncercați.",429
    try:
        assets=Assets()
        if kind=="blank":
            e=next((x for x in CATALOG if entry_id(x)==token),None)
            if not e:return "Not found",404
            content=render(e,kind,assets)
        elif kind=="expert_blank" and token in BANKS:
            content=render(current(token),kind,assets)
        elif kind=="participant":
            rows,_=questionnaire_data()
            match=next((r for r in rows if str(r[2])==token),None)
            if not match:return "Not found",404
            d,cohort,sid,blob,ch,ph,when,p=match
            e,note=participant_bank(d,p,blob,when)
            content=render(e,kind,assets,payload=p,metadata={'domain':d,'Sesiune':sid,'Cohortă':cohort,'Salvare':str(when),'Amprentă sursă':blob,'Amprentă consimțământ':ch,'Amprentă răspunsuri':ph},keys=keys,note=note)
        elif kind=="expert":
            _,experts=questionnaire_data()
            match=next((r for r in experts if __import__('hashlib').sha256((r[0]+'|'+str(r[1])+'|'+str(r[2])).encode()).hexdigest()==token),None)
            if not match:return "Not found",404
            d,code,when,p=match
            e=expert_bank(d,p)
            content=render(e,kind,assets,payload=p,metadata={'domain':d,'Cod specialist':code,'Salvare':str(when)},note='Amprentă bancă verificată.' if e else 'Amprentă bancă neasociată.')
        else:return "Not found",404
        if as_pdf:
            from flask import send_file
            pdf=render_pdf(content,lang="en" if english else "ro")
            return send_file(io.BytesIO(pdf),mimetype="application/pdf",as_attachment=True,
                             download_name="NALIA_EM_"+("EN_" if english else "")+kind+"_"+re.sub(r"[^A-Za-z0-9_-]","_",token)[:90]+".pdf")
        return Response(content,mimetype="text/html")
    except Exception:return "Document temporar indisponibil",503
    finally:
        if as_pdf:pdf_lock.release()

