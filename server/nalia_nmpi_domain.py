"""NMPI structural applicability domain, internal evaluation only.
Fit the boundary on the actual model-fitting rows, excluding same-scaffold
neighbors when deriving its threshold; never select a threshold on test errors.
"""
import argparse,json,math
from pathlib import Path
import numpy as np
from rdkit import DataStructs, Chem
from rdkit.Chem import Descriptors
from sklearn.model_selection import GroupShuffleSplit
from sklearn.linear_model import Ridge, LogisticRegression
from sklearn.metrics import roc_auc_score,brier_score_loss,balanced_accuracy_score
from scipy.special import expit
import nalia_qsar as q
from nalia_molecular import GEN,molecule
VERSION="NALIA-NMPI-AD-0.1.0"
def fp(s):return GEN.GetFingerprint(molecule(s))
def descriptors(s):
    m=molecule(s)
    return [Descriptors.MolWt(m),Descriptors.MolLogP(m),Descriptors.TPSA(m),Descriptors.NumHDonors(m),Descriptors.NumHAcceptors(m)]
def nearest(f, refs, exclude=None):
    vals=np.asarray(DataStructs.BulkTanimotoSimilarity(f,refs),float)
    if exclude is not None:vals[np.asarray(exclude,bool)]=-1
    if not len(vals) or np.max(vals)<0:raise ValueError("No reference neighbors")
    return float(np.max(vals))
def boundary(rows):
    if len(rows)<20 or len(set(r["scaffold"] for r in rows))<2:raise ValueError("Insufficient fitting domain")
    fps=[fp(r["smiles"]) for r in rows]
    groups=np.array([r["scaffold"] for r in rows])
    scores=np.array([nearest(f,fps,groups==g) for f,g in zip(fps,groups)])
    d=np.array([descriptors(r["smiles"]) for r in rows])
    return fps,float(np.quantile(scores,.05)),np.min(d,axis=0),np.max(d,axis=0),scores
def classify(s,refs,threshold,lower,upper):
    score=nearest(fp(s),refs)
    d=np.asarray(descriptors(s))
    flags=[name for name,v,lo,hi in zip(("MW","logP","TPSA","HBD","HBA"),d,lower,upper) if v<lo-1e-9 or v>hi+1e-9]
    return {"max_tanimoto":score,"descriptor_outside_training_range":flags,"inside_operational_domain":bool(score>=threshold and not flags)}
def load(kind, source, modeldir):
    if kind=="MAOB":
        rows=json.loads((source/"curated-dataset.json").read_bytes())
        parts=json.loads((source/"split.json").read_bytes())
        modelbytes=(modeldir/"maob-calibrated-model.json").read_bytes()
        if q.sha(modelbytes)!="fd03ce3bd61fc0bc51830ceefdf9ce6e6ce1165eba7b74c403d3d541f148b5d9":raise ValueError("MAO-B frozen model hash mismatch")
        model=json.loads(modelbytes)
        report=json.loads((modeldir/"maob-calibration.json").read_bytes())
    else:
        rows=json.loads((modeldir/(kind+"-dataset.json")).read_bytes())
        parts=json.loads((modeldir/(kind+"-split.json")).read_bytes())
        modelbytes=(modeldir/(kind+"-model.json")).read_bytes()
        model=json.loads(modelbytes)
        report=json.loads((modeldir/(kind+"-validation.json")).read_bytes())
        if model.get("endpoint")!=kind:raise ValueError("Endpoint mismatch")
    if model.get("version")!="NALIA-NMPI-0.2.0":raise ValueError("Version mismatch")
    part={r["inchikey"]:r["partition"] for r in parts}
    if len(part)!=len(rows) or set(part)!=set(r["inchikey"] for r in rows):raise ValueError("Split mismatch")
    g=np.array([r["scaffold"] for r in rows])
    dev=np.array([i for i,r in enumerate(rows) if part[r["inchikey"]]=="development"])
    test=np.array([i for i,r in enumerate(rows) if part[r["inchikey"]]=="holdout"])
    if len(dev)+len(test)!=len(rows) or set(g[dev])&set(g[test]):raise ValueError("Split leakage")
    if kind=="MAOB":
        f,c=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=q.SEED+1).split(dev,groups=g[dev]))
        fit,cal=dev[f],dev[c]
        if len(fit)!=report["fit_n"] or len(cal)!=report["calibration_n"] or len(test)!=report["test_n"] or set(g[fit])&set(g[cal]):raise ValueError("Calibration split mismatch")
        estimator=Ridge(alpha=report["alpha"],solver="lsqr")
        label="pic50"
    else:
        fit=dev
        if len(fit)!=report["development_n"] or len(test)!=report["test_n"]:raise ValueError("Model partition mismatch")
        estimator=LogisticRegression(C=report["selected_C"],max_iter=2000,solver="liblinear",random_state=q.SEED)
        label="y"
    X=np.stack([q.features(r["smiles"]) for r in rows]);y=np.array([r[label] for r in rows])
    coef=np.asarray(model["coef"],float);intercept=float(model["intercept"])
    if coef.shape!=(2048,) or not np.all(np.isfinite(coef)) or not math.isfinite(intercept):raise ValueError("Invalid coefficients")
    # Verify exact fitting partition independently by reconstructing coefficients.
    estimator.fit(X[fit],y[fit])
    if not np.allclose(estimator.coef_.ravel(),coef,rtol=1e-6,atol=1e-8) or not np.allclose(estimator.intercept_,intercept,rtol=1e-6,atol=1e-8):raise ValueError("Reconstructed fitting model differs")
    p=X[test]@coef+intercept
    if kind!="MAOB":p=expit(p)
    return [rows[i] for i in fit],[rows[i] for i in test],y[test],p,model,q.sha(modelbytes)
