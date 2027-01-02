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
    requested=request.args.get("lang")
    if requested in ("ro","en") and request.endpoint in ("index","login_get","report","expert_reviews","ai_disclosures","questionnaire_index"):
        r.set_cookie("nalia-admin-language",requested,max_age=2592000,secure=True,httponly=True,samesite="Strict")
    return r
def esc(x):return html.escape(str(x),quote=True)
def admin_language():
    requested=request.args.get("lang")
    return requested if requested in ("ro","en") else ("en" if request.cookies.get("nalia-admin-language")=="en" else "ro")
def L(ro,en):
    return en if admin_language()=="en" else ro
def language_switch():
    dest=request.path
    extra="&amp;next=integrity" if request.values.get("next")=="integrity" else ""
    return '<nav aria-label="'+L("Limba interfeței","Interface language")+'"><a href="'+esc(dest)+'?lang=ro'+extra+'">Română</a> · <a href="'+esc(dest)+'?lang=en'+extra+'">English</a></nav>'

def fmt(x):return "—" if x is None else f"{x:.2f}" if isinstance(x,float) else str(x)
def page(body,refresh=False):
    return L('<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">','<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">')+('<meta http-equiv="refresh" content="30">' if refresh else '')+L('<title>NALIA EM — Centralizator privat</title><style>body{font:16px/1.5 "Times New Roman",serif;color:#332c29;background:#fcfaf6;max-width:1180px;margin:36px auto;padding:20px}h1,h2,h3{font-family:Georgia,serif;color:#856023}section{background:white;border:1px solid #e4d8c6;margin:20px 0;padding:18px;border-radius:12px;overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:7px;border-bottom:1px solid #e8dfd1;white-space:nowrap}a{color:#76551e}a.button{display:inline-block;background:#856023;color:white;padding:10px 18px;border-radius:6px;text-decoration:none}.muted{color:#6e6458}.grid{display:flex;flex-wrap:wrap;gap:12px}.metric{border:1px solid #e4d8c6;padding:14px;min-width:120px;border-radius:9px}.metric strong{display:block;font-size:26px}details{margin:12px 0}summary{cursor:pointer}form{display:inline}button,input{font:inherit;padding:9px;border-radius:6px;border:1px solid #d6c6b0}button{background:#856023;color:white;cursor:pointer}input{width:min(340px,90%)}</style></head><body><h1>NALIA EM — Centralizator privat</h1>','<title>NALIA EM — Private research dashboard</title><style>body{font:16px/1.5 "Times New Roman",serif;color:#332c29;background:#fcfaf6;max-width:1180px;margin:36px auto;padding:20px}h1,h2,h3{font-family:Georgia,serif;color:#856023}section{background:white;border:1px solid #e4d8c6;margin:20px 0;padding:18px;border-radius:12px;overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:7px;border-bottom:1px solid #e8dfd1;white-space:nowrap}a{color:#76551e}a.button{display:inline-block;background:#856023;color:white;padding:10px 18px;border-radius:6px;text-decoration:none}.muted{color:#6e6458}.grid{display:flex;flex-wrap:wrap;gap:12px}.metric{border:1px solid #e4d8c6;padding:14px;min-width:120px;border-radius:9px}.metric strong{display:block;font-size:26px}details{margin:12px 0}summary{cursor:pointer}form{display:inline}button,input{font:inherit;padding:9px;border-radius:6px;border:1px solid #d6c6b0}button{background:#856023;color:white;cursor:pointer}input{width:min(340px,90%)}</style></head><body><h1>NALIA EM — Private research dashboard</h1>')+language_switch()+body+'</body></html>'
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
    if not ready:return page(L("<p>Acces închis până la configurarea autentificării.</p>","<p>Access is closed until authentication is configured.</p>")),503
    destination='/integrity-compliance' if request.values.get('next')=='integrity' else '/'
    next_field='<input type="hidden" name="next" value="integrity">' if destination=='/integrity-compliance' else ''
    msg=L('<p role="alert">Date de autentificare invalide sau prea multe încercări. Așteaptă un cod nou și încearcă din nou.</p>','<p role="alert">Invalid credentials or too many attempts. Wait for a new code and try again.</p>') if error else ''
    return page(L('<section><h2>Autentificare privată</h2><p>Acces rezervat cercetătorului autorizat. Introdu parola NALIA și codul de 6 cifre din aplicația Authenticator.</p>','<section><h2>Private authentication</h2><p>Access is restricted to the authorised researcher. Enter the NALIA password and the six-digit code from the authenticator app.</p>')+msg+'<form method="post" action="/login">'+next_field+'<input type="hidden" name="csrf" value="'+esc(csrf())+L('"><p><label>Parolă NALIA<br><input name="password" type="password" autocomplete="current-password" maxlength="256" required></label></p><p><label>Cod de securitate<br><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label></p><button>Conectare</button></form></section>','"><p><label>NALIA password<br><input name="password" type="password" autocomplete="current-password" maxlength="256" required></label></p><p><label>Security code<br><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label></p><button>Sign in</button></form></section>'))
