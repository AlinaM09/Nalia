"""Private, offline item-level content validity report for the frozen professional catalog."""
import argparse,csv,json,math,os,statistics
from pathlib import Path
FIELDS=("relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4")
def summarize(rows,domain,version,blob,ids):
    if not ids or len(ids)!=len(set(ids)):raise ValueError("ID-uri de item invalide.")
    seen=set();raters=set();ratings={i:{} for i in ids}
    for r in rows:
        if r["specializare"]!=domain or r["versiune"]!=version or r["source_blob"]!=blob or r["item_id"] not in ratings:
            raise ValueError("Specializare, versiune sau item incompatibil.")
        i=r["item_id"];e=r["cod_evaluator"].strip()
        if not e or (e,i) in seen:raise ValueError("Evaluator absent sau evaluare duplicată.")
        seen.add((e,i));raters.add(e)
        values={}
        for f in FIELDS:
            v=r[f].strip().upper()
            if v not in ("","NA","1","2","3","4"):raise ValueError("Scor invalid.")
            if v=="NA" and not r["observatii"].strip():raise ValueError("NA necesită justificare.")
            values[f]=int(v) if v in ("1","2","3","4") else None
        ratings[i][e]=values
    if not raters:raise ValueError("Nicio evaluare.")
    report=[]
    for i,rs in ratings.items():
        fields={}
        for f in FIELDS:
            v=[r[f] for r in rs.values() if r[f] is not None];n=len(v);a=sum(x>=3 for x in v)
            p=a/n if n else None;chance=math.comb(n,a)/2**n if n else None
            fields[f]={"n":n,"favorable":a,"missing":len(raters)-n,"proportion":p,"modified_kappa":(p-chance)/(1-chance) if n>=2 and chance<1 else None}
        report.append({"item_id":i,"ratings":fields})
    rel=[r["ratings"][FIELDS[0]] for r in report]
    complete=all(x["n"]==len(raters) for x in rel)
    qualified=complete and len(raters)>=3
    return {"domain":domain,"instrument":version,"source_blob":blob,"n_reviewers":len(raters),"items":report,"relevance_panel_complete":complete,"s_cvi_ave":statistics.mean(x["proportion"] for x in rel) if qualified else None,"s_cvi_ua":statistics.mean(x["proportion"]==1 for x in rel) if qualified else None,"status":"review_required","caution":"I-CVI for relevance only; other proportions are separate. Scale CVI requires complete ratings by at least 3 reviewers. No automatic adjudication, approval, or key extraction."}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--input",required=True,type=Path);p.add_argument("--output",required=True,type=Path);p.add_argument("--domain",required=True);a=p.parse_args()
    root=Path(__file__).resolve().parents[1];src=a.input.expanduser().resolve();dest=a.output.expanduser().resolve()
    if src.is_relative_to(root) or dest.is_relative_to(root) or dest.exists():p.error("Păstrați fișierele private în afara depozitului; ieșire nouă.")
    cat=json.loads((root/"server/professional-catalog-demo.json").read_text(encoding="utf-8"))
    if a.domain not in cat:p.error("Specializare incompatibilă.")
    v=cat[a.domain]
    if src.stat().st_size>10000000:p.error("Fișier prea mare.")
    with src.open(encoding="utf-8-sig",newline="") as stream:rows=list(csv.DictReader(stream))
    report=summarize(rows,a.domain,v["instrument"],v["source_blob"],[i["id"] for i in v["items"]])
    fd=os.open(dest,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
    with os.fdopen(fd,"w",encoding="utf-8") as out:json.dump(report,out,ensure_ascii=False,indent=2,allow_nan=False)
if __name__=="__main__":main()
