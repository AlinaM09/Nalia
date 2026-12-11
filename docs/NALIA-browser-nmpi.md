# NALIA browser NMPI — research candidate
Public GitHub Pages cannot execute the original Python server. Browser descriptor mode uses pinned RDKit.js 2025.3.4-1.0.0 (BSD-3-Clause; loaded from jsDelivr) and a molecular self-test; Python reference is RDKit 2025.3.5. No molecule or model is sent to an inference API by this application. The CDN supplies executable software, so use the local Python engine for confidential structures if CDN trust is not acceptable. Browser inference is a candidate, not an external validation.

## Private model packages
The three original frozen NALIA-NMPI-0.2.0 models and domain artifacts are not publicly redistributed. BBB redistribution is explicitly blocked pending licensing review; MAO-B and AMES require release review, attribution and source-license compliance. Browser model use requires an authorized private package produced from trusted original artifacts. Do not commit the package or model artifacts to GitHub Pages. Original source and bundle layout are documented in [local studio instructions](NALIA-predictive-studio-v0.1.md).

Using the pinned Python dependencies, run from repository root:
`python server/nalia_browser_package.py --bundles /private/bundles --endpoint MAOB --out /private/NALIA-MAOB-browser.json`
Repeat for BBB and AMES only with appropriate rights. The browser imports one endpoint package at a time; it verifies frozen model hash, domain/report consistency, structural fingerprints and local Python parity probes. A failed gate leaves descriptor-only mode. Domain-edge precision guard suppresses ambiguous predictions rather than rounding them into domain. Uncalibrated BBB/AMES scores are not probabilities; MAO-B interval has nominal coverage under assumptions documented in the calibration report. No public model release, no clinical or reproductive safety claim. Local engine remains available and unchanged.

## Release gate
A separate test of browser versus pinned Python, including actual frozen bundles and representative independent molecules, is required before broad public deployment. Passing a small parity fixture is not proof of global numerical equivalence. Public inference requires release/license review for every endpoint; a private bundle is not a license grant. The workflow does not upload confidential packages to Pages.
