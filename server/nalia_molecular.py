"""NALIA molecular workbench: structure-derived calculations, not treatment advice."""
import argparse
import csv
import hashlib
import html
import json
import math
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen, Request
from rdkit import Chem, rdBase, DataStructs
from rdkit.Chem import Descriptors, Crippen, rdMolDescriptors, Lipinski, QED, Draw, rdFingerprintGenerator

VERSION="NALIA-MOLECULAR-0.1.0"
ROOT=Path(__file__).resolve().parents[1]
PANEL=ROOT/"data/nalia-pharmacology-panel.json"
GEN=rdFingerprintGenerator.GetMorganGenerator(radius=2,fpSize=2048,includeChirality=True)
def molecule(smiles):
    if not isinstance(smiles,str) or not 1<=len(smiles)<=4096:
        raise ValueError("Invalid SMILES length")
    mol=Chem.MolFromSmiles(smiles)
    if mol is None or not 1<=mol.GetNumHeavyAtoms()<=150 or len(Chem.GetMolFrags(mol))!=1:
        raise ValueError("One valid small-molecule component (1–150 heavy atoms) required; salts, mixtures and polymers need separate curation")
    return mol

def properties(smiles):
    m=molecule(smiles)
    mw=Descriptors.MolWt(m);logp=Crippen.MolLogP(m)
    hbd=Lipinski.NumHDonors(m);hba=Lipinski.NumHAcceptors(m)
    unspecified=[str(s.centeredOn) for s in Chem.FindPotentialStereo(m)
        if s.specified==Chem.StereoSpecified.Unspecified]
    return {"smiles":Chem.MolToSmiles(m,isomericSmiles=True),
        "inchikey":Chem.MolToInchiKey(m),"formula":rdMolDescriptors.CalcMolFormula(m),
        "molecular_weight_g_mol":mw,"exact_mass_da":Descriptors.ExactMolWt(m),
        "crippen_logp":logp,"tpsa_a2":rdMolDescriptors.CalcTPSA(m),
        "hbd":hbd,"hba":hba,"rotatable_bonds":Lipinski.NumRotatableBonds(m),
        "heavy_atoms":m.GetNumHeavyAtoms(),"formal_charge":Chem.GetFormalCharge(m),
        "lipinski_violations":int(mw>500)+int(logp>5)+int(hbd>5)+int(hba>10),
        "qed":QED.qed(m),"unspecified_stereo_centers":len(unspecified),
        "rdkit_version":rdBase.rdkitVersion}

def similarity(smiles):
    fps=[GEN.GetFingerprint(molecule(s)) for s in smiles]
    return [[float(DataStructs.TanimotoSimilarity(a,b)) for b in fps] for a in fps]

def panel():
    return json.loads(PANEL.read_text(encoding="utf-8"))

def fetch_pubchem(cid):
    if type(cid) is not int or cid<=0:raise ValueError("Positive PubChem CID required")
    url=f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/property/Title,SMILES,InChIKey,MolecularFormula,MolecularWeight/JSON"
    req=Request(url,headers={"User-Agent":"NALIA-research/0.1 (public compound metadata)"})
    with urlopen(req,timeout=30) as r:
        raw=r.read(1024*1024+1)
    if len(raw)>1024*1024:raise ValueError("Oversized PubChem response")
    rows=json.loads(raw)["PropertyTable"]["Properties"]
    if len(rows)!=1 or rows[0]["CID"]!=cid:raise ValueError("Unexpected PubChem identity")
    row=rows[0]
    smiles=row.get("SMILES") or row.get("IsomericSMILES")
    if not smiles:raise ValueError("PubChem stereochemical SMILES missing")
    props=properties(smiles)
    if props["inchikey"]!=row["InChIKey"] or props["formula"]!=row["MolecularFormula"]:
        raise ValueError("PubChem/RDKit identity mismatch; manual curation required")
    return {"cid":cid,"pubchem_title":row.get("Title",""),"source":url,
        "retrieved_utc":datetime.now(timezone.utc).isoformat(),
        "source_sha256":hashlib.sha256(raw).hexdigest(),
        "pubchem_molecular_weight":float(row["MolecularWeight"]),
        "calculated":props}

def draw_svg(smiles):
    mol=molecule(smiles)
    drawer=Draw.MolDraw2DSVG(320,220)
    drawer.DrawMolecule(mol);drawer.FinishDrawing()
    return drawer.GetDrawingText()

