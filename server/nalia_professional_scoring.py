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

def bootstrap_precision(matrix, replicates=2000, seed=20261212):
    """Participant-row percentile bootstrap; requires independent sampling units.
    Intended for frozen synthetic or authorized research exports, not live polling."""
    import random
    if isinstance(replicates,bool) or not isinstance(replicates,int) or not 1<=replicates<=10000:
        raise ValueError("Număr de replicări incompatibil.")
    n=len(matrix)
    k=len(matrix[0]) if n else 0
    if any(len(r)!=k or any(x not in (0,1) for x in r) for r in matrix):
        raise ValueError("Matrice de scoruri binare incompatibilă.")
    if n>10000 or k>100:
        raise ValueError("Matrice prea mare pentru acest algoritm local.")
    def interval(values):
        values.sort()
        valid=len(values)
        ci=None
        if n>=3 and valid>=math.ceil(.95*replicates):
            def quantile(p):
                pos=(valid-1)*p; i=int(pos)
                return values[i]+(pos-i)*(values[min(i+1,valid-1)]-values[i])
            ci=[quantile(.025),quantile(.975)]
        return {"valid_replicates":valid,"invalid_replicates":replicates-valid,"ci95":ci}
    rng=random.Random(seed)
    alphas=[]; correlations=[[] for _ in range(k)]
    if n>=3 and k>=2:
        for _ in range(replicates):
            rows=[matrix[rng.randrange(n)] for _ in range(n)]
            a=kr20(rows)
            if a is not None and math.isfinite(a):alphas.append(a)
            totals=[sum(row) for row in rows]
            for j in range(k):
                x=[row[j] for row in rows]
                r=corr(x,[t-v for t,v in zip(totals,x)])
                if r is not None and math.isfinite(r):correlations[j].append(r)
    return {"method":"participant_percentile","seed":seed,"replicates":replicates,"n":n,"minimum_valid_fraction":.95,"kr20":interval(alphas),"corrected_item_total":[interval(v) for v in correlations],"caution":"Unități independente; nu utilizați pentru clase/centre dependente fără resampling pe clustere. IC absent dacă n < 3 sau sub 95% replicări valide. Eșantioanele mici pot produce intervale instabile."}

def structure_readiness(matrix):
    """Conservative numerical screening, never an EFA/CFA approval."""
    n=len(matrix); k=len(matrix[0]) if n else 0
    if any(len(r)!=k or any(x not in (0,1) for x in r) for r in matrix):
        raise ValueError("Matrice binară incompatibilă.")
    constant=[]; sparse=[]
    for j in range(k):
        a=sum(r[j] for r in matrix)
        if a in (0,n):constant.append(j)
        elif min(a,n-a)<10:sparse.append(j)
    zero_cells=[]
    for i in range(k):
        for j in range(i+1,k):
            cells={(r[i],r[j]) for r in matrix}
            if len(cells)<4:zero_cells.append([i,j])
    reasons=[]
    if n<max(100,10*k):reasons.append("small_sample_screen")
    if k<3:reasons.append("too_few_items")
    if constant:reasons.append("constant_items")
    if sparse:reasons.append("sparse_marginals")
    if zero_cells:reasons.append("zero_bivariate_cells")
    return {"n":n,"items":k,"constant_item_indices":constant,"sparse_item_indices":sparse,"zero_cell_pairs":zero_cells,"screening_flags":reasons,"status":"review_required" if reasons else "numerical_screen_passed_not_approved","caution":"Praguri prudente orientative, nu justificare a mărimii eșantionului. EFA/CFA necesită model teoretic, matrice tetracorică adecvată, identificare, estimator categorial și validare independentă."}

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
    return {"status":"candidate-demo","domain":domain,"n":n,"score_distribution":hist,"score_mean":statistics.mean(totals) if n else None,"score_sd":sd,"score_median":statistics.median(totals) if n else None,"item_statistics":item_stats,"kr20_exploratory":kr,"brier_descriptive":statistics.mean(calibrated) if calibrated else None,"brier_n_responses":len(calibrated),"psychometric_version":"NALIA-CTT-0.3-demo","structure_readiness":structure_readiness(matrix),"score_floor_fraction":hist["0"]/n if n else None,"score_ceiling_fraction":hist[str(k)]/n if n else None,"review_thresholds":{"p_correct_low":.20,"p_correct_high":.90,"corrected_item_total_low":.20},"caution":"Barem candidat; KR-20 descriptiv, fără validare a unidimensionalității. Itemii aparțin unor persoane; intervalele per item nu se combină ca observații independente. Brier presupune că încrederea exprimă probabilitatea de corectitudine. Pragurile sunt semnale exploratorii, nu criterii automate de eliminare sau validare. Nu se calculează teste confirmatorii."}
