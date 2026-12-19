"""Release image integrity check: local copies only."""
import json,hashlib,pathlib
root=pathlib.Path(__file__).parent
manifest=json.loads((root/'shared_media_manifest.json').read_text())
for source,e in manifest.items():
 data=(root/'shared_media'/e['id']).read_bytes()
 if hashlib.sha256(data).hexdigest()!=e['sha256']:raise RuntimeError('Media integrity failure: '+e['id'])
print('Verified',len(manifest),'local images')
