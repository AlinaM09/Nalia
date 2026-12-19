"""Exploratory analysis plan v1; read-only, session is the resampling unit."""
import math
import numpy as np
from scipy import stats
from collections import defaultdict
from collector import BANKS,item_ids
SEED=20261219
B=10000
PLAN="NALIA-exploratory-1.1"
def num(x):
    return float(x) if np.isfinite(x) else None
def result(name,status="calculat",**kw):
    return dict(method=name,status=status,**kw)
def wait(name,reason):
    return result(name,"în așteptare",reason=reason)
def na(name,reason):
    return result(name,"neaplicabil",reason=reason)
def test(name,fn,n,effect=None):
    try:
        r=fn()
        if not (np.isfinite(r.statistic) and np.isfinite(r.pvalue)):
            return wait(name,"Statistică nedefinită (varianță nulă sau date insuficiente).")
        return result(name,n=n,statistic=num(r.statistic),p=num(r.pvalue),effect=effect)
    except (ValueError,ZeroDivisionError,FloatingPointError):
        return wait(name,"Ipoteze sau date insuficiente.")
def ci(v):
    v=np.asarray(v);v=v[np.isfinite(v)]
    return [float(x) for x in np.quantile(v,[.025,.975])] if len(v)>=1000 else None
def auc(y,p):
    y=np.asarray(y,dtype=bool);p=np.asarray(p);n1=y.sum();n0=len(y)-n1
    if not n1 or not n0:return None
    r=stats.rankdata(p)
    return float((r[y].sum()-n1*(n1+1)/2)/(n1*n0))
def kr(m):
    v=np.var(m.sum(axis=-1),axis=-1);k=m.shape[-1]
    return np.divide(k/(k-1)*(v-np.var(m,axis=-2).sum(axis=-1)),v,out=np.full_like(v,np.nan,dtype=float),where=v>0)
def bootstrap(m,c,t):
    n=len(m);x=np.random.default_rng(SEED).integers(0,n,(B,n))
    bs=m[x]; scores=bs.sum(axis=-1);out={"replicates":B,"seed":SEED,"unit":"sesiune","score_ci95":ci(scores.mean(axis=1)),"kr20_ci95":ci(kr(bs)),"duration_mean_ci95":ci(t[x].sum(axis=-1).mean(axis=1)),"difficulty_ci95":[ci(bs[:,:,i].mean(axis=1)) for i in range(m.shape[1])]}
    out["score_median_ci95"]=ci(np.median(scores,axis=1))
    out["score_sd_ci95"]=ci(scores.std(axis=1,ddof=1))
    out["cronbach_alpha_ci95"]=out["kr20_ci95"]  # equivalent for dichotomous items
    if np.isfinite(c).all():
        out["brier_ci95"]=ci(((c[x]-bs)**2).mean(axis=(1,2)))
        out["calibration_gap_ci95"]=ci((c[x]-bs).mean(axis=(1,2)))
    return out
def efa(m):
    n,k=m.shape
    if n<max(100,10*k):return wait("EFA tetrachorică / MINRES / oblimin","Prag conservator configurat: minimum 100 sesiuni și 10 per item în aceeași versiune; lotul actual este limitat la 30.")
    if any(len(set(m[:,j]))<2 for j in range(k)):return wait("EFA tetrachorică / MINRES / oblimin","Item constant.")
    # Tetrachoric correlation: maximum likelihood for 2x2 tables, thresholds from margins.
    from scipy.optimize import minimize_scalar
    from scipy.integrate import quad
    from factor_analyzer import FactorAnalyzer
    R=np.eye(k)
    for i in range(k):
        for j in range(i):
            a=stats.norm.ppf(1-m[:,i].mean());b=stats.norm.ppf(1-m[:,j].mean())
            counts=np.bincount((2*m[:,i]+m[:,j]).astype(int),minlength=4)
            def loss(r):
                p00=quad(lambda z:stats.norm.pdf(z)*stats.norm.cdf((b-r*z)/math.sqrt(1-r*r)),-np.inf,a,epsabs=1e-8)[0]
                pa,pb=stats.norm.cdf(a),stats.norm.cdf(b)
                p=np.clip([p00,pa-p00,pb-p00,1-pa-pb+p00],1e-12,1)
                return -float(np.dot(counts,np.log(p)))
            R[i,j]=R[j,i]=minimize_scalar(loss,bounds=(-.98,.98),method="bounded").x
    eig=np.linalg.eigvalsh(R)
    if eig.min()<=1e-6:return wait("EFA tetrachorică / MINRES / oblimin","Matricea tetrachorică nu este pozitiv definită; nu se ajustează artificial.")
    nf=int((eig>1).sum())
    if not 1<=nf<k/2:return wait("EFA tetrachorică / MINRES / oblimin","Numărul exploratoriu de factori nu permite o soluție identificabilă.")
    f=FactorAnalyzer(n_factors=nf,rotation="oblimin" if nf>1 else None,method="minres",is_corr_matrix=True)
    f.fit(R)
    return result("EFA tetrachorică / MINRES / oblimin",n=n,factors=nf,selection="Kaiser exploratoriu, necesită confirmare",eigenvalues=eig.tolist(),loadings=f.loadings_.tolist(),communalities=f.get_communalities().tolist(),factor_correlations=None if f.phi_ is None else f.phi_.tolist())
