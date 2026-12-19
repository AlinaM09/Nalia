"""Candidate receiver for a separate, approved research service. Not deployed.
Do not mount in synthetic staging. No public read or scoring endpoint."""
import hashlib
import hmac
import json
import re
import secrets
from datetime import datetime, timezone

BANKS = {
    "AMF": ("AMF-0.1-demo", "AMF-pharmacology-0.1", "07f67f3285435fdfb164ce970f916dc6b8175c64"),
    "BFKT": ("BFKT-0.4.1-demo", "BFKT-clinical-common-0.4.1", "6a14c8290a48f2192282fd65c0c92713f8280cb8"),
    "AMG": ("AMG-0.1.1-demo", "AMG-clinical-endocrine-embryology-0.1.1", "f91ae538a270d28b0d2f9aa155aef131f42b5b10"),
    "AML": ("AML-0.2.1-demo", "AML-laboratory-convergence-0.2.2-visual", "225ca9dfe041e70fb843356f5a5be030cd7cf9b8"),
}
AMF_PRIOR_WORDING_REVISION = "AMF-0.1-demo-wording-r1"
AMF_WORDING_REVISION = "AMF-0.1-demo-wording-r2"
AMG_SIXTH_WORDING_REVISION = "AMG-0.1.1-demo-wording-r6"
AMG_WORDING_REVISION = "AMG-0.1.1-demo-wording-r7"
AMG_FIFTH_WORDING_REVISION = "AMG-0.1.1-demo-wording-r5"
AMG_FOURTH_WORDING_REVISION = "AMG-0.1.1-demo-wording-r4"
AMG_THIRD_WORDING_REVISION = "AMG-0.1.1-demo-wording-r3"
AMG_SECOND_WORDING_REVISION = "AMG-0.1.1-demo-wording-r2"
AMG_PRIOR_WORDING_REVISION = "AMG-0.1.1-demo-wording-r1"

def item_ids(domain):
    if domain not in BANKS:
        raise ValueError("Unknown instrument")
    if domain == "BFKT":
        return [f"BFKT{i:02}" for i in range(1,7)] + [f"COM{i:02}" for i in range(7,11)]
    return [f"{domain}{i:02}" for i in range(1,11)]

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
    overrides=m.get("stimulus_overrides",{})
    if not isinstance(overrides,dict) or any(d not in ("AML","BFKT") or v!=BANKS[d][1]+"-r1" for d,v in overrides.items()):
        raise ValueError("Invalid visual release override")
    d=m.get("visual_upgrade_domain")
    if d is not None:
        from visual_upgrade import VERSIONS
        if d not in VERSIONS or not m["consent_version"].endswith(("-visual-20261219-r3","-visual-20261219-r2-r3")):
            raise ValueError("Invalid visual upgrade configuration")
    return m

def validate_payload(domain, p, consent_version, stimulus_override=None):
    bank = BANKS.get(domain)
    expected = {"instrument","stimulus_set","session_id","records","consent_given","consent_version","mode"}
    if not bank or not isinstance(p, dict) or set(p) != expected:
        raise ValueError("Invalid payload")
    if p["mode"] != "research" or p["consent_given"] is not True or p["consent_version"] != consent_version or p["instrument"] not in ({bank[0], AMG_PRIOR_WORDING_REVISION, AMG_SECOND_WORDING_REVISION, AMG_THIRD_WORDING_REVISION, AMG_FOURTH_WORDING_REVISION, AMG_FIFTH_WORDING_REVISION, AMG_SIXTH_WORDING_REVISION, AMG_WORDING_REVISION} if domain == "AMG" else {bank[0], AMF_PRIOR_WORDING_REVISION, AMF_WORDING_REVISION} if domain == "AMF" else {bank[0]}) or p["stimulus_set"] != (stimulus_override or bank[1]):
        raise ValueError("Invalid consent or instrument")
    if not isinstance(p["session_id"], str) or not re.fullmatch(r"[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}",p["session_id"]):
        raise ValueError("Invalid session")
    ids = item_ids(domain)
    if not isinstance(p["records"],list) or len(p["records"]) != len(ids):
        raise ValueError("Incomplete session")
    rows = {}
    for r in p["records"]:
        if not isinstance(r,dict) or set(r) != {"item_id","response","confidence_pct","response_ms"}:
            raise ValueError("Invalid item")
        i,c,t = r["item_id"],r["confidence_pct"],r["response_ms"]
        if not isinstance(i,str) or i not in ids or i in rows or r["response"] not in ("A","B","C","D") or (c is not None and (type(c) is not int or not 0 <= c <= 100)) or type(t) is not int or not 0 <= t <= 86400000:
            raise ValueError("Invalid item values")
        if consent_version.endswith("-r3") and c not in (0,25,50,75,100):
            raise ValueError("Confidence required for the current release")
        rows[i] = r
    return {**p,"records":[rows[i] for i in ids]}

class Receiver:
    """Atomic final submission via restricted SQL functions, never table-owner login."""
    def __init__(self, dsn, manifest, prior_consent_hashes=None):
        self.m = validate_manifest(manifest)
        self.dsn = dsn
        self.consent_hashes = dict(prior_consent_hashes or {})
        if any(not isinstance(v,str) or not 1<=len(v)<=128 or not isinstance(h,str) or not re.fullmatch(r"[a-f0-9]{64}",h) for v,h in self.consent_hashes.items()):
            raise ValueError("Invalid previous consent version")
        self.consent_hashes[self.m["consent_version"]] = self.m["consent_sha256"]
    def connect(self):
        import psycopg
        c = psycopg.connect(self.dsn, connect_timeout=5)
        db,writer,reader,superuser=c.execute("SELECT current_database(),pg_has_role(current_user,'nalia_research_writer','member'),pg_has_role(current_user,'nalia_research_reader','member'),(SELECT rolsuper FROM pg_roles WHERE rolname=current_user)").fetchone()
        if db!="nalia_research" or not writer or reader or superuser:
            c.close()
            raise RuntimeError("Dedicated restricted writer required")
        return c
    def join(self, domain, capability, consent_version):
        if domain not in BANKS or not isinstance(consent_version,str) or consent_version not in self.consent_hashes or not isinstance(capability,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",capability):
            raise ValueError("Invitation unavailable")
        token=secrets.token_urlsafe(32)
        with self.connect() as c:
            ok=c.execute("SELECT nalia_research.issue_invitation(%s,%s,%s,%s)",(domain,digest(capability),digest(token),consent_version)).fetchone()[0]
            if ok is not True:raise ValueError("Invitation unavailable")
        return {"token":token,"consent_version":consent_version}
    def submit(self, domain, token, payload):
        if not isinstance(token,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",token):
            raise ValueError("Invalid invitation")
        version=payload.get("consent_version") if isinstance(payload,dict) else None
        if not isinstance(version,str) or version not in self.consent_hashes:
            raise ValueError("Unknown consent version")
        from visual_upgrade import expected_stimulus
        p=validate_payload(domain,payload,version,expected_stimulus(domain,self.m,version))
        from psycopg.types.json import Jsonb
        checksum=digest(json.dumps(p,sort_keys=True,separators=(",",":"),ensure_ascii=False))
        with self.connect() as c:
            result=c.execute("SELECT nalia_research.save_response(%s,%s,%s,%s,%s,%s,%s)",(domain,digest(token),p["session_id"],BANKS[domain][2],self.consent_hashes[version],checksum,Jsonb(p))).fetchone()[0]
            if result not in ("accepted","duplicate"):raise ValueError("Submission rejected")
        return {"accepted":True,"duplicate":result=="duplicate"}
