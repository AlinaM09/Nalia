"""Candidate receiver for a separate, approved research service. Not deployed.
Do not mount in synthetic staging. No public read or scoring endpoint."""
import hashlib
import hmac
import json
import re
import secrets
from datetime import datetime, timezone

BANKS = {
    "AMG": ("AMG-0.1.1-demo", "AMG-clinical-endocrine-embryology-0.1.1", "f91ae538a270d28b0d2f9aa155aef131f42b5b10"),
    "AML": ("AML-0.2.1-demo", "AML-laboratory-convergence-0.2.2-visual", "225ca9dfe041e70fb843356f5a5be030cd7cf9b8"),
}
def digest(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

def validate_manifest(m):
    # A manifest is a technical gate, not evidence that an approval is genuine.
    if not isinstance(m, dict) or m.get("launch_authorized") is not True:
        raise ValueError("Research launch not authorized")
    for key in ("approval_reference", "consent_version", "operator", "retention_policy", "withdrawal_policy", "hosting_authorization"):
        if not isinstance(m.get(key), str) or not m[key].strip():
            raise ValueError("Missing authorized governance configuration")
    if m.get("bank_blobs") != {d: b[2] for d,b in BANKS.items()}:
        raise ValueError("Bank release mismatch")
    if not isinstance(m.get("consent_sha256"), str) or not re.fullmatch(r"[a-f0-9]{64}", m["consent_sha256"]):
        raise ValueError("Approved consent digest required")
    if m.get("shared_cohort_recruitment_authorized") is not True:
        raise ValueError("Shared-link recruitment not authorized")
    if m.get("consent_version") == "NALIA-DEMO-CONSENT-1.0":
        raise ValueError("Demo consent is not research consent")
    return m

def validate_payload(domain, p, consent_version):
    bank = BANKS.get(domain)
    expected = {"instrument","stimulus_set","session_id","records","consent_given","consent_version","mode"}
    if not bank or not isinstance(p, dict) or set(p) != expected:
        raise ValueError("Invalid payload")
    if p["mode"] != "research" or p["consent_given"] is not True or p["consent_version"] != consent_version or (p["instrument"],p["stimulus_set"]) != bank[:2]:
        raise ValueError("Invalid consent or instrument")
    if not isinstance(p["session_id"], str) or not re.fullmatch(r"[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",p["session_id"]):
        raise ValueError("Invalid session")
    ids = [f"{domain}{i:02}" for i in range(1,11)]
    if not isinstance(p["records"],list) or len(p["records"]) != len(ids):
        raise ValueError("Incomplete session")
    rows = {}
    for r in p["records"]:
        if not isinstance(r,dict) or set(r) != {"item_id","response","confidence_pct","response_ms"}:
            raise ValueError("Invalid item")
        i,c,t = r["item_id"],r["confidence_pct"],r["response_ms"]
        if not isinstance(i,str) or i not in ids or i in rows or r["response"] not in ("A","B","C","D") or (c is not None and (type(c) is not int or not 0 <= c <= 100)) or type(t) is not int or not 0 <= t <= 86400000:
            raise ValueError("Invalid item values")
        rows[i] = r
    return {**p,"records":[rows[i] for i in ids]}

class Receiver:
    """Atomic final submission; a token is scoped to one cohort and one session.
    The separate infrastructure must provide TLS, rate limits, secure researcher
    access, backups, retention and operational oversight before launch."""
    def __init__(self, dsn, manifest):
        self.m = validate_manifest(manifest)
        self.dsn = dsn
    def connect(self):
        import psycopg
        c = psycopg.connect(self.dsn, connect_timeout=5)
        if c.execute("SELECT current_database()").fetchone()[0] != "nalia_research":
            c.close()
            raise RuntimeError("Dedicated research database required")
        return c
    def join(self, domain, capability, consent_version):
        if domain not in BANKS or consent_version != self.m["consent_version"] or not isinstance(capability,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",capability):
            raise ValueError("Invitation unavailable")
        token = secrets.token_urlsafe(32)
        with self.connect() as c:
            row = c.execute("SELECT id,capacity FROM nalia_research.cohorts WHERE domain=%s AND capability_digest=%s AND state='open' AND expires_at>now() FOR UPDATE",(domain,digest(capability))).fetchone()
            if not row:
                raise ValueError("Invitation unavailable")
            cohort,cap = row
            n = c.execute("SELECT count(*) FROM nalia_research.invitations WHERE cohort_id=%s",(cohort,)).fetchone()[0]
            if n >= cap:
                raise ValueError("Cohort capacity reached")
            c.execute("INSERT INTO nalia_research.invitations(cohort_id,token_digest,expires_at,consent_version) VALUES(%s,%s,now()+interval '24 hours',%s)",(cohort,digest(token),consent_version))
        return {"token":token,"consent_version":consent_version}
    def submit(self, domain, token, payload):
        if not isinstance(token,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",token):
            raise ValueError("Invalid invitation")
        p = validate_payload(domain,payload,self.m["consent_version"])
        from psycopg.types.json import Jsonb
        raw = json.dumps(p,sort_keys=True,separators=(",",":"),ensure_ascii=False)
        checksum = digest(raw)
        with self.connect() as c:
            row = c.execute("SELECT i.id,i.cohort_id,i.expires_at,i.consent_version,c.state,c.domain FROM nalia_research.invitations i JOIN nalia_research.cohorts c ON c.id=i.cohort_id WHERE i.token_digest=%s FOR UPDATE OF c,i",(digest(token),)).fetchone()
            if not row or row[5] != domain or row[3] != p["consent_version"]:
                raise ValueError("Invalid invitation")
            iid,cohort,expiry,_,state,_ = row
            old = c.execute("SELECT payload_digest FROM nalia_research.responses WHERE invitation_id=%s",(iid,)).fetchone()
            if old:
                if not hmac.compare_digest(old[0],checksum):
                    raise ValueError("Conflicting retry")
                return {"accepted":True,"duplicate":True}
            if expiry <= datetime.now(timezone.utc) or state != "open":
                raise ValueError("Invitation expired or cohort closed")
            if c.execute("SELECT 1 FROM nalia_research.responses WHERE cohort_id=%s AND session_id=%s",(cohort,p["session_id"])).fetchone():
                raise ValueError("Session already registered")
            c.execute("INSERT INTO nalia_research.responses(invitation_id,cohort_id,session_id,source_blob,consent_sha256,payload_digest,payload) VALUES(%s,%s,%s,%s,%s,%s,%s)",(iid,cohort,p["session_id"],BANKS[domain][2],self.m["consent_sha256"],checksum,Jsonb(p)))
        return {"accepted":True,"duplicate":False}
