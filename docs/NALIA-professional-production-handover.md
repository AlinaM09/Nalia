# NALIA — Production handover checklist
Status: synthetic staging implemented; external deployment and real collection NOT authorized.

## Technical handover
- Public educational website: unchanged; no real response submissions.
- Research service: PostgreSQL staging schema, transaction engine, API, participant/expert/researcher interfaces, optional private scoring, aggregated reports, restricted runtime role.
- Preserve the exact catalog and source blob/version identifiers. Never store real scoring keys or evaluator mappings in the public repository.
- Host the future research application separately from GitHub Pages on an institution-approved HTTPS service. Do not expose the loopback WSGI harness, and do not repurpose its DEMO consent or static administrator bearer credential for production.

## Blocking inputs requiring owner/institution decision
1. Approved hosting provider or institutional server, jurisdiction/region, administrator account, spending authorization if relevant, and responsible data controller/processor.
2. Prospective ethics approval or documented applicable determination; approved purpose, recruitment, retention, withdrawal process, disclosure thresholds and consent.
3. Independent review of all items, stimuli and answer keys; authorized use of external images; final frozen instrument releases.
4. Final confidential expert-code assignments and eligibility, established jointly with the investigator; no identity mapping in GitHub.
5. Confirmed design (descriptive single-cohort vs randomized/paired or other comparison), target sample, primary outcomes, pre-specified analysis and stopping rule. Do not automatically treat four professional domains as equivalent measures.

## Deployment acceptance tests
- Configure HTTPS, production-grade server and authentication with MFA for researcher, individual invitation/evaluator credentials with expiry/revocation, CSRF/session security, rate limits, secure logging, no third-party tracking.
- Set distinct database owner and runtime accounts; private networking, encryption, verified least privileges, encrypted backup and documented restore drill, retention and deletion.
- Complete security review: cross-cohort and cross-role isolation, concurrent submissions, retry/idempotency, invalid payloads, consent, disclosure review, denial of raw-response access.
- On two independent devices, transmit synthetic responses and verify automatically refreshed statistics; confirm expert sees only assigned released profile, not respondent identifiers or other expert ratings. Verify all images from approved sources.
- Verify aggregate CSV/JSON against the database, reproduce frozen scoring, confirm final protocol analyses independently, and document release authorization.

## Go-live
No code change, provider subscription, real data collection or ethics claim can replace the decisions above. The existing synthetic staging environment has no real-data mode. A separate production service must be reviewed and deployed after the blocking inputs are resolved. Keep the public platform accessible as an educational/demo tool in the meantime.

## External hosting decision (proposed, not selected)
An institution-approved host remains the preferred option. If the investigator authorizes commercial staging, Render is a candidate for the existing Python/PostgreSQL architecture (https://render.com/docs/web-services, https://render.com/docs/regions, https://render.com/docs/private-network). Its Frankfurt region and private PostgreSQL network are available options, subject to institution review. Free Render PostgreSQL expires after 30 days (https://render.com/docs/free); it is suitable only for synthetic testing, not research retention. No service has been provisioned and no pricing plan or contract has been accepted. Do not deploy the local loopback harness; a separate hosted application, authentication and deployment configuration must be reviewed before deployment. No real-data collection is permitted until all production gates pass.

## Additional reproducibility verification
The PostgreSQL CI workflow includes independent browser contexts for the three roles, the restricted runtime group for actual browser/API transactions, an artificial scoring key outside the repository, verification of downloaded aggregate CSV/JSON reports, and a disposable pg_dump/pg_restore test comparing SHA-256 digests and row counts across all eight tables. This is a synthetic restore drill, not a production backup schedule or security certification. The workflow run history is the authoritative verification status.
