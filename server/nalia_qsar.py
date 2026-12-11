"""NALIA independent QSAR pilot: human MAO-B assay IC50 regression.
Train only on documented experimental data; no external predictive models.
"""
import argparse
import collections
import hashlib
import json
import math
import time
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlencode, urljoin, urlsplit
from urllib.request import urlopen, Request
import numpy as np
from rdkit import Chem, DataStructs, rdBase
from rdkit.Chem.Scaffolds import MurckoScaffold
from sklearn import __version__ as sklearn_version
from sklearn.linear_model import Ridge
from sklearn.model_selection import GroupShuffleSplit, GroupKFold
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from scipy.stats import spearmanr
from nalia_molecular import molecule, GEN

VERSION="NALIA-QSAR-0.1.0"
SEED=20261211
BASE="https://www.ebi.ac.uk/chembl/api/data/"
TARGET="CHEMBL2039"
ENDPOINT="human MAO-B IC50 (nM); pIC50 = 9 - log10(IC50 in nM)"
LICENSE="https://creativecommons.org/licenses/by-sa/3.0/"
ALPHAS=(1.,10.,100.)
MIN_N=100
MIN_TEST=20

def write(path,obj):
    path.write_text(json.dumps(obj,indent=2,ensure_ascii=False,allow_nan=False),encoding="utf-8")
def sha(raw):return hashlib.sha256(raw).hexdigest()
def get(url):
    u=urlsplit(url)
    if u.scheme!="https" or u.hostname!="www.ebi.ac.uk" or not u.path.startswith("/chembl/api/data/"):
        raise ValueError("Unexpected ChEMBL URL")
    for attempt in range(3):
        try:
            with urlopen(Request(url,headers={"User-Agent":"NALIA-QSAR-research/0.1","Accept":"application/json"}),timeout=60) as r:
                raw=r.read(30*1024*1024+1)
            if len(raw)>30*1024*1024:raise ValueError("Response exceeds size limit")
            return json.loads(raw),sha(raw)
        except (OSError,TimeoutError):
            if attempt==2:raise
            time.sleep(2**attempt)
def pages(resource,params,key,provenance):
    url=BASE+resource+".json?"+urlencode({**params,"limit":500})
    seen=set()
    while url:
        if url in seen or len(seen)>=100:raise ValueError("Invalid or oversized pagination")
        seen.add(url)
        body,digest=get(url)
        provenance.append({"url":url,"sha256":digest})
        yield from body[key]
        nxt=body["page_meta"]["next"]
        url=urljoin(BASE,nxt) if nxt else None
        time.sleep(.2)

def fetch(out):
    start,_=get(BASE+"status.json")
    target,td=get(BASE+"target/"+TARGET+".json")
    if target.get("organism")!="Homo sapiens" or target.get("target_type")!="SINGLE PROTEIN" or not any(c.get("accession")=="P27338" for c in target.get("target_components",[])):
        raise ValueError("Target identity mismatch")
    provenance=[]
    assays=list(pages("assay",{"target_chembl_id":TARGET,"confidence_score":9,"relationship_type":"D","assay_type":"B","order_by":"assay_chembl_id"},"assays",provenance))
    accepted={}
    for a in assays:
        description=(a.get("description") or "").lower()
        # Conservative lexical filter: biochemical inhibition endpoint; manual assay audit still required.
        if a.get("assay_organism") not in ("Homo sapiens",None):continue
        if not any(w in description for w in ("inhibition","inhibitory")):continue
        if "activation" in description or "selectivity ratio" in description:continue
        accepted[a["assay_chembl_id"]]=a
    activities=list(pages("activity",{"target_chembl_id":TARGET,"assay_type":"B","standard_type":"IC50","standard_relation":"=","standard_units":"nM","order_by":"activity_id"},"activities",provenance))
    end,_=get(BASE+"status.json")
    if not start.get("chembl_db_version") or start.get("chembl_db_version")!=end.get("chembl_db_version"):
        raise ValueError("ChEMBL release changed or unavailable")
    raw={"target":target,"assays":list(accepted.values()),"activities":activities}
    write(out/"chembl-source.json",raw)
    manifest={"source":"ChEMBL, EMBL-EBI","license":LICENSE,"release":start,
        "retrieved_utc":datetime.now(timezone.utc).isoformat(),"target_sha256":td,
        "requests":provenance,"raw_sha256":sha((out/"chembl-source.json").read_bytes()),
        "endpoint":ENDPOINT,"assay_selection":"confidence 9, direct, binding/biochemical, inhibition description; human or unspecified assay organism on human target"}
    write(out/"source-manifest.json",manifest)
    return raw

