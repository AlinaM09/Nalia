"""Frozen BBB model transfer evaluation on B3DB; no refitting or clinical claims."""
import argparse,csv,hashlib,json,math,collections
from pathlib import Path
import numpy as np
from rdkit import Chem,DataStructs,rdBase
from rdkit.Chem import rdFingerprintGenerator
from rdkit.Chem.MolStandardize import rdMolStandardize
from scipy.special import expit
from sklearn.metrics import roc_auc_score,average_precision_score,balanced_accuracy_score,brier_score_loss
import nalia_qsar as q

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
tautomer_fallbacks=0
def key(smiles):
    global tautomer_fallbacks
    m=Chem.MolFromSmiles(smiles)
    if m is None:raise ValueError("Invalid structure")
    m=rdMolStandardize.FragmentParent(m)
    m=rdMolStandardize.Uncharger().uncharge(m)
    plain=Chem.MolToInchiKey(m).split("-")[0]
    if not plain:raise ValueError("Missing connectivity")
    keys={plain}
    try:
        t=rdMolStandardize.TautomerEnumerator().Canonicalize(m)
        k=Chem.MolToInchiKey(t).split("-")[0]
        if k:keys.add(k)
        else:tautomer_fallbacks+=1
    except (ValueError,RuntimeError):tautomer_fallbacks+=1
    return keys,m

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--frozen",type=Path,required=True);p.add_argument("--candidate",type=Path,required=True);p.add_argument("--out",type=Path,required=True)
    a=p.parse_args()
    modelpath=a.frozen/"BBB-model.json"; raw=a.frozen/"BBB-source.tab"; meta=json.loads((a.frozen/"BBB-source.json").read_text())
    if sha(raw)!=meta["sha256"]:raise ValueError("Frozen reference checksum mismatch")
    model=json.loads(modelpath.read_text())
    coef=np.asarray(model["coef"],float);intercept=float(model["intercept"])
    if model["version"]!="NALIA-NMPI-0.2.0" or model["endpoint"]!="BBB" or coef.shape!=(2048,) or not np.isfinite(coef).all() or not math.isfinite(intercept):raise ValueError("Invalid frozen model")
    raw_bytes=a.candidate.read_bytes()
    blob=hashlib.sha1(b"blob "+str(len(raw_bytes)).encode()+b"\x00"+raw_bytes).hexdigest()
    if blob!="ae21ca402d571dd5373d21061acef789533bb54f":raise ValueError("Candidate B3DB blob mismatch")
    gen=rdFingerprintGenerator.GetMorganGenerator(radius=2,fpSize=2048,includeChirality=False)
    reference={};bad_ref=0
    with raw.open(encoding="utf-8-sig",newline="") as stream:
        for r in csv.DictReader(stream,delimiter="\t"):
            try:
                ks,m=key(r["Drug"]);fp=gen.GetFingerprint(m)
                for k in ks:reference[k]=fp
            except (ValueError,RuntimeError):bad_ref+=1
    # Include every curated compound, both development and internal holdout.
    for r in json.loads((a.frozen/"BBB-dataset.json").read_text()):
        try:
            ks,m=key(r["smiles"]);fp=gen.GetFingerprint(m)
            for k in ks:reference[k]=fp
        except (ValueError,RuntimeError):bad_ref+=1
    fps=list(reference.values())
    counts=collections.Counter();buckets=collections.defaultdict(list)
    with a.candidate.open(encoding="utf-8-sig",newline="") as stream:
        for r in csv.DictReader(stream,delimiter="\t"):
            counts["input"]+=1
            if r["BBB+/BBB-"] not in ("BBB+","BBB-"):counts["unknown_label"]+=1;continue
            if not r["reference"].strip():counts["missing_reference"]+=1;continue
            try:
                s=r["SMILES"];q.structure(s);ks,m=key(s)
            except (ValueError,RuntimeError):counts["invalid_or_multicomponent"]+=1;continue
            if ks.intersection(reference):counts["overlap_reference"]+=1;continue
            buckets[Chem.MolToInchiKey(m).split("-")[0]].append((s,int(r["BBB+/BBB-"]=="BBB+"),gen.GetFingerprint(m)))
    rows=[]
    for k,rs in sorted(buckets.items()):
        if len(set(r[1] for r in rs))!=1:counts["conflicting_connectivity"]+=len(rs);continue
        counts["duplicate_rows"]+=len(rs)-1
        s,y,fp=sorted(rs,key=lambda r:r[0])[0]
        similarity=max(DataStructs.BulkTanimotoSimilarity(fp,fps))
        probability=float(expit(q.features(s)@coef+intercept))
        rows.append((y,probability,similarity))
    def metrics(subset):
        y=np.array([r[0] for r in subset]);p=np.array([r[1] for r in subset]);n=len(y)
        if n<20 or len(set(y))!=2:return {"n":n,"positive":int(y.sum()),"status":"insufficient"}
        return {"n":n,"positive":int(y.sum()),"roc_auc":float(roc_auc_score(y,p)),"average_precision":float(average_precision_score(y,p)),"balanced_accuracy":float(balanced_accuracy_score(y,p>=.5)),"brier":float(brier_score_loss(y,p))}
    report={"status":"external_candidate_transfer_not_independent_validation","model":"frozen original BBB v0.2","model_sha256":sha(modelpath),"original_reference_sha256":sha(raw),"candidate_sha256":sha(a.candidate),"candidate_git_blob":blob,"candidate_reference":"Meng et al. Scientific Data 2021 doi:10.1038/s41597-021-01069-5; B3DB snapshot 75dab1cc607bb7a03f3de5c576cffd223e767844","candidate_license":"CC0 per repository","rdkit":rdBase.rdkitVersion,"reference_connectivity_n":len(reference),"raw_reference_parse_failures":bad_ref,"tautomer_fallbacks":tautomer_fallbacks,"curation":dict(counts),"connectivity_nonoverlap":metrics(rows),"similarity_le_0_8":metrics([r for r in rows if r[2]<=.8]),"limitations":"Source collections can overlap at study level; individual publication/assay independence not established. Reference parse failures, tautomer canonicalization fallbacks/limits, possible tautomer duplicates and endpoint heterogeneity limit interpretation. No tuning on candidates; model not released."}
    a.out.write_text(json.dumps(report,indent=2,allow_nan=False),encoding="utf-8")
    print("BBB_TRANSFER_REPORT "+json.dumps(report,allow_nan=False))
if __name__=="__main__":main()
