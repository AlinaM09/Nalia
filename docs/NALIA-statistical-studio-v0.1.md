# NALIA Statistical Studio — v0.1 engineering prototype

**Synthetic data only. Localhost only. Not a production collection service.** No existing public image, background, simulator, GRI/CRS file or interface is changed. No paid service is provisioned.

Five planned tracks: AMG (endocrinology), AML (laboratory/genetics), AMF (pharmacoinformatics), BFKT (locomotor function), POP (probability communication), target 15 each. Expert assessment is a separate planned component; not yet implemented. Synthetic scores are random fixtures, not answers from human participants. The protocol is a draft engineering configuration, not final preregistration.

## Run locally
Python 3.12 recommended. Install free pinned NumPy and SciPy in a virtual environment.
```sh
python -m pip install -r server/nalia-statistics-requirements.txt
python tests/nalia-research-test.py -v
umask 077
mkdir -p "$HOME/.nalia-statistical-demo"
chmod 700 "$HOME/.nalia-statistical-demo"
export NALIA_DEMO_DB="$HOME/.nalia-statistical-demo/demo.sqlite"
export NALIA_DEMO_ADMIN="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
python server/nalia_research.py
```
Open http://127.0.0.1:8768 locally and enter the generated token. Keep it private; do not commit it. The console is not on GitHub Pages. On Windows set environment variables via PowerShell and restrict folder ACL to the current user. Do not expose loopback through a tunnel, proxy, forwarding or binding changes.

## Session lifecycle
Create (paused) → resume (open) → pause (temporarily stops all synthetic response writes) → resume, or close permanently. Closing stores immutable-by-API snapshot, final analytical output, audit events and SHA-256 hash in one transaction. New sessions are isolated. A closed session cannot reopen; create a new one. Database administrator access is not cryptographic immutability; retain external verified backups when applicable. Archive downloads include exact serialized snapshot and digest. No public forms are controlled by this demo.

Every synthetic submission recalculates participant-level descriptive statistics transactionally. Final inference is generated only on permanent closure, avoiding repeated inspection of p-values. Configuration, seed and dependency versions are reported; changing protocol versions blocks updates to existing sessions pending explicit migration. No response counts are capped at 15. Recruitment stopping rule must be pre-established independently of significance.

## Methods
Descriptives, Wilson binomial interval (for independent participant-level binary outcomes), paired permutation (mean difference), Wilcoxon signed-rank (permutation and rank-biserial), independent Mann–Whitney (permutation and rank-biserial), Spearman (midranks, pairing permutation), participant-level percentile bootstrap mean/difference 95% CI, BH adjustment within endpoint across estimable tracks. Mann–Whitney and Wilson are library primitives, not automatically applied to incompatible groups or continuous scores. No comparison across different specialty instruments. Sample size 15 per track is exploratory. Resampling and rank tests have assumptions, including exchangeability or symmetry as applicable. Exact small-sample or Monte Carlo modes are labelled. Constant correlation inputs are not estimable. Bootstrap intervals with no empirical variation are flagged. No claim of parity with all JMP/jamovi procedures.

## Remaining release gates
Finalize domain-specific scenarios, expert review and reference keys; establish actual randomization/order counterbalancing and scoring; validate method choices and numeric outputs against independent JMP/jamovi/R references; build secure production submission routes with server-side session gate and identity/invitation controls; establish ethics, privacy, authorization, HTTPS, storage, backup/restore and withdrawal procedures; implement expert module, independent agreement and additional statistics, export tables/figures and production integration; security and accessibility audit. Do not recruit until approved. Existing public educational functionality is unaffected.
