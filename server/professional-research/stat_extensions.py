"""Reproducible, session-level uncertainty and diagnostics for exploratory analyses."""
import numpy as np
from scipy import stats

MIN_VALID = .95
SEED = 20261219
B = 10000

def finite(x):
    return float(x) if np.isfinite(x) else None

def interval(reps, point, jack, method="BCa"):
    """BCa (midrank treatment of ties); honest percentile fallback when undefined."""
    reps=np.asarray(reps,float); valid=reps[np.isfinite(reps)]
    info={"method":None,"ci95":None,"valid_replicates":int(len(valid)),"requested_replicates":int(len(reps))}
    if len(valid)<MIN_VALID*len(reps) or len(valid)<1000 or point is None or not np.isfinite(point):
        return {**info,"reason":"Prea puține replicări valide sau estimare nedefinită."}
    if np.ptp(valid)==0:
        return {**info,"reason":"Distribuție bootstrap degenerată; intervalul nu este informativ."}
    jack=np.asarray(jack,float)
    if method=="BCa" and len(jack)>=10 and np.isfinite(jack).all():
        delta=jack.mean()-jack; denom=6*np.sum(delta**2)**1.5
        prop=(np.sum(valid<point)+.5*np.sum(valid==point))/len(valid)
        if denom>0 and 0<prop<1:
            z0=stats.norm.ppf(prop);acc=np.sum(delta**3)/denom
            z=stats.norm.ppf([.025,.975]);den=1-acc*(z0+z)
            if np.all(den>0):
                q=stats.norm.cdf(z0+(z0+z)/den)
                if 0<q[0]<q[1]<1 and q[0]*len(valid)>=1 and (1-q[1])*len(valid)>=1:
                    return {**info,"method":"BCa","ci95":np.quantile(valid,q).tolist()}
    return {**info,"method":"percentile","ci95":np.quantile(valid,[.025,.975]).tolist(),"reason":"BCa instabil sau nedefinit (jackknife, discreție ori cozi insuficiente); interval percentilă exploratoriu."}

def indices(n):
    return np.random.default_rng(SEED).integers(0,n,(B,n))

def jack_indices(n):
    return np.array([np.delete(np.arange(n),i) for i in range(n)])

def row_corr(a,b):
    a=a-a.mean(axis=-1,keepdims=True);b=b-b.mean(axis=-1,keepdims=True)
    den=np.sqrt((a*a).sum(axis=-1)*(b*b).sum(axis=-1))
    return np.divide((a*b).sum(axis=-1),den,out=np.full_like(den,np.nan,dtype=float),where=den>0)

def spearman_interval(a,b):
    i=indices(len(a));j=jack_indices(len(a))
    def rho(x,y):
        return row_corr(stats.rankdata(x,axis=-1),stats.rankdata(y,axis=-1))
    return interval(rho(a[i],b[i]),rho(a,b),rho(a[j],b[j]))

def regression_diagnostics(a,b,r):
    n=len(a);pred=r.intercept+r.slope*a;res=b-pred
    ss=np.sum((a-a.mean())**2);h=1/n+(a-a.mean())**2/ss
    out={"n":n,"residuals_vs_fitted":[{"fitted":float(x),"residual":float(y)} for x,y in zip(pred,res)],
         "interpretation":"Diagnostic exploratoriu; testele de ipoteze au putere redusă. Independența sesiunilor nu poate fi confirmată; scor limitat la [0,1]."}
    if np.ptp(res)>1e-12:
        s=stats.shapiro(res);out["shapiro_wilk"]={"W":finite(s.statistic),"p_diagnostic":finite(s.pvalue)}
        if np.ptp(res**2)>1e-18:
            bp=n*float(np.corrcoef(a,res**2)[0,1])**2
            out["breusch_pagan_auxiliary_lm"]={"LM":bp,"p_diagnostic":float(stats.chi2.sf(bp,1))}
        if np.all(h<1-1e-10):
            se=float(np.sqrt(np.sum(((a-a.mean())/ss)**2*(res/(1-h))**2)))
            q=stats.t.ppf(.975,n-2);out["hc3_slope_se"]=se;out["hc3_slope_ci95"]=[float(r.slope-q*se),float(r.slope+q*se)]
        mse=np.sum(res**2)/(n-2)
        if mse>0 and np.all(h<1-1e-10):
            cook=(res**2/(2*mse))*h/(1-h)**2
            out["max_cooks_distance"]=float(cook.max());out["n_cook_gt_4_over_n"]=int(np.sum(cook>4/n))
    else:out["reason"]="Reziduuri aproape nule; diagnostice nedefinite."
    out["max_leverage"]=float(h.max())
    return out

