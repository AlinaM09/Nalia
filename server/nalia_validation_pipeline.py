"""Private empirical validation runner for approved NALIA offline releases.
Only approved main-study files enter scoring; pilot/demo files are rejected.
Do not place inputs or outputs in public Git. No result is a validity certification."""
import argparse,csv,hashlib,json,math,os,re
from pathlib import Path
from nalia_validation_workbench import ROOT, outside, read_json, validate_release, digest, text_field, write_new
from nalia_professional_scoring import analyze, bootstrap_precision
from nalia_expert_cvi import summarize
CODE=re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]{2,63}")
def same_meta(s,m,mode):
    if s.get("schema")!="NALIA-LOCAL-REVIEW-1" or s.get("status")!="private-release" or s.get("mode")!=mode:
        raise ValueError("Fișier sintetic, etapă greșită sau format incompatibil.")
    for key in ("domain","instrument","source_blob","approval_ref","consent_version","protocol_version"):
        if s.get(key)!=m[key]:raise ValueError("Metadate incompatibile: "+key)
    c=s.get("code")
    if not isinstance(c,str) or not CODE.fullmatch(c) or c.upper().startswith("DEMO-"):raise ValueError("Cod incompatibil.")
    return c
def session_rows(s,ids):
    rs=s.get("records")
    if not isinstance(rs,list) or len(rs)!=len(ids) or set(r["item_id"] for r in rs)!=set(ids):raise ValueError("Itemi absenți sau duplicați.")
    by_id={r["item_id"]:r for r in rs}; rows=[by_id[i] for i in ids]
    for r in rows:
        a=r.get("response");c=r.get("confidence_pct")
        if a is not None and a not in ("A","B","C","D"):raise ValueError("Răspuns invalid.")
        if c is not None and (isinstance(c,bool) or not isinstance(c,(int,float)) or not math.isfinite(c) or not 0<=c<=100):raise ValueError("Încredere invalidă.")
    issues=s.get("visual_problems")
    if not isinstance(issues,list) or len(set(issues))!=len(issues) or not set(issues)<=set(ids):raise ValueError("Registru de stimuli incompatibil.")
    complete=all(r.get("response") is not None for r in rows) and not issues
    if s.get("complete") is not complete:raise ValueError("Indicator de completitudine incompatibil.")
    return rows,complete
def load_key(path,m,ids):
    if digest(path)!=m["approved_key_sha256"]:raise ValueError("Digestul baremului nu corespunde registrului.")
    k=read_json(path,100000)
    if k.get("schema")!="NALIA-APPROVED-KEY-1" or any(k.get(f)!=m[f] for f in ("domain","instrument","source_blob")):raise ValueError("Barem incompatibil.")
    answers=k.get("answers")
    if not isinstance(answers,dict) or set(answers)!=set(ids) or any(x not in "ABCD" or len(x)!=1 for x in answers.values() if isinstance(x,str)) or any(not isinstance(x,str) for x in answers.values()):raise ValueError("Răspunsuri din barem incompatibile.")
    return answers
