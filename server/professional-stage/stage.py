"""Provider-neutral PostgreSQL staging service core, synthetic data only.
No HTTP listener, no real-data mode, no embedded credentials.
Calls must come from a separately authorized application boundary.
"""
import hashlib, importlib.util, json, re, secrets, sys, uuid
from datetime import datetime, timezone, timedelta
from pathlib import Path
import psycopg
from psycopg.types.json import Jsonb
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"server"))
spec=importlib.util.spec_from_file_location("professional_demo_core",ROOT/"server/nalia-professional-demo.py")
demo=importlib.util.module_from_spec(spec);spec.loader.exec_module(demo)
CAT=demo.CAT
from nalia_professional_scoring import analyze as analyze_scores
def digest(value):
    return hashlib.sha256(demo.canon(value).encode("utf-8")).hexdigest()
def token_hash(token):
    if not isinstance(token,str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}",token):raise ValueError("Invalid credential")
    return hashlib.sha256(token.encode("ascii")).hexdigest()
def expires(hours):
    if type(hours) is not int or not 1<=hours<=168:raise ValueError("Invalid validity period")
    return datetime.now(timezone.utc)+timedelta(hours=hours)
def audit(c,cohort,event):
    c.execute("INSERT INTO nalia_stage.audit(cohort_id,event) VALUES (%s,%s)",(cohort,event))
EXPERT_CRITERIA=("agreement","scientific_accuracy","visual_relevance")
def rating_value(v):
    return type(v) is int and 1<=v<=5 or v=="NE"
def rating_summary(vals):
    numeric=[v for v in vals if type(v) is int]
    summary=demo.describe(numeric)
    return {"counts":{str(v):vals.count(v) for v in [1,2,3,4,5,"NE"]},"n_evaluable":len(numeric),"median":summary["median"],"q1":summary["q1"],"q3":summary["q3"],"iqr":summary["q3"]-summary["q1"] if numeric else None,"favorable_pct":100*sum(v>=4 for v in numeric)/len(numeric) if numeric else None}
def restricted_profile(profile,minimum_n=10,minimum_cell=5):
    """Conservative staging example, not an approved anonymization guarantee.
    Withhold whole item distributions if any nonzero cell is too small.
    Do not release timing/confidence summaries or participant-level data.
    """
    if type(minimum_n) is not int or type(minimum_cell) is not int or minimum_n<10 or minimum_cell<5 or profile["n"]<minimum_n:
        raise ValueError("Release requires an adequate lot and approved rule")
    items=[]
    for i in profile["items"]:
        row={k:i[k] for k in ("id","title","context","question","options","visuals","extra") if k in i}
        suppressed=any(0<x<minimum_cell for x in i["counts"].values())
        row.update({"n":profile["n"],"suppressed":suppressed,"counts":None if suppressed else i["counts"],"percentages":None if suppressed else i["percentages"],"modal":[] if suppressed else i["modal"]})
        items.append(row)
    if all(i["suppressed"] for i in items):raise ValueError("All item distributions suppressed")
    return {"domain":profile["domain"],"instrument":profile["instrument"],"source_blob":profile["source_blob"],"n":profile["n"],"items":items,"blocks":profile["blocks"],"rule":{"minimum_n":minimum_n,"minimum_cell":minimum_cell,"suppress_entire_item":True}}