@app.get("/login")
def login_get():
    if auth():return redirect("/integrity-compliance" if request.values.get("next")=="integrity" else "/")
    return login_page()
@app.post("/login")
def login_post():
    if not ready:return "Unavailable",503
    if not form_valid():
        print("NALIA_LOGIN_FORM_REJECTED origin_match="+str(request.headers.get("Origin")==origin)+" csrf_present="+str(bool(session.get("csrf"))),flush=True)
        return page(L('<section><h2>Sesiune expirată sau formular invalid</h2><p>Deschide din nou formularul de autentificare pentru a crea o sesiune validă. Parola și cheia Authenticator nu au fost modificate.</p><a class="button" href="/login','<section><h2>Expired session or invalid form</h2><p>Reopen the authentication form to create a valid session. The password and authenticator key have not been changed.</p><a class="button" href="/login')+('?next=integrity' if request.form.get("next")=="integrity" else '')+L('">Reîncearcă autentificarea</a></section>','">Retry authentication</a></section>')),403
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
    except Exception:return page(L("<p>Citirea datelor este temporar indisponibilă.</p>","<p>Reading the data is temporarily unavailable.</p>")),503
    counts={d:sum(g["n"] for g in data if g["domain"]==d) for d in BANKS}
    body='<form method="post" action="/logout"><input type="hidden" name="csrf" value="'+esc(csrf())+L('"><button>Deconectare</button></form><p class="muted">Actualizare automată la 30 secunde cât timp pagina este deschisă. Sesiuni anonime/pseudonime; nu dovedesc persoane distincte.</p><div class="grid">','"><button>Sign out</button></form><p class="muted">Automatic refresh every 30 seconds while the page is open. Anonymous/pseudonymous sessions do not establish distinct individuals.</p><div class="grid">')+''.join(f'<div class="metric">{d}<strong>{n}</strong></div>' for d,n in counts.items())+L(f'<div class="metric">Total<strong>{sum(counts.values())}</strong></div></div><p><a class="button" href="/questionnaires">Descarcă chestionarele integrale</a></p><p><a href="/expert-reviews">Evaluări independente specialiști</a> · <a href="/integrity-compliance">Integritate și conformitate</a> · <a href="/export.csv">Export răspunsuri CSV</a> · <a href="/statistics.json">Export statistic JSON</a> · <a href="/advanced.json">Analize avansate JSON</a> · <a href="/tests.csv">Tabelul tuturor testelor CSV</a> · <a href="/report">Raport științific complet</a></p>',f'<div class="metric">Total<strong>{sum(counts.values())}</strong></div></div><p><a class="button" href="/questionnaires">Download full questionnaires</a></p><p><a href="/expert-reviews">Independent specialist appraisals</a> · <a href="/integrity-compliance">Integrity and compliance</a> · <a href="/export.csv">Export responses CSV</a> · <a href="/statistics.json">Statistical export JSON</a> · <a href="/advanced.json">Advanced analyses JSON</a> · <a href="/tests.csv">All tests CSV</a> · <a href="/report">Full scientific report</a></p>')
    if not keys:body+=L('<section><strong>Barem de scorare neactivat.</strong> Frecvențele, procentele, încrederea și timpii sunt calculați; corectitudinea și psihometria necesită barem aprobat.</section>','<section><strong>Scoring key not enabled.</strong> Frequencies, percentages, confidence and times are calculated; accuracy and psychometrics require an approved answer key.</section>')
    for g in data:
        body+=L(f'<section><h2>{esc(g["domain"])} · {g["n"]} sesiuni</h2><p class="muted">{esc(g["instrument"])} / {esc(g["stimulus_set"])}</p><p>Durata totală mediană: {fmt(g["duration_s"]["median"])} s · Încredere mediană: {fmt(g["confidence"]["median"])}%</p>',f'<section><h2>{esc(g["domain"])} · {g["n"]} sessions</h2><p class="muted">{esc(g["instrument"])} / {esc(g["stimulus_set"])}</p><p>Median total duration: {fmt(g["duration_s"]["median"])} s · Median confidence: {fmt(g["confidence"]["median"])}%</p>')
        if g["scoring_enabled"]:body+=L(f'<p>Scor mediu: {fmt(g["score"]["mean"])} · SD: {fmt(g["score"]["sd"])} · KR-20 exploratoriu: {fmt(g["kr20"])} · Brier: {fmt(g["brier"])}</p>',f'<p>Mean score: {fmt(g["score"]["mean"])} · SD: {fmt(g["score"]["sd"])} · Exploratory KR-20: {fmt(g["kr20"])} · Brier: {fmt(g["brier"])}</p>')
        body+=L('<h3>Frecvențe pe item</h3><table><thead><tr><th>Item</th>','<h3>Item frequencies</h3><table><thead><tr><th>Item</th>')+''.join(f'<th>{x} n (%)</th>' for x in "ABCD")+L('<th>Încredere medie (%)</th><th>Timp median (s)</th>','<th>Mean confidence (%)</th><th>Median time (s)</th>') + (L('<th>Corecte (%)</th><th>Discriminare</th>','<th>Correct (%)</th><th>Discrimination</th>') if g["scoring_enabled"] else "")+'</tr></thead><tbody>'
        for i in g["items"]:
            body+=f'<tr><td>{esc(i["id"])}</td>'+''.join(f'<td>{x["n"]} ({x["pct"]:.1f}%)</td>' for x in i["options"].values())+f'<td>{fmt(i["confidence"]["mean"])}</td><td>{fmt(i["time_s"]["median"])}</td>'+ (f'<td>{i["proportion_correct"]*100:.1f}%</td><td>{fmt(i["discrimination"])}</td>' if g["scoring_enabled"] else "")+'</tr>'
        body+=L('</tbody></table><h3>Răspunsuri individuale</h3><table><thead><tr><th>Sesiune</th><th>Salvare</th>','</tbody></table><h3>Individual responses</h3><table><thead><tr><th>Session</th><th>Recorded at</th>')+''.join(f'<th>{esc(i["id"])}</th>' for i in g["items"])+L('<th>Scor</th><th>Durată (s)</th></tr></thead><tbody>','<th>Score</th><th>Duration (s)</th></tr></thead><tbody>')
        for s in g["sessions"]:
            body+=f'<tr><td>{s["index"]}</td><td>{esc(s["received_at"])}</td>'+''.join(f'<td>{esc(x)}</td>' for x in s["responses"])+f'<td>{fmt(s["score"])}</td><td>{fmt(s["duration_s"])}</td></tr>'
        body+=L('</tbody></table><p class="muted">Rezultate descriptive, separate pe instrument și stimuli. Nu se presupune echivalență între specializări/versiuni. Indicatorii de discriminare și KR-20 nu se estimează sub 10 sesiuni; și peste acest prag rămân exploratorii. IC Wilson per item în exportul JSON.</p></section>','</tbody></table><p class="muted">Descriptive results, separated by instrument and stimuli. Equivalence across disciplines/versions is not assumed. Discrimination and KR-20 are not estimated below 10 sessions and remain exploratory above this threshold. Wilson intervals per item are in the JSON export.</p></section>')
    try:body+=advanced_html(advanced(rows,keys))
    except Exception:body+=L('<section><p>Analizele avansate sunt temporar indisponibile; rezultatele descriptive rămân intacte.</p></section>','<section><p>Advanced analyses are temporarily unavailable; descriptive results remain intact.</p></section>')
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

