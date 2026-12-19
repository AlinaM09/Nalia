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
    r.headers["Referrer-Policy"]="no-referrer"
    r.headers["X-Robots-Tag"]="noindex, nofollow"
    r.headers["Content-Security-Policy"]="default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
    r.headers["Strict-Transport-Security"]="max-age=31536000"
    return r
def esc(x):return html.escape(str(x),quote=True)
def fmt(x):return "—" if x is None else f"{x:.2f}" if isinstance(x,float) else str(x)
def page(body,refresh=False):
    return '<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+('<meta http-equiv="refresh" content="30">' if refresh else '')+'<title>NALIA — Centralizator privat</title><style>body{font:16px/1.5 "Times New Roman",serif;color:#332c29;background:#fcfaf6;max-width:1180px;margin:36px auto;padding:20px}h1,h2,h3{font-family:Georgia,serif;color:#856023}section{background:white;border:1px solid #e4d8c6;margin:20px 0;padding:18px;border-radius:12px;overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:7px;border-bottom:1px solid #e8dfd1;white-space:nowrap}a{color:#76551e}a.button{display:inline-block;background:#856023;color:white;padding:10px 18px;border-radius:6px;text-decoration:none}.muted{color:#6e6458}.grid{display:flex;flex-wrap:wrap;gap:12px}.metric{border:1px solid #e4d8c6;padding:14px;min-width:120px;border-radius:9px}.metric strong{display:block;font-size:26px}details{margin:12px 0}summary{cursor:pointer}form{display:inline}button,input{font:inherit;padding:9px;border-radius:6px;border:1px solid #d6c6b0}button{background:#856023;color:white;cursor:pointer}input{width:min(340px,90%)}</style></head><body><h1>NALIA — Centralizator privat</h1>'+body+'</body></html>'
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
    msg='<p role="alert">Date de autentificare invalide sau prea multe încercări. Așteaptă un cod nou și încearcă din nou.</p>' if error else ''
    return page('<section><h2>Autentificare privată</h2><p>Acces rezervat cercetătorului autorizat. Introdu parola NALIA și codul de 6 cifre din aplicația Authenticator.</p>'+msg+'<form method="post" action="/login"><input type="hidden" name="csrf" value="'+esc(csrf())+'"><p><label>Parolă NALIA<br><input name="password" type="password" autocomplete="current-password" maxlength="256" required></label></p><p><label>Cod de securitate<br><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label></p><button>Conectare</button></form></section>')
@app.get("/login")
def login_get():
    if auth():return redirect("/")
    return login_page()
@app.post("/login")
def login_post():
    if not ready:return "Unavailable",503
    if not form_valid():return "Access denied",403
    if not accept_credentials(request.form.get("password",""),request.form.get("code","")):
        return login_page(True),403
    session.clear()
    session.permanent=True;session.update(authenticated=True,email=email,sub="local-totp")
    return redirect("/")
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
    body='<form method="post" action="/logout"><input type="hidden" name="csrf" value="'+esc(csrf())+'"><button>Deconectare</button></form><p class="muted">Actualizare automată la 30 secunde cât timp pagina este deschisă. Sesiuni anonime/pseudonime; nu dovedesc persoane distincte.</p><div class="grid">'+''.join(f'<div class="metric">{d}<strong>{n}</strong></div>' for d,n in counts.items())+f'<div class="metric">Total<strong>{sum(counts.values())}</strong></div></div><p><a href="/export.csv">Export răspunsuri CSV</a> · <a href="/statistics.json">Export statistic JSON</a></p>'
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
