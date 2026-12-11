"""Evaluate a locally curated external MAO-B dataset, after provenance review."""
import argparse,json
from pathlib import Path
from nalia_nmpi import external_evaluation
from nalia_qsar import write,sha
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model",type=Path,required=True)
    p.add_argument("--records",type=Path,required=True)
    p.add_argument("--manifest",type=Path,required=True)
    p.add_argument("--out",type=Path,required=True)
    a=p.parse_args()
    m,r,d=[x.read_bytes() for x in (a.model,a.records,a.manifest)]
    model,records,manifest=map(json.loads,(m,r,d))
    if model.get("version")!="NALIA-NMPI-0.2.0":raise ValueError("Model version mismatch")
    result=external_evaluation(model,records,manifest)
    result["input_sha256"]={"model":sha(m),"records":sha(r),"manifest":sha(d)}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    write(a.out,result)
    print(json.dumps(result,indent=2,allow_nan=False))
if __name__=="__main__":main()
