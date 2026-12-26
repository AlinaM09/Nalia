"""Reconstruct the exact audited public experimental CSVs during build."""
from pathlib import Path
import base64,gzip,hashlib,json
root=Path(__file__).parent/'examples'
manifest=json.loads((root/'experimental_manifest.json').read_text())
for item in manifest.values():
    raw=gzip.decompress(base64.b64decode(''.join((root/p).read_text() for p in item['packed_parts']),validate=True))
    if hashlib.sha256(raw).hexdigest()!=item['sha256_csv']:
        raise RuntimeError('Experimental example checksum mismatch: '+item['file'])
    (root/item['file']).write_bytes(raw)
