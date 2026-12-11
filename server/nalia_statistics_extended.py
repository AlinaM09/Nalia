"""Versioned complementary methods for NALIA. Synthetic protocol only.
Functions require independent units or explicitly paired matched units.
No clinical interpretation or automated selection of favorable tests.
"""
import numpy as np
from scipy import stats
from nalia_statistics import (CONFIG as V1_CONFIG, analyze as analyze_v1, arr, paired,
    unavailable, wilson, bh, GROUPS, SEED, BOOTSTRAP, RESAMPLES)

VERSION="NALIA-STATS-0.2.0"
CONFIG={**V1_CONFIG,"version":VERSION,
    "secondary":V1_CONFIG["secondary"]+["paired sign test; accuracy robustness",
        "participant-level direction of change and leave-one-out sensitivity",
        "Spearman bootstrap CI; supplementary confidence association"],
    "multiplicity":"BH within each endpoint over estimable tracks; sign test is a sensitivity endpoint",
    "library_only":["McNemar exact","Fisher exact","Kendall tau-b permutation",
        "Kruskal-Wallis permutation","Cohen kappa (unweighted/weighted)",
        "I-CVI/S-CVI","Brier score","Holm correction"]}

def finite_or_none(v):
    return float(v) if np.isfinite(v) else None

def binary(a):
    x=arr(a)
    if not np.all(np.isin(x,[0,1])):raise ValueError("Binary values required")
    return x.astype(int)

def direction(x,y):
    a,b=paired(x,y);d=a-b;n=len(d)
    if not n:return unavailable("No complete participant pairs")
    pos=int(np.sum(d>0));neg=int(np.sum(d<0));ties=n-pos-neg
    return {"status":"ok","n":n,"improved":pos,"worsened":neg,"unchanged":ties,
            "improved_ci":wilson(pos,n),"worsened_ci":wilson(neg,n)}

def sign_test(x,y):
    a,b=paired(x,y);d=a-b
    if len(d)<2:return unavailable("At least two complete pairs required")
    r=direction(a,b);m=r["improved"]+r["worsened"]
    return {**r,"nonzero_n":m,
        "p":float(stats.binomtest(r["improved"],m,.5).pvalue) if m else 1.,
        "method":"Exact two-sided sign test, excludes ties; all ties p=1 by convention",
        "net_direction":(r["improved"]-r["worsened"])/m if m else 0.}

def loo_mean_difference(x,y):
    a,b=paired(x,y);d=a-b;n=len(d)
    if n<3:return unavailable("At least three complete participant pairs required")
    loo=(d.sum()-d)/(n-1)
    return {"status":"ok","n":n,"full_estimate":float(d.mean()),
            "leave_one_out_min":float(loo.min()),"leave_one_out_max":float(loo.max()),
            "positive_estimates":int(np.sum(loo>0)),"zero_estimates":int(np.sum(loo==0)),
            "negative_estimates":int(np.sum(loo<0)),
            "method":"Leave one participant out; descriptive sensitivity, not a confidence interval"}

def mcnemar(x,y):
    a,b=paired(binary(x),binary(y));n=len(a)
    if n<2:return unavailable("At least two matched binary pairs required")
    n00=int(np.sum((a==0)&(b==0)));n01=int(np.sum((a==0)&(b==1)))
    n10=int(np.sum((a==1)&(b==0)));n11=int(np.sum((a==1)&(b==1)))
    m=n01+n10
    return {"status":"ok","n":n,"table":[[n00,n01],[n10,n11]],
        "p":float(stats.binomtest(n10,m,.5).pvalue) if m else 1.,
        "paired_risk_difference":(n10-n01)/n,
        "method":"Exact two-sided McNemar (binomial on discordant pairs)",
        "direction":"first minus second; rows first 0/1, columns second 0/1"}

def fisher_exact(table):
    a=np.asarray(table,dtype=float)
    if a.shape!=(2,2) or not np.all(np.isfinite(a)) or np.any(a<0) or np.any(a!=np.floor(a)):
        raise ValueError("2x2 nonnegative integer count table required")
    if np.any(a.sum(axis=0)==0) or np.any(a.sum(axis=1)==0):
        return unavailable("Both margins must contain observations")
    a=a.astype(np.int64)
    r=stats.fisher_exact(a,alternative="two-sided")
    or_result=stats.contingency.odds_ratio(a,kind="conditional")
    ci=or_result.confidence_interval(confidence_level=.95)
    return {"status":"ok","table":a.tolist(),"p":float(r.pvalue),
        "sample_odds_ratio":finite_or_none(r.statistic),
        "conditional_odds_ratio":finite_or_none(or_result.statistic),
        "conditional_ci95":[finite_or_none(ci.low),finite_or_none(ci.high)],
        "unbounded_upper":bool(np.isposinf(ci.high)),
        "method":"Fisher exact two-sided; conditional exact odds ratio CI; null for infinite endpoints"}

