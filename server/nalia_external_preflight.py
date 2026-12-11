"""Preflight only: compare candidate publication identifiers against frozen ChEMBL source.
Never interprets an absent DOI lookup as proof of independence. No predictions or refitting.
"""
import argparse,json
from pathlib import Path
import nalia_qsar as q

def classify(matches, raw_ids, curated_ids):
    if not matches:
        return "unresolved_identifier"
    if matches & (raw_ids | curated_ids):
        return "overlap_exclude_publication"
    return "no_identifier_overlap_detected_manual_review_required"

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","calibration","candidates","out"):
        p.add_argument("--"+name,type=Path,required=True)
    a=p.parse_args()
    raw_bytes=(a.source/"chembl-source.json").read_bytes()
    source=json.loads((a.source/"source-manifest.json").read_bytes())
    if q.sha(raw_bytes)!=source["raw_sha256"]:
        raise ValueError("Frozen source hash mismatch")
    raw=json.loads(raw_bytes)
    model_bytes=(a.calibration/"maob-calibrated-model.json").read_bytes()
    model=json.loads(model_bytes)
    if model.get("version")!="NALIA-NMPI-0.2.0":
        raise ValueError("Model version mismatch")
    raw_ids={str(r["document_chembl_id"]) for r in raw["activities"]+raw["assays"] if r.get("document_chembl_id")}
    curated_ids=set(model["all_reference_documents"])
    if not curated_ids or not curated_ids<=raw_ids:
        raise ValueError("Reference document mismatch")
    candidates=json.loads(a.candidates.read_bytes())
    reports=[]
    for c in candidates:
        queries=[{"doi__iexact":c["doi"]}]
        if c.get("pmid"):queries.append({"pubmed_id":c["pmid"]})
        ids=set(); requests=[]
        for query in queries:
            for d in q.pages("document",query,"documents",requests):
                if str(d.get("doi") or "").lower()==c["doi"].lower() or (c.get("pmid") and str(d.get("pubmed_id"))==c["pmid"]):
                    if d.get("document_chembl_id"):ids.add(d["document_chembl_id"])
        reports.append({"doi":c["doi"],"matched_documents":sorted(ids),"raw_overlap":sorted(ids&raw_ids),"curated_overlap":sorted(ids&curated_ids),"status":classify(ids,raw_ids,curated_ids),"requests":requests})
    result={"status":"preflight_only_not_external_validation","source_release":source["release"],"raw_sha256":q.sha(raw_bytes),"model_sha256":q.sha(model_bytes),"candidate_sha256":q.sha(a.candidates.read_bytes()),"reference_document_count":len(raw_ids),"curated_document_count":len(curated_ids),"publications":reports,"limitations":"Current ChEMBL identifier mapping may be incomplete. Missing DOI or PMID is unresolved. Manual title, assay, license, molecular connectivity and preprint/duplicate review still required."}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    q.write(a.out,result)
    print(json.dumps(result,indent=2,allow_nan=False))
if __name__=="__main__":main()