# Only presentation of computed analysis messages is localized; no stored responses or canonical exports are changed.
COMPUTED_EN = {'calculat': 'calculated', 'în așteptare': 'pending', 'neaplicabil': 'not applicable', 'Statistică nedefinită (varianță nulă sau date insuficiente).': 'Undefined statistic (zero variance or insufficient data).', 'Ipoteze sau date insuficiente.': 'Assumptions not met or insufficient data.', 'EFA tetrachorică / MINRES / oblimin': 'Tetrachoric EFA / MINRES / oblimin', 'Prag conservator configurat: minimum 100 sesiuni și 10 per item în aceeași versiune; lotul actual este limitat la 30.': 'Configured conservative threshold: at least 100 sessions and 10 per item in the same version; the current cohort is limited to 30.', 'Item constant.': 'Constant item.', 'Matricea tetrachorică nu este pozitiv definită; nu se ajustează artificial.': 'The tetrachoric matrix is not positive definite; no artificial adjustment is applied.', 'Numărul exploratoriu de factori nu permite o soluție identificabilă.': 'The exploratory number of factors does not allow an identifiable solution.', 'Kaiser tetrachoric exploratoriu; analiza paralelă phi este verificare de sensibilitate distinctă': 'Exploratory tetrachoric Kaiser criterion; phi parallel analysis is a separate sensitivity check', 'N mic: estimări și intervale imprecise; pragurile tehnice nu garantează putere.': 'Small N: imprecise estimates and intervals; technical thresholds do not guarantee power.', 'Sesiunile nu dovedesc persoane distincte; analize strict exploratorii.': 'Sessions do not establish distinct individuals; strictly exploratory analyses.', 'Scorare și inferență': 'Scoring and inference', 'KR-20 = alfa Cronbach pentru itemi dicotomici; estimările negative sau instabile nu demonstrează fidelitate.': 'KR-20 = Cronbach’s alpha for dichotomous items; negative or unstable estimates do not establish reliability.', 'Sub 10 sesiuni: fidelitatea nu este estimată.': 'Fewer than 10 sessions: reliability is not estimated.', 'Varianța scorului este nulă; fidelitate nedefinită.': 'Zero score variance; reliability is undefined.', 'KR-20 negativ: covarianțe slabe/negative; nu se interpretează drept fidelitate.': 'Negative KR-20: weak/negative covariances; not interpreted as reliability.', 'Estimare redusă; pragul .70 este orientativ, nu criteriu de validare.': 'Low estimate; the .70 threshold is indicative, not a validation criterion.', 'Eșantion redus: estimare potențial instabilă.': 'Small sample: potentially unstable estimate.', 'scor–durată': 'score–duration', 'scor–încredere': 'score–confidence', 'durată–încredere': 'duration–confidence', 'Minimum 10 sesiuni complete și variabilitate.': 'At least 10 complete sessions and variability.', 'Regresie liniară scor ~ durată': 'Linear regression score ~ duration', 'Regresie liniară scor ~ încredere': 'Linear regression score ~ confidence', 't perechi: încredere–acuratețe': 'Paired t-test: confidence–accuracy', 'Wilcoxon perechi: încredere–acuratețe': 'Paired Wilcoxon: confidence–accuracy', 'Minimum 10 sesiuni cu încredere completă și diferențe variabile.': 'At least 10 sessions with complete confidence data and variable differences.', 'Cochran Q: diferențe de dificultate între itemi': 'Cochran Q: differences in item difficulty', 'Toate răspunsurile sunt uniforme intra-sesiune.': 'All responses are uniform within sessions.', 'Friedman: timpi per item': 'Friedman: item-level times', 'Friedman: încredere per item': 'Friedman: item-level confidence', 'Minimum 10 sesiuni complete și variație.': 'At least 10 complete sessions and variation.', 'Bootstrap 10000 replicări': 'Bootstrap 10000 replicates', 'Minimum 10 sesiuni.': 'At least 10 sessions.', 'ROC/AUC descriptiv: încredere vs. corectitudine; itemii nu sunt independenți; nu este validare de predictor clinic.': 'Descriptive ROC/AUC: confidence vs. correctness; items are not independent; this does not validate a clinical predictor.', 'Nu există grupuri independente comparabile în aceeași versiune; specializările au itemi diferiți.': 'There are no comparable independent groups within the same version; the disciplines use different items.', 'CVI / Kappa evaluatori': 'CVI / rater kappa', 'Necesită evaluări independente ale specialiștilor; nu sunt răspunsuri de elevi.': 'Requires independent specialist ratings, not student responses.', 'Necesită model factorial prespecificat, eșantion independent adecvat și motor WLSMV validat; nu se estimează automat pe loturile de 30.': 'Requires a prespecified factor model, adequate independent sample and validated WLSMV engine; not automatically estimated in cohorts of 30.', 'PASS/ADMET/NMPI/genomică': 'PASS/ADMET/NMPI/genomics', 'Necesită structuri moleculare, endpointuri sau date genomice separate; chestionarele nu conțin aceste intrări.': 'Requires molecular structures, endpoints or separate genomic data; the questionnaires do not contain these inputs.', 'Modelul nu a convergent / dependență indisponibilă; fără rezultat artificial.': 'Model did not converge / dependency unavailable; no artificial result.', 'Analize exploratorii, nu confirmatorii; nu se interpretează p-valori intermediare ca finale.': 'Exploratory, not confirmatory analyses; interim p-values are not interpreted as final.', 'Fără combinarea automată a instrumentelor sau versiunilor neechivalate.': 'No automatic pooling of instruments or non-equated versions.', 'Se raportează toate testele, inclusiv rezultatele nesemnificative și cele neaplicabile.': 'All tests are reported, including non-significant and non-applicable results.', 'Sesiunile sunt unități de analiză; nu se poate demonstra unicitatea participanților anonimi.': 'Sessions are units of analysis; unique anonymous participants cannot be established.', 'Pragurile minime tehnice nu garantează putere statistică sau validitate psihometrică.': 'Minimum technical thresholds do not guarantee statistical power or psychometric validity.', 'IC BCa și fallback percentilă sunt exploratorii; intervale nominale, fără ajustarea multiplicitații.': 'BCa CIs and percentile fallback are exploratory; nominal intervals without multiplicity adjustment.', 'Diagnosticele regresiei se raportează separat de familia inferențială Holm.': 'Regression diagnostics are reported separately from the Holm inferential family.', 'Eșantioanele mici și revizuirile instrumentelor limitează generalizarea; nu se îmbină versiunile.': 'Small samples and instrument revisions limit generalizability; versions are not pooled.', 'versiune necunoscută': 'unknown version', 'Versiune/stimul necunoscut: scorarea blocată până la verificarea baremului.': 'Unknown version/stimulus: scoring blocked pending answer-key verification.', 'barem de bază aprobat': 'approved baseline answer key', 'scorare provizorie pe versiune istorică': 'provisional scoring for historical version', 'Identificatori verificați în registrul tehnic; baremul de bază se aplică separat pe versiune. Echivalența semantică și informațională a reviziilor nu este certificată; necesită confirmare documentată.': 'Identifiers verified in the technical register; the baseline answer key is applied separately by version. Semantic and informational equivalence of revisions is not certified; documented confirmation is required.', 'Barem asociat băncii de bază aprobate.': 'Answer key associated with the approved baseline item bank.', 'sesiune': 'session'}
def computed_display(value):
    if admin_language()!="en":return value
    if isinstance(value,str):
        if value in COMPUTED_EN:return COMPUTED_EN[value]
        for prefix in ("Pearson: ","Spearman: "):
            if value.startswith(prefix):return prefix+COMPUTED_EN.get(value[len(prefix):],value[len(prefix):])
        return value
    if isinstance(value,list):return [computed_display(v) for v in value]
    if isinstance(value,dict):return {k:computed_display(v) for k,v in value.items()}
    return value
