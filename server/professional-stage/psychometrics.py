"""Authenticated, synthetic-only psychometric analysis bridge.
No participant-level matrices or keys are returned; temporary files are removed.
"""
import csv, io, json, os, re, shutil, subprocess, tempfile, threading, math
from pathlib import Path
from nalia_professional_scoring import bootstrap_precision, structure_readiness, kr20
from nalia_expert_cvi import summarize
ROOT=Path(__file__).resolve().parents[2]
LOCK=threading.Lock()
LIMIT=200
def matrix_from_csv(value,ids):
    if not isinstance(value,str) or len(value)>48000:raise ValueError("CSV incompatibil.")
    rows=list(csv.reader(io.StringIO(value.lstrip("\ufeff"))))
    if not rows or rows[0]!=ids or not 1<=len(rows)-1<=LIMIT:raise ValueError("Antetul trebuie să corespundă exact itemilor; 1–200 rânduri.")
    if any(len(r)!=len(ids) or any(v.strip() not in ("0","1") for v in r) for r in rows[1:]):raise ValueError("Matrice completă 0/1 necesară.")
    return [[int(v) for v in r] for r in rows[1:]]
def factor_model(value,ids):
    # Strictly simple measurement syntax; no arbitrary lavaan expressions,
    # modifiers, defined parameters, file paths or function calls.
    if not isinstance(value,str) or len(value)>1200:raise ValueError("Model incompatibil.")
    lines=value.strip().splitlines(); used=[]; names=set(); clean=[]
    if not 1<=len(lines)<=len(ids)//3:raise ValueError("Modelul trebuie să aibă minimum 3 itemi per factor.")
    for line in lines:
        m=re.fullmatch(r"\s*([A-Za-z][A-Za-z0-9_]*)\s*=~\s*([A-Za-z][A-Za-z0-9_]*(?:\s*\+\s*[A-Za-z][A-Za-z0-9_]*)*)\s*",line)
        if not m:raise ValueError("Utilizați exclusiv sintaxa Factor =~ ITEM1 + ITEM2 + ITEM3.")
        name=m.group(1); items=[x.strip() for x in m.group(2).split("+")]
        if name in names or name in ids or len(items)<3:raise ValueError("Factor incompatibil.")
        names.add(name);used.extend(items);clean.append(name+" =~ "+" + ".join(items))
    if sorted(used)!=sorted(ids):raise ValueError("Includeți fiecare item exact o dată.")
    return "\n".join(clean)
def numerical_env():
    env={k:v for k,v in os.environ.items() if k in ("PATH","HOME","LANG","LC_ALL","R_HOME","R_LIBS","R_LIBS_USER","LD_LIBRARY_PATH")}
    return {**env,"OPENBLAS_NUM_THREADS":"1","OMP_NUM_THREADS":"1","MKL_NUM_THREADS":"1"}
from functools import lru_cache
@lru_cache(maxsize=1)
def factor_runtime():
    candidate=ROOT/".nalia-r/bin/Rscript"
    executable=str(candidate) if candidate.is_file() else shutil.which("Rscript")
    if not executable:return None
    try:
        p=subprocess.run([executable,"--vanilla","-e",'quit(status=if(all(vapply(c("psych","lavaan","jsonlite","GPArotation"),requireNamespace,logical(1),quietly=TRUE))) 0 else 1)'],env=numerical_env(),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=12)
        return executable if p.returncode==0 else None
    except (OSError,subprocess.TimeoutExpired):return None
def readiness():
    return {"bootstrap":True,"cvi":True,"rscript_available":bool(factor_runtime()),"mode":"synthetic-only","maximum_rows":LIMIT}
def finite_json(value):
    if isinstance(value,dict):return {k:finite_json(v) for k,v in value.items()}
    if isinstance(value,list):return [finite_json(v) for v in value]
    if isinstance(value,float) and not math.isfinite(value):return None
    return value
