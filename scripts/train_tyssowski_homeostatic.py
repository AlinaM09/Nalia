"""Reproduce the exploratory Tyssowski Figure 1-1 group-split model from the original spreadsheet.
Usage: python train_tyssowski.py input.xlsx output.json
"""
import sys,json,hashlib
import numpy as np,pandas as pd,openpyxl
from sklearn.model_selection import GroupKFold,GridSearchCV,LeaveOneGroupOut,cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge,LogisticRegression
from sklearn.metrics import r2_score,roc_auc_score,brier_score_loss
p,out=sys.argv[1:3]
w=openpyxl.load_workbook(p,read_only=True,data_only=True)
rows=[]
def features(q,t):
 b=q.mean();s=t.mean()
 return [np.log2(b),np.log2(s/b),q.std()/b,t.std()/s,np.polyfit(np.arange(36),np.log1p(q),1)[0],np.polyfit(np.arange(36),np.log1p(t),1)[0],np.mean(q==0),np.mean(t==0)]
for sh in w.worksheets:
 if not sh.title.startswith('PTX '):continue
 a=list(sh.values);v=np.asarray(a[1:],float);rep=sh.title.split()[1]
 assert v.shape[0]==397 and np.isfinite(v).all() and (v>=0).all()
 for j,u in enumerate(a[0]):
  q=v[:36,j];t=v[42:78,j];f=v[360:396,j].mean()
  if not (t.mean()>0 and q.mean()>0 and f>0):raise ValueError((rep,u,q.mean(),t.mean(),f))
  rows.append([rep,u,np.log2(f/q.mean()),*features(q,t)])
names=['baseline','response','cv_base','cv_stim','slope_base','slope_stim','zero_base','zero_stim']
d=pd.DataFrame(rows,columns=['replicate','unit','y',*names]);X=d[names].to_numpy();y=d.y.to_numpy();g=d.replicate
def ridge():return GridSearchCV(make_pipeline(StandardScaler(),Ridge()),{'ridge__alpha':[.1,1,10,100,1000]},cv=GroupKFold(3),scoring='neg_mean_absolute_error')
def fitted(m):
 return {'mean':m[0].mean_.tolist(),'scale':m[0].scale_.tolist(),'coef':m[1].coef_.reshape(-1).tolist(),'intercept':float(np.asarray(m[1].intercept_).reshape(-1)[0])}
pred=cross_val_predict(ridge(),X,y,groups=g,cv=LeaveOneGroupOut(),params={'groups':g});mod=ridge().fit(X,y,groups=g)
r={'source_doi':'10.1523/JNEUROSCI.1108-19.2019','source_sha256':hashlib.sha256(open(p,'rb').read()).hexdigest(),'units':len(y),'groups':g.nunique(),'window_indices_zero_based':{'baseline':[0,36],'stimulation':[42,78],'final':[360,396]},'features':names,'training_feature_min':X.min(0).tolist(),'training_feature_max':X.max(0).tolist(),'ridge':{**fitted(mod.best_estimator_),'alpha':mod.best_params_['ridge__alpha']},'validation':{'ridge':{'mae':float(np.mean(abs(y-pred))),'rmse':float(np.sqrt(np.mean((y-pred)**2))),'r2':r2_score(y,pred)}},'logistic':{}}
for name,th in [('strict',float(np.log2(1.3))),('broad',1.)]:
 z=(abs(y)<=th).astype(int);m=make_pipeline(StandardScaler(),LogisticRegression(C=1,max_iter=1000));pr=cross_val_predict(m,X,z,groups=g,cv=LeaveOneGroupOut(),method='predict_proba')[:,1];m.fit(X,z);r['logistic'][name]={**fitted(m),'log2_threshold':th};r['validation'][name]={'auc':roc_auc_score(z,pr),'brier':brier_score_loss(z,pr),'prevalence':float(z.mean())}
json.dump(r,open(out,'w'),indent=2,allow_nan=False)
print(json.dumps({k:r[k] for k in ['units','groups','validation']},indent=2));print('alpha',r['ridge']['alpha'])