def rank_biserial(gap):
    g=gap[gap!=0]
    if not len(g):return None
    r=stats.rankdata(abs(g));return float((r[g>0].sum()-r[g<0].sum())/r.sum())

def clustered_auc(m,c):
    """Resample entire sessions; weighted rank AUC including ties, missing confidence excluded."""
    n=len(m);levels=np.unique(c[np.isfinite(c)])
    pos=np.array([np.sum((c==v)&(m==1),axis=1) for v in levels]).T
    neg=np.array([np.sum((c==v)&(m==0),axis=1) for v in levels]).T
    def auc(p,q):
        den=p.sum(axis=-1)*q.sum(axis=-1);win=(p*(np.cumsum(q,axis=-1)-.5*q)).sum(axis=-1)
        return np.divide(win,den,out=np.full_like(den,np.nan,dtype=float),where=den>0)
    i=indices(n);j=jack_indices(n)
    return interval(auc(pos[i].sum(axis=1),neg[i].sum(axis=1)),auc(pos.sum(axis=0),neg.sum(axis=0)),auc(pos[j].sum(axis=1),neg[j].sum(axis=1)))

def calibration_metrics(y,p,bins):
    base=float(np.mean(y));brier=float(np.mean((p-y)**2));ref=base*(1-base)
    gaps=[abs(b["mean_confidence"]-b["observed_accuracy"]) for b in bins]
    return {"observed_accuracy":base,"mean_confidence":float(np.mean(p)),"brier_reference_in_sample":ref,
            "brier_skill_in_sample":1-brier/ref if ref>0 else None,"ece_5_bins":sum(b["n"]*g for b,g in zip(bins,gaps))/len(y),"mce_5_bins":max(gaps),
            "mean_signed_gap":float(np.mean(p-y)),
            "note":"ECE/MCE descriptive, dependente de intervale; Brier skill față de prevalența observată, nu validare externă."}

def factor_diagnostics(m):
    """Pearson/phi-based permutation parallel analysis, explicitly distinct from tetrachoric EFA."""
    n,k=m.shape;r=np.corrcoef(m,rowvar=False)
    if not np.isfinite(r).all() or np.linalg.eigvalsh(r).min()<=1e-8:return {"status":"neaplicabil","reason":"Matrice phi singulară sau nedefinită."}
    inv=np.linalg.inv(r);partial=-inv/np.sqrt(np.outer(np.diag(inv),np.diag(inv)))
    np.fill_diagonal(partial,0);rr=r.copy();np.fill_diagonal(rr,0)
    a=np.sum(rr**2,axis=0);b=np.sum(partial**2,axis=0)
    kmo=float(a.sum()/(a+b).sum()) if (a+b).sum()>0 else None
    rng=np.random.default_rng(SEED);sim=[]
    for _ in range(500):
        perm=np.column_stack([rng.permutation(m[:,j]) for j in range(k)])
        sim.append(np.linalg.eigvalsh(np.corrcoef(perm,rowvar=False))[::-1])
    eig=np.linalg.eigvalsh(r)[::-1]; threshold=np.quantile(sim,.95,axis=0)
    retained=0
    for hit in eig>threshold:
        if not hit:break
        retained+=1
    sign,logdet=np.linalg.slogdet(r);bart=-(n-1-(2*k+5)/6)*logdet;df=k*(k-1)//2
    return {"status":"calculat","kmo_phi":kmo,"msa_phi":[finite(x) for x in np.divide(a,a+b,out=np.full_like(a,np.nan),where=(a+b)>0)],"bartlett_phi_approx":{"chi2":float(bart),"df":df,"p_diagnostic":float(stats.chi2.sf(bart,df))},"parallel_phi":{"replicates":500,"seed":SEED,"eigenvalues":eig.tolist(),"null_p95":threshold.tolist(),"retained_factors":retained},"note":"Analiză paralelă prin permutarea independentă a coloanelor; folosește corelația phi, nu tetrachorică. Bartlett aproximativ pentru răspunsuri binare; nu dovedește adecvare."}
