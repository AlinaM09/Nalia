# NALIA — calculator and personal reflection integration

Implemented on 9 December 2026. Integration 1.0.0; mathematical engine M1.0; personal questionnaire Q1.0; prospective protocol RDGPA-1.2.0-draft. These are software/protocol versions, not clinical validation claims.

## Access in the existing platform

The original **Calculator probabilistic** entry opens the embedded workspace. **Modul experimental personal** opens the separate 15-question personal reflection. The toolbar also opens scenarios, the decision pathway, verification notes, assumptions, gene explanations, sources, version comparisons and exports.

Stable links within the original platform: `#nalia-calculator`, `#nalia-experimental`, `#nalia-scenarios`, `#nalia-review`, `#nalia-versions`. The existing **Studiu pilot** entry remains the prospective RDGPA workflow with 3 T0 and 12 T1 items. Do not mix its answers with personal Q1.0 reflections.

## Calculation and evidence boundaries

M1.0 computes segregation of one declared autosomal sequence variant using allele counts 0, 1 or 2. Family history contextualizes the input but is never assigned a numerical coefficient. Unknown partners are not assumed negative. Structural/complex variants, mosaicism and unsupported combinations remain unestimated. Parkinson disease risk, penetrance, IVF success and PGT-M eligibility are not calculated. Gene explanations and eight bibliographic references are included with explicit consultation dates. No clinical results or independently validated model are supplied.

Model revisions in the interface change the documented assumptions, evidence and source notes; they do not silently change the mathematical engine. A mathematical change requires a code revision, independent review and new tests. Questionnaire revisions preserve the original saved snapshots, accept no more than 15 questions, and remain unvalidated.

## Data flow and storage

All workspace assets are served from `genetica-fiv/` in this repository. No dependency on an external Sites login or separate app is required. The iframe keeps its CSS isolated; `nalia-workspace-integration.js` provides navigation and the same-origin message bridge. Both receivers verify the origin and source window. Only `performed` and `numericAvailable` booleans are passed to RDGPA; no exact variant, genotype or percentage is copied into its CSV.

The personal workspace defaults to session storage (`nalia.workspace.v1`). Optional persistent local storage requires the user's checkbox. Storage is not encrypted, synchronized or remotely collected. JSON backups, question-set JSON and Word `.docx` files are generated locally. A model or question revision made in the interface belongs to that browser workspace, not a global published model.

RDGPA starts a separate in-memory calculator state and suspends the personal workspace. Personal scenario saving and Word export are hidden during this exposure. Completion or withdrawal restores the prior personal state. Reloading abandons the in-memory RDGPA session. CSV export remains local and voluntary. The protocol is a draft demonstration, not authorization to recruit participants.

## Implementation and verification

The integration adds the workspace assets and loads its bridge before the updated RDGPA script. Original scientific illustrations and unrelated modules are retained. The legacy calculator container remains hidden as a fallback source; the visible entry uses M1.0.

`node --test tests/genetica-model.test.mjs` verifies mathematical constraints and the Word file structure. The existing GitHub Actions browser workflow additionally checks the integrated calculator, two scenario snapshots, the 15 personal questions, Word download, RDGPA baseline/follow-up and CSV, separation of storage, restoration, mobile width and all 16 original embryology illustrations in Chromium and mobile WebKit. Technical checks do not establish clinical or psychometric validity.
