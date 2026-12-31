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