def one_group(d,v,stim,records,key):
    ids=item_ids(d);n=len(records);out={"domain":d,"instrument":v,"stimulus_set":stim,"n":n,"tests":[],"bootstrap":None,"calibration":None}
    tests=out["tests"]
    if not key:
        tests.append(wait("Scorare și inferență","Barem neaprobat"));return out
    m=np.array([[int(r[i]["response"]==key[i]) for i in ids] for r in records],dtype=int)
    c=np.array([[np.nan if r[i]["confidence_pct"] is None else r[i]["confidence_pct"]/100 for i in ids] for r in records])
    t=np.array([[r[i]["response_ms"]/1000 for i in ids] for r in records])
    score=m.mean(axis=1);duration=t.sum(axis=1)
    confidence=np.array([np.mean(row[np.isfinite(row)]) if np.isfinite(row).any() else np.nan for row in c])
    out["psychometrics"]={"kr20":num(kr(m)),"cronbach_alpha_binary":num(kr(m)),"floor_pct":num(100*np.mean(score==0)),"ceiling_pct":num(100*np.mean(score==1)),"score_mean_pct":num(100*np.mean(score)),"score_sd_pct":num(100*np.std(score,ddof=1)) if n>1 else None,"score_sem_pct":None}
    reliability=out["psychometrics"]["kr20"]
    if reliability is not None and 0<=reliability<=1 and n>1:
        out["psychometrics"]["score_sem_pct"]=num(100*np.std(score,ddof=1)*np.sqrt(1-reliability))
    out["psychometrics"]["interpretation"]="KR-20 = alfa Cronbach pentru itemi dicotomici; estimările negative sau instabile nu demonstrează fidelitate."
    # Inferential association at session level; no pseudo-replication of items.
    for name,x,y in [("scor–durată",duration,score),("scor–încredere",confidence,score),("durată–încredere",duration,confidence)]:
        mask=np.isfinite(x)&np.isfinite(y);a=x[mask];b=y[mask];k=len(a)
        for label,fun in [("Pearson",stats.pearsonr),("Spearman",stats.spearmanr)]:
            method=f"{label}: {name}"
            if k<10 or np.ptp(a)==0 or np.ptp(b)==0:tests.append(wait(method,"Minimum 10 sesiuni complete și variabilitate."));continue
            r=fun(a,b);z=result(method,n=k,statistic=num(r.statistic),effect=num(r.statistic),p=num(r.pvalue))
            if label=="Pearson":
                i=r.confidence_interval();z["ci95"]=[num(i.low),num(i.high)]
            tests.append(z)
    for name,x in [("durată",duration),("încredere",confidence)]:
        mask=np.isfinite(x);a=x[mask];b=score[mask];k=len(a)
        if k<10 or np.ptp(a)==0 or np.ptp(b)==0:tests.append(wait("Regresie liniară scor ~ "+name,"Minimum 10 sesiuni complete și variabilitate."));continue
        r=stats.linregress(a,b);q=stats.t.ppf(.975,k-2)
        tests.append(result("Regresie liniară scor ~ "+name,n=k,statistic=num(r.slope/r.stderr) if r.stderr else None,p=num(r.pvalue),effect=num(r.slope),intercept=num(r.intercept),r2=num(r.rvalue**2),ci95=[num(r.slope-q*r.stderr),num(r.slope+q*r.stderr)],mae_in_sample=num(np.mean(abs(b-(r.intercept+r.slope*a)))),rmse_in_sample=num(np.sqrt(np.mean((b-(r.intercept+r.slope*a))**2)))))
    complete=np.isfinite(c).all(axis=1);gap=confidence[complete]-score[complete]
    if len(gap)>=10 and np.std(gap,ddof=1)>0:
        k=len(gap);sd=np.std(gap,ddof=1);mean=np.mean(gap);q=stats.t.ppf(.975,k-1)
        z=test("t perechi: încredere–acuratețe",lambda:stats.ttest_1samp(gap,0),k,num(mean/sd));z["mean_difference"]=num(mean);z["ci95"]=[num(mean-q*sd/np.sqrt(k)),num(mean+q*sd/np.sqrt(k))];tests.append(z)
        tests.append(test("Wilcoxon perechi: încredere–acuratețe",lambda:stats.wilcoxon(gap),k,num(np.median(gap))))
    else:
        for name in ["t perechi: încredere–acuratețe","Wilcoxon perechi: încredere–acuratețe"]:tests.append(wait(name,"Minimum 10 sesiuni cu încredere completă și diferențe variabile."))
    if n>=10:
        C=m.sum(axis=0);R=m.sum(axis=1);k=m.shape[1];den=k*R.sum()-(R**2).sum()
        if den>0:
            q=(k-1)*(k*(C**2).sum()-C.sum()**2)/den;tests.append(result("Cochran Q: diferențe de dificultate între itemi",n=n,statistic=num(q),p=num(stats.chi2.sf(q,k-1))))
        else:tests.append(wait("Cochran Q","Toate răspunsurile sunt uniforme intra-sesiune."))
        for name,arr in [("Friedman: timpi per item",t),("Friedman: încredere per item",c[complete])]:
            if len(arr)>=10 and any(np.ptp(row)>0 for row in arr):
                z=test(name,lambda:stats.friedmanchisquare(*arr.T),len(arr))
                if z.get("statistic") is not None:z["effect"]=z["statistic"]/(len(arr)*(k-1))
                tests.append(z)
            else:tests.append(wait(name,"Minimum 10 sesiuni complete și variație."))
        out["bootstrap"]=bootstrap(m,c,t)
    else:
        for name in ["Cochran Q","Friedman: timpi per item","Friedman: încredere per item","Bootstrap 10000 replicări"]:tests.append(wait(name,"Minimum 10 sesiuni."))
    mask=np.isfinite(c);y=m[mask];p=c[mask]
    if len(y):
        bins=[]
        for i in range(5):
            sel=(p>=i/5)&((p<(i+1)/5) if i<4 else (p<=1))
            if sel.any():bins.append(dict(n=int(sel.sum()),mean_confidence=num(p[sel].mean()),observed_accuracy=num(y[sel].mean())))
        out["calibration"]=dict(n_items=int(len(y)),n_sessions=n,brier=num(np.mean((p-y)**2)),calibration_gap=num(np.mean(p-y)),auc_descriptive=auc(y,p),bins=bins,interpretation="ROC/AUC descriptiv: încredere vs. corectitudine; itemii nu sunt independenți; nu este validare de predictor clinic.")
        if len(set(y))==2:
            thresholds=sorted(set(p),reverse=True);out["calibration"]["roc"]=[{"fpr":0.0,"tpr":0.0}]+[{"fpr":num(np.mean(p[y==0]>=a)),"tpr":num(np.mean(p[y==1]>=a))} for a in thresholds]
    for name,reason in [("Welch t / ANOVA / Kruskal–Wallis","Nu există grupuri independente comparabile în aceeași versiune; specializările au itemi diferiți."),("CVI / Kappa evaluatori","Necesită evaluări independente ale specialiștilor; nu sunt răspunsuri de elevi."),("CFA WLSMV","Necesită model factorial prespecificat, eșantion independent adecvat și motor WLSMV validat; nu se estimează automat pe loturile de 30."),("PASS/ADMET/NMPI/genomică","Necesită structuri moleculare, endpointuri sau date genomice separate; chestionarele nu conțin aceste intrări.")]:tests.append(na(name,reason))
    try:tests.append(efa(m))
    except (ValueError,RuntimeError,ImportError,np.linalg.LinAlgError) as e:tests.append(wait("EFA tetrachorică / MINRES / oblimin","Modelul nu a convergent / dependență indisponibilă; fără rezultat artificial."))
    return out
