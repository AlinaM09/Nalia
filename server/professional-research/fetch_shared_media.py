"""Build-time cache; exact verified content only. No participant traffic or personal identifiers."""
import json, hashlib, pathlib, urllib.request, concurrent.futures
root=pathlib.Path(__file__).parent
manifest=json.loads((root/'shared_media_manifest.json').read_text())
dest=root/'shared_media';dest.mkdir(exist_ok=True)
def fetch(item):
    src,entry=item
    p=dest/entry['id']
    if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==entry['sha256']:return
    req=urllib.request.Request(src,headers={'User-Agent':'Mozilla/5.0 (compatible; research image verification)'})
    with urllib.request.urlopen(req,timeout=40) as r:b=r.read(8_000_001)
    if len(b)>8_000_000 or hashlib.sha256(b).hexdigest()!=entry['sha256']:
        raise RuntimeError('Image bytes changed: '+entry['id'])
    p.write_bytes(b)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(fetch,manifest.items()))
print('Verified and cached',len(manifest),'images')