def kendall(x,y):
    a,b=paired(x,y);n=len(a)
    if n<3 or np.ptp(a)==0 or np.ptp(b)==0:return unavailable("Nonconstant matched vectors, n>=3 required")
    def stat(v):return float(stats.kendalltau(a,v,variant="b").statistic)
    r=stats.permutation_test((b,),stat,permutation_type="pairings",vectorized=False,
        n_resamples=RESAMPLES,batch=128,alternative="two-sided",random_state=SEED)
    return {"status":"ok","n":n,"tau_b":float(r.statistic),"p":float(r.pvalue),
            "method":"Kendall tau-b pairing permutation","seed":SEED,"resamples":len(r.null_distribution)}

def kruskal(*groups):
    a=[arr(g) for g in groups]
    if len(a)<3 or any(len(g)<2 for g in a):return unavailable("Three or more independent groups, each n>=2 required")
    if np.ptp(np.concatenate(a))==0:return unavailable("All observations identical")
    sizes=[len(g) for g in a];n=sum(sizes)
    # Pooled ranks and tie correction are invariant under label permutation.
    ranks=stats.rankdata(np.concatenate(a));tie=stats.tiecorrect(ranks)
    ranked=np.split(ranks,np.cumsum(sizes)[:-1])
    def statistic(*samples,axis):
        return (12/(n*(n+1))*sum(np.sum(s,axis=axis)**2/k for s,k in zip(samples,sizes))-3*(n+1))/tie
    r=stats.permutation_test(tuple(ranked),statistic,permutation_type="independent",
        vectorized=True,n_resamples=RESAMPLES,batch=256,alternative="greater",random_state=SEED)
    return {"status":"ok","n":n,"sizes":sizes,"h":float(r.statistic),"p":float(r.pvalue),
        "epsilon_squared_h":max(0.,float((r.statistic-len(a)+1)/(n-len(a)))),
        "method":"Kruskal-Wallis H, pooled midranks and tie-corrected label permutation",
        "seed":SEED,"resamples":len(r.null_distribution)}

def spearman_ci(x,y):
    a,b=paired(x,y);n=len(a)
    if n<5 or np.ptp(a)==0 or np.ptp(b)==0:return unavailable("At least five complete pairs and nonconstant vectors required")
    rng=np.random.default_rng(SEED);values=[]
    for i in range(0,BOOTSTRAP,250):
        ix=rng.integers(0,n,size=(min(250,BOOTSTRAP-i),n))
        ra=stats.rankdata(a[ix],axis=1);rb=stats.rankdata(b[ix],axis=1)
        ra-=ra.mean(axis=1,keepdims=True);rb-=rb.mean(axis=1,keepdims=True)
        den=np.linalg.norm(ra,axis=1)*np.linalg.norm(rb,axis=1)
        ok=den>0
        values.extend(np.clip(np.sum(ra[ok]*rb[ok],axis=1)/den[ok],-1,1).tolist())
    if len(values)<.95*BOOTSTRAP:return {**unavailable("More than 5% of bootstrap samples have undefined correlation"),
        "valid_resamples":len(values),"requested":BOOTSTRAP}
    return {"status":"ok","ci95":np.quantile(values,[.025,.975]).tolist(),
        "valid_resamples":len(values),"requested":BOOTSTRAP,"seed":SEED,
        "method":"Paired participant percentile bootstrap, undefined draws excluded",
        "warning":"Exploratory; interval may be unstable with small n"}