def factors(mode,matrix,ids,setting):
    screen=structure_readiness(matrix)
    if screen["screening_flags"]:return {"status":"screening_rejected","structure_readiness":screen}
    executable=factor_runtime()
    if not executable:return {"status":"runtime_unavailable","message":"Mediul server necesită Rscript, psych, lavaan și jsonlite."}
    with tempfile.TemporaryDirectory(prefix="nalia-psych-") as directory:
        p=Path(directory);source=p/"matrix.csv";output=p/"out"
        with source.open("w",newline="",encoding="utf-8") as f:csv.writer(f).writerows([ids,*matrix])
        if mode=="efa":
            if type(setting) is not int or not 1<=setting<len(ids):raise ValueError("Număr de factori invalid.")
            arg=str(setting);declaration="independent"
        else:
            model=p/"model.txt";model.write_text(factor_model(setting,ids),encoding="utf-8")
            arg=str(model);declaration="independent-confirmation"
        # Never pass DB credentials or authentication secrets to the numerical subprocess.
        env=numerical_env()
        try:
            subprocess.run([executable,"--vanilla",str(ROOT/"server/nalia_factor_analysis.R"),mode,str(source),str(output),arg,declaration],cwd=p,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=180 if mode=="efa" else 60,check=True)
            result=output/"browser-report.json"
            if not result.is_file() or result.stat().st_size>1000000:return {"status":"runtime_unavailable","message":"Exportul numeric JSON necesită pachetul R jsonlite."}
            return {"status":"computed_exploratory" if mode=="efa" else "computed_conditional_confirmation","result":finite_json(json.loads(result.read_text(encoding="utf-8"))),"structure_readiness":screen}
        except subprocess.TimeoutExpired:return {"status":"timeout","message":"Calculul a depășit limita de "+str(180 if mode=="efa" else 60)+" secunde."}
        except (subprocess.CalledProcessError,OSError,json.JSONDecodeError):return {"status":"analysis_not_estimable","message":"Model inadmisibil, dependență R indisponibilă sau calcul neconvergent. Verificați ipotezele și mediul."}
def run(data,cat):
    if not isinstance(data,dict) or data.get("mode")!="demo" or data.get("synthetic_confirmed") is not True:raise ValueError("Date sintetice obligatorii.")
    domain=data.get("domain");method=data.get("method")
    if domain not in cat or method not in ("bootstrap","cvi","efa","cfa"):raise ValueError("Metodă/specializare invalidă.")
    v=cat[domain];ids=[i["id"] for i in v["items"]]
    if not LOCK.acquire(blocking=False):return {"status":"busy","message":"O analiză numerică este deja în execuție."}
    try:
        meta={"method":method,"domain":domain,"instrument":v["instrument"],"source_blob":v["source_blob"],"mode":"synthetic-only","analysis_version":"NALIA-PSYCH-BROWSER-1"}
        common={"mode","synthetic_confirmed","domain","method","csv"}
        if method=="cvi":
            if set(data)!=common or not isinstance(data["csv"],str) or len(data["csv"])>48000:raise ValueError("CSV incompatibil.")
            reader=csv.DictReader(io.StringIO(data["csv"].lstrip("\ufeff")))
            required={"specializare","versiune","source_blob","item_id","cod_evaluator","relevanta_1_4","claritate_1_4","corectitudine_1_4","adecvare_vizuala_1_4","observatii"}
            if not required.issubset(reader.fieldnames or []) or len(set(reader.fieldnames))!=len(reader.fieldnames):raise ValueError("Antet CVI incompatibil.")
            rows=list(reader)
            if not rows or len(rows)>500 or any(None in r or any(x is None for x in r.values()) for r in rows):raise ValueError("Evaluări incompatibile.")
            return {**meta,"status":"computed_review_required","result":summarize(rows,domain,v["instrument"],v["source_blob"],ids)}
        required=common|{"independent_units"}|({"factors"} if method=="efa" else {"model","independent_confirmation"} if method=="cfa" else set())
        if set(data)!=required or data["independent_units"] is not True:raise ValueError("Confirmați unități independente.")
        matrix=matrix_from_csv(data["csv"],ids)
        if method=="bootstrap":
            boot=bootstrap_precision(matrix)
            boot["corrected_item_total"]=[{"item_id":i,**x} for i,x in zip(ids,boot["corrected_item_total"])]
            return {**meta,"status":"computed_exploratory","result":{"kr20":kr20(matrix),"bootstrap":boot,"structure_readiness":structure_readiness(matrix)}}
        if method=="cfa" and data["independent_confirmation"] is not True:raise ValueError("Eșantion confirmator independent obligatoriu.")
        if method=="cfa":factor_model(data["model"],ids)
        return {**meta,**factors(method,matrix,ids,data["factors"] if method=="efa" else data["model"])}
    finally:LOCK.release()
