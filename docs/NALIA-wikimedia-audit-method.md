# NALIA — independent file evidence, 13 December 2026

Scope: 80 of 229 register entries point to individual Wikimedia Commons files.
The script queries the official Imageinfo API, captures the source revision, declared license,
artist, attribution, restrictions, file URL and SHA-1, and compares local SHA-1 and Git blob.
No files are replaced or downloaded into the website; only metadata is collected.
Exact bytes do not establish all reuse rights, consent or attribution. Nonidentical bytes
require adaptation review (including transformed files or video frames); API errors are explicit.
The workflow publishes CSV and JSON evidence as CI artifacts, not automatic clearance.

Manual source checks: three primary pages with permanent revision IDs, source SHA-1 and byte
sizes are recorded in NALIA-wikimedia-manual-evidence-2026-12-13.csv. Size correspondence is not byte identity.

Reproduce: python3 scripts/nalia-wikimedia-audit.py --self-test ; python3 scripts/nalia-wikimedia-audit.py

References:
- https://www.mediawiki.org/wiki/API:Imageinfo
- https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia

CI status: see the actual execution, not assumed PASS. This report does not amend the historic register.