def main_report(sessions,manifest,bank,key,independent,replicates=2000):
    ids=[i["id"] for i in bank["items"]];seen=set();complete=[];excluded=0;visual_excluded=0;omitted=0
    for s in sessions:
        code=same_meta(s,manifest,"main")
        if code.casefold() in seen:raise ValueError("Cod participant duplicat; adjudecați privat înainte de analiză.")
        seen.add(code.casefold());rows,ok=session_rows(s,ids)
        if ok:complete.append({"records":rows})
        else:
            excluded+=1;visual_excluded+=bool(s["visual_problems"]);omitted+=any(r["response"] is None for r in rows)
    if not sessions:raise ValueError("Nu există sesiuni importate.")
    sc=analyze(manifest["domain"],complete,key,bank["items"])
    sc["status"]="empirical_descriptive_not_certified"
    sc["caution"]="Barem declarat aprobat și versiune verificată. Interpretarea rămâne condiționată de design, independență, eșantion, conținut și procedura de administrare."
    matrix=[[int(r["response"]==key[r["item_id"]]) for r in p["records"]] for p in complete]
    distractors=[{"item_id":item,"counts":{a:sum(p["records"][j]["response"]==a for p in complete) for a in "ABCD"}} for j,item in enumerate(ids)]
    if independent and matrix:
        boot=bootstrap_precision(matrix,replicates=replicates)
        boot["corrected_item_total"]=[{"item_id":i,**v} for i,v in zip(ids,boot["corrected_item_total"])]
    else:
        boot={"status":"not_run","reason":"No complete sessions or clustered/dependent sampling; use an approved design-specific resampling plan."}
    if not independent:
        for i in sc["item_statistics"]:i["wilson_95"]=None
    return {"schema":"NALIA-EMPIRICAL-1","domain":manifest["domain"],"instrument":manifest["instrument"],"source_blob":manifest["source_blob"],"key_sha256":manifest["approved_key_sha256"],"protocol_version":manifest["protocol_version"],"n_received":len(sessions),"n_complete":len(complete),"n_excluded":excluded,"n_visual_failure":visual_excluded,"n_omission":omitted,"independent_units_declared":independent,"psychometrics":sc,"distractors":distractors,"bootstrap":boot,"status":"requires_scientific_review"},ids,matrix
def pilot_report(sessions,manifest,bank):
    ids=[i["id"] for i in bank["items"]];seen=set();counts={i:{"clar":0,"partial":0,"neclar":0,"missing":0,"visual_problem":0} for i in ids}
    for s in sessions:
        code=same_meta(s,manifest,"pilot")
        if code.casefold() in seen:raise ValueError("Cod pilot duplicat.")
        seen.add(code.casefold());rows,_=session_rows(s,ids)
        for r in rows:
            v=r.get("understanding","") or "missing"
            if v not in ("clar","partial","neclar","missing"):raise ValueError("Cod înțelegere invalid.")
            counts[r["item_id"]][v]+=1
        for i in s["visual_problems"]:counts[i]["visual_problem"]+=1
    if not sessions:raise ValueError("Nu există fișe pilot.")
    return {"schema":"NALIA-PILOT-REPORT-1","domain":manifest["domain"],"instrument":manifest["instrument"],"n":len(sessions),"item_counts":counts,"status":"review_required","caution":"Interviurile și observațiile calitative necesită adjudecare umană; nu calculați fidelitate pe acest pilot."}
def expert_report(paths,manifest,bank):
    rows=[]
    for p in paths:
        if p.stat().st_size>10000000:raise ValueError("Fișier prea mare.")
        with p.open(encoding="utf-8-sig",newline="") as f:part=list(csv.DictReader(f))
        for r in part:
            for field,value in (("mode","expert"),("status","private-release"),("approval_ref",manifest["approval_ref"]),("protocol_version",manifest["protocol_version"]),("consent_version",manifest["consent_version"])):
                if r.get(field)!=value:raise ValueError("Proveniență expert incompatibilă: "+field)
            c=r.get("cod_evaluator","")
            if not CODE.fullmatch(c) or c.upper().startswith("DEMO-"):raise ValueError("Cod evaluator incompatibil.")
            r["cod_evaluator"]=c.casefold()
            if r.get("raspuns_corect_A_D") not in ("A","B","C","D") or not r.get("justificare","").strip() or not r.get("sursa","").strip():raise ValueError("Justificare, sursă sau răspuns propus lipsă.")
            rows.append(r)
    report=summarize(rows,manifest["domain"],manifest["instrument"],manifest["source_blob"],[i["id"] for i in bank["items"]])
    # Never auto-select a key. Only indicate number of distinct proposed responses.
    report["key_review"]=[{"item_id":i["id"],"n_distinct_proposals":len({r["raspuns_corect_A_D"] for r in rows if r["item_id"]==i["id"]})} for i in bank["items"]]
    return report
