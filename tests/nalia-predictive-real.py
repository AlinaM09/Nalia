import sys,json,math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"server"))
import nalia_predictive_studio as s
root=Path("/tmp/bundles")
for kind in s.NAMES:
    b=s.load_bundle(root,kind)
    path=Path("/tmp/reference/curated-dataset.json") if kind=="MAOB" else root/kind/(kind+"-dataset.json")
    rows={r["inchikey"]:r for r in json.loads(path.read_bytes())}
    test=json.loads((root/kind/"domain-test.json").read_bytes())
    # compare all held-out rows against archived results, without changing models
    for t in test:
        r=s.predict(rows[t["inchikey"]]["smiles"],{kind:b})["endpoints"][kind]
        assert r["inside_operational_domain"]==t["inside_operational_domain"],kind
        assert math.isclose(r["max_tanimoto"],t["max_tanimoto"],abs_tol=1e-12),kind
        if t["inside_operational_domain"]:
            assert math.isclose(r["prediction"],t["prediction"],rel_tol=1e-10,abs_tol=1e-10),kind
        else: assert r["prediction"] is None,kind
    print(kind,len(test),"archived holdout predictions and domain flags checked")
