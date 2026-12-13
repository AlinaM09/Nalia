# NALIA — software supply-chain evidence

Scope: four Python requirements environments and the repository synthetic-stage Dockerfile.
CI builds the Dockerfile locally without publishing an image or starting production services.
The evidence includes installed Python packages (including transitive dependencies), Python
license metadata, resolved versions, Debian packages and copyright texts, R package metadata,
an SPDX SBOM of the built image, the repository commit, image ID, and SHA-256 checksums.
This records the environment built by CI; it does not establish parity with any hosted service.
Declared licenses are not legal clearance; missing/conflicting licenses and redistribution
obligations need review. The workflow does not modify any dependency or runtime setting.

Separate review remains necessary for browser libraries loaded remotely, GitHub Actions
and their transitive components, fonts, media, model weights, and the final production image.
Do not declare a full product-wide SBOM or a license grant from this inventory.

Upstream documentation: https://docs.docker.com/build/metadata/attestations/sbom/
and https://github.com/anchore/sbom-action .

Execution status: consult CI results and artifacts; no PASS asserted in this file.

## Executed reference build — 13 December 2026

Run https://github.com/AlinaM09/Nalia/actions/runs/49168124009 succeeded. Artifact https://github.com/AlinaM09/Nalia/actions/runs/49168124009/artifacts/16699085683 was downloaded and inspected. SPDX-2.3: 222 entries, 182 Debian packages, 25 R packages and 6 hosted Python packages (inventory scopes overlap). All 17 files in SHA256SUMS were independently rehashed and matched. 31 entries report licenseDeclared=NOASSERTION; 23 have corresponding Debian copyright files. 199 entries report licenseConcluded=NOASSERTION. No clearance is inferred. The remaining declared-license metadata gaps include six Simple Launcher entries, Python 3.12.8 and the local image entry. The actual deployment has not been independently reconciled.

## Reconciliation of NOASSERTION entries, 14 December 2026

See [the reconciliation report](NALIA-spdx-missing-license-reconciliation-2026-12-14.md) and [the individual register](NALIA-spdx-missing-license-reconciliation-2026-12-14.csv). Six of six vendored Windows executables match pip 24.3.1 by SHA-256. CPython's exact-version license is documented and the image root is classified as aggregate. All 31 entries have an identified evidence category; full binary redistribution clearance is not asserted.