def report_table(result):
    """Private aggregate views; never include raw records or identifiers."""
    import io,html
    rows=[]
    def walk(v,prefix=""):
        if isinstance(v,dict):
            for k,x in v.items():
                if k!="provenance":walk(x,f"{prefix} / {k}" if prefix else k)
        elif isinstance(v,list):
            for j,x in enumerate(v):walk(x,f"{prefix} / {j+1}")
        else:rows.append((prefix,"neestimabil" if v is None else str(v)))
    walk(result)
    def safe(x):
        return "'"+x if x.lstrip().startswith(("=","+","@","-")) and not re.fullmatch(r"-?\d+(\.\d+)?([eE][+-]?\d+)?",x) else x
    buf=io.StringIO();w=csv.writer(buf);w.writerow(["indicator","valoare"])
    w.writerows((safe(k),safe(v)) for k,v in rows)
    esc=html.escape
    body="".join("<tr><th>"+esc(k)+"</th><td>"+esc(v)+"</td></tr>" for k,v in rows)
    page='<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>NALIA — Raport privat</title><style>body{font:16px/1.5 Georgia,serif;color:#682d43;background:#fbefee;margin:0;padding:24px}main{max-width:980px;margin:auto;background:white;padding:20px}table{border-collapse:collapse;width:100%;overflow-wrap:anywhere}th,td{text-align:left;padding:7px;border-bottom:1px solid #e6d3ce}th{width:64%;font-weight:normal}@media print{body{padding:0;background:white}main{padding:0}}</style><main><h1>NALIA — Raport privat de validare</h1><p>Rezultate agregate pentru revizuire științifică. Acest raport nu reprezintă o certificare de validitate. Păstrați fișierul în spațiul autorizat.</p><table><thead><tr><th>Indicator</th><th>Valoare</th></tr></thead><tbody>'+body+'</tbody></table></main></html>'
    return buf.getvalue(),page
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--catalog",required=True,type=Path);p.add_argument("--release",required=True,type=Path);p.add_argument("--inputs",required=True,nargs="+",type=Path);p.add_argument("--output",required=True,type=Path);p.add_argument("--key",type=Path);p.add_argument("--sampling",choices=("independent","dependent"));a=p.parse_args()
    cp=outside(a.catalog);mp=outside(a.release);cat=read_json(cp);m=read_json(mp,200000);bank=validate_release(m,cp,cat)
    out=outside(a.output,False)
    if out.exists():p.error("Selectați un director nou.")
    if len(a.inputs)>10000:p.error("Prea multe fișiere.")
    paths=[outside(x) for x in a.inputs]
    if len(set(paths))!=len(paths):p.error("Fișier duplicat.")
    ids=[i["id"] for i in bank["items"]];matrix=None
    if m["phase"]=="expert":
        if a.key or a.sampling:p.error("Evaluarea expert nu utilizează barem sau eșantionare statistică.")
        result=expert_report(paths,m,bank)
    else:
        sessions=[read_json(x,200000) for x in paths]
        if m["phase"]=="pilot":
            if a.key or a.sampling:p.error("Pilotul cognitiv nu utilizează barem sau estimări psihometrice.")
            result=pilot_report(sessions,m,bank)
        else:
            if not a.key or not a.sampling:p.error("Baremul privat și designul eșantionării sunt obligatorii.")
            text_field(m,"sampling_design_ref")
            if m.get("sampling")!=a.sampling:p.error("Eșantionarea diferă de planul aprobat.")
            key=load_key(outside(a.key),m,ids)
            result,ids,matrix=main_report(sessions,m,bank,key,a.sampling=="independent")
    result["provenance"]={"catalog_sha256":digest(cp),"release_sha256":digest(mp),"input_count":len(paths),"input_sha256":sorted(digest(x) for x in paths)}
    out.mkdir(mode=0o700,parents=False)
    write_new(out/"report.json",json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False))
    table,html=report_table(result)
    write_new(out/"aggregate-report.csv",table)
    write_new(out/"aggregate-report.html",html)
    if matrix is not None:
        # Private, no respondent IDs. Not for public release.
        import io
        buf=io.StringIO();w=csv.writer(buf);w.writerow(ids);w.writerows(matrix)
        write_new(out/"scored-matrix-private.csv",buf.getvalue())
    print("Raport privat generat. Revizuire științifică necesară.")
if __name__=="__main__":main()
