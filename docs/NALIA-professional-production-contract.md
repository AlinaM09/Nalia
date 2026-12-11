# NALIA Professional Research — production deployment contract
Status: NOT AUTHORIZED / NOT DEPLOYED. The public GitHub Pages site remains DEMO. Do not expose server/nalia-professional-demo.py over the network. The production implementation must be a separate service, not a toggle or tunnel to the synthetic server.

## Staging progress
A separate PostgreSQL synthetic staging schema, transactional service, scoped JSON API and loopback browser harness are implemented in server/professional-stage. See [staging guide](NALIA-professional-postgres-staging.md). This is not a deployed production service; the production gates below remain in force.

## 1. Hosting decision and boundaries
Required owner decision: institution-approved service/account, hosting region and responsible operator; private database and credential management; access to deployment account; approved recurring cost if any. Prefer an institution-operated service when available. No provider, region, account, personal data or production credentials are assumed. Public source repository may hold only application source, public stimuli and non-sensitive templates. Never publish actual keys, evaluation code registry, participant records, database backups, access tokens, logs containing identifiers, or expert snapshots.

## 2. Required production service contract
- HTTPS exclusively, same-origin authenticated application, strict content security policy, safe referrer policy and self-hosted or approved image references; no third-party tracking. Separate public educational Pages from the research service.
- Private database with migrations and access restrictions, encryption at rest and in transit, backups and restoration test, retention/deletion policy. Do not use the test SQLite database as production storage.
- Individual opaque random invitations: scoped to domain and study cohort, expiring, single-use submission or explicitly authorized longitudinal visit. Store token digests only; issue via confidential channel, not URL query strings. Participant identity never required by UI. Separate researcher authentication (MFA/identity provider) and evaluator authentication. Codes and role bindings held privately.
- Server-side schema, authorization, idempotency, rate limits, secure sessions, CSRF defenses, no participant list/read endpoint. No keys or privileged aggregates in client bundles. Audit privileged release/closure/withdrawal events with minimal identifiers. Log technical data only per approved policy.
- Researcher monitors descriptive results for confirmed sessions automatically. The live dashboard does not expose interim results to respondents. Finalized, immutable version-bound snapshots are generated on administrative closure, then released to assigned evaluators after a disclosure-risk review; small cell counts and small group profiles must be suppressed or withheld under the approved disclosure rule. No evaluator sees raw participant responses or other evaluator ratings. A closed lot may not silently change.
- The researcher sees candidate scores only after configuring reviewed keys; confirmatory scoring requires approved version and independent expert review. Distinguish item-order grouping from psychometric equivalence across domains. Do not aggregate unrelated expertise ratings as interchangeable independent observations.
- Production consent and information must match actual server collection, retention, withdrawal process, purposes and operator; separate research participation from educational usage. Real responses cannot be collected under the current local-demo consent.
- Inferential methods only after a locked analysis plan, verified randomization/arm/participant linkage where relevant, and final closure; no automatic testing of every available comparison.

## 3. Provisioning checklist
| Gate | State |
|---|---|
| Local synthetic schema, descriptive engine, candidate scoring and expert workflow | Implemented; test reports tracked in GitHub |
| Production host/account/region and operational owner | Pending institution/owner selection |
| Data controller, ethical approval, consent, retention/withdrawal | Pending approved protocol |
| Frozen instrument/stimulus rights and independent answer-key review | Pending human verification |
| Final expert codes and assignment registry | Pending joint decision |
| Production service implementation, secret provisioning, deployment and database migrations | Pending approved environment |
| Production end-to-end testing, security review, backup restore, disclosure review | Pending deployment |
| Real recruitment | BLOCKED until all preceding gates pass |

## 4. Acceptance criteria
1. A synthetic submission from device A becomes visible in the authorized researcher dashboard on device B without importing a file; reload/retry does not duplicate records.
2. Respondents cannot retrieve other responses, keys, or statistics; evaluator token grants only its assigned released snapshot.
3. Unconsented, invalid, expired or reused invitations are rejected; domain isolation and access revocation tested.
4. Database and backups remain private; loss/recovery, retention and withdrawal procedures demonstrated without real data.
5. The researcher can pause, close and release each approved cohort; audit trail links exact questionnaire version, stimulus revision, scoring key digest and snapshot digest.
6. Independent clinical review, pilot and psychometric checks do not substitute for each other. Production go-live remains a separate recorded decision.
