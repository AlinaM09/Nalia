"""Diagnostic comparison of unresolved NALIA raster assets with the historical inventory.
Similarity is a lead only: not authorship, source identity or clearance.
"""
import base64,csv,hashlib,io,json,math,re,subprocess
from pathlib import Path
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
with (ROOT/'docs/NALIA-provenance-residual-2026-12-14.csv').open(encoding='utf-8',newline='') as f:
    rows=list(csv.DictReader(f))
resolved={'LIBRARY_GENERATED_EXACT_MATCH','LIBRARY_EXACT_MATCH_ORIGIN_UNKNOWN','LIBRARY_EMBEDDED_PAYLOAD_EXACT_MATCH','ARCHIVED_FILM_AV_SAMPLED_MATCH'}
targets=[r['path'] for r in rows if r['evidence_status'] not in resolved and not r['path'].endswith('.bin')]
with (ROOT/'docs/NALIA-rights-reconciliation-2026-12-13.csv').open(encoding='utf-8',newline='') as f:
    inventory=list(csv.DictReader(f))
def raster(p):
    data=(ROOT/p).read_bytes()
    if p.lower().endswith('.svg'):
        m=re.search(rb'data:image/(?:png|webp|jpeg);base64,([A-Za-z0-9+/=\s]+)["\']',data)
        if not m:return None
        data=base64.b64decode(re.sub(rb'\s+',b'',m.group(1)),validate=True)
    with Image.open(io.BytesIO(data)) as original:
        image=ImageOps.exif_transpose(original).convert('RGBA')
        bg=Image.new('RGBA',image.size,'white'); bg.alpha_composite(image)
        im=bg.convert('RGB')
        a=im.width/im.height
        rgb=tuple(im.resize((32,32),Image.Resampling.LANCZOS).tobytes())
        g=list(im.convert('L').resize((9,8),Image.Resampling.LANCZOS).getdata())
        dh=sum((g[y*9+x]>g[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
        return (hashlib.sha256(data).hexdigest(),a,rgb,dh)
features={}; errors={}
for r in inventory:
    p=r['path']
    try:
        ft=raster(p)
        if ft:features[p]=ft
    except Exception as e:errors[p]=type(e).__name__
def compare(a,b):
    if a[0]==b[0]:return dict(exact_raster=True,dhash_distance=0,rgb_rmse=0,aspect_ratio_log_delta=0)
    return dict(exact_raster=False,dhash_distance=(a[3]^b[3]).bit_count(),
        rgb_rmse=round(math.sqrt(sum((x-y)**2 for x,y in zip(a[2],b[2]))/len(a[2]))/255,6),
        aspect_ratio_log_delta=round(abs(math.log(a[1]/b[1])),6))
result={}
for p in targets:
    if p not in features: result[p]={'status':'undecoded'};continue
    scores=[]
    for q,b in features.items():
        if p==q:continue
        d=compare(features[p],b)
        scores.append({'candidate':q,**d})
    scores.sort(key=lambda d:(not d['exact_raster'],d['rgb_rmse']+d['dhash_distance']/64+d['aspect_ratio_log_delta']*.2))
    result[p]={'nearest':scores[:5]}
out=ROOT/'audit-output';out.mkdir(exist_ok=True)
report={'scope':'candidate leads only; no rights clearance; SVG comparison covers first decodable embedded raster','targets':result,'decoded_inventory_count':len(features),'decode_errors':errors}
(out/'nalia-residual-image-candidates.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
