#!/usr/bin/env python3
"""Compare published copies to hash-verified Commons source bytes.
Metrics support review; never assert authorship, clinical accuracy or legal clearance.
No downloaded original or comparison image is published or retained in artifacts.
"""
import csv, hashlib, io, json, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path
from urllib.parse import urlsplit
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from PIL import Image, ImageChops, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "audit-output"
MAX_BYTES = 64 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 40_000_000
UA = "NALIA-RightsAudit/1.1 (https://github.com/AlinaM09/Nalia)"
RESAMPLE = Image.Resampling.LANCZOS

def validate_url(url):
    u = urlsplit(url)
    if u.scheme != "https" or u.hostname != "upload.wikimedia.org" or u.username or u.password or u.port not in (None, 443):
        raise ValueError("unapproved media URL")

class RestrictedRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        validate_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)

class RateLimited(RuntimeError):
    pass

def download(url, expected_sha):
    validate_url(url)
    opener = build_opener(RestrictedRedirect())
    for attempt in range(3):
        try:
            with opener.open(Request(url, headers={"User-Agent": UA}), timeout=30) as resp:
                validate_url(resp.geturl())
                data = resp.read(MAX_BYTES + 1)
            if len(data) > MAX_BYTES:
                raise ValueError("source exceeds bounded download")
            if hashlib.sha1(data).hexdigest() != expected_sha:
                raise ValueError("source SHA-1 mismatch")
            return data
        except HTTPError as exc:
            if exc.code == 429:
                raise RateLimited('Wikimedia returned HTTP 429; stop remaining downloads for this run; retry after source policy permits') from exc
            if attempt == 2 or exc.code < 500:
                raise
            time.sleep(10 * (attempt + 1))
        except Exception:
            if attempt == 2:
                raise
            time.sleep(10 * (attempt + 1))

def rgb(img):
    img = ImageOps.exif_transpose(img).convert("RGBA")
    bg = Image.new("RGBA", img.size, "white")
    return Image.alpha_composite(bg, img).convert("RGB")

def dhash(img):
    pixels = list(img.convert("L").resize((9, 8), RESAMPLE).getdata())
    return sum(int(pixels[y*9+x] > pixels[y*9+x+1]) << (y*8+x) for y in range(8) for x in range(8))

def metrics(a, b):
    a, b = rgb(a), rgb(b)
    ar = abs((a.width/a.height)/(b.width/b.height)-1)
    aa, bb = [i.resize((256,256),RESAMPLE) for i in (a,b)]
    diff = ImageChops.difference(aa,bb)
    mae = sum(ImageStat.Stat(diff).mean)/3/255
    dh = (dhash(a)^dhash(b)).bit_count()
    if a.size == b.size and ImageChops.difference(a,b).getbbox() is None:
        status = "DECODED_PIXELS_IDENTICAL"
    elif ar <= .02 and mae <= .035 and dh <= 5:
        status = "HIGH_SIMILARITY_CANDIDATE"
    else:
        status = "MANUAL_COMPARISON_REQUIRED"
    return dict(local_width=a.width,local_height=a.height,source_width=b.width,source_height=b.height,
                aspect_ratio_relative_difference=round(ar,6),normalized_rgb_mae=round(mae,6),
                dhash_hamming=dh,comparison=status)

def source_image(data, record):
    if record["path"] == "assets/embriologie-ro/eco-18.png" and ".ogv" in record["source_original_url"].lower():
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        with tempfile.TemporaryDirectory() as d:
            src=Path(d)/"source.ogv"; dst=Path(d)/"frame.png"
            src.write_bytes(data)
            subprocess.run([ffmpeg,"-nostdin","-v","error","-i",str(src),"-ss","3","-frames:v","1",str(dst)],
                           check=True,timeout=60,capture_output=True)
            with Image.open(dst) as im:
                return rgb(im), "video_frame_3s_no_crop"
    with Image.open(io.BytesIO(data)) as im:
        if getattr(im,"n_frames",1) != 1:
            raise ValueError("multi-frame source requires manual review")
        return rgb(im), "still_image"

def selftest():
    a=Image.new("RGB",(64,64),"white")
    from PIL import ImageDraw
    ImageDraw.Draw(a).rectangle((4,4,32,55),fill="black")
    assert metrics(a,a.copy())["comparison"] == "DECODED_PIXELS_IDENTICAL"
    assert metrics(a,a.resize((128,128),RESAMPLE))["comparison"] == "HIGH_SIMILARITY_CANDIDATE"
    assert metrics(a,Image.new("RGB",(64,64),"red"))["comparison"] == "MANUAL_COMPARISON_REQUIRED"
    for bad in ["http://upload.wikimedia.org/x","https://evil.example/x"]:
        try: validate_url(bad)
        except ValueError: pass
        else: raise AssertionError("URL check")
    print("5 comparison self-test assertions passed")

