"""Independent pre-collection panels, synthetic staging only.
Separate from post-collection aggregate expert ratings. No actual keys approved.
"""
import json, hashlib, secrets, uuid
from psycopg.types.json import Jsonb
from stage import CAT, digest, token_hash, expires
from nalia_expert_adjudication import prepare
FIELDS=("relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4")
TEXT_LIMITS={"justificare":2000,"sursa":1000,"observatii":2000}
class Panels:
    def __init__(self,store):self.store=store
    def create(self,domain,target):
        if domain not in CAT or type(target) is not int or not 1<=target<=20:raise ValueError("Panel invalid")
        p=uuid.uuid4();v=CAT[domain];links=[]
        with self.store.connect() as c:
            c.execute("INSERT INTO nalia_stage.precollection_panels(id,domain,catalog_digest,target) VALUES (%s,%s,%s,%s)",(p,domain,digest(v),target))
            for j in range(1,target+1):
                token=secrets.token_urlsafe(32);code="DEMO-"+str(j)
                c.execute("INSERT INTO nalia_stage.precollection_reviews(panel_id,code,token_digest,expires_at) VALUES (%s,%s,%s,%s)",(p,code,token_hash(token),expires(168)))
                links.append({"code":code,"token":token})
        return {"panel":str(p),"domain":domain,"target":target,"invitations":links}
    def list(self):
        with self.store.connect() as c:
            rows=c.execute("SELECT id,domain,target,created_at,cancelled,report - 'review_evidence' FROM nalia_stage.precollection_panels ORDER BY created_at DESC LIMIT 100").fetchall()
        return [{"panel":str(p),"domain":d,"target":n,"created_at":t.isoformat(),"cancelled":x,"report":r} for p,d,n,t,x,r in rows]
    def detail(self,p):
        with self.store.connect() as c:
            r=c.execute("SELECT report FROM nalia_stage.precollection_panels WHERE id=%s",(p,)).fetchone()
        if not r or r[0] is None:raise ValueError("Report unavailable")
        return r[0]
    def cancel(self,p):
        with self.store.connect() as c:
            if c.execute("UPDATE nalia_stage.precollection_panels SET cancelled=true WHERE id=%s AND cancelled=false AND (report IS NULL OR (report->>'panel_complete')::boolean=false)",(p,)).rowcount!=1:raise ValueError("Panel cannot be cancelled")
    def lookup(self,c,token,lock=False):
        th=token_hash(token)
        row=c.execute("SELECT p.id,p.domain,p.catalog_digest,p.target,p.cancelled,r.code,r.payload,r.expires_at>now() FROM nalia_stage.precollection_reviews r JOIN nalia_stage.precollection_panels p ON p.id=r.panel_id WHERE r.token_digest=%s"+(" FOR UPDATE OF p,r" if lock else ""),(th,)).fetchone()
        if not row or row[4] or not row[7] or row[2]!=digest(CAT[row[1]]):raise ValueError("Invitation unavailable")
        return row
    def profile(self,token):
        with self.store.connect() as c:
            p,d,cd,n,cancelled,code,payload,valid=self.lookup(c,token)
        v=CAT[d]
        return {"domain":d,"instrument":v["instrument"],"source_blob":v["source_blob"],"code":code,"submitted":payload is not None,"mode":"synthetic-only"}
    def submit(self,token,data):
        if set(data)!={"mode","consent_given","records"} or data["mode"]!="demo" or data["consent_given"] is not True:raise ValueError("Synthetic consent required")
        records=data["records"]
        if not isinstance(records,list):raise ValueError("Invalid records")
        with self.store.connect() as c:
            p,d,cd,n,cancelled,code,old,valid=self.lookup(c,token,True)
            v=CAT[d];ids=[i["id"] for i in v["items"]]
            if len(records)!=len(ids):raise ValueError("Incomplete review")
            by_id={}
            for r in records:
                if not isinstance(r,dict) or set(r)!={"item_id",*FIELDS,"raspuns_corect_A_D",*TEXT_LIMITS}:raise ValueError("Invalid fields")
                i=r["item_id"]
                if i not in ids or i in by_id:raise ValueError("Invalid or duplicate item")
                if any(r[f] not in ("1","2","3","4") for f in FIELDS[:3]) or r[FIELDS[3]] not in ("1","2","3","4","NA"):raise ValueError("Invalid rating")
                if r["raspuns_corect_A_D"] not in ("A","B","C","D"):raise ValueError("Invalid answer")
                for f,limit in TEXT_LIMITS.items():
                    if not isinstance(r[f],str) or len(r[f])>limit:raise ValueError("Invalid text")
                if not r["justificare"].strip() or not r["sursa"].strip() or (r[FIELDS[3]]=="NA" and not r["observatii"].strip()):raise ValueError("Missing explanation")
                by_id[i]={**r,"specializare":d,"versiune":v["instrument"],"source_blob":v["source_blob"],"cod_evaluator":code}
            normalized=[by_id[i] for i in ids]
            if old is not None:
                if old!=normalized:raise ValueError("Review already finalized")
                return {"accepted":True,"duplicate":True}
            c.execute("UPDATE nalia_stage.precollection_reviews SET payload=%s,submitted_at=now() WHERE panel_id=%s AND code=%s",(Jsonb(normalized),p,code))
            all_rows=c.execute("SELECT payload FROM nalia_stage.precollection_reviews WHERE panel_id=%s AND payload IS NOT NULL ORDER BY code",(p,)).fetchall()
            count=len(all_rows);rows=[r for (payload,) in all_rows for r in payload]
            report=prepare(rows,d,v["instrument"],v["source_blob"],ids)
            report["completed"]=count;report["expected"]=n;report["panel_complete"]=count==n
            report["calculation_status"]="panel_complete" if count==n else "provisional"
            if count!=n:report["cvi"]["s_cvi_ave"]=None;report["cvi"]["s_cvi_ua"]=None
            report["review_evidence"]=rows
            c.execute("UPDATE nalia_stage.precollection_panels SET report=%s WHERE id=%s",(Jsonb(report),p))
            return {"accepted":True,"duplicate":False}
