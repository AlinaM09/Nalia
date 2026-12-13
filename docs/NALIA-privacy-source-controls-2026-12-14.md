# NALIA — source-level privacy controls

Scope: repository main after the multimedia reconciliation, not a network audit.

| Component | Evidence |
| --- | --- |
| Family pilot | nalia-family-pilot.html blob 1b1a9fdc7995f6c6c21cffc6380592b36d5ba2bf: CSP connect-src 'none', form-action 'none', object-src 'none'; fictitious-case notice. |
| Pilot UI | assets/nalia-family-pilot/pilot.js blob 66156118f75d3f561240d365126aae846327ea10: no direct fetch/storage API matches in static review. |
| Pilot report | assets/nalia-family-pilot/report.js blob 5d0e9db5f3364b8653c55e3f870573f5e6a46c87: no direct fetch/storage API matches in static review. |
| Professional local adapter | nalia-prof-client-demo.js blob 67a7a76761504f73a5f084045f626e4f66ff33fb: localhost/127.0.0.1 and port 8768 guard; token and DEMO checkbox before submission; status endpoint. |
| Synthetic hosted configuration | render-nalia-synthetic.yaml blob c3e2eb4d66e3e8589535de308bea9c09bca408b4; hosted.py blob 337e819e319fa922da8b35b9ed8f44683f1e0c42: synthetic-only configuration and database-name check, response security headers. |
| Integrity page | CSP added: same-origin scripts; no programmatic connections, forms, plugins or base URI. External navigation by link remains possible. |

The source-level observations do not verify deployed headers or all flows. Browser regression,
production network observations, controller identity, legal bases, retention and contracts remain
separate. No real participant collection is enabled or authorized by this change.
