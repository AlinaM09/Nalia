"""Versioned visual presentation for the approved 19 Dec 2026 replacement.
The frozen assessment bank and existing response records are not modified.
The invitation's existing consent-version field binds old/new stimulus versions.
"""
import hashlib,json,re
from pathlib import Path

VERSIONS={
    "AMG":("AMG-clinical-endocrine-embryology-0.1.1","AMG-clinical-endocrine-embryology-0.1.1-visual-r1"),
    "AML":("AML-laboratory-convergence-0.2.2-visual-r1","AML-laboratory-convergence-0.2.2-visual-r2"),
}
EXPECTED_COUNTS={"AMG":5,"AML":10}

def activate(domain, manifest, prior):
    if domain not in VERSIONS:
        return manifest,prior
    previous,current=VERSIONS[domain]
    old=manifest["consent_version"]
    if not old.endswith("-r3"):
        raise ValueError("Unexpected consent baseline")
    version=old[:-3]+"-visual-20261219-r3"
    if len(version)>128:
        raise ValueError("Visual release consent identifier too long")
    # Same exact consent text/digest; invitation version distinguishes visual assets.
    return {**manifest,"consent_version":version,"visual_upgrade_domain":domain}, {**prior,old:manifest["consent_sha256"]}

def expected_stimulus(domain, manifest, consent_version):
    base=manifest.get("stimulus_overrides",{}).get(domain)
    if manifest.get("visual_upgrade_domain")==domain:
        if consent_version==manifest["consent_version"]:
            return VERSIONS[domain][1]
        return VERSIONS[domain][0]
    return base

def load_assets(root):
    root=Path(root)
    rows=json.loads((root/"visual_upgrade.json").read_text())
    ids=set(); slots=set(); counts=dict.fromkeys(EXPECTED_COUNTS,0); media={}
    for e in rows:
        d=e["domain"]; k=(d,e["item"],e["visual_index"])
        if d not in counts or k in slots or e["route_id"] in ids:
            raise ValueError("Visual upgrade slot duplicated")
        slots.add(k); ids.add(e["route_id"]); counts[d]+=1
        if not re.fullmatch(r"[a-z0-9-]+\.(svg|png)",e["file"]) or not re.fullmatch(r"visual-20261219-[a-z0-9-]+",e["route_id"]):
            raise ValueError("Invalid asset name")
        b=(root/"visual_release_media"/e["file"]).read_bytes()
        if len(b)!=e["bytes"] or hashlib.sha256(b).hexdigest()!=e["sha256"]:
            raise ValueError("Replacement visual integrity failure")
        if e["mime"] not in ("image/png","image/svg+xml"):
            raise ValueError("Unexpected image type")
        # No external URL required. This key is never part of the original bank.
        media["visual-upgrade:"+e["route_id"]]=(e["route_id"],b,e["mime"])
    if counts!=EXPECTED_COUNTS:
        raise ValueError("Incomplete replacement visual manifest")
    return rows,media

def render_upgrade(page, domain, manifest, rows, available_routes):
    if manifest.get("visual_upgrade_domain")!=domain:
        return page
    previous,current=VERSIONS[domain]
    marker=previous.encode()
    if page.count(marker)!=1:
        raise ValueError("Visual stimulus identifier mismatch")
    pattern=rb'(<script type="application/json" id="bank">)(.*?)(</script>)'
    matches=list(re.finditer(pattern,page,re.S))
    if len(matches)!=1:
        raise ValueError("Frozen visual bank mismatch")
    match=matches[0]
    items=json.loads(match.group(2)); by_id={i["id"]:i for i in items}
    original={i["id"]: {k:v for k,v in i.items() if k!="visuals"} for i in items}
    count=0
    for e in rows:
        if e["domain"]!=domain:continue
        visual=by_id[e["item"]]["visuals"][e["visual_index"]]
        if hashlib.sha256(visual[0].encode()).hexdigest()!=e["old_src_sha256"]:
            raise ValueError("Original visual route mismatch")
        route="/research/media/shared/"+e["route_id"]
        if route not in available_routes:
            raise ValueError("Replacement route unavailable")
        by_id[e["item"]]["visuals"][e["visual_index"]]=[route,e["caption"]]
        count+=1
    if count!=EXPECTED_COUNTS[domain] or original!={i["id"]:{k:v for k,v in i.items() if k!="visuals"} for i in items}:
        raise ValueError("Unexpected changes to assessment item")
    encoded=json.dumps(items,ensure_ascii=False,separators=(",",":")).replace("</","<\\/").encode("utf-8")
    page=page[:match.start(2)]+encoded+page[match.end(2):]
    return page.replace(marker,current.encode(),1)
