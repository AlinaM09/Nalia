"""NALIA independent research models: calibration, external evaluation, BBB and Ames."""
import argparse,csv,io,json,math,collections
from pathlib import Path
from urllib.request import urlopen,Request
from datetime import datetime,timezone
import numpy as np
from sklearn.linear_model import Ridge,LogisticRegression
from sklearn.model_selection import GroupShuffleSplit,GroupKFold
from sklearn.metrics import roc_auc_score,average_precision_score,balanced_accuracy_score,brier_score_loss
import nalia_qsar as q

VERSION="NALIA-NMPI-0.2.0"
def quantile(scores,alpha=.10):
    a=np.sort(np.asarray(scores,float));n=len(a);k=math.ceil((n+1)*(1-alpha))
    if not n or not np.all(np.isfinite(a)) or k>n:raise ValueError("Insufficient calibration groups")
    return float(a[k-1])

def calibration(rows,partitions,out):
    groups=np.array([r["scaffold"] for r in rows]);y=np.array([r["pic50"] for r in rows])
    parts={r["inchikey"]:r["partition"] for r in partitions}
    if set(parts)!=set(r["inchikey"] for r in rows):raise ValueError("Partition mismatch")
    dev=np.array([i for i,r in enumerate(rows) if parts[r["inchikey"]]=="development"])
    test=np.array([i for i,r in enumerate(rows) if parts[r["inchikey"]]=="holdout"])
    if len(dev)+len(test)!=len(rows) or set(groups[dev])&set(groups[test]):raise ValueError("Invalid original split")
    f,c=next(GroupShuffleSplit(n_splits=1,test_size=.25,random_state=q.SEED+1).split(dev,groups=groups[dev]))
    fit,cal=dev[f],dev[c];X=np.stack([q.features(r["smiles"]) for r in rows])
    assert not set(groups[fit])&set(groups[cal])
    folds=list(GroupKFold(n_splits=5).split(X[fit],y[fit],groups[fit]))
    losses={}
    for alpha in q.ALPHAS:
        errs=[]
        for a,b in folds:
            m=Ridge(alpha=alpha,solver="lsqr").fit(X[fit[a]],y[fit[a]])
            errs.extend(abs(y[fit[b]]-m.predict(X[fit[b]])).tolist())
        losses[alpha]=float(np.mean(errs))
    best=min(losses,key=losses.get)
    model=Ridge(alpha=best,solver="lsqr").fit(X[fit],y[fit])
    errs=abs(y[cal]-model.predict(X[cal]))
    maxima=[max(errs[groups[cal]==g]) for g in sorted(set(groups[cal]))]
    width=quantile(maxima)
    pred=model.predict(X[test]);hit=abs(y[test]-pred)<=width
    group_hit=[bool(np.all(hit[groups[test]==g])) for g in sorted(set(groups[test]))]
    report={"engine":VERSION,"endpoint":q.ENDPOINT,"fit_n":len(fit),"calibration_n":len(cal),"test_n":len(test),
        "calibration_scaffolds":len(maxima),"test_scaffolds":len(group_hit),"alpha":best,
        "nominal_coverage":.90,"half_width_pic50":width,"observed_molecule_coverage":float(hit.mean()),
        "observed_scaffold_coverage":float(np.mean(group_hit)),"holdout":q.metrics(y[test],pred),
        "method":"Split conformal using maximum absolute residual per calibration scaffold; 90% nominal simultaneous coverage for exchangeable scaffold groups. Original holdout reused for exploratory evaluation, not a fresh independent test.",
        "status":"research_only","limitations":"No coverage guarantee under distribution shift or nonexchangeable scaffold groups."}
    q.write(out/"maob-calibration.json",report)
    q.write(out/"maob-calibrated-model.json",{"version":VERSION,"coef":model.coef_.tolist(),"intercept":float(model.intercept_),"half_width":width,
        "all_reference_connectivity":sorted(set(r["inchikey"].split("-")[0] for r in rows)),
        "all_reference_documents":sorted(set(str(s["document_id"]) for r in rows for s in r["sources"] if s.get("document_id"))),
        "status":"research_only"})
    print("MAOB_CALIBRATION",json.dumps(report,allow_nan=False))
    return report

