"""Screen external candidate structures against immutable MAO-B source. No prediction."""
import argparse,json,math,collections
from pathlib import Path
from rdkit import Chem
from rdkit.Chem import Descriptors
import nalia_qsar as q

def screen(dataset, raw, model):
    reference=set()
    invalid=0
    for r in raw["activities"]:
        try:
            _,key,_=q.structure(r["canonical_smiles"])
            reference.add(key.split("-")[0])
        except (ValueError,TypeError,KeyError):
            invalid+=1
    curated=set(model["all_reference_connectivity"])
    if not curated or not curated<=reference:
        raise ValueError("Frozen curated reference not contained in raw source")
    result=[]
    seen=set()
    for r in dataset["records"]:
        s,key,scaffold=q.structure(r["smiles"])
        conn=key.split("-")[0]
        if conn in seen:raise ValueError("Duplicate candidate connectivity")
        seen.add(conn)
        mw=Descriptors.MolWt(Chem.MolFromSmiles(s))
        delta=abs(mw-float(r["reported_mw"]))
        value=float(r["ic50_um"])
        if r["relation"]!="=" or not math.isfinite(value) or value<=0:raise ValueError("Non-exact IC50")
        flags=[]
        if delta>.10:flags.append("molecular_weight_mismatch")
        if conn in reference:flags.append("raw_reference_connectivity_overlap")
        if conn in curated:flags.append("curated_reference_connectivity_overlap")
        if r.get("known_prior_structure"):flags.append("previously_reported_structure")
        result.append({"compound":r["compound"],"canonical_smiles":s,"inchikey":key,"scaffold":scaffold,"ic50_nm":value*1000,"calculated_mw":mw,"reported_mw":r["reported_mw"],"flags":flags})
    counts=collections.Counter(flag for row in result for flag in row["flags"])
    return {"status":"candidate_screen_only","candidate_count":len(result),"raw_reference_connectivity_count":len(reference),"raw_rows_unparseable":invalid,"curated_reference_count":len(curated),"flags":dict(counts),"no_flags":sum(not r["flags"] for r in result),"eligible_for_external_validation":0,"reason":"Independent structure review, species and bibliographic independence unresolved; fewer than 20 candidates in this publication.","rows":result}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","calibration","candidates","out"):p.add_argument("--"+name,type=Path,required=True)
    a=p.parse_args()
    raw=(a.source/"chembl-source.json").read_bytes()
    model=(a.calibration/"maob-calibrated-model.json").read_bytes()
    candidates=a.candidates.read_bytes()
    manifest=json.loads((a.source/"source-manifest.json").read_bytes())
    if q.sha(raw)!=manifest["raw_sha256"]:raise ValueError("Source hash mismatch")
    if q.sha(model)!="fd03ce3bd61fc0bc51830ceefdf9ce6e6ce1165eba7b74c403d3d541f148b5d9":raise ValueError("Frozen model hash mismatch")
    report=screen(json.loads(candidates),json.loads(raw),json.loads(model))
    report["input_sha256"]={"raw":q.sha(raw),"model":q.sha(model),"candidates":q.sha(candidates)}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    q.write(a.out,report)
    print(json.dumps({k:v for k,v in report.items() if k!="rows"},indent=2,allow_nan=False))
if __name__=="__main__":main()
