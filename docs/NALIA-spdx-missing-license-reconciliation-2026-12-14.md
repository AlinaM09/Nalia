# NALIA — reconciliation of the 31 SPDX entries with licenseDeclared=NOASSERTION

Audit reference: https://github.com/AlinaM09/Nalia/actions/runs/49168124009
Artifact: https://github.com/AlinaM09/Nalia/actions/runs/49168124009/artifacts/16699085683

The original SPDX artifact remains unmodified. All 17 files in its SHA256SUMS verified again.
The 31 entries are now classified: 23 Debian copyright documents in the artifact, six
Windows launchers vendored by pip, one CPython runtime, and one aggregate image root.

The six launcher records point to pip/_vendor/distlib files in SPDX relationships.
The installed pip version is 24.3.1; its upstream vendor.txt specifies distlib 0.3.9
(blob 2ba053a6e5438dd2b76417f335154da41bf6cf50).
The upstream script identifies simple_launcher as the executable source
(blob b1fc705b7e643d0a9f315c6a51fa894dce1ac3d0).
Each upstream file was read as bytes, hashed using SHA-256 and matched to the
corresponding SHA-256 in the original SPDX file records. Six of six match.
The author identifies BSD-2-Clause for the bare launcher in issue 192.
The same discussion has an unanswered question dated 7 October 2026 regarding
Microsoft runtime redistribution terms. Do not treat the BSD-2-Clause finding
as complete clearance of compiled dependencies. No executable was run.

CPython 3.12.8's version-specific LICENSE identifies PSF License Version 2 and
additional terms for incorporated code. The local image root is an aggregate,
not a separate vendor package or independently licensed third-party component.
The Debian documents remain subject to file-specific licensing review.
No licenseConcluded or overall clearance status is inferred or overwritten.

Primary references:
- https://github.com/pypa/pip/blob/24.3.1/src/pip/_vendor/vendor.txt
- https://github.com/pypa/pip/blob/24.3.1/src/pip/_vendor/distlib/scripts.py
- https://github.com/pypa/pip/blob/24.3.1/src/pip/_vendor/distlib/LICENSE.txt
- https://github.com/pypa/distlib/issues/192
- https://github.com/python/cpython/blob/v3.12.8/LICENSE

Individual hashes and source URLs: NALIA-spdx-missing-license-reconciliation-2026-12-14.csv.
