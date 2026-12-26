"""Local research prototype; intentionally without persistent storage or clinical records."""
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from engine import analyze_signal, analyze_panel, analyze_spikes, VERSION
import json
import hashlib
import csv
import asyncio
from starlette.concurrency import run_in_threadpool

root = Path(__file__).parent
DEMO_HASHES = {hashlib.sha256(p.read_bytes().replace(b"\r\n", b"\n")).hexdigest() for p in (root/"examples").glob("SYNTHETIC_*.csv")}
EXPERIMENTAL = json.loads((root/"examples"/"experimental_manifest.json").read_text())
EXPERIMENTAL_HASHES={v["sha256_csv"]:(k,v) for k,v in EXPERIMENTAL.items()}
analysis_lock = asyncio.Lock()
app = FastAPI(openapi_url=None, title="NALIA EM NeuroDynamics — research prototype", docs_url=None, redoc_url=None)
app.mount("/static", StaticFiles(directory=root/"static"), name="static")
app.mount("/examples", StaticFiles(directory=root/"examples"), name="examples")

@app.get("/")
def index():
    return FileResponse(root/"static"/"index.html")

@app.get("/healthz")
def health():
    return {"status":"ok","version":VERSION,"scope":"research_prototype_no_patients"}

@app.post("/api/analyze/{mode}")
async def analyze(mode: str, req: Request):
    if mode not in ("signal","panel","spikes"):
        return JSONResponse({"error":"Mod necunoscut."},status_code=404)
    if analysis_lock.locked():
        return JSONResponse({"error":"Motor ocupat; reîncercați peste câteva secunde."}, status_code=429, headers={"Retry-After":"5","Cache-Control":"no-store"})
    async with analysis_lock:
        return await process_analysis(mode, req)

async def process_analysis(mode: str, req: Request):
    body=bytearray()
    async for chunk in req.stream():
        if len(body)+len(chunk)>9_000_000:
            return JSONResponse({"error":"Cerere prea mare."},status_code=413)
        body.extend(chunk)
    try:
        payload=json.loads(body)
        if not isinstance(payload,dict) or not isinstance(payload.get("csv"),str) or not isinstance(payload.get("meta"),dict) or not isinstance(payload.get("config",{}),dict):
            raise ValueError("Format de cerere invalid.")
        if hashlib.sha256(payload["csv"].encode().replace(b"\r\n", b"\n")).hexdigest() in DEMO_HASHES and payload["meta"].get("kind") != "synthetic":
            raise ValueError("Fișierul demonstrativ cunoscut trebuie declarat sintetic.")
        # Only exact curated example content receives repository-linked provenance.
        known=EXPERIMENTAL_HASHES.get(hashlib.sha256(payload["csv"].encode().replace(b"\r\n",b"\n")).hexdigest())
        if known:
            expected_mode, item=known
            if mode != expected_mode or payload["meta"].get("kind") != "experimental":
                raise ValueError("Exemplul experimental cunoscut trebuie analizat în modul său original, cu originea experimentală.")
            payload["meta"] = item["meta"].copy()
        result=await run_in_threadpool({"signal":analyze_signal,"panel":analyze_panel,"spikes":analyze_spikes}[mode], payload["csv"],payload["meta"],payload.get("config"))
        if known:
            result["provenance"].update({"source_verified":True,"verification_scope":"exact curated CSV checksum; metadata from the authors’ public repository; no independent biological identification",
                 "reference_csv_sha256":item["sha256_csv"],"original_sha256":item["original_sha256"],
                 "original_git_blob_sha1":item["original_git_blob_sha1"],"original_url":item["original_url"],
                 "article_doi":item["article_doi"],"dataset_doi":item["dataset_doi"],"notes":item["notes"]})
            result["warnings"].append("Exemplul a fost potrivit după amprenta CSV cu fișierul curatat NALIA EM; acest control nu validează independent identitatea celulei.")
        return JSONResponse(result,headers={"Cache-Control":"no-store"})
    except (ValueError, TypeError, KeyError, OverflowError, csv.Error) as e:
        return JSONResponse({"error":str(e)},status_code=400,headers={"Cache-Control":"no-store"})