class Stage:
    def __init__(self,dsn,keys=None):
        self.dsn=dsn
        self.keys=keys
        self.key_digest=digest(keys) if keys else None
    def connect(self):
        return psycopg.connect(self.dsn,connect_timeout=5)
    def cohort(self,c,cid,lock=False):
        row=c.execute("SELECT domain,instrument,catalog_digest,phase FROM nalia_stage.cohorts WHERE id=%s"+(" FOR UPDATE" if lock else ""),(cid,)).fetchone()
        if not row:raise ValueError("Unknown cohort")
        d,instrument,cd,phase=row
        if instrument!=CAT[d]["instrument"] or cd!=digest(CAT[d]):raise ValueError("Catalog changed; use original frozen release")
        return d,phase
    def list_cohorts(self):
        with self.connect() as c:
            rows=c.execute("SELECT id,domain,phase,created_at FROM nalia_stage.cohorts ORDER BY domain,created_at DESC,id").fetchall()
            return [{"cohort":str(i),"domain":d,"phase":p,"created_at":t.isoformat()} for i,d,p,t in rows]

    def stable_cohort(self,role,domain):
        if role not in ("participant","expert") or domain not in CAT:raise ValueError("Invalid access route")
        with self.connect() as c:
            row=c.execute("SELECT cohort_id FROM nalia_stage.access_routes WHERE role=%s AND domain=%s",(role,domain)).fetchone()
            if row:
                cid=row[0]
                d,phase=self.cohort(c,cid)
                if d!=domain or (role=="participant" and phase!="open") or (role=="expert" and (phase!="closed" or not c.execute("SELECT 1 FROM nalia_stage.snapshots s JOIN nalia_stage.releases r ON r.snapshot_id=s.id WHERE s.cohort_id=%s",(cid,)).fetchone())):raise ValueError("Access route inactive")
                return cid
            # A unique eligible existing lot is safe; never guess between several lots.
            if role=="participant":
                rows=c.execute("SELECT id FROM nalia_stage.cohorts WHERE domain=%s AND phase='open' LIMIT 2",(domain,)).fetchall()
            else:
                rows=c.execute("SELECT c.id FROM nalia_stage.cohorts c JOIN nalia_stage.snapshots s ON s.cohort_id=c.id JOIN nalia_stage.releases r ON r.snapshot_id=s.id WHERE c.domain=%s AND c.phase='closed' LIMIT 2",(domain,)).fetchall()
            if len(rows)!=1:raise ValueError("Select an eligible lot in the researcher portal")
            self.cohort(c,rows[0][0])
            return rows[0][0]
    def bind_access(self,role,cid):
        if role not in ("participant","expert"):raise ValueError("Invalid access role")
        with self.connect() as c:
            domain,phase=self.cohort(c,cid,True)
            if role=="participant" and phase!="open":raise ValueError("Open lot required")
            if role=="expert" and (phase!="closed" or not c.execute("SELECT 1 FROM nalia_stage.snapshots s JOIN nalia_stage.releases r ON r.snapshot_id=s.id WHERE s.cohort_id=%s",(cid,)).fetchone()):raise ValueError("Authorized release required")
            c.execute("INSERT INTO nalia_stage.access_routes(role,domain,cohort_id) VALUES (%s,%s,%s) ON CONFLICT(role,domain) DO UPDATE SET cohort_id=EXCLUDED.cohort_id",(role,domain,cid))
            return domain
    def auto_expert(self,domain):
        cid=self.stable_cohort("expert",domain)
        token=secrets.token_urlsafe(32)
        with self.connect() as c:
            d,phase=self.cohort(c,cid,True)
            if d!=domain or phase!="closed":raise ValueError("Access inactive")
            row=c.execute("SELECT s.id FROM nalia_stage.snapshots s JOIN nalia_stage.releases r ON r.snapshot_id=s.id WHERE s.cohort_id=%s",(cid,)).fetchone()
            if not row:raise ValueError("Release required")
            if c.execute("SELECT count(*) FROM nalia_stage.expert_assignments WHERE snapshot_id=%s",(row[0],)).fetchone()[0]>=200:raise ValueError("Synthetic assignment limit reached")
            aid=uuid.uuid4()
            code="DEMO-"+secrets.token_hex(10).upper()
            c.execute("INSERT INTO nalia_stage.expert_assignments(id,snapshot_id,evaluator_code,token_digest,expires_at) VALUES (%s,%s,%s,%s,%s)",(aid,row[0],code,token_hash(token),expires(24)))
            audit(c,cid,"assign")
        return aid,token
    def create(self,domain):
        if domain not in CAT:raise ValueError("Unknown domain")
        cid=uuid.uuid4()
        with self.connect() as c:
            c.execute("INSERT INTO nalia_stage.cohorts(id,domain,instrument,catalog_digest) VALUES (%s,%s,%s,%s)",(cid,domain,CAT[domain]["instrument"],digest(CAT[domain])))
            audit(c,cid,"create")
        return cid
    def issue(self,cid,hours=24):
        token=secrets.token_urlsafe(32)
        with self.connect() as c:
            _,phase=self.cohort(c,cid,True)
            if phase=="closed":raise ValueError("Closed cohort")
            iid=uuid.uuid4()
            c.execute("INSERT INTO nalia_stage.invitations(id,cohort_id,token_digest,expires_at) VALUES (%s,%s,%s,%s)",(iid,cid,token_hash(token),expires(hours)))
            audit(c,cid,"invite")
        return iid,token
    def auto_invite(self,cid,domain):
        """One synthetic session per automatically issued credential.
        Cap invitation issuance in each lot, including abandoned attempts.
        """
        token=secrets.token_urlsafe(32)
        with self.connect() as c:
            d,phase=self.cohort(c,cid,True)
            if d!=domain or phase!="open":raise ValueError("Lot indisponibil")
            n=c.execute("SELECT count(*) FROM nalia_stage.invitations WHERE cohort_id=%s",(cid,)).fetchone()[0]
            if n>=200:raise ValueError("Limita demonstrativă de invitații a fost atinsă")
            iid=uuid.uuid4()
            c.execute("INSERT INTO nalia_stage.invitations(id,cohort_id,token_digest,expires_at) VALUES (%s,%s,%s,%s)",(iid,cid,token_hash(token),expires(24)))
            audit(c,cid,"invite")
        return iid,token
    def share_domain(self,cid):
        with self.connect() as c:
            d,phase=self.cohort(c,cid)
            if phase=="closed":raise ValueError("Lot închis")
            return d
    def revoke(self,cid,iid):
        with self.connect() as c:
            _,phase=self.cohort(c,cid,True)
            if phase=="closed":raise ValueError("Closed cohort")
            r=c.execute("UPDATE nalia_stage.invitations SET revoked_at=now() WHERE id=%s AND cohort_id=%s AND revoked_at IS NULL AND consumed_at IS NULL",(iid,cid))
            if r.rowcount!=1:raise ValueError("Invitation not revocable")
            audit(c,cid,"revoke")
    def submit(self,cid,token,payload):
        th=token_hash(token)
        with self.connect() as c:
            d,phase=self.cohort(c,cid,True)
            p=demo.validate_session(d,payload)
            pd=digest(p)
            inv=c.execute("SELECT id,revoked_at,consumed_at,expires_at>now() FROM nalia_stage.invitations WHERE cohort_id=%s AND token_digest=%s FOR UPDATE",(cid,th)).fetchone()
            if not inv or inv[1] or not inv[3]:raise ValueError("Invitation unavailable")
            iid,_,consumed,_=inv
            if consumed:
                old=c.execute("SELECT submission_digest FROM nalia_stage.responses WHERE invitation_id=%s",(iid,)).fetchone()
                if old and old[0]==pd:return {"accepted":True,"duplicate":True}
                raise ValueError("Invitation already consumed")
            if phase!="open":raise ValueError("Collection not open")
            # Session ID belongs only to the client payload; never expose it to evaluators.
            if c.execute("SELECT 1 FROM nalia_stage.responses WHERE cohort_id=%s AND payload->>\'session_id\'=%s",(cid,p["session_id"])).fetchone():raise ValueError("Session already registered")
            c.execute("INSERT INTO nalia_stage.responses(invitation_id,cohort_id,submission_digest,payload) VALUES (%s,%s,%s,%s)",(iid,cid,pd,Jsonb(p)))
            c.execute("UPDATE nalia_stage.invitations SET consumed_at=now() WHERE id=%s",(iid,))
            return {"accepted":True,"duplicate":False}
    def withdraw(self,cid,token):
        with self.connect() as c:
            _,phase=self.cohort(c,cid,True)
            if phase=="closed":raise ValueError("Closed cohort; apply approved withdrawal policy separately")
            inv=c.execute("SELECT id FROM nalia_stage.invitations WHERE cohort_id=%s AND token_digest=%s AND revoked_at IS NULL AND expires_at>now() FOR UPDATE",(cid,token_hash(token))).fetchone()
            if not inv:raise ValueError("Invitation unavailable")
            c.execute("DELETE FROM nalia_stage.responses WHERE invitation_id=%s",(inv[0],))
            c.execute("UPDATE nalia_stage.invitations SET revoked_at=now() WHERE id=%s",(inv[0],))
            audit(c,cid,"withdraw")
    def profile(self,c,cid,domain):
        return demo.aggregate(domain,[p[0] for p in c.execute("SELECT payload FROM nalia_stage.responses WHERE cohort_id=%s ORDER BY invitation_id",(cid,))])
    def control(self,cid,phase):
        if phase not in ("open","paused","closed"):raise ValueError("Invalid phase")
        with self.connect() as c:
            d,current=self.cohort(c,cid,True)
            if current=="closed":raise ValueError("Closed cohort is immutable")
            snap=None
            if phase=="closed":
                p=self.profile(c,cid,d)
                if not p["n"]:raise ValueError("Empty cohort")
                p["candidate_scoring"]=self.scoring(c,cid,d)
                snap=uuid.uuid4()
                c.execute("INSERT INTO nalia_stage.snapshots(id,cohort_id,profile,digest) VALUES (%s,%s,%s,%s)",(snap,cid,Jsonb(p),digest(p)))
            c.execute("UPDATE nalia_stage.cohorts SET phase=%s,closed_at=CASE WHEN %s='closed' THEN now() ELSE NULL END WHERE id=%s",(phase,phase,cid))
            audit(c,cid,phase)
            return snap
    def scoring(self,c,cid,d):
        if not self.keys:
            return {"status":"unavailable","reason":"Barem candidat privat neconfigurat."}
        sessions=[r[0] for r in c.execute("SELECT payload FROM nalia_stage.responses WHERE cohort_id=%s ORDER BY invitation_id",(cid,))]
        out=analyze_scores(d,sessions,self.keys[d]["answers"],CAT[d]["items"])
        out["key_digest"]=self.key_digest
        return out
    def psychometric_matrix(self,cid,domain):
        """Read only a closed synthetic cohort with its original scoring key."""
        with self.connect() as c:
            d,phase=self.cohort(c,cid)
            if d!=domain or phase!="closed" or not self.keys:
                raise ValueError("Closed matching cohort and original private key required")
            frozen=c.execute("SELECT id,profile,digest FROM nalia_stage.snapshots WHERE cohort_id=%s",(cid,)).fetchone()
            if not frozen or digest(frozen[1])!=frozen[2]:
                raise ValueError("Snapshot unavailable or invalid")
            sc=frozen[1].get("candidate_scoring",{})
            if sc.get("status")!="candidate-demo" or sc.get("key_digest")!=self.key_digest:
                raise ValueError("Frozen scoring key unavailable or changed")
            ids=[i["id"] for i in CAT[d]["items"]]
            keys=self.keys[d]["answers"]
            sessions=[r[0] for r in c.execute("SELECT payload FROM nalia_stage.responses WHERE cohort_id=%s ORDER BY invitation_id",(cid,))]
            if len(sessions)!=sc["n"] or len(sessions)!=frozen[1]["n"]:
                raise ValueError("Snapshot count mismatch")
            matrix=[]
            for session in sessions:
                answers={r["item_id"]:r["response"] for r in session["records"]}
                if set(answers)!=set(ids) or len(session["records"])!=len(ids):raise ValueError("Invalid frozen session")
                matrix.append([int(answers[i]==keys[i]) for i in ids])
            return ids,matrix,{"cohort":str(cid),"snapshot":str(frozen[0]),"snapshot_digest":frozen[2],"key_digest":self.key_digest}
    def view_admin(self,cid):
        with self.connect() as c:
            d,phase=self.cohort(c,cid,True)
            r=c.execute("SELECT id,profile,digest FROM nalia_stage.snapshots WHERE cohort_id=%s",(cid,)).fetchone()
            result={"phase":phase,"profile":r[1] if r else self.profile(c,cid,d),"snapshot":str(r[0]) if r else None,"digest":r[2] if r else None,"expert_n":0,"agreement":[],"visual_assessment":[],"expert_notes":[]}
            result["candidate_scoring"]=r[1].get("candidate_scoring",{"status":"unavailable","reason":"Lot arhivat fără punctare."}) if r else self.scoring(c,cid,d)
            result["profile"].pop("candidate_scoring",None)
            if r:
                ratings=[x[0]["ratings"] for x in c.execute("SELECT payload FROM nalia_stage.ratings WHERE snapshot_id=%s",(r[0],))]
                result["expert_n"]=len(ratings)
                for b in result["profile"]["blocks"]:
                    values=[a[b["id"]] for a in ratings]
                    vals=[v["agreement"] if isinstance(v,dict) else v for v in values]
                    result["agreement"].append({"block":b["id"],**rating_summary(vals)})
                    for criterion in EXPERT_CRITERIA[1:]:
                        vals=[v[criterion] for v in values if isinstance(v,dict)]
                        result["visual_assessment"].append({"block":b["id"],"criterion":criterion,"n_reported":len(vals),"n_missing":len(values)-len(vals),**rating_summary(vals)})
                    result["expert_notes"].extend({"block":b["id"],"note":v["notes"]} for v in values if isinstance(v,dict) and v["notes"])
            return result
    def release(self,cid,minimum_n=10,minimum_cell=5):
        with self.connect() as c:
            _,phase=self.cohort(c,cid,True)
            if phase!="closed":raise ValueError("Close first")
            snap,p=c.execute("SELECT id,profile FROM nalia_stage.snapshots WHERE cohort_id=%s",(cid,)).fetchone()
            if c.execute("SELECT 1 FROM nalia_stage.releases WHERE snapshot_id=%s",(snap,)).fetchone():raise ValueError("Release already fixed")
            profile=restricted_profile(p,minimum_n,minimum_cell)
            c.execute("INSERT INTO nalia_stage.releases(snapshot_id,profile,digest,rule) VALUES (%s,%s,%s,%s)",(snap,Jsonb(profile),digest(profile),demo.canon(profile["rule"])))
            audit(c,cid,"release")
            return snap
    def assign(self,cid,code,hours=24):
        if not isinstance(code,str) or not re.fullmatch(r"DEMO-[A-Z0-9-]{1,24}",code):raise ValueError("Only test codes")
        token=secrets.token_urlsafe(32)
        with self.connect() as c:
            _,phase=self.cohort(c,cid,True)
            row=c.execute("SELECT s.id FROM nalia_stage.snapshots s JOIN nalia_stage.releases r ON r.snapshot_id=s.id WHERE s.cohort_id=%s",(cid,)).fetchone()
            if phase!="closed" or not row:raise ValueError("Release required")
            aid=uuid.uuid4()
            c.execute("INSERT INTO nalia_stage.expert_assignments(id,snapshot_id,evaluator_code,token_digest,expires_at) VALUES (%s,%s,%s,%s,%s)",(aid,row[0],code,token_hash(token),expires(hours)))
            audit(c,cid,"assign")
        return aid,token
    def revoke_expert(self,cid,aid):
        with self.connect() as c:
            self.cohort(c,cid,True)
            r=c.execute("UPDATE nalia_stage.expert_assignments a SET revoked_at=now() FROM nalia_stage.snapshots s WHERE a.snapshot_id=s.id AND s.cohort_id=%s AND a.id=%s AND a.revoked_at IS NULL",(cid,aid))
            if r.rowcount!=1:raise ValueError("Assignment unavailable")
            audit(c,cid,"revoke_expert")
    def expert(self,c,token,lock=False):
        row=c.execute("SELECT a.id,a.snapshot_id,r.profile,r.digest FROM nalia_stage.expert_assignments a JOIN nalia_stage.releases r ON r.snapshot_id=a.snapshot_id WHERE a.token_digest=%s AND a.revoked_at IS NULL AND a.expires_at>now()"+(" FOR UPDATE OF a" if lock else ""),(token_hash(token),)).fetchone()
        if not row:raise ValueError("Assignment unavailable")
        return row
    def view_expert(self,token):
        with self.connect() as c:
            _,snap,p,d=self.expert(c,token)
            return {"snapshot":str(snap),"profile":p,"digest":d}
    def rate(self,token,payload):
        with self.connect() as c:
            aid,snap,p,_=self.expert(c,token,True)
            if not isinstance(payload,dict) or set(payload)!={"snapshot","ratings","consent_given","mode"} or payload["mode"]!="demo" or payload["consent_given"] is not True or payload["snapshot"]!=str(snap):raise ValueError("Invalid evaluation")
            r=payload["ratings"]
            if not isinstance(r,dict) or set(r)!={b["id"] for b in p["blocks"]}:raise ValueError("Invalid ratings")
            extended=all(isinstance(v,dict) for v in r.values())
            if extended:
                for v in r.values():
                    if set(v)!=set(EXPERT_CRITERIA)|{"notes"} or not all(rating_value(v[k]) for k in EXPERT_CRITERIA) or not isinstance(v["notes"],str) or len(v["notes"])>500 or "\x00" in v["notes"]:raise ValueError("Invalid extended ratings")
            elif not all(rating_value(v) for v in r.values()):raise ValueError("Invalid legacy ratings")
            suppressed={i["id"] for i in p["items"] if i["suppressed"]}
            if any(set(b["items"]) & suppressed and (r[b["id"]]["agreement"] if extended else r[b["id"]])!="NE" for b in p["blocks"]):raise ValueError("Withheld blocks must be NE")
            pd=digest(payload)
            old=c.execute("SELECT submission_digest FROM nalia_stage.ratings WHERE assignment_id=%s",(aid,)).fetchone()
            if old:
                if old[0]==pd:return {"accepted":True,"duplicate":True}
                raise ValueError("Already rated")
            c.execute("INSERT INTO nalia_stage.ratings(assignment_id,snapshot_id,payload,submission_digest) VALUES (%s,%s,%s,%s)",(aid,snap,Jsonb(payload),pd))
            return {"accepted":True,"duplicate":False}