def advanced(rows,keys):
    groups=defaultdict(list)
    for d,_,p in rows:groups[d,p["instrument"],p["stimulus_set"]].append({r["item_id"]:r for r in p["records"]})
    out=[one_group(d,v,s,r,keys.get(d)) for (d,v,s),r in sorted(groups.items())]
    # One family of all exploratory p-values in current snapshot: Holm controls FWER.
    family=sorted([t for g in out for t in g["tests"] if t.get("p") is not None],key=lambda t:t["p"]);m=len(family);prev=0
    for j,t in enumerate(family):
        prev=max(prev,min(1,(m-j)*t["p"]));t["p_holm"]=prev;t["significant_adjusted"]=prev<.05
    return dict(plan=PLAN,alpha=.05,multiplicity="Holm global per snapshot",tests_in_family=m,groups=out,no_data=[d for d in BANKS if not any(g["domain"]==d for g in out)],limitations=["Analize exploratorii, nu confirmatorii; nu se interpretează p-valori intermediare ca finale.","Fără combinarea automată a instrumentelor sau versiunilor neechivalate.","Se raportează toate testele, inclusiv rezultatele nesemnificative și cele neaplicabile.","Sesiunile sunt unități de analiză; nu se poate demonstra unicitatea participanților anonimi.","Pragurile minime tehnice nu garantează putere statistică sau validitate psihometrică."])
