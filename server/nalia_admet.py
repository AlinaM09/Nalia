"""Optional ADMET-AI adapter, in its own environment.
Only explicitly selected small-molecule structures; no clinical decision support.
"""
import argparse
import csv
import json
import math
import hashlib
from pathlib import Path
from importlib.metadata import version
from rdkit import Chem
from nalia_molecular import molecule,properties

VERSION="NALIA-ADMET-ADAPTER-0.1.0"
EXPECTED="2.0.1"
def predict_records(report,model=None):
    rows=report.get("records",[])
    results=[]
    for row in rows:
        p=row.get("calculated")
        if not p:
            results.append({"name":row.get("name"),"status":"not_predicted","reason":"Missing verified/calculated structure"});continue
        try:
            s=p["smiles"]
            verified=properties(s)
            if verified["inchikey"]!=p["inchikey"]:
                raise ValueError("Structure identity mismatch")
            if row.get("cid")==2800 or verified["unspecified_stereo_centers"]:
                raise ValueError("Unresolved stereochemistry or mixture; curate individual stereoisomers first")
        except (ValueError,KeyError,TypeError) as e:
            results.append({"name":row.get("name"),"status":"not_predicted","reason":str(e)});continue
        if model is None:
            if version("admet-ai")!=EXPECTED:raise RuntimeError("Unexpected ADMET-AI package version")
            from admet_ai import ADMETModel
            model=ADMETModel(include_physchem=False,drugbank_path=None,num_workers=0)
        raw=model.predict(smiles=s)
        if not isinstance(raw,dict) or not raw:raise RuntimeError("Unexpected ADMET-AI prediction schema")
        values={}
        for key,value in raw.items():
            value=float(value)
            values[str(key)]=value if math.isfinite(value) else None
        results.append({"name":row.get("name"),"cid":row.get("cid"),"smiles":s,
                        "inchikey":verified["inchikey"],"status":"predicted","predictions":values})
    return results

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("report",type=Path);p.add_argument("--out",type=Path,required=True);a=p.parse_args()
    if version("admet-ai")!=EXPECTED:raise RuntimeError("Install the documented version")
    raw=a.report.read_bytes()
    rows=predict_records(json.loads(raw))
    result={"version":VERSION,"model":"ADMET-AI (external pretrained model)","package_version":version("admet-ai"),
            "source":"https://github.com/swansonk14/admet_ai","paper":"https://doi.org/10.1093/bioinformatics/btae416",
            "source_report_sha256":hashlib.sha256(raw).hexdigest(),"results":rows,
            "limitations":"Raw model endpoint names and values; units and endpoint definitions require upstream metadata review. No uncertainty or applicability-domain claim. Predictions are not evidence of clinical efficacy, pregnancy safety or drug interactions."}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    a.out.write_text(json.dumps(result,indent=2,ensure_ascii=False,allow_nan=False),encoding="utf-8")
    print(f"Predicted {sum(r['status']=='predicted' for r in rows)}/{len(rows)} compounds")
if __name__=="__main__":main()