def structure(s):
    m=molecule(s)
    canonical=Chem.MolToSmiles(m,isomericSmiles=True)
    ik=Chem.MolToInchiKey(m)
    if not ik:raise ValueError("Missing InChIKey")
    sc=MurckoScaffold.GetScaffoldForMol(m)
    scaffold=Chem.MolToSmiles(sc,isomericSmiles=False) if sc.GetNumAtoms() else "acyclic:"+ik.split("-")[0]
    return canonical,ik,scaffold

def curate(raw):
    accepted={a["assay_chembl_id"] for a in raw["assays"]}
    buckets=collections.defaultdict(list);counts=collections.Counter();seen=set()
    for r in raw["activities"]:
        counts["input"]+=1
        aid=r.get("activity_id")
        if aid is None or aid in seen:counts["duplicate_or_missing_id"]+=1;continue
        seen.add(aid)
        if r.get("assay_chembl_id") not in accepted or r.get("target_chembl_id")!=TARGET or r.get("standard_type")!="IC50" or r.get("standard_relation")!="=" or r.get("standard_units")!="nM":
            counts["ineligible_assay_or_endpoint"]+=1;continue
        if r.get("data_validity_comment") or r.get("potential_duplicate") not in (0,"0",False,None) or r.get("standard_flag") not in (1,"1",True):
            counts["quality_flag"]+=1;continue
        try:
            val=float(r["standard_value"])
            if not math.isfinite(val) or val<=0:raise ValueError("invalid IC50")
            s,key,sc=structure(r["canonical_smiles"])
            p=9-math.log10(val)
            if not 0<=p<=14:raise ValueError("outlying pIC50")
        except (ValueError,TypeError,KeyError):counts["invalid_structure_or_value"]+=1;continue
        buckets[key].append({"smiles":s,"inchikey":key,"scaffold":sc,"pic50":p,
            "activity_id":aid,"assay_id":r["assay_chembl_id"],"document_id":r.get("document_chembl_id"),
            "molecule_id":r.get("molecule_chembl_id")})
    data=[]
    for key,rs in sorted(buckets.items()):
        y=[r["pic50"] for r in rs]
        if max(y)-min(y)>2:
            counts["discordant_molecules"]+=1;counts["discordant_records"]+=len(rs);continue
        data.append({"smiles":rs[0]["smiles"],"inchikey":key,"scaffold":rs[0]["scaffold"],
            "pic50":float(np.median(y)),"replicates":len(rs),"sources":rs})
    counts["retained_molecules"]=len(data)
    counts["retained_activity_records"]=sum(r["replicates"] for r in data)
    return data,dict(counts)

def features(s):
    fp=GEN.GetFingerprint(molecule(s))
    x=np.zeros(2048,dtype=np.float64);DataStructs.ConvertToNumpyArray(fp,x)
    return x

def split(rows):
    groups=np.array([r["scaffold"] for r in rows])
    if len(rows)<MIN_N or len(set(groups))<10:raise ValueError("Insufficient independent chemical structures/scaffolds")
    a,b=next(GroupShuffleSplit(n_splits=1,test_size=.20,random_state=SEED).split(rows,groups=groups))
    if len(a)<60 or len(b)<MIN_TEST or len(set(groups[b]))<3:raise ValueError("Insufficient grouped holdout")
    assert not set(groups[a])&set(groups[b])
    return a,b,groups

def metrics(y,p):
    rho=float(spearmanr(y,p).statistic) if np.ptp(y)>0 and np.ptp(p)>0 else None
    return {"n":len(y),"mae":float(mean_absolute_error(y,p)),
        "rmse":float(np.sqrt(mean_squared_error(y,p))),"r2":float(r2_score(y,p)) if np.ptp(y)>0 else None,
        "spearman":rho}
