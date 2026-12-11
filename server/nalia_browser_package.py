"""Prepare an authorized, private NMPI browser package. Never publish output."""
import argparse, json, hashlib, random
from pathlib import Path
from nalia_predictive_studio import NAMES, load_bundle, predict
from nalia_nmpi_domain import fp, descriptors
from rdkit import rdBase

DOMAIN_HASHES={"MAOB":"d89f8de89a9e9b9d70ca9b64076f9a592d926eec68d6ef4ac1795a15e63c1791","BBB":"3dd2e47283ec0d63bafa2d49c1f18f2e279b8e9bf33971e15b1587e05cab9138","AMES":"a0b2f82ac587780a159773d99598bd6f469865d16f5bed46a028abd3b4eacfb2"}
REPORT_HASHES={"MAOB":"246fc0978fbbbfa62c9672c6aad4942f1e0c547560cc51d6bb54e044f35ce9c1","BBB":"734d87104755d6af410ba7087e6e27f93bdabe8bb7a162c4cee981d57839316c","AMES":"b0d6fc1f2b4071f5169d535fbb805e3b8bed4c2c5b0626c64f50f65cb4fbae2d"}

def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument("--bundles", type=Path, required=True)
    a.add_argument("--endpoint", choices=list(NAMES), required=True)
    a.add_argument("--out", type=Path, required=True)
    args=a.parse_args()
    k=args.endpoint
    if rdBase.rdkitVersion!="2025.03.5":
        raise ValueError("Use pinned RDKit 2025.03.5 for authoritative parity packages")
    root=args.bundles/k
    # Prevent accidental publication into a checked-out Git repository.
    out=args.out.resolve()
    if any((p/".git").exists() for p in (out.parent,*out.parents)):
        raise ValueError("Write the private package outside any Git repository")
    if out.exists():
        raise FileExistsError(out)
    bundle=load_bundle(args.bundles,k)
    def raw(p):
        return p.read_bytes().decode("utf-8")
    model_raw=raw(root/NAMES[k])
    domain_raw=raw(root/"domain-reference.json")
    report_raw=raw(root/"domain-report.json")
    if hashlib.sha256(domain_raw.encode()).hexdigest()!=DOMAIN_HASHES[k] or hashlib.sha256(report_raw.encode()).hexdigest()!=REPORT_HASHES[k]:
        raise ValueError("Domain or report hash mismatch")
    d=json.loads(domain_raw)
    refs=[list(f.GetOnBits()) for f in bundle["refs"]]
    refs_hash=hashlib.sha256(json.dumps(refs,separators=(",",":")).encode()).hexdigest()
    fixed=["CCO","CC(=O)Oc1ccccc1C(=O)O","Cn1c(=O)c2c(ncn2C)n(C)c1=O","O=C(O)c1ccccc1","C[C@H](O)C(=O)O","C[C@@H](O)C(=O)O","F/C=C/F",r"F/C=C\F","C","CC","CC(=O)O","c1ccccc1","CCN","C1CCCCC1","CC(C)O","O=C=O"]
    fixed+=["C"*100,"C"*150,"C"*100+"O","C"*80+"N","C"*120+"Cl","C"*70+"C(=O)O"]
    candidates=fixed+random.Random(20261211).sample(d["fit_smiles"],min(64,len(d["fit_smiles"])))
    tests=[]
    inside=outside=0
    for s in dict.fromkeys(candidates):
        vals=descriptors(s)
        # JS descriptor output is serialized at finite precision. Avoid probes at
        # exact continuous range edges; browser rejects inference at such edges.
        if any(abs(v-lo)<=2e-5 or abs(v-hi)<=2e-5 for v,lo,hi in zip(vals[:3],bundle["lo"][:3],bundle["hi"][:3])):
            continue
        result=predict(s,{k:bundle})["endpoints"][k]
        tests.append({"smiles":s,"bits":list(fp(s).GetOnBits()),"values":vals,"expected":result})
        inside+=int(result["inside_operational_domain"])
        outside+=int(not result["inside_operational_domain"])
        if len(tests)>=24 and inside>=6 and outside>=6:break
    if len(tests)<12 or inside<1 or outside<1:
        raise ValueError("Insufficient probes covering both domain classes")
    payload={"format":"NALIA-PRIVATE-BROWSER-1","endpoint":k,"model_raw":model_raw,"domain_raw":domain_raw,
             "report_raw":report_raw,"reference_bits_sha256":refs_hash,"probes":tests,
             "scope":"Private authorized research use only; derived from original frozen artifacts. Not a public release or external validation."}
    with out.open("x",encoding="utf-8") as f:
        json.dump(payload,f,ensure_ascii=False,allow_nan=False)
    print(f"Reference fingerprint SHA256: {refs_hash}")
    print(f"Private package: {k}; {len(tests)} parity probes; {inside} in-domain, {outside} out-of-domain. Keep outside public repositories.")
if __name__=="__main__":
    main()
