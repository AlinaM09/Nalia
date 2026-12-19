"""Read-only, version-stratified analysis of real, complete questionnaire sessions."""
import math, statistics as st
from collections import Counter, defaultdict
from collector import BANKS, item_ids

def describe(xs):
    if not xs: return dict(n=0,mean=None,sd=None,median=None,q1=None,q3=None,min=None,max=None)
    xs=sorted(xs)
    def q(p):
        i=(len(xs)-1)*p; k=int(i); return xs[k]+(i-k)*(xs[min(k+1,len(xs)-1)]-xs[k])
    return dict(n=len(xs),mean=st.mean(xs),sd=st.stdev(xs) if len(xs)>1 else None,median=st.median(xs),q1=q(.25),q3=q(.75),min=xs[0],max=xs[-1])
def wilson(k,n):
    if not n:return None
    z=1.959963984540054;p=k/n; den=1+z*z/n
    mid=(p+z*z/(2*n))/den; half=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den
    return [max(0,mid-half),min(1,mid+half)]
def corr(a,b):
    if len(a)<10 or len(set(a))<2 or len(set(b))<2:return None
    return st.correlation(a,b)
def kr20(matrix):
    if len(matrix)<10 or len(matrix[0])<2:return None
    k=len(matrix[0]); total=[sum(row) for row in matrix]; v=st.pvariance(total)
    if not v:return None
    return k/(k-1)*(1-sum(st.pvariance([row[j] for row in matrix]) for j in range(k))/v)
def approved_keys(config):
    if not config:return {}
    if set(config)!={"status","reviewer","domains"} or config["status"]!="approved" or not config["reviewer"]:raise ValueError("Approved scoring key required")
    result={}
    for d,entry in config["domains"].items():
        if d not in BANKS or entry["source_blob"]!=BANKS[d][2] or set(entry["answers"])!=set(item_ids(d)) or any(x not in "ABCD" or len(x)!=1 for x in entry["answers"].values()):raise ValueError("Key does not match frozen bank")
        result[d]=entry["answers"]
    return result
def version_scoring(d, instrument, stimulus, key):
    """Known version registry; exact version-specific approval not inferred."""
    base= BANKS.get(d)
    if not base or not key or set(key)!=set(item_ids(d)):
        return {"scoring_allowed":False,"status":"neaprobat","reason":"Barem neaprobat sau itemi incompatibili."}
    instruments={base[0]}
    if d=="AMG":instruments.update(base[0]+"-wording-r"+str(i) for i in range(1,8))
    if d=="AMF":instruments.update(base[0]+"-wording-r"+str(i) for i in range(1,3))
    stimuli={base[1]}
    if d=="AMG":stimuli.update(base[1]+"-visual-r"+str(i) for i in (1,2))
    if d in ("AML","BFKT"):stimuli.update(base[1]+"-r"+str(i) for i in ((1,2,3) if d=="AML" else (1,2)))
    if instrument not in instruments or stimulus not in stimuli:
        return {"scoring_allowed":False,"status":"versiune necunoscută","reason":"Versiune/stimul necunoscut: scorarea blocată până la verificarea baremului."}
    original=instrument==base[0] and stimulus==base[1]
    return {"scoring_allowed":True,"status":"barem de bază aprobat" if original else "scorare provizorie pe versiune istorică","source_blob_base":base[2],"reason":"Identificatori verificați în registrul tehnic; baremul de bază se aplică separat pe versiune. Echivalența semantică și informațională a reviziilor nu este certificată; necesită confirmare documentată." if not original else "Barem asociat băncii de bază aprobate."}

def analyze(rows,keys=None):
    keys=keys or {}; groups=defaultdict(list)
    for d,when,p in rows:
        if d not in BANKS or p.get("mode")!="research" or p.get("consent_given") is not True:raise ValueError("Unexpected response")
        ids=item_ids(d); rec=p["records"]; by_id={x["item_id"]:x for x in rec}
        if len(rec)!=len(ids) or set(by_id)!=set(ids) or any(x["response"] not in ("A","B","C","D") for x in rec):raise ValueError("Incomplete or invalid response")
        groups[(d,p["instrument"],p["stimulus_set"])].append((when,[by_id[i] for i in ids]))
    result=[]
    for (d,v,stim),group in sorted(groups.items()):
        n=len(group); ids=item_ids(d); matrix=[r for _,r in group]; key=keys.get(d); audit=version_scoring(d,v,stim,key); key=key if audit["scoring_allowed"] else None; scores=[[int(r["response"]==key[r["item_id"]]) for r in row] for row in matrix] if key else None
        total=[sum(r) for r in scores] if scores is not None else []
        items=[]
        for j,i in enumerate(ids):
            col=[r[j] for r in matrix]; f=Counter(r["response"] for r in col)
            a={"id":i,"n":n,"options":{x:{"n":f[x],"pct":100*f[x]/n,"ci95":wilson(f[x],n)} for x in "ABCD"},"confidence":describe([r["confidence_pct"] for r in col if r["confidence_pct"] is not None]),"time_s":describe([r["response_ms"]/1000 for r in col])}
            if scores is not None:
                binary=[r[j] for r in scores]; k=sum(binary)
                a.update(correct=k,proportion_correct=k/n,correct_ci95=wilson(k,n),discrimination=corr(binary,[x-y for x,y in zip(total,binary)]),kr20_without=kr20([r[:j]+r[j+1:] for r in scores]))
            items.append(a)
        sessions=[]
        for k,(when,row) in enumerate(group):
            confidence=[r["confidence_pct"] for r in row if r["confidence_pct"] is not None]
            sessions.append({"index":k+1,"received_at":when.isoformat(),"responses":[r["response"] for r in row],"confidence":describe(confidence),"duration_s":sum(r["response_ms"] for r in row)/1000,"score":total[k] if key else None})
        g=dict(domain=d,instrument=v,stimulus_set=stim,n=n,items=items,sessions=sessions,confidence=describe([r["confidence_pct"] for row in matrix for r in row if r["confidence_pct"] is not None]),duration_s=describe([s["duration_s"] for s in sessions]),scoring_enabled=key is not None,version_audit=audit)
        if key:
            calibrated=[((r["confidence_pct"]/100)-scores[k][j])**2 for k,row in enumerate(matrix) for j,r in enumerate(row) if r["confidence_pct"] is not None]
            g.update(score=describe(total),score_distribution={str(j):total.count(j) for j in range(len(ids)+1)},kr20=kr20(scores),brier=st.mean(calibrated) if calibrated else None,brier_n=len(calibrated))
        result.append(g)
    return result
