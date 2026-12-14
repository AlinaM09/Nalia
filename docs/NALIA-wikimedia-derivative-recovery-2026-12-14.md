# Derivative audit: first measured results and recovery

Run 49178631580, artifact 16703600658: 23 of 36 high-similarity candidates (normalized RGB MAE 0.000565–0.005897; dHash distance 0–1). Twelve HTTP 429 responses and one missing FFmpeg dependency. No claim of visual mismatch or legal clearance follows from these errors. The adjacent CSV preserves the 23 measured results, keyed to the local Git blob, source revision and source SHA-1. The original full metrics and SHA-256 records are in the artifact.

Retry only unverified or changed records; reuse prior measurements only if all three identifiers still match. Wait five seconds before each new download and stop subsequent downloads at the first HTTP 429 rather than circumventing limits. FFmpeg is provided by the pinned imageio-ffmpeg CI-only dependency if the system binary is unavailable. FFmpeg binary licensing is separate from the Python wrapper; no binaries are added to website distribution. This change does not assert a successful retry.

https://github.com/AlinaM09/Nalia/actions/runs/49178631580/artifacts/16703600658