DATASETS={"BBB":{"id":4259566,"name":"BBB_Martins","reference":"Martins et al., J Chem Inf Model 2012;52:1686–1697; MoleculeNet/TDC","license":"TDC lists CC BY 4.0; original license not specified","meaning":"Binary blood-brain barrier penetration label"},
          "AMES":{"id":4259564,"name":"AMES","reference":"Xu et al., J Chem Inf Model 2012;52:2840–2847; TDC","license":"CC BY 4.0","meaning":"Bacterial reverse mutation assay label"}}
def load_tdc(kind,out):
    d=DATASETS[kind];url="https://dataverse.harvard.edu/api/access/datafile/"+str(d["id"])
    with urlopen(Request(url,headers={"User-Agent":"NALIA-research/0.2"}),timeout=120) as r:raw=r.read(15*1024*1024+1)
    if len(raw)>15*1024*1024:raise ValueError("Oversized source")
    (out/(kind+"-source.tab")).write_bytes(raw)
    q.write(out/(kind+"-source.json"),{**d,"url":url,"sha256":q.sha(raw),"retrieved_utc":datetime.now(timezone.utc).isoformat()})
    return list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig")),delimiter="\t"))
def curate_binary(records):
    buckets=collections.defaultdict(list);counts=collections.Counter()
    for r in records:
        counts["input"]+=1
        if not {"Drug","Y"}<=r.keys():raise ValueError("TDC schema mismatch")
        try:
            s,k,g=q.structure(r["Drug"]);v=float(r["Y"])
            if v not in (0,1):raise ValueError("Nonbinary label")
        except (ValueError,TypeError):counts["invalid"]+=1;continue
        buckets[k.split("-")[0]].append((s,k,g,int(v)))
    rows=[]
    for key,rs in sorted(buckets.items()):
        if len(set(r[3] for r in rs))!=1:counts["conflicting_connectivity"]+=1;continue
        # Avoid selecting one arbitrary stereoisomer among different structures.
        if len(set(r[1] for r in rs))!=1:counts["ambiguous_stereochemistry"]+=1;continue
        s,k,g,v=rs[0];rows.append({"smiles":s,"inchikey":k,"scaffold":g,"y":v})
    counts["retained"]=len(rows);return rows,dict(counts)
def binary_model(kind,rows,out):
    g=np.array([r["scaffold"] for r in rows]);y=np.array([r["y"] for r in rows])
    if len(rows)<100 or len(set(g))<10:raise ValueError("Insufficient structures")
    dev,test=next(GroupShuffleSplit(n_splits=1,test_size=.20,random_state=q.SEED).split(rows,groups=g))
    if any(len(set(y[ix]))<2 for ix in (dev,test)):raise ValueError("Both classes required")
    X=np.stack([q.features(r["smiles"]) for r in rows])
    folds=list(GroupKFold(n_splits=5).split(X[dev],y[dev],g[dev]))
    scores=[]
    for C in (.1,1.,10.):
        loss=[]
        for a,b in folds:
            if len(set(y[dev[a]]))<2:raise ValueError("Single class in training fold")
            model=LogisticRegression(C=C,max_iter=2000,solver="liblinear",random_state=q.SEED).fit(X[dev[a]],y[dev[a]])
            loss.extend((y[dev[b]]-model.predict_proba(X[dev[b]])[:,1])**2)
        scores.append((float(np.mean(loss)),C))
    C=min(scores)[1];m=LogisticRegression(C=C,max_iter=2000,solver="liblinear",random_state=q.SEED).fit(X[dev],y[dev])
    p=m.predict_proba(X[test])[:,1];base=np.full(len(test),float(y[dev].mean()))
    r={"engine":VERSION,"endpoint":DATASETS[kind]["meaning"],"n":len(rows),"development_n":len(dev),"test_n":len(test),
        "development_scaffolds":len(set(g[dev])),"test_scaffolds":len(set(g[test])),
        "roc_auc":float(roc_auc_score(y[test],p)),"average_precision":float(average_precision_score(y[test],p)),
        "balanced_accuracy":float(balanced_accuracy_score(y[test],p>=.5)),"brier":float(brier_score_loss(y[test],p)),
        "baseline_brier":float(brier_score_loss(y[test],base)),"selected_C":C,"cv_brier":scores,
        "test_positive":int(y[test].sum()),"seed":q.SEED,"status":"research_only",
        "limitations":"Internal scaffold holdout; no external validation, probability calibration or individual safety claim."}
    q.write(out/(kind+"-validation.json"),r)
    q.write(out/(kind+"-model.json"),{"version":VERSION,"endpoint":kind,"coef":m.coef_[0].tolist(),"intercept":float(m.intercept_[0]),"status":"research_only"})
    q.write(out/(kind+"-split.json"),[{"inchikey":row["inchikey"],"scaffold":row["scaffold"],"partition":"development" if i in set(dev) else "holdout"} for i,row in enumerate(rows)])
    print(kind+"_VALIDATION",json.dumps(r,allow_nan=False));return r

