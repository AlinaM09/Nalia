"""Versioned visual presentation for the approved 19 Dec 2026 replacement.
The frozen assessment bank and existing response records are not modified.
The invitation's existing consent-version field binds old/new stimulus versions.
"""
import hashlib,json,re
from pathlib import Path

VERSIONS={
    "AMG":("AMG-clinical-endocrine-embryology-0.1.1","AMG-clinical-endocrine-embryology-0.1.1-visual-r2"),
    "AML":("AML-laboratory-convergence-0.2.2-visual-r1","AML-laboratory-convergence-0.2.2-visual-r3"),
    "BFKT":("BFKT-clinical-common-0.4.1-r1","BFKT-clinical-common-0.4.1-r2"),
}
EXPECTED_COUNTS={"AMG":5,"AML":11,"BFKT":1}

def activate(domain, manifest, prior):
    if domain not in VERSIONS:
        return manifest,prior
    previous,current=VERSIONS[domain]
    old=manifest["consent_version"]
    if not old.endswith("-r3"):
        raise ValueError("Unexpected consent baseline")
    previous_visual=old[:-3]+"-visual-20261219-r3"
    version=old[:-3]+("-visual-20261219-aml-r3" if domain=="AML" else "-visual-20261219-r2-r3" if domain in ("AMG","BFKT") else "-visual-20261219-r3")
    if len(version)>128:
        raise ValueError("Visual release consent identifier too long")
    # Same exact consent text/digest; invitation version distinguishes visual assets.
    prior={**prior,old:manifest["consent_sha256"]}
    if domain in ("AMG","AML"):prior[previous_visual]=manifest["consent_sha256"]
    return {**manifest,"consent_version":version,"visual_upgrade_domain":domain}, prior

def expected_stimulus(domain, manifest, consent_version):
    base=manifest.get("stimulus_overrides",{}).get(domain)
    if manifest.get("visual_upgrade_domain")==domain:
        if consent_version==manifest["consent_version"]:
            return VERSIONS[domain][1]
        if domain=="AML" and consent_version.endswith("-visual-20261219-r3"):
            return "AML-laboratory-convergence-0.2.2-visual-r2"
        if domain=="AMG" and consent_version.endswith("-visual-20261219-r3"):
            return "AMG-clinical-endocrine-embryology-0.1.1-visual-r1"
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
        if not re.fullmatch(r"[a-z0-9-]+\.(svg|png|jpg)",e["file"]) or not re.fullmatch(r"visual-20261219-[a-z0-9-]+",e["route_id"]):
            raise ValueError("Invalid asset name")
        b=(root/"visual_release_media"/e["file"]).read_bytes()
        if len(b)!=e["bytes"] or hashlib.sha256(b).hexdigest()!=e["sha256"]:
            raise ValueError("Replacement visual integrity failure")
        if e["mime"] not in ("image/png","image/svg+xml","image/jpeg"):
            raise ValueError("Unexpected image type")
        # No external URL required. This key is never part of the original bank.
        media["visual-upgrade:"+e["route_id"]]=(e["route_id"],b,e["mime"])
    if counts!=EXPECTED_COUNTS:
        raise ValueError("Incomplete replacement visual manifest")
    # Keep archived r1 routes available to already-open AMG sessions.
    archived=json.loads((root/"visual_upgrade_amg_r1.json").read_text())+json.loads((root/"visual_upgrade_aml_r2.json").read_text())
    for e in archived:
        b=(root/"visual_release_media"/e["file"]).read_bytes()
        if len(b)!=e["bytes"] or hashlib.sha256(b).hexdigest()!=e["sha256"]:
            raise ValueError("Archived visual integrity failure")
        media["visual-upgrade:"+e["route_id"]]=(e["route_id"],b,e["mime"])
    return rows,media