def advanced_html(data):
    data=computed_display(data)
    h=L('<section><h2>Analize avansate — exploratorii</h2><p>Plan ','<section><h2>Advanced analyses — exploratory</h2><p>Plan ')+esc(data["plan"])+' · Holm global: '+str(data["tests_in_family"])+L(' teste calculabile. Toate rezultatele sunt păstrate, indiferent de semnificație.</p>',' calculable tests. All results are retained regardless of significance.</p>')
    for g in data["groups"]:
        h+='<h3>'+esc(g["domain"])+' · '+esc(g["instrument"])+' · '+esc(g["stimulus_set"])+' · n='+str(g["n"])+L('</h3><table><thead><tr><th>Metodă</th><th>Stare</th><th>Statistică</th><th>Efect</th><th>p brut</th><th>p Holm</th><th>Notă</th></tr></thead><tbody>','</h3><table><thead><tr><th>Method</th><th>Status</th><th>Statistic</th><th>Effect</th><th>Raw p</th><th>p Holm</th><th>Note</th></tr></thead><tbody>')
        for t in g["tests"]:
            h+='<tr>'+''.join('<td>'+esc(f"{t[x]:.6g}" if x in ("p","p_holm") and t.get(x) is not None else fmt(t.get(x)))+'</td>' for x in ["method","status","statistic","effect","p","p_holm","reason"])+'</tr>'
        h+='</tbody></table>'
        audit=g.get("version_audit",{})
        h+=L('<p><strong>Audit barem:</strong> ','<p><strong>Answer-key audit:</strong> ')+esc(audit.get("status","—"))+' — '+esc(audit.get("reason",""))+'</p>'
        for note in g.get("psychometrics",{}).get("warnings",[]):h+='<p class="muted">'+esc(note)+'</p>'
        cal=g.get("calibration")
        if cal:
            h+=L('<h4>Calibrarea încrederii</h4><p>ECE: ','<h4>Confidence calibration</h4><p>ECE: ')+esc(fmt(cal.get("ece_5_bins")))+' · MCE: '+esc(fmt(cal.get("mce_5_bins")))+' · AUC: '+esc(fmt(cal.get("auc_descriptive")))+L(' · IC 95% AUC: ',' · 95% CI for AUC: ')+esc(str((cal.get("auc_bootstrap") or {}).get("ci95")) )+L('</p><p>Albastru = încredere medie; auriu = acuratețe observată. Barele reprezintă proporții 0–100%.</p>','</p><p>Blue = mean confidence; gold = observed accuracy. Bars represent proportions from 0 to 100%.</p>')
            for b in cal.get("bins",[]):
                conf=float(b["mean_confidence"]);acc=float(b["observed_accuracy"])
                h+='<p>n='+str(b["n"])+L(' · încredere ',' · confidence ')+f'{100*conf:.1f}%'+L(' · acuratețe ',' · accuracy ')+f'{100*acc:.1f}%'+'</p>'
                for val,color in ((conf,"#416b99"),(acc,"#856023")):
                    h+='<div style="background:#eee;height:12px;margin:3px 0"><div style="height:12px;background:'+color+';width:'+str(100*max(0,min(1,val)))+'%"></div></div>'
        h+=L('<details><summary>Rezultate detaliate, intervale de încredere, bootstrap și calibrare ROC</summary><pre style="white-space:pre-wrap">','<details><summary>Detailed results, confidence intervals, bootstrap and ROC calibration</summary><pre style="white-space:pre-wrap">')+esc(json.dumps(g,ensure_ascii=False,indent=2,allow_nan=False))+'</pre></details>'
    h+=L('<p>Fără date: ','<p>No data: ')+esc(", ".join(data["no_data"]) or "—")+'</p><ul>'+''.join('<li>'+esc(x)+'</li>' for x in data["limitations"])+'</ul></section>'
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
        h=L('<p><a href="/">Centralizator</a> · Imprimare / salvare PDF din browser · <a href="/statistics.json">Date statistice JSON</a> · <a href="/tests.csv">Toate testele CSV</a></p><section><h2>Raport științific intermediar</h2><p>Generat ','<p><a href="/">Dashboard</a> · Print / save PDF in browser · <a href="/statistics.json">Statistical data JSON</a> · <a href="/tests.csv">All tests CSV</a></p><section><h2>Interim scientific report</h2><p>Generated ')+esc(datetime.now(timezone.utc).isoformat())+L(' UTC. Aviz declarat: 6/05.08.2026. Studiu observațional, patru instrumente distincte, rezultate exploratorii.</p>',' UTC. Declared approval: 6/05.08.2026. Observational study, four distinct instruments, exploratory results.</p>')
        for g in base:
            h+='<h3>'+esc(g["domain"])+' · '+esc(g["instrument"])+' · '+esc(g["stimulus_set"])+' · n='+str(g["n"])+'</h3>'
            if g["scoring_enabled"]:
                h+=L('<p>Scor: ','<p>Score: ')+esc(json.dumps(g["score"],ensure_ascii=False))+' · KR-20 '+fmt(g["kr20"])+' · Brier '+fmt(g["brier"])+L('</p><h4>Distribuția scorurilor</h4>','</p><h4>Score distribution</h4>')
                for k,v in g["score_distribution"].items():h+='<div>'+esc(k)+' / 10 · '+str(v)+' <span style="display:inline-block;background:#856023;height:12px;width:'+str(100*v/g["n"])+'%"></span></div>'
            h+=L('<h4>Rezultate per item</h4><table><tr><th>Item</th><th>Corecte (%)</th><th>Discriminare</th><th>KR-20 fără item</th><th>Încredere</th><th>Timp (s)</th></tr>','<h4>Item-level results</h4><table><tr><th>Item</th><th>Correct (%)</th><th>Discrimination</th><th>KR-20 without item</th><th>Confidence</th><th>Time (s)</th></tr>')
            for i in g["items"]:
                h+='<tr>'+''.join('<td>'+esc(fmt(x))+'</td>' for x in [i["id"],100*i["proportion_correct"] if "proportion_correct" in i else None,i.get("discrimination"),i.get("kr20_without"),i["confidence"]["mean"],i["time_s"]["median"]])+'</tr>'
            h+=L('</table><details><summary>Statistici descriptive integrale (fără răspunsuri individuale)</summary><pre style="white-space:pre-wrap">','</table><details><summary>Complete descriptive statistics (without individual responses)</summary><pre style="white-space:pre-wrap">')+esc(json.dumps(computed_display({k:v for k,v in g.items() if k!="sessions"}),ensure_ascii=False,indent=2))+'</pre></details>'
        return page(h+'</section>'+advanced_html(data))
    except Exception:return "Data unavailable",503


