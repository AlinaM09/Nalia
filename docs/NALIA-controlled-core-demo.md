# NALIA — Controlled research core (synthetic engineering prototype)
**No real participant data. No production service.** Version NALIA-SYNTHETIC-0.1. This separate loopback API contains no GRI or CRS research items. It generates arithmetic fixtures server-side solely to test workflows. The public demo remains unchanged except for labels and preparation documentation. The prototype is not a real participant UI, not an approved randomization service and not a production security audit.

Implemented: one-time invitations stored as hashes, server-generated session tokens stored as hashes, distinct administrator and participant roles, server-assigned synthetic GRI form sequence and arm (arm not revealed until baseline ends), fixed CRS track assigned with invitation, server-side current-item delivery without answer keys, sequencing, server-observed elapsed wall-clock time, confidence checks, idempotent identical replay, conflicting replay rejection, internal scoring, persistent SQLite outside the repository, role-restricted export and session revocation. No actual experiment or educational dose is implemented. GRI uses simple independent random allocation for the fixture; blocked/stratified production randomization remains a separate approved requirement. Server-clock elapsed time includes interruptions and is not pure cognitive response latency. Admin export contains synthetic session records only. Revocation disables further access; it does not delete data.

Local test: Python 3.10+; run `python tests/research-demo-core-test.py -v`. To inspect API only:
```sh
umask 077
mkdir -p "$HOME/.nalia-synthetic"
chmod 700 "$HOME/.nalia-synthetic"
export NALIA_SYNTHETIC_DB="$HOME/.nalia-synthetic/core.sqlite"
export NALIA_SYNTHETIC_ADMIN="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
python server/research_demo_core.py
```
Only bind 127.0.0.1. The API accepts bearer tokens in headers, never URL parameters; no browser cross-origin use. Endpoints: GET /api/status; POST /api/admin/invite with mode gri/crs-pharma/crs-embryo; POST /api/enroll with one-time invitation as bearer and empty JSON; GET /api/session with session bearer; POST /api/answer with item, answer (1–4), confidence (0–100 by 10); POST /api/training-complete; GET /api/admin/export; POST /api/admin/revoke with sid. Do not copy tokens or database into public code. Do not expose through a tunnel, proxy, port forwarding or bind change.

Production prerequisites: new/private independently reviewed bank and keys; approved identity/access and invitation service, HTTPS, secure token lifecycle, rate limiting, encryption at rest where applicable, approved backups and restore tests, retention/deletion/withdrawal workflow, audit events without sensitive data, monitoring, reliability, accessibility, independent penetration testing, documented institutional and privacy decisions. The prototype does not implement these production controls and must not be used for recruitment. Public historical keys are not protected by deleting a JavaScript file. A protected participant interface and controlled deployment must be built and verified after these decisions.
