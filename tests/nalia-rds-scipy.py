import json,subprocess
import numpy as np
from scipy import stats
a=json.loads(subprocess.check_output(["node","tests/nalia-rds-inference.js"]))
x=np.array([1,2,4,5,7,9]);y=np.array([2,5,5,7,9,12])
def close(v,w): assert np.isclose(v,w,rtol=1e-8,atol=1e-10),(v,w)
r=stats.ttest_ind(x[:3],x[3:],equal_var=False);close(a["welch"]["t"],r.statistic);close(a["welch"]["p_two_sided"],r.pvalue);close(a["welch"]["ci95_lower"],r.confidence_interval().low)
r=stats.ttest_rel(y,x);close(a["paired"]["t"],r.statistic);close(a["paired"]["p_two_sided"],r.pvalue)
r=stats.f_oneway(x[:3],x[3:]);close(a["anova"]["f"],r.statistic);close(a["anova"]["p"],r.pvalue)
r=stats.linregress(x,y);close(a["ols"]["estimate"],r.slope);close(a["ols"]["p_two_sided"],r.pvalue);close(a["ols"]["r2"],r.rvalue**2)
print("10 independent SciPy comparisons passed")