def metrics(kind,y,p,model):
    if not len(y):return {"n":0}
    if kind=="MAOB":
        r=q.metrics(y,p) if len(y)>1 else {"n":1,"mae":float(abs(y-p)[0]),"rmse":float(abs(y-p)[0]),"r2":None,"spearman":None}
        r["interval_coverage"]=float(np.mean(abs(y-p)<=model["half_width"]))
        return r
    return {"n":len(y),"roc_auc":float(roc_auc_score(y,p)) if len(set(y))==2 else None,"brier":float(brier_score_loss(y,p,labels=[0,1])),"balanced_accuracy":float(balanced_accuracy_score(y,p>=.5)) if len(set(y))==2 else None}
def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument("--kind",choices=["MAOB","BBB","AMES"],required=True)
    for name in ("source","modeldir","out"):a.add_argument("--"+name,type=Path,required=True)
    a=a.parse_args()
    fit,test,y,p,m,digest=load(a.kind,a.source,a.modeldir)
    fps,t,lo,hi,scores=boundary(fit)
    results=[classify(r["smiles"],fps,t,lo,hi) for r in test]
    inside=np.array([r["inside_operational_domain"] for r in results])
    report={"engine":VERSION,"endpoint":a.kind,"frozen_model_sha256":digest,"fit_n":len(fit),"test_n":len(test),"threshold":t,
    "method":"5th percentile of training nearest-neighbor Tanimoto excluding same scaffold; AND all five descriptors within observed fit ranges",
    "fingerprint":"Morgan radius 2, 2048 bits, chirality included","descriptors":["MW","logP","TPSA","HBD","HBA"],"fit_descriptor_min":lo.tolist(),"fit_descriptor_max":hi.tolist(),
    "test_inside_n":int(inside.sum()),"test_inside_fraction":float(inside.mean()),
    "inside":metrics(a.kind,y[inside],p[inside],m),"outside":metrics(a.kind,y[~inside],p[~inside],m),
    "status":"operational_domain_internal_research_only","limitations":"Heuristic structural and descriptor domain; reused internal holdout; no external reliability or regulatory validation. Threshold was not selected using holdout outcomes. Descriptor min/max do not guarantee joint coverage."}
    a.out.mkdir(parents=True,exist_ok=True)
    q.write(a.out/"domain-report.json",report)
    q.write(a.out/"domain-test.json",[{"inchikey":r["inchikey"],**v,"observed":float(o),"prediction":float(z)} for r,v,o,z in zip(test,results,y,p)])
    # Keep fitting structures in short-lived audit artifact, not public repo.
    q.write(a.out/"domain-reference.json",{"model_sha256":digest,"threshold":t,"lower":lo.tolist(),"upper":hi.tolist(),"fit_smiles":[r["smiles"] for r in fit]})
    print(json.dumps(report,indent=2,allow_nan=False))
if __name__=="__main__":main()
