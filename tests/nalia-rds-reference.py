"""Independent SciPy/NumPy/scikit-learn benchmark, all nine RDS methods."""
import subprocess,json,math,sys
import numpy as np
from scipy import stats
from sklearn.metrics import roc_auc_score,brier_score_loss,mean_absolute_error,mean_squared_error,r2_score
d=json.loads(subprocess.check_output(["node","tests/nalia-rds-reference-fixtures.cjs"],text=True))
res=d["results"]; count=0
def check(a,b,label):
    global count
    if not math.isclose(a,b,rel_tol=1e-8,abs_tol=1e-10):raise AssertionError(f"{label}: {a} != {b}")
    count+=1
def compare(name,expected):
    m=res[name]["metrics"]
    for k,v in expected.items():check(m[k],v,name+"."+k)
x=np.array([1,2,2,4,6,8]);y=np.array([3,4,2,6,5,10]);delta=y-x
def desc(x):return dict(n=len(x),mean=np.mean(x),sd=np.std(x,ddof=1),median=np.median(x),q1=np.quantile(x,.25),q3=np.quantile(x,.75),min=min(x),max=max(x))
compare("describe",desc(x))
for name,z in [("before",x),("after",y),("difference_after_minus_before",delta)]:
    for k,v in desc(z).items():check(res["paired"]["metrics"][name][k],v,"paired."+name+"."+k)
compare("paired",dict(positive=sum(delta>0),zero=sum(delta==0),negative=sum(delta<0)))
compare("correlation",dict(pearson=stats.pearsonr(x,y).statistic,spearman=stats.spearmanr(x,y).statistic))
compare("regression",dict(mae=mean_absolute_error(x,y),rmse=np.sqrt(mean_squared_error(x,y)),bias_predicted_minus_observed=np.mean(delta),r2=r2_score(x,y),spearman=stats.spearmanr(x,y).statistic))
for name,t,est,se in [("welch",stats.ttest_ind(x[:3],x[3:],equal_var=False),np.mean(x[:3])-np.mean(x[3:]),np.sqrt(np.var(x[:3],ddof=1)/3+np.var(x[3:],ddof=1)/3)),("paired_t",stats.ttest_rel(y,x),np.mean(delta),stats.sem(delta))]:
    ci=t.confidence_interval()
    compare(name,dict(estimate=est,standard_error=se,t=t.statistic,df=t.df,p_two_sided=t.pvalue,ci95_lower=ci.low,ci95_upper=ci.high))
for name,groups in [("anova",[x[:3],x[3:]]),("anova3",[np.array([2,3]),np.array([4,9]),np.array([10,12,8])])]:
    f=stats.f_oneway(*groups);z=np.concatenate(groups);ss=sum(len(g)*(np.mean(g)-np.mean(z))**2 for g in groups)
    compare(name,dict(f=f.statistic,p=f.pvalue,df1=len(groups)-1,df2=len(z)-len(groups),eta_squared=ss/sum((z-np.mean(z))**2)))
    for i,g in enumerate(groups):
        for k,v in dict(n=len(g),mean=np.mean(g),sd=np.std(g,ddof=1)).items():check(res[name]["metrics"]["groups"][i][k],v,name+".group."+k)
r=stats.linregress(x,y);q=stats.t.ppf(.975,len(x)-2)
compare("ols",dict(estimate=r.slope,intercept=r.intercept,r2=r.rvalue**2,standard_error=r.stderr,t=r.slope/r.stderr,df=len(x)-2,p_two_sided=r.pvalue,ci95_lower=r.slope-q*r.stderr,ci95_upper=r.slope+q*r.stderr))
a=[0,1,0,1,0,1,1];b=[.1,.8,.4,.8,.4,.9,.2]
compare("binary",dict(positives=sum(a),negatives=len(a)-sum(a),roc_auc=roc_auc_score(a,b),brier=brier_score_loss(a,b),mean_probability=np.mean(b),observed_prevalence=np.mean(a)))
for k,v in res.items():check(v["eligible"],7 if k in ["binary","anova3"] else 6,k+".eligible")
print(f"PASS: {count} numeric comparisons, all nine methods + three-group ANOVA; synthetic data, SciPy/NumPy/scikit-learn references.")