def render_upgrade(page, domain, manifest, rows, available_routes):
    if manifest.get("visual_upgrade_domain")!=domain:
        return page
    previous,current=VERSIONS[domain]
    marker=previous.encode()
    if page.count(marker)!=1:
        raise ValueError("Visual stimulus identifier mismatch")
    if domain=="BFKT":
        entries=[e for e in rows if e["domain"]==domain]
        if len(entries)!=1:
            raise ValueError("BFKT visual manifest mismatch")
        e=entries[0]
        if (e["item"],e["visual_index"])!=("COM08",0) or e["old_src_sha256"]!=hashlib.sha256(b"phenotype").hexdigest():
            raise ValueError("Unexpected BFKT visual slot")
        route="/research/media/shared/"+e["route_id"]
        old=b'else if(atlasVisuals[id]){appendAtlas(f,id)}'
        anchor='["COM08","Situație integrativă 08","phenotype"'.encode("utf-8")
        if route not in available_routes or page.count(old)!=1 or page.count(anchor)!=1:
            raise ValueError("Frozen BFKT rendering mismatch")
        branch=('else if(id==="phenotype"){const im=document.createElement("img");im.src='+json.dumps(route)+';im.alt='+json.dumps(e["caption"],ensure_ascii=False)+';im.decoding="async";im.style.cssText="max-width:100%;height:auto;display:block;margin:auto";f.append(im)}').encode("utf-8")
        old_caption=e["previous_caption"].encode("utf-8")
        if page.count(old_caption)!=1:
            raise ValueError("BFKT caption mismatch")
        return page.replace(old,branch+old,1).replace(old_caption,e["caption"].encode("utf-8"),1).replace(marker,current.encode(),1)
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
    if domain=="AMG":
        # Render annotations as scalable overlays, preserving the original pixels.
        helper="function naliaAnnotatedImage(src,im){const annotations={\"/research/media/shared/visual-20261219-amg01-ovary-realistic\":[1536,1024,[[35,85,\"Folicul primar\",55,124],[125,480,\"Folicul în creștere\",332,405],[1070,160,\"Folicul antral\",1120,370],[360,890,\"Stromă ovariană\",530,798]]],\"/research/media/shared/visual-20261219-amg01-antral-realistic\":[1536,1024,[[615,375,\"Antru\"],[30,165,\"Granuloasă\",300,300],[960,790,\"Ovocit\",760,748],[1000,915,\"Zona pellucida\",820,775]]],\"/research/media/shared/visual-20261219-amg03-axis-realistic\":[1536,1024,[[380,360,\"Hipotalamus\",748,466],[910,530,\"Infundibul\",686,610],[880,817,\"Hipofiză\",692,727]]],\"/research/media/shared/visual-20261219-amg06-endometrium-realistic\":[1536,1024,[[805,110,\"Glandă endometrială\",1055,260],[110,855,\"Stromă\",460,725]]],\"/research/media/shared/visual-20261219-amg10-oocytes-realistic\":[1672,941,[[16,446,\"Complex cumulus–ovocit\"],[855,446,\"Veziculă germinativă (GV)\"],[16,925,\"Metafaza I (MI)\"],[855,925,\"Metafaza II (MII)\"]]]};const data=annotations[src];if(!data)return im;const [w,h,labels]=data;const wrap=document.createElement(\"div\");wrap.style.position=\"relative\";wrap.style.width=\"100%\";wrap.append(im);const ns=\"http://www.w3.org/2000/svg\";const svg=document.createElementNS(ns,\"svg\");svg.setAttribute(\"viewBox\",\"0 0 \"+w+\" \"+h);svg.setAttribute(\"aria-label\",labels.map(l=>l[2]).join(\", \"));svg.setAttribute(\"role\",\"img\");Object.assign(svg.style,{position:\"absolute\",inset:\"0\",height:\"100%\",width:\"100%\",pointerEvents:\"none\"});const make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));svg.append(el);return el};for(const [x,y,t,px,py] of labels){if(px!==undefined){make(\"line\",{x1:x+12,y1:y-10,x2:px,y2:py,stroke:\"#fff\",\"stroke-width\":5,\"stroke-opacity\":.9});make(\"line\",{x1:x+12,y1:y-10,x2:px,y2:py,stroke:\"#423342\",\"stroke-width\":2});make(\"circle\",{cx:px,cy:py,r:4,fill:\"#423342\",stroke:\"#fff\",\"stroke-width\":1.5})}const txt=make(\"text\",{x,y,fill:\"#fff\",stroke:\"#2e2530\",\"stroke-width\":5,\"paint-order\":\"stroke fill\",\"stroke-linejoin\":\"round\",\"font-size\":38,\"font-weight\":500,\"font-family\":\"Georgia, serif\"});txt.textContent=t}wrap.append(svg);return wrap}"
        needle=b"function visuals(item){"
        target=b"im.src=src;f.append(im);caption(f,cap);"
        if page.count(needle)!=1 or page.count(target)!=1:
            raise ValueError("Annotation rendering mismatch")
        page=page.replace(needle,helper.encode("utf-8")+needle,1)
        page=page.replace(target,b"im.src=src;f.append(naliaAnnotatedImage(src,im));caption(f,cap);",1)
    return page.replace(marker,current.encode(),1)
