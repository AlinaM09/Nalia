# NALIA EM | Integrative Neuroarchitecture

First implementation (0.1.0; 27 December 2026). Experimental research and educational software; not clinically validated.

- Fifth homepage category, retaining the existing category panel and neurulation preview. User-selected file: **Model cerebral cu degenerare nigrostriată.webp**, used unchanged as illustrative navigation artwork, not as a scientific figure.
- Ten module destinations; Romanian and English interface, local CSV/TSV import. No patient data, server persistence, synthetic/demo datasets, or changes to the existing NeuroDynamics backend.
- Existing NeuroDynamics and predictive pharmacology tools are linked, not reimplemented.
- Transcriptome Dynamics computes log2 fold changes of positive, comparable normalized means and BH adjustment of user-supplied p-values. It does not estimate p-values or normalize raw counts, perform PCA, UMAP, clustering, enrichment, or GSEA.
- Six local descriptive modules calculate n, mean, sample SD (n−1), min and max per endpoint/unit/group; each provides header-only CSV templates, a same-unit chart and complete exports.
- The integrative atlas collects current-session local results, with method and provenance metadata; no composite index or clinical score. External motor results are not imported automatically. Data disappear from memory on reload; explicitly exported files are the user's responsibility.
- Future work: validated domain-specific analytical methods, longitudinal/paired designs, experimental pipelines, cross-module results ingestion, benchmark datasets, reproducibility and domain review.

## Tests

`node tests/neuroarchitecture-core.mjs`

For browser tests install Playwright + Chromium, start a local static server on port 8765, then run `node tests/neuroarchitecture-browser.mjs`. Set `NALIA_CHROMIUM_PATH` only if a non-default Chromium executable is required.

## Annotated module illustrations (28 December 2026)

Ten original AI-generated conceptual raster illustrations (`assets/neuroarchitecture/*.webp`) have three bilingual labels and leader lines each. Labels are rendered as language-aware text rather than generated lettering; the enlarged modal uses the same annotations. No third-party source imagery was imported for these ten assets. Their technical provenance, SHA-256 digests and label coordinates are recorded in `assets/neuroarchitecture/PROVENANCE.json`; the public human-readable register is `nalia-neuroarchitecture-images.html`. The images illustrate concepts, not verified anatomical specimens, experimental observations, or clinical findings. No additional image license is asserted. The previously selected homepage button image is unchanged.

## Biological input validation (31 December 2026)

Explicit absolute viability, survival, apoptosis and cell death endpoints (Romanian and English labels) with percentage units must be within [0,100]; explicit fractions/proportions must be in [0,1]. Relative changes and values expressed as percent of control are not absolute proportions and must be labeled accordingly. Other indicators and assay units are unchanged. Decimal numbers and scientific notation are supported; hexadecimal, binary and octal literals are rejected. Validation occurs before a result replaces a valid previous result. The homepage test distinguishes 13 menu entries from 10 core modules.


## Domain-specific research calculations and result retention (0.2.0; 31 December 2026)

The original descriptive schema remains supported; six independent, header-only domain templates use explicit inputs and formulas: adenylate energy charge and ATP/ADP, inflammatory marker fold change, cell-outcome proportions with Wilson 95% binomial intervals (independent sampled cells assumption; clustering is not modeled), ipsilateral/contralateral marker reduction, matched deficit recovery, and behavioral speed/immobility. All have denominator and measurement-domain checks. No clinical disease stage, prognosis, or biological composite score is inferred. Zero expression in the condition produces an undefined log fold change, exported as null. Relative recovery or sided reduction can lie outside 0–100; these are not absolute probabilities.

Calculated results (latest result per module, no raw CSV) are retained in browser localStorage, with quota/error feedback, explicit deletion from the atlas, and JSON exports. Do not enter identifying information or use a shared browser for confidential data. External JSON exports can be imported in their corresponding module; source payload and engine provenance are preserved. NeuroDynamics opened from the atlas uses a per-launch token and exact-origin/source-checked postMessage; the atlas tab must stay open. Predictive studio and ADMET-AI launched via the atlas use same-origin storage; only completed analyses transfer, and unrelated standalone analyses do not transfer. The prior descriptive mode remains available. No backend patient data storage is introduced. These calculations are research methods, not clinically validated.
