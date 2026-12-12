"""Offline psychometric precision analysis. Keep all input/output outside public Git.
No real participant data may be used in the synthetic staging service."""
import argparse, csv, json, os, sys
from pathlib import Path
from nalia_professional_scoring import bootstrap_precision, structure_readiness, kr20

def read_matrix(path):
    with path.open(encoding="utf-8-sig",newline="") as stream:
        reader=csv.reader(stream)
        header=next(reader,[])
        if len(header)<2 or any(not h.strip() for h in header) or len(set(header))!=len(header):
            raise ValueError("Antet: minimum două ID-uri unice de item; fără identificatori de participant.")
        matrix=[]
        for row in reader:
            if len(row)!=len(header) or any(x.strip() not in ("0","1") for x in row):
                raise ValueError("Matrice completă 0/1 necesară; fără alte coloane.")
            matrix.append([int(x) for x in row])
        if not matrix:raise ValueError("Nu există răspunsuri.")
    return header,matrix

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input",required=True,type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--instrument",required=True)
    parser.add_argument("--independent-units",action="store_true",help="Confirmați unități de eșantionare independente.")
    a=parser.parse_args()
    root=Path(__file__).resolve().parents[1]
    src=a.input.expanduser().resolve();dest=a.output.expanduser().resolve()
    if src.is_relative_to(root) or dest.is_relative_to(root):
        parser.error("Fișierele private trebuie păstrate în afara depozitului.")
    if not a.independent_units:parser.error("Bootstrap individual neadecvat fără unități independente; planificați resampling pe clustere.")
    if src==dest or dest.exists():parser.error("Selectați un fișier de ieșire nou.")
    if src.stat().st_size>10000000:parser.error("Fișier prea mare.")
    ids,matrix=read_matrix(src)
    boot=bootstrap_precision(matrix)
    boot["corrected_item_total"]=[{"item_id":i,**v} for i,v in zip(ids,boot["corrected_item_total"])]
    result={"instrument":a.instrument,"item_ids":ids,"kr20":kr20(matrix),"bootstrap":boot,"structure_readiness":structure_readiness(matrix),"status":"exploratory_not_validated"}
    fd=os.open(dest,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
    with os.fdopen(fd,"w",encoding="utf-8") as out:json.dump(result,out,ensure_ascii=False,indent=2,allow_nan=False)
    print("Raport privat generat; interpretarea metodologică rămâne necesară.")
if __name__=="__main__":main()