def train(rows,out):
    dev,test,groups=split(rows)
    X=np.stack([features(r["smiles"]) for r in rows]);y=np.array([r["pic50"] for r in rows])
    folds=list(GroupKFold(n_splits=5).split(X[dev],y[dev],groups[dev]))
    scores=[]
    for alpha in ALPHAS:
        losses=[]
        for a,b in folds:
            model=Ridge(alpha=alpha,solver="lsqr").fit(X[dev[a]],y[dev[a]])
            losses.extend(abs(y[dev[b]]-model.predict(X[dev[b]])).tolist())
        scores.append({"alpha":alpha,"cv_mae":float(np.mean(losses))})
    best=min(scores,key=lambda r:r["cv_mae"])["alpha"]
    model=Ridge(alpha=best,solver="lsqr").fit(X[dev],y[dev])
    pred=model.predict(X[test])
    baseline=np.full(len(test),float(np.median(y[dev])))
    observed=metrics(y[test],pred);reference=metrics(y[test],baseline)
    report={"engine":VERSION,"endpoint":ENDPOINT,"target":TARGET,"seed":SEED,
        "software":{"rdkit":rdBase.rdkitVersion,"numpy":np.__version__,"sklearn":sklearn_version},
        "features":"Morgan radius 2, 2048 bits, chirality included",
        "model":"NALIA-trained Ridge regression from scratch",
        "split":"Murcko scaffold-grouped holdout; acyclic grouped by connectivity; 5-fold grouped CV on development only",
        "n":len(rows),"development_n":len(dev),"test_n":len(test),
        "development_scaffolds":len(set(groups[dev])),"test_scaffolds":len(set(groups[test])),
        "alpha_candidates":scores,"selected_alpha":best,"holdout":observed,"median_baseline":reference,
        "beats_baseline_mae":bool(observed["mae"]<reference["mae"]),
        "status":"research_prototype_not_validated_for_public_prediction",
        "limitations":["Assay conditions differ; pIC50 is assay-dependent, not clinical efficacy.",
        "Scaffold split is internal holdout, not independent external validation.",
        "No calibrated uncertainty or validated applicability domain yet.",
        "Clinical PD/ART panel overlap must be audited before independent application."]}
    write(out/"validation.json",report)
    write(out/"holdout.json",[{"inchikey":rows[i]["inchikey"],"scaffold":rows[i]["scaffold"],"observed":float(y[i]),"predicted":float(p)} for i,p in zip(test,pred)])
    write(out/"split.json",[{"inchikey":r["inchikey"],"partition":"development" if i in set(dev) else "holdout"} for i,r in enumerate(rows)])
    # JSON coefficients, no untrusted pickle loading. No release or UI prediction gate is enabled.
    write(out/"research-model.json",{"version":VERSION,"target":TARGET,"alpha":best,
        "coef":model.coef_.tolist(),"intercept":float(model.intercept_),
        "development_inchikeys":[rows[i]["inchikey"] for i in dev],
        "development_scaffolds":sorted(set(groups[dev])),
        "status":"internal research only","data_license":LICENSE})
    return report

def experimental_predict(smiles,model):
    """Research-only numerical inference; not exposed to public interface."""
    if model.get("version")!=VERSION or model.get("target")!=TARGET:raise ValueError("Model version/target mismatch")
    s,key,sc=structure(smiles)
    coef=np.asarray(model["coef"],dtype=float)
    intercept=float(model["intercept"])
    if coef.shape!=(2048,) or not np.all(np.isfinite(coef)) or not math.isfinite(intercept):
        raise ValueError("Invalid model")
    return {"status":"experimental_unvalidated","inchikey":key,"pic50":float(features(s)@coef+intercept),
        "seen_connectivity":any(key.split("-")[0]==k.split("-")[0] for k in model["development_inchikeys"]),
        "seen_scaffold":sc in model["development_scaffolds"],"uncertainty":"not calibrated"}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--out",type=Path,required=True);a=p.parse_args()
    a.out.mkdir(parents=True,exist_ok=False)
    raw=fetch(a.out)
    rows,counts=curate(raw)
    write(a.out/"curation.json",counts);write(a.out/"curated-dataset.json",rows)
    result=train(rows,a.out)
    print(json.dumps(result,indent=2,allow_nan=False))
if __name__=="__main__":main()
