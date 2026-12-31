import os, math, threading, resource
import low_memory
from importlib.metadata import version
from flask import Flask, request, jsonify
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16384
model = None
upstream = None
lock = threading.Lock()
@app.after_request
def cors(response):
    if request.headers.get("Origin") in {"https://nalia-educational-pilot.onrender.com", "https://nalia-research-collector-jpfd.onrender.com", "https://alinam09.github.io"}:
        response.headers["Access-Control-Allow-Origin"] = request.headers["Origin"]
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response.headers["Cache-Control"] = "no-store"
    return response
@app.get("/healthz")
def health():
    return jsonify(status="ready" if model is not None else "cold", engine="ADMET-AI", version=version("admet-ai"), peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
@app.post("/predict")
def predict():
    global model, upstream
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify(error="JSON object required"), 400
    smiles = data.get("smiles")
    if not isinstance(smiles,list) or not 1 <= len(smiles) <= 21 or any(not isinstance(s,str) or not 1 <= len(s) <= 500 for s in smiles):
        return jsonify(error="Provide 1–21 SMILES strings, each up to 500 characters"),400
    if not lock.acquire(blocking=False):
        return jsonify(error="Engine busy"),429
    try:
        from rdkit import Chem
        if any(Chem.MolFromSmiles(s) is None for s in smiles):
            return jsonify(error="Invalid SMILES"),400
        if model is None:
            import torch
            torch.set_num_threads(1)
            from admet_ai import admet_model as upstream
            if version("admet-ai") != "1.4.0":
                raise RuntimeError("Unexpected ADMET-AI version for memory adapter")
            model = low_memory.initialize(upstream)
        rows=[]
        for s in smiles:
            pred=low_memory.predict(upstream, model, s)
            rows.append({"smiles":s,"properties":{str(k):float(v) if math.isfinite(float(v)) else None for k,v in pred.items()}})
        return jsonify(engine="ADMET-AI",version=version("admet-ai"),results=rows,inference_mode="sequential_checkpoints",peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify(error="Prediction unavailable; see service logs"),503
    finally:
        lock.release()

@app.get("/selftest")
def selftest():
    with app.test_request_context("/predict", method="POST", json={"smiles":["CC(=O)Oc1ccccc1C(=O)O"]}):
        return predict()

