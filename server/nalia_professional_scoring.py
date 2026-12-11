"""Version-bound candidate scoring, local synthetic demo only.
No answer keys are included in the repository. No claim of validation.
"""
import math, statistics, json
from pathlib import Path
KEY_SCHEMA="NALIA-PROF-KEY-1"
def validate_keys(obj,cat):
    if not isinstance(obj,dict) or set(obj)!={"schema","status","domains"} or obj["schema"]!=KEY_SCHEMA or obj["status"]!="candidate-demo" or not isinstance(obj["domains"],dict) or set(obj["domains"])!=set(cat):
        raise ValueError("Barem candidat incompatibil.")
    for d,entry in obj["domains"].items():
        b=cat[d]
        if not isinstance(entry,dict) or set(entry)!={"instrument","source_blob","answers"} or entry["instrument"]!=b["instrument"] or entry["source_blob"]!=b["source_blob"] or not isinstance(entry["answers"],dict) or set(entry["answers"])!={i["id"] for i in b["items"]} or any(a not in ("A","B","C","D") for a in entry["answers"].values()):
            raise ValueError("Versiune sau item incompatibil: "+d)
    return obj["domains"]
def load_keys(path,cat,root):
    p=Path(path).expanduser().resolve()
    if p.is_relative_to(Path(root).resolve()): raise ValueError("Baremul trebuie păstrat în afara depozitului.")
    if p.stat().st_size>65536: raise ValueError("Fișier prea mare.")
    return validate_keys(json.loads(p.read_text(encoding="utf-8")),cat)
def corr(a,b):
    if len(a)<3 or len(set(a))<2 or len(set(b))<2:return None
    return statistics.correlation(a,b)
def wilson(k,n):
    if not n:return None
    z=1.959963984540054
    p=k/n; den=1+z*z/n
    center=(p+z*z/(2*n))/den
    half=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den
    return [max(0,center-half),min(1,center+half)]
def analyze(domain,sessions,key,items):
    ids=[i["id"] for i in items]
    matrix=[[int(r["response"]==key[r["item_id"]]) for r in p["records"]] for p in sessions]
    n=len(matrix)
    totals=[sum(row) for row in matrix]
    hist={str(k):totals.count(k) for k in range(len(ids)+1)}
    item_stats=[]
    calibrated=[]
    for j,item_id in enumerate(ids):
        a=[row[j] for row in matrix]; k=sum(a)
        item_stats.append({"item_id":item_id,"n":n,"correct":k,"p_correct":k/n if n else None,"wilson_95":wilson(k,n),"corrected_item_total_r":corr(a,[t-x for t,x in zip(totals,a)])})
        for i,p in enumerate(sessions):
            c=p["records"][j]["confidence_pct"]
            if c is not None:calibrated.append(((c/100)-matrix[i][j])**2)
    k=len(ids); v=statistics.pvariance(totals) if n>1 else 0
    kr=k/(k-1)*(1-sum((sum(row[j] for row in matrix)/n)*(1-sum(row[j] for row in matrix)/n) for j in range(k))/v) if n>1 and v>0 and k>1 else None
    return {"status":"candidate-demo","domain":domain,"n":n,"score_distribution":hist,"score_mean":statistics.mean(totals) if n else None,"score_sd":statistics.stdev(totals) if n>1 else None,"score_median":statistics.median(totals) if n else None,"item_statistics":item_stats,"kr20_exploratory":kr,"brier_descriptive":statistics.mean(calibrated) if calibrated else None,"brier_n_responses":len(calibrated),"caution":"Barem candidat; KR-20 descriptiv, fără validare a unidimensionalității. Itemii aparțin unor persoane; intervalele per item nu se combină ca observații independente. Brier presupune că încrederea exprimă probabilitatea de corectitudine. Nu se calculează teste confirmatorii."}
