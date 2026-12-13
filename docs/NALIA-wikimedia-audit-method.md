# NALIA — independent file evidence, 13 December 2026

Scope: 80 of 229 register entries point to individual Wikimedia Commons files.
The script queries the official Imageinfo API, captures the source revision, declared license,
artist, attribution, restrictions, file URL and SHA-1, and compares local SHA-1 and Git blob.
No files are replaced or downloaded into the website; only metadata is collected.
Exact bytes do not establish all reuse rights, consent or attribution. Nonidentical bytes
require adaptation review (including transformed files or video frames); API errors are explicit.
The workflow publishes CSV and JSON evidence as CI artifacts, not automatic clearance.

The preliminary three-row manual record is not an authoritative source of revision or SHA-1 values. It is superseded by the official API output from the automated run below.

Reproduce: python3 scripts/nalia-wikimedia-audit.py --self-test ; python3 scripts/nalia-wikimedia-audit.py

References:
- https://www.mediawiki.org/wiki/API:Imageinfo
- https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia

CI status: see the actual execution, not assumed PASS. This report does not amend the historic register.

## Verified execution: 13 December 2026

- Source commit: 5c9959ed06260d6a6de6cb8ba7edec00eee6cba0
- Run: https://github.com/AlinaM09/Nalia/actions/runs/49167860426 (success)
- 80 processed; 44 EXACT_BYTES; 36 NONIDENTICAL_BYTES_REVIEW; zero errors and zero inventory drift.
- Seven self-test assertions passed.
- CSV/JSON evidence: https://github.com/AlinaM09/Nalia/actions/runs/49167860426/artifacts/16698458312
- Artifacts have limited retention; preserve the evidence in a durable approved archive.
- Byte identity does not replace attribution, license or third-party rights review.
