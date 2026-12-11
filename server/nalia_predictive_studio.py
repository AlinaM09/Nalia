"""Private local NALIA inference; no external calls or model distribution."""
import argparse,json,math
from pathlib import Path
from http.server import BaseHTTPRequestHandler,HTTPServer
import numpy as np
from scipy.special import expit
from rdkit import rdBase
import nalia_qsar as q
import nalia_nmpi_domain as d
from nalia_molecular import properties
ROOT=Path(__file__).resolve().parents[1]
NAMES={"MAOB":"maob-calibrated-model.json","BBB":"BBB-model.json","AMES":"AMES-model.json"}
def load_bundle(root,kind):
    raw=(root/kind/NAMES[kind]).read_bytes()
    m=json.loads(raw); digest=q.sha(raw)
    if m.get("version")!="NALIA-NMPI-0.2.0" or (kind!="MAOB" and m.get("endpoint")!=kind):raise ValueError("Model version/endpoint mismatch")
    if digest!={"MAOB":"fd03ce3bd61fc0bc51830ceefdf9ce6e6ce1165eba7b74c403d3d541f148b5d9","BBB":"cd6b5d8a6efe09ff59310775c80f078060baa01c73d1cced5d33cb3ef820d1bb","AMES":"aa1288609564c9b121b3908e0ff2b658918e231c9cc5a58e33b314eef103d475"}[kind]:raise ValueError("Frozen model hash mismatch")
    refraw=(root/kind/"domain-reference.json").read_bytes()
    ref=json.loads(refraw)
    report=json.loads((root/kind/"domain-report.json").read_bytes())
    if ref["model_sha256"]!=digest or report["frozen_model_sha256"]!=digest or report["endpoint"]!=kind or report["engine"]!=d.VERSION:raise ValueError("Domain/model mismatch")
    if len(ref["fit_smiles"])!=report["fit_n"] or ref["threshold"]!=report["threshold"] or ref["lower"]!=report["fit_descriptor_min"] or ref["upper"]!=report["fit_descriptor_max"]:raise ValueError("Domain reference mismatch")
    co=np.asarray(m["coef"],float); inter=float(m["intercept"]);lo=np.asarray(ref["lower"],float);hi=np.asarray(ref["upper"],float);th=float(ref["threshold"])
    if co.shape!=(2048,) or lo.shape!=(5,) or hi.shape!=(5,) or not np.all(np.isfinite(np.r_[co,inter,lo,hi,th])) or np.any(lo>hi) or not 0<=th<=1:raise ValueError("Invalid bundle")
    w=float(m["half_width"]) if kind=="MAOB" else None
    if w is not None and (not math.isfinite(w) or w<0):raise ValueError("Invalid interval")
    return {"coef":co,"intercept":inter,"refs":[d.fp(s) for s in ref["fit_smiles"]],"lo":lo,"hi":hi,"threshold":th,"width":w,"model_sha256":digest,"domain_sha256":q.sha(refraw)}
def predict(smiles,bundles):
    props=properties(smiles);x=q.features(smiles);out={}
    for kind,b in bundles.items():
        domain=d.classify(smiles,b["refs"],b["threshold"],b["lo"],b["hi"])
        row={**domain,"threshold":b["threshold"],"model_sha256":b["model_sha256"],"domain_sha256":b["domain_sha256"],"prediction":None}
        if domain["inside_operational_domain"]:
            z=float(x@b["coef"]+b["intercept"])
            if kind=="MAOB":
                w=b["width"];row.update(prediction=z,unit="pIC50",interval=[z-w,z+w],nominal_coverage=.9)
            else:row.update(prediction=float(expit(z)),unit="uncalibrated_model_score")
        out[kind]=row
    return {"properties":props,"endpoints":out}
def analyze(records,bundles):
    if not isinstance(records,list) or not 1<=len(records)<=200:raise ValueError("1–200 molecules required")
    result=[]
    for i,r in enumerate(records):
        if not isinstance(r,dict) or not isinstance(r.get("smiles"),str) or not isinstance(r.get("id"),str) or len(r["id"])>200:raise ValueError("Invalid input row")
        try:result.append({"id":r["id"],**predict(r["smiles"],bundles)})
        except ValueError as exc:result.append({"id":r["id"],"error":str(exc)})
    return {"engine":"NALIA-PREDICTIVE-STUDIO-0.1.0","status":"research_only_internal_evaluation","rdkit":rdBase.rdkitVersion,"records":result}
def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument("--bundles",type=Path,required=True);a.add_argument("--models",nargs="+",choices=list(NAMES),default=["MAOB"]);a.add_argument("--port",type=int,default=8765);a=a.parse_args()
    bundles={k:load_bundle(a.bundles,k) for k in a.models}
    host=f"127.0.0.1:{a.port}"
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def reply(self,status,body,typ="application/json"):
            self.send_response(status);self.send_header("Content-Type",typ);self.send_header("Cache-Control","no-store");self.send_header("X-Content-Type-Options","nosniff");self.send_header("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)
        def do_GET(self):
            if self.headers.get("Host")!=host:self.reply(403,b'{}');return
            if self.path=="/":self.reply(200,(ROOT/"nalia-predictive-studio.html").read_bytes(),"text/html; charset=utf-8")
            elif self.path=="/api/status":self.reply(200,json.dumps({"models":list(bundles),"status":"research_only"}).encode())
            else:self.reply(404,b'{}')
        def do_POST(self):
            if self.path!="/api/analyze" or self.headers.get("Host")!=host or self.headers.get("Origin")!="http://"+host or self.headers.get("Content-Type")!="application/json":self.reply(403,b'{}');return
            try:
                n=int(self.headers.get("Content-Length","0"))
                if not 0<n<=1024*1024:raise ValueError("Invalid request size")
                payload=json.loads(self.rfile.read(n));result=analyze(payload,bundles)
                self.reply(200,json.dumps(result,allow_nan=False).encode())
            except (ValueError,TypeError):self.reply(400,b'{"error":"Invalid request"}')
    print("NALIA local studio: http://"+host,flush=True)
    HTTPServer(("127.0.0.1",a.port),Handler).serve_forever()
if __name__=="__main__":main()