def kappa(x,y,levels,weights="unweighted"):
    a,b=paired(x,y);l=arr(levels)
    if len(l)<2 or len(set(l))!=len(l) or not np.all(np.diff(l)>0):
        raise ValueError("Ordered distinct category levels required")
    if not np.all(np.isin(a,l)) or not np.all(np.isin(b,l)):
        raise ValueError("Unknown category")
    if weights not in ("unweighted","linear","quadratic"):raise ValueError("Unknown weights")
    n=len(a)
    if n<2:return unavailable("At least two shared rated units required")
    table=np.zeros((len(l),len(l)),dtype=int)
    np.add.at(table,(np.searchsorted(l,a),np.searchsorted(l,b)),1)
    observed=table/n;expected=np.outer(observed.sum(axis=1),observed.sum(axis=0))
    dist=np.abs(np.arange(len(l))[:,None]-np.arange(len(l))[None,:])
    w=(dist>0).astype(float) if weights=="unweighted" else (dist/(len(l)-1))**(1 if weights=="linear" else 2)
    do=float(np.sum(w*observed));de=float(np.sum(w*expected))
    out={"n":n,"levels":l.tolist(),"table":table.tolist(),"exact_agreement":float(np.trace(observed)),"weights":weights}
    if de<=0:return {**out,**unavailable("Expected disagreement is zero")}
    return {**out,"status":"ok","kappa":1-do/de,
        "method":"Cohen kappa, two raters on the same units; ordinal weights based on category positions"}

def content_validity(ratings):
    """Rows are common items, columns are independent eligible experts; complete 1–4 ratings."""
    a=np.asarray(ratings,dtype=float)
    if a.ndim!=2 or a.shape[0]<1 or a.shape[1]<2:return unavailable("At least two eligible experts rating the same items")
    if not np.all(np.isin(a,[1,2,3,4])):raise ValueError("Complete relevance ratings 1–4 required; do not code N/A as zero")
    n=a.shape[1];counts=np.sum(a>=3,axis=1);cvi=counts/n
    return {"status":"ok","items":a.shape[0],"experts":n,"relevant_counts":counts.tolist(),
        "i_cvi":cvi.tolist(),"s_cvi_ave":float(cvi.mean()),"s_cvi_ua":float(np.mean(counts==n)),
        "method":"I-CVI proportion of 3/4 relevance; S-CVI average and universal agreement",
        "warning":"Descriptive content-validity indices; no validation claim from a small panel"}

def brier(probabilities,correct):
    p,y=paired(probabilities,binary(correct))
    if not np.all((0<=p)&(p<=1)):raise ValueError("Confidence probabilities must be in [0,1]")
    if not len(p):return unavailable("No matched confidence and binary outcomes")
    return {"status":"ok","n":len(p),"brier":float(np.mean((p-y)**2)),
        "mean_confidence":float(p.mean()),"accuracy":float(y.mean()),
        "calibration_bias":float((p-y).mean()),
        "method":"Brier score for confidence in a binary outcome; not aggregate fractional accuracy"}

def holm(pvalues):
    p=arr(pvalues);n=len(p)
    if np.any((p<0)|(p>1)):raise ValueError("Invalid p values")
    if not n:return []
    order=np.argsort(p);out=np.empty(n)
    out[order]=np.minimum(1,np.maximum.accumulate(p[order]*(n-np.arange(n))))
    return out.tolist()

def analyze(rows,final=False):
    """Extend v0.1 without applying incompatible tests to the synthetic score schema."""
    out=analyze_v1(rows,final)
    out["engine"]=VERSION;out["config"]=CONFIG
    for g in GROUPS:
        items=[r for r in rows if r["group"]==g]
        a=[r["interactive"] for r in items];b=[r["static"] for r in items]
        result=out["groups"][g]
        # Direction counts live; inferential intervals and sensitivity only at final closure.
        d=direction(a,b)
        if not final and d["status"]=="ok":
            d={k:v for k,v in d.items() if not k.endswith("_ci")}
        result["accuracy_direction"]=d
        if final:
            result["accuracy_sign_sensitivity"]=sign_test(a,b)
            result["accuracy_loo_sensitivity"]=loo_mean_difference(a,b)
            result["confidence_spearman_ci"]=spearman_ci([r["confidence"] for r in items],a)
    if final:
        eligible=[out["groups"][g]["accuracy_sign_sensitivity"] for g in GROUPS
                  if out["groups"][g]["accuracy_sign_sensitivity"]["status"]=="ok"]
        for r,q in zip(eligible,bh([r["p"] for r in eligible])):r["q_bh"]=q
    return out

def analyze_for_config(config,rows,final=False):
    if config==V1_CONFIG:return analyze_v1(rows,final)
    if config==CONFIG:return analyze(rows,final)
    raise ValueError("Unknown protocol configuration")
