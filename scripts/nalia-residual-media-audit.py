"""Hash-bound audit of outstanding media; no claim of license or runtime use."""
import base64,csv,hashlib,json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"audit-output"
def blob(raw):
    return hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest()
def digest(raw):return hashlib.sha256(raw).hexdigest()
def main():
    with (ROOT/"docs/NALIA-provenance-residual-2026-12-14.csv").open(encoding="utf-8",newline="") as f: rows=list(csv.DictReader(f))
    assert len(rows)==38 and len({r["path"] for r in rows})==38
    names=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\0")
    names=[n for n in names if n]
    # Audit source references only, not bibliography/registries, tests or server implementation.
    source_paths=[n for n in names if Path(n).suffix.lower() in {".html",".js",".css",".mjs"} and not n.startswith(("docs/","tests/","scripts/","server/",".")) and n not in {"nalia-legal-transparency.html","assets/nalia-legal-register.js"}]
    src={n:(ROOT/n).read_text(encoding="utf-8",errors="replace") for n in source_paths}
    results=[]
    for r in rows:
        path=r["path"]; local=(ROOT/path).resolve()
        assert local.is_relative_to(ROOT) and local.is_file(),path
        data=local.read_bytes()
        assert blob(data)==r["git_blob_sha"] and len(data)==int(r["bytes"]),path
        ref=[n for n,s in src.items() if path in s]
        results.append({"path":path,"git_blob_sha":blob(data),"sha256":digest(data),"bytes":len(data),"literal_source_references":ref,"reference_scope":"literal path matches in tracked public client source; dynamic and embedded use may not be detected","rights_status":r["rights_status"]})
    with (ROOT/"docs/NALIA-library-media-evidence-2026-12-14.csv").open(encoding="utf-8",newline="") as f: recovered=list(csv.DictReader(f))
    assert len(recovered)==19 and len({r["path"] for r in recovered})==19
    assert sum(r["library_model_generated"]=="true" for r in recovered)==18
    by_path={r["path"]:r for r in results}
    for r in recovered:
        actual=by_path[r["path"]]
        assert actual["git_blob_sha"]==r["git_blob_sha"] and actual["sha256"]==r["sha256"] and actual["bytes"]==int(r["bytes"]),r["path"]
    print("Verified 19 recovered library hashes, including 18 marked model-generated or extracted from a generated archive; rights not cleared.")
    logo = by_path["assets/nalia-logo-final.webp"]
    assert logo["sha256"] == "babff0c6cb7a3532b121a914bdbf5212277921bb0138daac3e3598c9144f7061" and logo["bytes"] == 537242, "archived embedded WebP digest drift"
    print("Verified additional archive-linked embedded WebP digest; rights not cleared.")
    def embedded(path):
        s=(ROOT/path).read_text(encoding="utf-8")
        return {digest(base64.b64decode(m,validate=True)) for m in re.findall(r"data:image/png;base64,([A-Za-z0-9+/=]+)",s)}
    shared=embedded("assets/nalia-wordmark-clean-v2.svg") & embedded("assets/nalia-wordmark-no-leaf.svg")
    assert shared,"wordmark payload drift"
    assert (ROOT/"nalia-research-background.png").read_bytes()==(ROOT/"nalia-research-background-v2-1352d1f.png").read_bytes()
    film_rows=[r for r in results if re.fullmatch(r"assets/embriologie-ro/film-v1-[0-5]\.bin",r["path"])]
    assert len(film_rows)==6
    assembled=hashlib.sha256()
    for r in sorted(film_rows,key=lambda x:x["path"]):assembled.update((ROOT/r["path"]).read_bytes())
    # No decoding, metadata extraction or publication of any personal information.
    with (ROOT/"docs/NALIA-rights-reconciliation-2026-12-13.csv").open(encoding="utf-8",newline="") as f: inventory={r["path"]:r["git_blob_sha"] for r in csv.DictReader(f)}
    visual={n for n in names if Path(n).suffix.lower() in {".png",".jpg",".jpeg",".webp",".gif",".svg",".avif",".bmp",".tif",".tiff",".ico"}}
    newly_seen=sorted(visual-set(inventory))
    changed=sorted(p for p in visual & set(inventory) if blob((ROOT/p).read_bytes())!=inventory[p])
    OUT.mkdir(exist_ok=True)
    obj={"scope":"historical residual image records plus six segments of one film; license clearance not tested","source_files_scanned":len(src),"records":results,"shared_wordmark_png_sha256":sorted(shared),"duplicate_background":True,"film_bytes":sum(r["bytes"] for r in film_rows),"assembled_film_sha256":assembled.hexdigest(),"new_visual_paths_since_snapshot":newly_seen,"changed_visual_paths_since_snapshot":changed,"historical_visual_paths_absent":sorted(set(inventory)-visual)}
    (OUT/"nalia-residual-media.json").write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding="utf-8")
    print(json.dumps({k:v for k,v in obj.items() if k!="records"},ensure_ascii=False))
    print("Verified 38 file hashes; 32 images and six segments of one video. Rights not cleared.")
if __name__=="__main__":main()
