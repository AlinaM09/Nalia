"""Exploratory candidate screening; no authorship or legal clearance inferred."""
import base64,hashlib,io,json,re
from pathlib import Path
from PIL import Image,ImageOps
import numpy as np
from scipy.fft import dctn
ROOT=Path(__file__).resolve().parents[1]
ref=json.loads((ROOT/'docs/NALIA-archive-image-candidate-fingerprints-2026-12-14.json').read_text())
def bits(a):
    return sum(int(v)<<i for i,v in enumerate(a.ravel()))
def fingerprint(b):
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert('RGBA')
    bg=Image.new('RGBA',im.size,'white'); bg.alpha_composite(im); im=bg.convert('RGB')
    g=np.asarray(im.convert('L').resize((9,8),Image.Resampling.LANCZOS)); dh=bits(g[:,:-1]>g[:,1:])
    a=np.asarray(im.convert('L').resize((32,32),Image.Resampling.LANCZOS),dtype=float)
    f=dctn(a,norm='ortho')[:8,:8]; ph=bits(f>np.median(f.ravel()[1:]))
    return dict(width=im.width,height=im.height,dhash=dh,phash=ph,mean_rgb=np.asarray(im.resize((1,1),Image.Resampling.BOX))[0,0].tolist(),sha256=hashlib.sha256(b).hexdigest())
result=[]
for path in ref['targets']:
    raw=(ROOT/path).read_bytes()
    payloads=[raw] if not path.endswith('.svg') else list({base64.b64decode(x) for x in re.findall(r'data:image/[^;]+;base64,([A-Za-z0-9+/=\s]+)',raw.decode())})
    assert payloads,path
    for i,b in enumerate(payloads):
        v=fingerprint(b); matches=[]
        for r in ref['references']:
            dh=(v['dhash']^int(r['dhash'],16)).bit_count(); ph=(v['phash']^int(r['phash'],16)).bit_count()
            ratio=abs((v['width']/v['height'])/(r['width']/r['height'])-1)
            mean=sum(abs(x-y) for x,y in zip(v['mean_rgb'],r['mean_rgb']))/3
            exact=v['sha256']==r['sha256']
            high=dh<=4 and ph<=4 and ratio<=.05 and mean<=6
            matches.append(dict(name=r['name'],exact_payload_sha256=exact,high_similarity_candidate=high,dhash_distance=dh,phash_distance=ph,aspect_ratio_relative_difference=ratio,mean_rgb_difference=mean,score=dh+ph+20*ratio+mean))
        matches.sort(key=lambda x:(not x['exact_payload_sha256'],not x['high_similarity_candidate'],x['score']))
        result.append(dict(path=path,payload=i,fingerprint=v,top_three=matches[:3],exact_matches=[x for x in matches if x['exact_payload_sha256']],high_similarity_candidates=[x for x in matches if x['high_similarity_candidate']]))
out=ROOT/'audit-output';out.mkdir(exist_ok=True)
(out/'nalia-archive-image-screening.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
print(json.dumps([dict(path=x['path'],payload=x['payload'],best=x['top_three'][0],exact=len(x['exact_matches']),high=len(x['high_similarity_candidates'])) for x in result],ensure_ascii=False,indent=2))
