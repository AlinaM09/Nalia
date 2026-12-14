# Private researcher centralization — candidate
The participant service remains closed and does not expose admin routes.
The separate researcher WSGI app provides live cohort totals, latest confirmed
submission timestamp, automatic 30-second refresh, and one export per domain.
Restricted database views omit invitation and cohort capability digests.
No scoring key or identifying student information is required by this design.
A pseudonymous session is not proof of a unique person. Exports must stay in
approved private storage.
Before deployment: verify the approved controller and retention/withdrawal
procedure, provision a distinct login with nalia_research_reader only, confirm
network access restrictions, integrate and test a signed identity gateway
with MFA and an explicit authorized researcher allowlist, test private export
and restore, and review the scientific protocol. The app deliberately has
no default identity verifier. Never trust a client-supplied identity header.
Do not place real responses, tokens, exports or approval documents in GitHub.
No production database or real enrollment is enabled by this code.
