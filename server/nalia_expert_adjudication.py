"""Offline independent expert answer adjudication PREPARATION.

No automatic approval or final key. Inputs and outputs are private and must
remain outside Git. Only candidate versions from the frozen catalog.
"""
import argparse,csv,json,os,re
from collections import Counter
from pathlib import Path
from nalia_expert_cvi import summarize
ROOT=Path(__file__).resolve().parents[1]
FIELDS=("relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4")
def prepare(rows,domain,version,blob,ids):
    result=summarize(rows,domain,version,blob,ids)
    reviewers={r["cod_evaluator"].strip() for r in rows}
    answers={i:[] for i in ids}
    for r in rows:
        a=r.get("raspuns_corect_A_D","").strip().upper()
        if a not in "ABCD" or len(a)!=1 or not r.get("justificare","").strip() or not r.get("sursa","").strip():
            raise ValueError("Răspuns propus, justificare și sursă obligatorii.")
        if any(r.get(f,"").strip() not in ("1","2","3","4") for f in FIELDS[:3]):
            raise ValueError("Evaluare de conținut incompletă.")
        if r.get(FIELDS[3],"").strip().upper() not in ("1","2","3","4","NA"):
            raise ValueError("Evaluare vizuală incompletă.")
        answers[r["item_id"]].append(a)
    report=[]
    for i in ids:
        counts=Counter(answers[i]);n=sum(counts.values())
        unanimous=n==len(reviewers) and n>=3 and len(counts)==1
        report.append({"item_id":i,"n":n,"panel_n":len(reviewers),"proposed_option_counts":dict(sorted(counts.items())),"review_signal":"unanimous_candidate_requires_signoff" if unanimous else "adjudication_required","final_answer":None,"approval":None})
    return {"domain":domain,"instrument":version,"source_blob":blob,"status":"pending_independent_adjudication","cvi":result,"items":report,"warning":"Raport privat. Nicio opțiune nu este aprobată automat. Unanimitatea nu demonstrează corectitudinea. Verificați justificările, sursele, imaginile și divergențele; semnați și înghețați versiunea separat."}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--domain",required=True)
    p.add_argument("--inputs",required=True,nargs="+",type=Path)
    p.add_argument("--output",required=True,type=Path)
    a=p.parse_args()
    paths=[v.expanduser().resolve() for v in a.inputs]
    out=a.output.expanduser().resolve()
    if any(v.is_relative_to(ROOT) for v in [*paths,out]) or out.exists():p.error("Fișiere private în afara Git; ieșire nouă.")
    if len(set(paths))!=len(paths) or len(paths)>100 or sum(v.stat().st_size for v in paths)>10000000:p.error("Fișiere duplicate sau dimensiune incompatibilă.")
    cat=json.loads((ROOT/"server/professional-catalog-demo.json").read_text(encoding="utf-8"))
    if a.domain not in cat:p.error("Specializare incompatibilă.")
    v=cat[a.domain]
    rows=[]
    for path in paths:
        with path.open(encoding="utf-8-sig",newline="") as stream:
            reader=csv.DictReader(stream)
            required={"specializare","versiune","source_blob","item_id","cod_evaluator",*FIELDS,"raspuns_corect_A_D","justificare","sursa","observatii"}
            if not required.issubset(reader.fieldnames or []) or len(set(reader.fieldnames))!=len(reader.fieldnames):raise ValueError("Antet incompatibil.")
            for row in reader:
                if None in row or any(x is None for x in row.values()):raise ValueError("Rând CSV incompatibil.")
                rows.append(row)
    report=prepare(rows,a.domain,v["instrument"],v["source_blob"],[i["id"] for i in v["items"]])
    fd=os.open(out,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
    with os.fdopen(fd,"w",encoding="utf-8") as stream:json.dump(report,stream,ensure_ascii=False,indent=2,allow_nan=False)
    print("Raport privat pregătit; nicio decizie de validare sau barem aprobat automat.")
if __name__=="__main__":main()
