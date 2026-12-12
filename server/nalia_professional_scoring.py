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
def kr20(matrix):
    n=len(matrix)
    if n<2 or len(matrix[0])<2:return None
    k=len(matrix[0])
    v=statistics.pvariance([sum(r) for r in matrix])
    if not v:return None
    ps=[sum(r[j] for r in matrix)/n for j in range(k)]
    return k/(k-1)*(1-sum(p*(1-p) for p in ps)/v)

def analyze(domain,sessions,key,items):
    ids=[i["id"] for i in items]
    if len(set(ids))!=len(ids) or set(key)!=set(ids) or any(v not in ("A","B","C","D") for v in key.values()):
        raise ValueError("Barem sau identificatori de item incompatibili.")
    matrix=[]; ordered=[]
    for p in sessions:
        records=p["records"]
        by_id={r["item_id"]:r for r in records}
        if len(records)!=len(ids) or set(by_id)!=set(ids):
            raise ValueError("Sesiune incompletă sau item duplicat.")
        row=[by_id[i] for i in ids]
        if any(r["response"] not in ("A","B","C","D") for r in row):
            raise ValueError("Răspuns invalid.")
        for r in row:
            c=r.get("confidence_pct")
            if c is not None and (isinstance(c,bool) or not isinstance(c,(int,float)) or not math.isfinite(c) or not 0<=c<=100):
                raise ValueError("Încredere în afara intervalului 0–100.")
        ordered.append(row)
        matrix.append([int(r["response"]==key[r["item_id"]]) for r in row])
    n=len(matrix); k=len(ids)
    totals=[sum(row) for row in matrix]
    hist={str(j):totals.count(j) for j in range(k+1)}
    item_stats=[]; calibrated=[]
    for j,item_id in enumerate(ids):
        a=[row[j] for row in matrix]; correct=sum(a)
        r=corr(a,[t-x for t,x in zip(totals,a)])
        p=correct/n if n else None
        flags=[]
        if p is None:flags.append("not_estimable")
        else:
            if p<.20:flags.append("low_proportion_correct")
            if p>.90:flags.append("high_proportion_correct")
        if r is None:flags.append("discrimination_not_estimable")
        elif r<0:flags.append("negative_discrimination")
        elif r<.20:flags.append("low_discrimination")
        item_stats.append({"item_id":item_id,"n":n,"correct":correct,"p_correct":p,"wilson_95":wilson(correct,n),"corrected_item_total_r":r,"kr20_if_deleted":kr20([row[:j]+row[j+1:] for row in matrix]),"review_flags":flags})
        for i,row in enumerate(ordered):
            c=row[j].get("confidence_pct")
            if c is not None:calibrated.append(((c/100)-matrix[i][j])**2)
    kr=kr20(matrix)
    sd=statistics.stdev(totals) if n>1 else None
    return {"status":"candidate-demo","domain":domain,"n":n,"score_distribution":hist,"score_mean":statistics.mean(totals) if n else None,"score_sd":sd,"score_median":statistics.median(totals) if n else None,"item_statistics":item_stats,"kr20_exploratory":kr,"brier_descriptive":statistics.mean(calibrated) if calibrated else None,"brier_n_responses":len(calibrated),"psychometric_version":"NALIA-CTT-0.2-demo","score_floor_fraction":hist["0"]/n if n else None,"score_ceiling_fraction":hist[str(k)]/n if n else None,"review_thresholds":{"p_correct_low":.20,"p_correct_high":.90,"corrected_item_total_low":.20},"caution":"Barem candidat; KR-20 descriptiv, fără validare a unidimensionalității. Itemii aparțin unor persoane; intervalele per item nu se combină ca observații independente. Brier presupune că încrederea exprimă probabilitatea de corectitudine. Pragurile sunt semnale exploratorii, nu criterii automate de eliminare sau validare. Nu se calculează teste confirmatorii."}
