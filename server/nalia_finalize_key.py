"""Convert a human-adjudicated private decision table into a version-bound key.
Does not decide correct answers, certify agreement, or grant approval."""
import argparse,csv,hashlib,json,re
from pathlib import Path
from nalia_validation_workbench import outside,read_json,check_bank,write_new,DOMAINS,digest
def key_from_decisions(rows,domain,bank):
    ids=[i["id"] for i in bank["items"]]
    result={}
    for r in rows:
        if r.get("specializare")!=domain or r.get("versiune")!=bank["instrument"] or r.get("source_blob")!=bank["source_blob"]:raise ValueError("Versiune incompatibilă.")
        i=r.get("item_id");answer=r.get("raspuns_adjudecat")
        if i not in ids or i in result or answer not in ("A","B","C","D"):raise ValueError("Item duplicat, lipsă sau răspuns nevalid.")
        if r.get("decizie")!="approved" or any(not r.get(k,"").strip() for k in ("justificare","sursa","referinta_adjudecare","data_decizie")):raise ValueError("Adjudecare documentată necesară.")
        result[i]=answer
    if set(result)!=set(ids):raise ValueError("Toți itemii trebuie adjudecați.")
    return {"schema":"NALIA-APPROVED-KEY-1","domain":domain,"instrument":bank["instrument"],"source_blob":bank["source_blob"],"answers":{i:result[i] for i in ids}}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--catalog",required=True,type=Path);p.add_argument("--domain",required=True,choices=DOMAINS);p.add_argument("--decisions",required=True,type=Path);p.add_argument("--output",required=True,type=Path);a=p.parse_args()
    cp=outside(a.catalog);src=outside(a.decisions);out=outside(a.output,False)
    if src.stat().st_size>10000000 or out.exists():p.error("Fișier prea mare sau ieșire existentă.")
    cat=read_json(cp);bank=check_bank(cat[a.domain])
    with src.open(encoding="utf-8-sig",newline="") as stream:rows=list(csv.DictReader(stream))
    key=key_from_decisions(rows,a.domain,bank)
    write_new(out,json.dumps(key,ensure_ascii=False,indent=2,allow_nan=False)+"\n")
    print("Digest SHA256 al baremului privat:",digest(out))
if __name__=="__main__":main()