def main():
    selftest()
    if "--self-test" in sys.argv: return
    with (OUT/"wikimedia-evidence.json").open(encoding="utf-8") as f: evidence=json.load(f)
    with (ROOT/"docs/NALIA-wikimedia-reconciled-2026-12-13.csv").open(encoding="utf-8",newline="") as f:
        baseline={r["path"]:r for r in csv.DictReader(f) if r["binary_comparison"]=="NONIDENTICAL_BYTES_REVIEW"}
    if len(baseline)!=36: raise ValueError("baseline changed")
    bypath={r["path"]:r for r in evidence["records"]}
    with (ROOT/"docs/NALIA-wikimedia-derivative-evidence-2026-12-14.csv").open(encoding="utf-8",newline="") as f:
        prior={r["path"]:r for r in csv.DictReader(f)}
    rows=[]
    rate_limited=False
    for path, old in baseline.items():
        rec=dict(path=path,baseline_blob=old["git_blob_sha"],baseline_revision=old["source_revision_url"],
                 rights_status="REVIEW_REQUIRED",commit=os.getenv("GITHUB_SHA","local"))
        try:
            r=bypath[path]
            if r["comparison"] not in ("NONIDENTICAL_BYTES_REVIEW","EXACT_BYTES"):
                raise ValueError("fresh metadata audit failed")
            local=(ROOT/path).resolve()
            if not local.is_relative_to(ROOT): raise ValueError("local path outside repository")
            raw=local.read_bytes()
            blob=hashlib.sha1(f"blob {len(raw)}\0".encode()+raw).hexdigest()
            if blob!=r["local_git_blob"] or blob!=old["git_blob_sha"]:
                raise ValueError("local blob drift; rebaseline required")
            rec.update(source_sha1=r["source_sha1"],source_revision=r["source_revision"],
                       source_url=r["source_original_url"],source_license=r["source_license"],
                       local_sha256=hashlib.sha256(raw).hexdigest())
            p=prior.get(path)
            if p and p["comparison"]=="HIGH_SIMILARITY_CANDIDATE" and p["baseline_blob"]==blob and p["source_sha1"]==r["source_sha1"] and p["source_revision"]==str(r["source_revision"]):
                for key in ("local_width","local_height","source_width","source_height","dhash_hamming"):
                    rec[key]=int(p[key])
                for key in ("aspect_ratio_relative_difference","normalized_rgb_mae"):
                    rec[key]=float(p[key])
                rec.update(comparison=p["comparison"],comparison_mode="reused_hash_bound_prior_evidence",prior_run_id=p["run_id"],prior_artifact_id=p["artifact_id"])
                rec["prior_comparison_mode"]=p.get("comparison_mode","still_image")
                if p.get("comparison_mode")=="video_frame_3s_top65_crop":
                    rec.update(source_full_width=976,source_full_height=int(p["source_full_height"]),crop_top_px=int(p["crop_top_px"]),full_frame_rgb_mae=float(p["full_frame_rgb_mae"]),full_frame_dhash_hamming=int(p["full_frame_dhash_hamming"]))
                rows.append(rec)
                continue
            if rate_limited:
                raise RateLimited("Not requested after prior HTTP 429 in this run")
            time.sleep(5)
            data=download(r["source_original_url"],r["source_sha1"])
            rec["source_sha256"]=hashlib.sha256(data).hexdigest()
            source, mode=source_image(data,r)
            rec["comparison_mode"]=mode
            with Image.open(io.BytesIO(raw)) as im:
                rec.update(metrics(im,source))
                # Test only the declared header removal, not an unrestricted crop search.
                if mode=="video_frame_3s_no_crop" and source.size==(976,735) and im.size==(976,670):
                    untrimmed=dict(rec)
                    cropped=source.crop((0,65,976,735))
                    rec.update(metrics(im,cropped))
                    rec.update(comparison_mode="video_frame_3s_top65_crop",
                               source_full_width=976,source_full_height=735,crop_top_px=65,
                               full_frame_rgb_mae=untrimmed["normalized_rgb_mae"],
                               full_frame_dhash_hamming=untrimmed["dhash_hamming"])
            time.sleep(.35)
        except Exception as e:
            if isinstance(e,RateLimited): rate_limited=True
            rec.update(comparison="ERROR",error=str(e))
            print(json.dumps({"path":path,"error_type":type(e).__name__,"error":str(e)},ensure_ascii=False),flush=True)
        rows.append(rec)
    counts={}
    for r in rows: counts[r["comparison"]]=counts.get(r["comparison"],0)+1
    fields=sorted({k for r in rows for k in r})
    with (OUT/"wikimedia-derivative-metrics.csv").open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
    (OUT/"wikimedia-derivative-metrics.json").write_text(json.dumps({"total":len(rows),"counts":counts,"records":rows,
        "scope":"Decoded image metrics only; high similarity is a candidate, not legal or visual clearance. For the declared video header removal, record an additional fixed top-65-pixel crop comparison; retain full-frame metrics."},ensure_ascii=False,indent=2),encoding="utf-8")
    print(json.dumps({"total":len(rows),"counts":counts}))
    if counts.get("ERROR"): sys.exit(1)

if __name__=="__main__": main()