def write_csv(path,rows):
    if not rows:return
    keys=list(dict.fromkeys(k for r in rows for k in r))
    with path.open("w",encoding="utf-8",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=keys);writer.writeheader();writer.writerows(rows)

def csv_safe(s):
    if isinstance(s,str) and s[:1] in ("=","+","-","@","\t","\r"):
        return "'"+s
    return s

def report(rows,out):
    out.mkdir(parents=True,exist_ok=True)
    records=[r for r in rows if "calculated" in r]
    labels=[str(r.get("name",r.get("cid","custom"))) for r in records]
    matrix=similarity([r["calculated"]["smiles"] for r in records])
    payload={"version":VERSION,"rdkit":rdBase.rdkitVersion,"records":rows,
        "similarity":{"method":"Morgan radius 2, 2048-bit, chirality included; Tanimoto","labels":labels,"matrix":matrix},
        "scope":"Structure-based research descriptors; no clinical or reproductive safety prediction"}
    (out/"molecular-report.json").write_text(json.dumps(payload,ensure_ascii=False,indent=2,allow_nan=False),encoding="utf-8")
    flat=[{k:csv_safe(v) for k,v in {**{k:v for k,v in r.items() if k!="calculated"},**r["calculated"]}.items()} for r in records]
    write_csv(out/"descriptors.csv",flat)
    write_csv(out/"similarity.csv",[{"molecule":csv_safe(label),**{str(j+1):v for j,v in enumerate(row)}} for label,row in zip(labels,matrix)])
    e=lambda v:html.escape(str(v),quote=True)
    sections=[]
    for i,r in enumerate(rows):
        if "calculated" not in r:
            sections.append("<section><h2>"+e(r.get("name","Compound"))+"</h2><p>Not calculated: "+e(r.get("error"))+"</p></section>")
            continue
        p=r["calculated"];svg=f"structure-{i+1}.svg"
        (out/svg).write_text(draw_svg(p["smiles"]),encoding="utf-8")
        table="".join("<tr><th>"+e(k)+"</th><td>"+e(round(v,5) if isinstance(v,float) else v)+"</td></tr>" for k,v in p.items())
        sections.append("<section><h2>"+e(r.get("name",r.get("cid","Custom molecule")))+"</h2><p>"+e(r.get("note",""))+"</p><p>"+e(r.get("source","User-supplied structure; identity not independently confirmed"))+"</p><img alt='2D structure' src='"+svg+"'><table>"+table+"</table></section>")
    markup="<!doctype html><html lang='en'><meta charset='utf-8'><title>NALIA Molecular Studio</title><style>body{font:16px Georgia,serif;background:#f7f8f5;color:#264437;max-width:1000px;margin:2rem auto;padding:1rem}section{background:white;border:1px solid #cdd8d0;padding:1rem;margin:1rem 0;border-radius:12px}th,td{text-align:left;padding:.4rem;border-bottom:1px solid #ddd;overflow-wrap:anywhere}table{width:100%;table-layout:fixed}img{max-width:100%}a{color:#355b4b}</style><h1>NALIA — Molecular Studio</h1><p>Research descriptors calculated with RDKit. Structural similarity does not establish pharmacological equivalence, interactions, or pregnancy safety.</p><p><a href='descriptors.csv'>Descriptors CSV</a> · <a href='similarity.csv'>Similarity CSV</a> · <a href='molecular-report.json'>Complete JSON</a></p>"+"".join(sections)+"</html>"
    (out/"index.html").write_text(markup,encoding="utf-8")
    return payload

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--panel",action="store_true")
    source.add_argument("--cid",type=int)
    source.add_argument("--smiles")
    parser.add_argument("--out",type=Path,required=True)
    args=parser.parse_args()
    if args.smiles is not None:
        rows=[{"name":"Custom molecule","calculated":properties(args.smiles)}]
    else:
        entries=panel()["small_molecules"] if args.panel else [{"cid":args.cid,"name":str(args.cid)}]
        rows=[]
        for entry in entries:
            try:rows.append({**entry,**fetch_pubchem(entry["cid"])})
            except Exception as exc:rows.append({**entry,"error":str(exc)})
            time.sleep(.25)
    result=report(rows,args.out)
    print(f"{len(result['similarity']['labels'])}/{len(rows)} compounds calculated. Report: {args.out/'index.html'}")
    if any("error" in r for r in rows):raise SystemExit(2)

if __name__=="__main__":main()
