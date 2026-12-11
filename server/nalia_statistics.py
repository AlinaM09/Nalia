"""NALIA statistical primitives. Independent units = participants.
Engineering release, not a validated clinical or research instrument.
"""
import math
import numpy as np
from scipy import stats
import scipy

VERSION = "NALIA-STATS-0.1.0"
SEED = 20261211
RESAMPLES = 9999
BOOTSTRAP = 10000
GROUPS = ("AMG", "AML", "AMF", "BFKT", "POP")
CONFIG = {"version": VERSION, "seed": SEED, "permutations": RESAMPLES,
          "bootstrap": BOOTSTRAP, "confidence_level": .95,
          "primary": "paired mean accuracy difference; two-sided sign-flip",
          "secondary": ["wilcoxon paired time", "spearman confidence/accuracy",
                        "participant-level accuracy and bootstrap CI"],
          "multiplicity": "BH within endpoint across five groups",
          "unit": "participant", "status": "synthetic engineering protocol"}

def arr(x):
    a = np.asarray(x, dtype=float)
    if a.ndim != 1 or not np.all(np.isfinite(a)):
        raise ValueError("Expected finite one-dimensional data")
    return a

def paired(x, y):
    a,b = arr(x),arr(y)
    if len(a)!=len(b): raise ValueError("Pairs must match")
    return a,b

def unavailable(reason):
    return {"status":"not_estimable","reason":reason}

def describe(x):
    a=arr(x); n=len(a)
    if not n: return {"n":0}
    q=np.quantile(a,[.25,.5,.75])
    return {"n":n,"mean":float(a.mean()),"sd":float(a.std(ddof=1)) if n>1 else None,
            "median":float(q[1]),"q1":float(q[0]),"q3":float(q[2]),
            "min":float(a.min()),"max":float(a.max())}

def wilson(k,n):
    if type(k) is not int or type(n) is not int or not 0<=k<=n or n==0:
        return unavailable("Valid participant counts required")
    p=k/n; z=stats.norm.ppf(.975); d=1+z*z/n
    c=(p+z*z/(2*n))/d; h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
    return {"status":"ok","k":k,"n":n,"estimate":p,"ci95":[max(0.,c-h),min(1.,c+h)]}

def bootstrap_mean(x,seed=SEED):
    a=arr(x)
    if len(a)<2: return unavailable("At least two independent units required")
    if np.ptp(a)==0:
        return {"status":"ok","estimate":float(a[0]),"ci95":[float(a[0]),float(a[0])],
                "method":"degenerate empirical percentile bootstrap","warning":"Zero empirical variation; not proof of zero population uncertainty"}
    rng=np.random.default_rng(seed)
    means=np.concatenate([a[rng.integers(0,len(a),size=(min(500,BOOTSTRAP-i),len(a)))].mean(axis=1)
                          for i in range(0,BOOTSTRAP,500)])
    return {"status":"ok","estimate":float(a.mean()),"ci95":np.quantile(means,[.025,.975]).tolist(),
            "method":"participant-level percentile bootstrap","seed":seed,"resamples":BOOTSTRAP}

def paired_permutation(x,y):
    a,b=paired(x,y); d=a-b; n=len(d)
    if n<2: return unavailable("At least two complete pairs required")
    observed=float(d.mean())
    if not np.any(d):
        return {"status":"ok","estimate":0.,"p":1.,"n":n,"method":"all differences zero","ci":bootstrap_mean(d)}
    r=stats.permutation_test((a,b),lambda u,v,axis: np.mean(u-v,axis=axis),
        permutation_type="samples",vectorized=True,n_resamples=RESAMPLES,batch=256,
        alternative="two-sided",random_state=SEED)
    return {"status":"ok","estimate":observed,"p":float(r.pvalue),"n":n,
            "method":"paired sign-flip; exact when 2^n <= 9999, otherwise Monte Carlo",
            "seed":SEED,"resamples":int(len(r.null_distribution)),"ci":bootstrap_mean(d)}

