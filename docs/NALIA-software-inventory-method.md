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