@app.get("/expert-reviews")
def expert_reviews():
    if not auth():return redirect("/login")
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,received_at,payload FROM nalia_expert.reviews ORDER BY domain,received_at").fetchall()
        body=L('<p><a href="/">Centralizator</a> · <a class="button" href="/questionnaires">Descarcă chestionarele integrale</a> · <a href="/expert-reviews.json">Export JSON</a> · <a href="/integrity-compliance">Integritate și conformitate</a></p><section><h2>Evaluări retrospective de conținut</h2><p>Rezultate descriptive, fără estimarea acordului inter-evaluator când există un singur specialist per instrument.</p>','<p><a href="/">Dashboard</a> · <a class="button" href="/questionnaires">Download full questionnaires</a> · <a href="/expert-reviews.json">Export JSON</a> · <a href="/integrity-compliance">Integrity and compliance</a></p><section><h2>Retrospective content appraisals</h2><p>Descriptive results; inter-rater agreement is not estimated when there is one specialist per instrument.</p>')
        body+=L('<p>Evaluări finalizate: ','<p>Completed appraisals: ')+str(len(rows))+'</p>'
        for domain,code,received,p in rows:
            body+='<h3>'+esc(domain)+' · '+esc(code)+'</h3><p>'+esc(received)+' · '+esc(p.get("instrument"))+L('</p><table><tr><th>Item</th><th>Variantă propusă</th><th>Ratinguri</th><th>Justificare</th><th>Sursă</th><th>Observații</th></tr>','</p><table><tr><th>Item</th><th>Proposed answer</th><th>Ratings</th><th>Justification</th><th>Source</th><th>Comments</th></tr>')
            for r in p["rows"]:
                body+='<tr>'+''.join('<td style="white-space:normal">'+esc(x)+'</td>' for x in (r["id"],r["answer"],r["ratings"],r["why"],r["source"],r["note"]))+'</tr>'
            body+='</table>'
        return page(body+'</section>')
    except Exception:return page(L('<p>Evaluările specialiștilor nu sunt disponibile.</p>','<p>Specialist appraisals are unavailable.</p>')),503

