"""AMF-only release adapter. No launch or owner credential by default."""
import base64, hashlib, json, os
from pathlib import Path
from collector import BANKS, Receiver
from research_http import build
from prelaunch import application as closed
HERE=Path(__file__).resolve().parent

def load_media():
    manifest=json.loads((HERE/'amf_media.json').read_text())
    required={"6047","34359","3052776","119570","54746","5994"}
    if set(manifest)!=required: raise RuntimeError("Image manifest incomplete")
    out={}
    for cid,entry in manifest.items():
        data=base64.b64decode(entry['png_base64'],validate=True)
        if not data.startswith(b'\x89PNG\r\n\x1a\n') or hashlib.sha256(data).hexdigest()!=entry['sha256']:
            raise RuntimeError("AMF image integrity failure")
        out[cid]=data
    return out

def create_application():
    if os.environ.get("NALIA_AMF_RELEASE")!="approved":
        return closed
    from psycopg.conninfo import make_conninfo
    consent=os.environ["NALIA_AMF_CONSENT"]
    m=json.loads(os.environ["NALIA_AMF_MANIFEST"])
    dsn=make_conninfo(host=os.environ["NALIA_DB_HOST"],port=os.environ["NALIA_DB_PORT"],dbname="nalia_research",user="nalia_research_ingest",password=os.environ["NALIA_WRITER_PASSWORD"],sslmode="require",connect_timeout=5)
    from consent_revision import revise_consent
    m,consent,prior=revise_consent("AMF",m,consent)
    receiver=Receiver(dsn,m,prior_consent_hashes=prior)
    with receiver.connect() as c:
        if c.execute("SELECT has_function_privilege(current_user,'nalia_research.save_response(text,text,text,text,text,text,jsonb)','EXECUTE')").fetchone()[0] is not True:
            raise RuntimeError("Writer permission missing")
    return build(m,consent,dsn,os.environ["NALIA_AMF_ORIGIN"],bank_root=HERE,receiver=receiver,domains=("AMF",),media=load_media())

application=create_application()
