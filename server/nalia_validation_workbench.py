"""Build the NALIA offline validation forms; no network or private uploads.
Synthetic forms are clearly labeled. Private release requires documented phase approval.
A manifest is a procedural check, not an electronic signature or institutional approval."""
import argparse, hashlib, json, os, re, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
TEMPLATE=ROOT/"docs/psychometrics/validation-workbench-template.html"
CATALOG=ROOT/"server/professional-catalog-demo.json"
MODES=("expert","pilot","main")
DOMAINS=("AMF","AML","BFKT","AMG")
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def outside(p,exists=True):
    p=Path(p).expanduser().resolve()
    if p.is_relative_to(ROOT):raise ValueError("Fișierele private se păstrează în afara depozitului.")
    if exists and not p.is_file():raise ValueError("Fișierul necesar lipsește.")
    return p
def read_json(p,limit=10_000_000):
    if p.stat().st_size>limit:raise ValueError("Fișier prea mare.")
    return json.loads(p.read_text(encoding="utf-8-sig"))
def text_field(m,k):
    v=m.get(k)
    if not isinstance(v,str) or not v.strip() or len(v)>20000:raise ValueError("Câmp obligatoriu: "+k)
    return v
def check_bank(bank):
    if not isinstance(bank,dict) or not isinstance(bank.get("instrument"),str) or not isinstance(bank.get("source_blob"),str):raise ValueError("Bancă nevalidă.")
    items=bank.get("items")
    if not isinstance(items,list) or len(items)!=10 or any(not re.fullmatch(r"[A-Za-z0-9_-]+",str(i.get("id",""))) or len(i.get("options",[]))!=4 or any(not isinstance(x,str) for x in i["options"]) for i in items) or len({i["id"] for i in items})!=len(items):raise ValueError("Bancă de 10 itemi, cu ID unic și patru variante, necesară.")
    # Only public item material may be passed to participants; never embed answer keys.
    safe=[]
    for i in items:
        safe.append({k:i[k] for k in ("id","title","context","question","options","visuals","extra") if k in i})
    return {"instrument":bank["instrument"],"source_blob":bank["source_blob"],"items":safe}
def validate_release(m,cat_path,catalog):
    if m.get("schema")!="NALIA-RELEASE-1" or m.get("decision")!="approved" or m.get("phase") not in MODES or m.get("domain") not in DOMAINS:raise ValueError("Registru de autorizare incomplet sau incompatibil.")
    d=m["domain"];bank=check_bank(catalog[d])
    if m.get("catalog_sha256")!=digest(cat_path) or m.get("instrument")!=bank["instrument"] or m.get("source_blob")!=bank["source_blob"]:raise ValueError("Catalogul nu corespunde versiunii autorizate.")
    for k in ("approval_ref","protocol_version","consent_version","responsible_role","decision_date","information_text","private_transfer_method","privacy_review_ref"):text_field(m,k)
    if m.get("offline_workflow_approved") is not True:raise ValueError("Fluxul local necesită autorizare explicită.")
    if m["phase"] in ("pilot","main"):text_field(m,"expert_review_ref")
    if m["phase"]=="main":
        for k in ("pilot_report_ref","freeze_ref","analysis_plan_ref","approved_key_sha256"):text_field(m,k)
        if not re.fullmatch(r"[a-f0-9]{64}",m["approved_key_sha256"]):raise ValueError("Digestul baremului aprobat este invalid.")
    return bank
def make_html(bundle):
    raw=json.dumps(bundle,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026")
    tpl=TEMPLATE.read_text(encoding="utf-8")
    marker="/*NALIA_BUNDLE*/null"
    if tpl.count(marker)!=1:raise ValueError("Șablon incompatibil.")
    return tpl.replace(marker,raw)
def write_new(path,text):
    fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
    with os.fdopen(fd,"w",encoding="utf-8") as f:f.write(text)
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--out",required=True,type=Path);p.add_argument("--synthetic",action="store_true");p.add_argument("--catalog",type=Path);p.add_argument("--release",type=Path);a=p.parse_args()
    out=a.out.expanduser().resolve()
    if out.exists():p.error("Selectați un director nou.")
    if a.synthetic:
        if a.release or a.catalog:p.error("Exercițiile sintetice folosesc numai catalogul candidat din depozit.")
        cat=read_json(CATALOG);bundles=[{"status":"synthetic-only","mode":mode,"domain":d,"bank":check_bank(cat[d])} for d in DOMAINS for mode in MODES]
    else:
        if not a.catalog or not a.release:p.error("Catalogul privat și registrul aprobat sunt obligatorii.")
        outside(out,False);cp=outside(a.catalog);mp=outside(a.release);cat=read_json(cp);m=read_json(mp,200000);bank=validate_release(m,cp,cat)
        bundles=[{"status":"private-release","mode":m["phase"],"domain":m["domain"],"bank":bank,**{k:m[k] for k in ("approval_ref","protocol_version","consent_version","information_text","private_transfer_method")}}]
    out.mkdir(mode=0o700,parents=False)
    for b in bundles:write_new(out/("NALIA-"+b["domain"]+"-"+b["mode"]+".html"),make_html(b))
    write_new(out/"README.txt","NALIA — "+("synthetic only; DEMO codes only." if a.synthetic else "Private local forms; use only after verified documented authorization and informed consent.")+"\nNo data are sent automatically. External images, if enabled, make source requests.\n")
    print(f"{len(bundles)} formulare generate.")
if __name__=="__main__":main()