@app.get("/expert-reviews.json")
def expert_reviews_json():
    if not auth():return redirect("/login")
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,received_at,payload FROM nalia_expert.reviews ORDER BY domain,received_at").fetchall()
        return Response(json.dumps([{"domain":d,"code":code,"received_at":str(t),"payload":p} for d,code,t,p in rows],ensure_ascii=False),mimetype="application/json")
    except Exception:return Response("Unavailable",status=503)


@app.get("/validation-registry")
def private_validation_registry():
    if not auth():return redirect("/login?next=integrity")
    body=L('<section><h2>Registrul privat de validare</h2><details><summary>📁 Validare în curs</summary><p>Documente înregistrate: 0</p></details><details><summary>📁 Criterii neîndeplinite</summary><p>Documente înregistrate: 0</p></details><p><a href="/integrity-compliance">Înapoi la integritate</a></p></section>','<section><h2>Private validation registry</h2><details><summary>📁 Validation in progress</summary><p>Registered documents: 0</p></details><details><summary>📁 Unmet criteria</summary><p>Registered documents: 0</p></details><p><a href="/integrity-compliance">Back to integrity</a></p></section>')
    return page(body)

@app.get("/integrity-compliance")
@app.get("/ai-disclosures")
def ai_disclosures():
    if not auth():return redirect("/login?next=integrity")
    body=L('<p><a href="/validation-registry">Registrul privat de validare</a></p><p><a href="/">Centralizator</a> · <a href="/expert-reviews">Evaluări specialiști</a> · <a href="/integrity-compliance/disclosures.json">Export confidențial JSON</a></p><section><h2>Integritate și conformitate</h2><p>Registru privat, accesibil exclusiv titularului autorizat NALIA EM prin autentificare cu parolă și cod temporar. Evaluări exploratorii; declarațiile retrospective privind utilizarea AI se păstrează separat, cu data înregistrării și revizia, fără modificarea evaluărilor inițiale.</p><h3>Declarații individuale privind utilizarea AI</h3>','<p><a href="/validation-registry">Private validation registry</a></p><p><a href="/">Dashboard</a> · <a href="/expert-reviews">Specialist appraisals</a> · <a href="/integrity-compliance/disclosures.json">Confidential JSON export</a></p><section><h2>Integrity and compliance</h2><p>Private register, accessible only to the authorised NALIA EM owner using password and one-time code authentication. Exploratory appraisals; retrospective AI-use disclosures are retained separately with their recording date and revision, without changing the original evaluations.</p><h3>Individual AI-use disclosures</h3>')
    try:
        with db_connection() as c:
            rows=c.execute("SELECT domain,code,revision,received_at,payload FROM nalia_expert.ai_disclosures ORDER BY domain,revision").fetchall()
    except Exception:return page(body+L('<p>Registrul declarațiilor nu este încă activat sau disponibil.</p></section>','<p>The disclosure register is not yet enabled or available.</p></section>')),503
    body+=L('<p>Declarații înregistrate (inclusiv revizii): ','<p>Recorded disclosures (including revisions): ')+str(len(rows))+L(' · Evaluatori cu cel puțin o declarație: ',' · Evaluators with at least one disclosure: ')+str(len({(d,code) for d,code,_,_,_ in rows}))+'</p>'
    if not rows:body+=L('<p>Nicio declarație înregistrată. Nu se presupune utilizarea sau neutilizarea AI în absența unei declarații.</p>','<p>No disclosure recorded. AI use or non-use is not inferred in the absence of a disclosure.</p>')
    for d,code,rev,when,p in rows:
        body+='<details><summary>'+esc(d)+' · '+esc(code)+L(' · revizia ',' · revision ')+esc(rev)+' · '+esc(when)+'</summary><pre style="white-space:pre-wrap">'+esc(json.dumps(p,ensure_ascii=False,indent=2))+'</pre></details>'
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
    lang=admin_language()
    other="ro" if lang=="en" else "en"
    alternate=L("English","Original (RO)")
    alternate_pdf=L("PDF EN","PDF RO")
    return ('<a href="'+esc(preview)+'?lang='+lang+'">'+esc(label)+'</a> · <a href="'+esc(pdf)+'?lang='+lang+
            L('" aria-label="Descarcă PDF — ','" aria-label="Download PDF — ')+esc(label)+
            L('">Descarcă PDF</a>','">Download PDF</a>')+
            ' · <a href="'+esc(preview)+'?lang='+other+'">'+alternate+'</a> · <a href="'+esc(pdf)+'?lang='+other+'">'+alternate_pdf+'</a>')

