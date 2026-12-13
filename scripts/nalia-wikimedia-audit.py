#!/usr/bin/env python3
"""Read-only, file-level evidence collection. Never grants legal clearance."""
import csv, hashlib, json, os, re, sys, time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urlencode, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
REG = ROOT / "docs/NALIA-rights-reconciliation-2026-12-13.csv"
API = "https://commons.wikimedia.org/w/api.php"
UA = "NALIA-RightsAudit/1.0 (https://github.com/AlinaM09/Nalia; repository provenance verification)"

def hex_sha(value):
    value = value.strip().lower()
    if re.fullmatch(r"[a-f0-9]{40}", value):
        return value
    if not re.fullmatch(r"[0-9a-z]{1,31}", value):
        raise ValueError("unrecognized remote SHA-1")
    n = int(value, 36)
    if n >= 2**160:
        raise ValueError("remote SHA-1 out of range")
    return f"{n:040x}"

def local_hashes(path):
    data = path.read_bytes()
    return (hashlib.sha1(data).hexdigest(),
            hashlib.sha256(data).hexdigest(),
            hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest(), len(data))

def title_for(url):
    u = urlsplit(url)
    prefix = "/wiki/File:"
    if u.scheme != "https" or u.hostname != "commons.wikimedia.org" or not u.path.startswith(prefix):
        return None
    return unquote(u.path[len("/wiki/"):]).replace("_", " ")

def fetch(title):
    params = dict(action="query", titles=title, redirects="1", prop="imageinfo|revisions",
                  iiprop="url|sha1|size|timestamp|extmetadata", rvprop="ids|timestamp",
                  format="json", formatversion="2", maxlag="5")
    for attempt in range(3):
        try:
            with urlopen(Request(API+"?"+urlencode(params), headers={"User-Agent":UA}), timeout=20) as res:
                obj = json.load(res)
            if "error" in obj:
                raise RuntimeError(str(obj["error"]))
            p = obj["query"]["pages"][0]
            if p.get("missing") or not p.get("imageinfo"):
                raise ValueError("source file not found")
            return p
        except Exception:
            if attempt == 2:
                raise
            time.sleep(2**attempt)

def classify(local_sha, remote_sha, local_blob, expected_blob):
    if local_blob != expected_blob:
        return "INVENTORY_DRIFT"
    return "EXACT_BYTES" if local_sha == remote_sha else "NONIDENTICAL_BYTES_REVIEW"

def evidence(row, page, local):
    sha1, sha256, blob, size = local
    ii = page["imageinfo"][0]
    meta = ii.get("extmetadata", {})
    val = lambda k: meta.get(k, {}).get("value", "")
    remote = hex_sha(ii["sha1"])
    return dict(path=row["path"], declared_source=row["source"],
                declared_credit=row["credit"], declared_license=row["license"],
                local_sha1=sha1, local_sha256=sha256, local_git_blob=blob,
                local_bytes=size, inventory_blob=row["git_blob_sha"],
                source_title=page["title"], source_page=ii.get("descriptionurl",""),
                source_revision=page.get("revisions",[{}])[0].get("revid"),
                source_file_timestamp=ii.get("timestamp"), source_original_url=ii.get("url"),
                source_sha1=remote, source_bytes=ii.get("size"),
                source_license=val("LicenseShortName"), source_license_url=val("LicenseUrl"),
                source_artist=val("Artist"), source_credit=val("Credit"),
                source_attribution=val("Attribution"), source_restrictions=val("Restrictions"),
                source_permission=val("Permission"), source_usage_terms=val("UsageTerms"),
                comparison=classify(sha1,remote,blob,row["git_blob_sha"]),
                clearance="REVIEW_REQUIRED")

def selftest():
    assert hex_sha("0"*39+"a") == "0"*39+"a"
    assert hex_sha("z") == "0"*38+"23"
    assert title_for("https://commons.wikimedia.org/wiki/File:Gray62.png") == "File:Gray62.png"
    assert title_for("https://example.com/wiki/File:x") is None
    assert classify("a","a","b","b") == "EXACT_BYTES"
    assert classify("a","c","b","b") == "NONIDENTICAL_BYTES_REVIEW"
    assert classify("a","a","b","c") == "INVENTORY_DRIFT"
    print("7 assertions passed")

def main():
    selftest()
    if "--self-test" in sys.argv:
        return
    with REG.open(encoding="utf-8",newline="") as f:
        rows = [r for r in csv.DictReader(f) if title_for(r["source"])]
    cache, results = {}, []
    for r in rows:
        try:
            path=(ROOT/r["path"]).resolve()
            if not path.is_relative_to(ROOT):
                raise ValueError("path outside repository")
            local=local_hashes(path)
            title=title_for(r["source"])
            if title not in cache:
                cache[title]=fetch(title)
                time.sleep(0.35)
            results.append(evidence(r,cache[title],local))
        except Exception as exc:
            results.append(dict(path=r["path"],declared_source=r["source"],comparison="ERROR",
                                error=str(exc),clearance="REVIEW_REQUIRED"))
    counts={}
    for rec in results:
        k=rec["comparison"]; counts[k]=counts.get(k,0)+1
    report=dict(checked_at=datetime.now(timezone.utc).isoformat(),
                commit=os.getenv("GITHUB_SHA","local"),total=len(rows),counts=counts,records=results,
                scope="Source metadata and byte identity only. No rights clearance; inspect attribution, modifications and third-party/privacy rights.")
    out=ROOT/"audit-output"
    out.mkdir(exist_ok=True)
    (out/"wikimedia-evidence.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    fields=sorted({k for rec in results for k in rec})
    with (out/"wikimedia-evidence.csv").open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=fields); w.writeheader(); w.writerows(results)
    print(json.dumps({"total":len(rows),"counts":counts}))
    if not rows or counts.get("ERROR") or counts.get("INVENTORY_DRIFT"):
        sys.exit(1)
if __name__=="__main__":
    main()