def external_evaluation(model,records,manifest):
    # External IC50 records must be independently curated, with document mapping
    # audited against the complete original ChEMBL source, not only development.
    if manifest.get("target")!=q.TARGET or manifest.get("endpoint")!=q.ENDPOINT or not manifest.get("source") or not manifest.get("license") or manifest.get("independence_audit")!="reviewed_nonoverlapping_publications":
        raise ValueError("External dataset provenance and documented independence audit required")
    old=set(model["all_reference_connectivity"]);docs=set(model["all_reference_documents"])
    coef=np.asarray(model["coef"],float);intercept=float(model["intercept"]);w=float(model["half_width"])
    if coef.shape!=(2048,) or not np.all(np.isfinite(coef)) or not math.isfinite(intercept) or not math.isfinite(w) or w<0:raise ValueError("Invalid model")
    accepted=collections.defaultdict(list);excluded=0
    for r in records:
        if not r.get("publication_id") or not r.get("document_overlap_checked") is True or r["publication_id"] in docs:
            raise ValueError("Unreviewed or overlapping publication")
        s,k,g=q.structure(r["smiles"]);v=float(r["ic50_nm"])
        if not math.isfinite(v) or v<=0:raise ValueError("Invalid exact IC50")
        if k.split("-")[0] in old:excluded+=1;continue
        accepted[k].append((s,9-math.log10(v)))
    y=[];p=[]
    for rs in accepted.values():
        vals=[x[1] for x in rs]
        if max(vals)-min(vals)>2:continue
        y.append(float(np.median(vals)));p.append(float(q.features(rs[0][0])@coef+intercept))
    if len(y)<20:raise ValueError("Fewer than 20 eligible external molecules")
    y,p=np.array(y),np.array(p)
    return {"external":q.metrics(y,p),"interval_coverage":float(np.mean(abs(y-p)<=w)),
        "excluded_overlap_records":excluded,"manifest":manifest,
        "status":"external_evaluation_requires_independent_provenance_confirmation"}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--out",type=Path,required=True)
    p.add_argument("--maob",type=Path);p.add_argument("--binary",choices=tuple(DATASETS));a=p.parse_args()
    a.out.mkdir(parents=True,exist_ok=True)
    if a.maob:
        calibration(json.loads((a.maob/"curated-dataset.json").read_text()),json.loads((a.maob/"split.json").read_text()),a.out)
    elif a.binary:
        rows,counts=curate_binary(load_tdc(a.binary,a.out));q.write(a.out/(a.binary+"-curation.json"),counts)
        q.write(a.out/(a.binary+"-dataset.json"),rows);binary_model(a.binary,rows,a.out)
    else:p.error("Select an analysis")
if __name__=="__main__":main()
