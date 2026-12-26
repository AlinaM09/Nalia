"""Local research prototype; intentionally without persistent storage or clinical records."""
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from engine import analyze_signal, analyze_panel, VERSION
import json
import hashlib
import csv
import asyncio
from starlette.concurrency import run_in_threadpool

root = Path(__file__).parent
DEMO_HASHES = {hashlib.sha256(p.read_bytes().replace(b"\r\n", b"\n")).hexdigest() for p in (root/"examples").glob("SYNTHETIC_*.csv")}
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
    if mode not in ("signal","panel"):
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
        result=await run_in_threadpool(analyze_signal if mode=="signal" else analyze_panel, payload["csv"],payload["meta"],payload.get("config"))
        return JSONResponse(result,headers={"Cache-Control":"no-store"})
    except (ValueError, TypeError, KeyError, OverflowError, csv.Error) as e:
        return JSONResponse({"error":str(e)},status_code=400,headers={"Cache-Control":"no-store"})