def download_links(domain):
    base="/questionnaires/export/"+domain
    en="/questionnaires/en/export/"+domain
    original='<a class="button" href="'+base+L('.zip">Arhivă integrală ZIP (original RO)</a> · <a href="','.zip">Full original archive ZIP (RO)</a> · <a href="')+base+'.xlsx">Excel RO</a> · <a href="'+base+'.json">JSON RO</a>'
    translated='<a class="button" href="'+en+'.zip">Completed and blank questionnaires + specialist evaluations — English ZIP</a> · <a href="'+en+'.xlsx">Excel EN</a> · <a href="'+en+'.json">JSON EN</a>'
    return L(original+'<br>'+translated,translated+'<br>'+original)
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
    except Exception:return page(L("<p>Datele de cercetare sunt temporar indisponibile.</p>","<p>Research data are temporarily unavailable.</p>")),503
    body=L('<p><a href="/">Centralizator</a> · <a href="/expert-reviews">Evaluări specialiști</a></p><section><h2>Chestionare integrale — arhivare privată</h2><p>Descărcați documente PDF individuale cu întrebări, variante, imagini și răspunsuri; arhiva ZIP conține versiunile HTML pentru consultare offline, Excel, JSON, bareme și manifest SHA-256. Imaginile istorice neconfirmate sunt semnalate, nu înlocuite.</p><h3>Toate specializările</h3><p>','<p><a href="/">Dashboard</a> · <a href="/expert-reviews">Specialist appraisals</a></p><section><h2>Full questionnaires — private archive</h2><p>Download individual PDF documents containing questions, answer options, images and responses; the ZIP archive contains HTML versions for offline reference, Excel, JSON, scoring keys and a SHA-256 manifest. Unverified historical images are flagged rather than replaced.</p><h3>All disciplines</h3><p>')+download_links("ALL")+'</p>'
    for d in BANKS:
        sessions=[r for r in rows if r[0]==d]; reviews=[r for r in experts if r[0]==d]
        body+='<h3>'+esc(d)+'</h3><p>'+str(len(sessions))+L(' sesiuni · ',' sessions · ')+str(len(reviews))+L(' evaluări specialiști</p><p>',' specialist appraisals</p><p>')+download_links(d)+'</p><p>'+questionnaire_links("blank",entry_id(current(d)),L("Chestionar necompletat","Blank questionnaire"))+'</p><p>'+questionnaire_links("expert_blank",d,L("Formular specialist necompletat","Blank specialist form"))+L('</p><details><summary>Chestionare completate și versiuni istorice</summary><ul>','</p><details><summary>Completed questionnaires and historical versions</summary><ul>')
        for i,r in enumerate(sessions,1):
            body+='<li>'+questionnaire_links("participant",r[2],L("Sesiunea ","Session ")+str(i)+" · "+str(r[6]))+'</li>'
        for i,r in enumerate(reviews,1):
            token=__import__('hashlib').sha256((d+'|'+str(r[1])+'|'+str(r[2])).encode()).hexdigest()
            body+='<li>'+questionnaire_links("expert",token,L("Evaluarea specialistului ","Specialist appraisal ")+str(r[1]))+'</li>'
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
        return L("Export temporar indisponibil. Datele de cercetare nu au fost modificate.","Export temporarily unavailable. Research data have not been modified."),503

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
        return L("Export temporar indisponibil. Datele de cercetare nu au fost modificate.","Export temporarily unavailable. Research data have not been modified."),503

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
    english=admin_language()=="en"
    if english:
        if kind not in ("participant","blank","expert","expert_blank"):return "Not found",404
        from questionnaire_exports_en import render_en as render, EnglishAssets as Assets
    if as_pdf and not pdf_lock.acquire(blocking=False):return L("O altă descărcare PDF este în curs. Reîncercați.","Another PDF download is in progress. Please try again."),429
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
    except Exception:return L("Document temporar indisponibil","Document temporarily unavailable"),503
    finally:
        if as_pdf:pdf_lock.release()


