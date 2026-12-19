"""Private configuration; AMF remains the default and only approved extra domains start."""
import hashlib,json,os
from pathlib import Path
from urllib.parse import parse_qs
from collector import BANKS,Receiver
from amf_release import application as amf_app,load_media
from research_http import build
HERE=Path(__file__).resolve().parent

def extras():
    cfg=json.loads(os.getenv("NALIA_EXTRA_RELEASES","{}"))
    if not cfg:return {}
    from psycopg.conninfo import make_conninfo
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=os.environ["NALIA_DB_PORT"],dbname="nalia_research",user="nalia_research_ingest",password=os.environ["NALIA_WRITER_PASSWORD"],sslmode="require",connect_timeout=5)
    sources=json.loads((HERE/"shared_media_manifest.json").read_text())
    revisions=json.loads((HERE/"visual_revisions.json").read_text()) if (HERE/"visual_revisions.json").exists() else {}
    media={}
    for src,e in sources.items():
        b=(HERE/"shared_media"/e["id"]).read_bytes()
        if hashlib.sha256(b).hexdigest()!=e["sha256"]:raise RuntimeError("Visual integrity failure")
        media[src]=(e["id"],b,e["mime"])
    from visual_upgrade import activate,load_assets
    upgrade_rows,upgrade_media=load_assets(HERE)
    media.update(upgrade_media)
    apps={}
    for domain,entry in cfg.items():
        if domain not in ("AMG","AML","BFKT"):raise RuntimeError("Unexpected additional domain")
        m=entry["manifest"];consent=entry["consent"]
        from consent_revision import revise_consent
        m,consent,prior=revise_consent(domain,m,consent)
        m,prior=activate(domain,m,prior)
        receiver=Receiver(dsn,m,prior_consent_hashes=prior)
        apps[domain]=build(m,consent,dsn,os.environ["NALIA_AMF_ORIGIN"],bank_root=HERE,receiver=receiver,domains=(domain,),media=load_media(),shared_media=media,visual_revisions=revisions,visual_upgrade_rows=upgrade_rows)
    return apps

APPS={"AMF":amf_app,**extras()}
def application(env,start):
    path=env.get("PATH_INFO","")
    if path.startswith("/expert-ai/"):
        from ai_disclosure import handle
        return handle(env,start,path.split("/")[2].upper())
    for expert_domain in ("AMF","BFKT","AMG","AML"):
        prefix="/expert/"+expert_domain.lower()
        if path==prefix or path.startswith(prefix+"/"):
            if expert_domain in APPS:
                from expert_review import handle
                return handle(env,start,APPS[expert_domain],expert_domain)
    domain=path[1:].upper() if path in ("/amf","/amg","/aml","/bfkt") else parse_qs(env.get("QUERY_STRING","")).get("domain",["AMF"])[0]
    if path.startswith("/research/media/shared/"):
        for d in ("AMG","AML","BFKT"):
            if d in APPS:return APPS[d](env,start)
    if domain not in APPS:
        from prelaunch import application as closed
        return closed(env,start)
    return APPS[domain](env,start)