def wilcoxon(x,y):
    a,b=paired(x,y); d=a-b; n=len(d)
    if n<2:return unavailable("At least two complete pairs required")
    nz=d[d!=0]
    if len(nz)==0:return {"status":"ok","n":n,"statistic":0.,"p":1.,"rank_biserial":0.,
                          "method":"all differences zero","median_difference":0.}
    r=stats.wilcoxon(d,alternative="two-sided",zero_method="wilcox",
                     method=stats.PermutationMethod(n_resamples=RESAMPLES,batch=256,random_state=SEED))
    ranks=stats.rankdata(abs(nz)); rb=float(np.sum(ranks*np.sign(nz))/np.sum(ranks))
    return {"status":"ok","n":n,"nonzero_n":len(nz),"statistic":float(r.statistic),
            "p":float(r.pvalue),"rank_biserial":rb,"median_difference":float(np.median(d)),
            "mean_difference_ci":bootstrap_mean(d),"method":"Wilcoxon signed rank, permutation, zero differences excluded"}

def mann_whitney(x,y):
    a,b=arr(x),arr(y)
    if min(len(a),len(b))<2:return unavailable("At least two independent units per group required")
    r=stats.mannwhitneyu(a,b,alternative="two-sided",
        method=stats.PermutationMethod(n_resamples=RESAMPLES,batch=256,random_state=SEED))
    return {"status":"ok","n1":len(a),"n2":len(b),"u":float(r.statistic),"p":float(r.pvalue),
            "rank_biserial":float(2*r.statistic/(len(a)*len(b))-1),
            "method":"Mann–Whitney permutation; handles ties"}

def spearman(x,y):
    a,b=paired(x,y); n=len(a)
    if n<3 or np.ptp(a)==0 or np.ptp(b)==0:
        return unavailable("At least three complete pairs and nonconstant variables required")
    ra,rb=stats.rankdata(a),stats.rankdata(b)
    ra=ra-ra.mean();rb=rb-rb.mean()
    ra=ra/np.linalg.norm(ra); rb=rb/np.linalg.norm(rb)
    r=stats.permutation_test((rb,),lambda v,axis:np.sum(ra*v,axis=axis),
        permutation_type="pairings",vectorized=True,n_resamples=RESAMPLES,batch=256,
        alternative="two-sided",random_state=SEED)
    return {"status":"ok","n":n,"rho":float(np.clip(np.dot(ra,rb),-1,1)),
            "p":float(r.pvalue),"method":"Spearman midranks, two-sided pairing permutation",
            "seed":SEED,"resamples":len(r.null_distribution)}

def bh(pvalues):
    if any(not math.isfinite(p) or not 0<=p<=1 for p in pvalues):raise ValueError("Invalid p values")
    p=np.asarray(pvalues,dtype=float); n=len(p)
    if n==0:return []
    order=np.argsort(p); adjusted=np.minimum.accumulate((p[order]*n/np.arange(1,n+1))[::-1])[::-1]
    result=np.empty(n);result[order]=np.minimum(1,adjusted)
    return result.tolist()

def analyze(rows, final=False):
    """Rows are synthetic participant summaries, not item-level independent replicates."""
    results={}
    for group in GROUPS:
        items=[r for r in rows if r["group"]==group]
        a=[r["interactive"] for r in items];b=[r["static"] for r in items]
        ti=[r["interactive_seconds"] for r in items];ts=[r["static_seconds"] for r in items]
        c=[r["confidence"] for r in items]
        result={"n":len(items),"target":15,"static_accuracy":describe(b),
                "interactive_accuracy":describe(a),"static_time":describe(ts),
                "interactive_time":describe(ti),"confidence":describe(c)}
        if final:
            result.update(accuracy_permutation=paired_permutation(a,b),
                time_wilcoxon=wilcoxon(ti,ts),confidence_spearman=spearman(c,a),
                interactive_mean_ci=bootstrap_mean(a))
        results[group]=result
    if final:
        for endpoint in ("accuracy_permutation","time_wilcoxon","confidence_spearman"):
            eligible=[results[g][endpoint] for g in GROUPS if results[g][endpoint]["status"]=="ok"]
            for row,q in zip(eligible,bh([r["p"] for r in eligible])):row["q_bh"]=q
    return {"engine":VERSION,"numpy":np.__version__,"scipy":scipy.__version__,
            "synthetic_only":True,"final":final,"groups":results,"config":CONFIG}
