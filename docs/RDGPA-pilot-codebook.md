# NALIA RDGPA — pilot protocol and codebook
Version: RDGPA-1.2.0-draft. Demonstration only; not a validated instrument or authorization to recruit.

## Study design
Exploratory paired before/after study; proposed N=60 individual adults, G1 healthcare professionals, G2 medical trainees, G3 participants without medical education (20 per cohort). One participant is the unit of analysis, not a couple. Participants respond about their own reproductive circumstances. Specify mutually exclusive cohort rules and eligibility in the approved protocol, including how prior exposure to NALIA and partner participation are handled.

T0: Q1–Q3 before accessing the calculator in the study flow. Exposure: personal genetic transmission calculator; molecular laboratory optional. T1: Q4–Q15. No control arm, no randomization; observed change is not a causal estimate. Prior platform exposure and optional laboratory content may affect outcomes.

## Variables and interpretation
| Variable | Construct | Coding |
|---|---|---|
| Q1, Q4 | IVF consideration, primary paired outcome | 1 definitely not to 5 definitely yes |
| Q2, Q5 | IVF with medically indicated/available PGT-M consideration | 1–5 same anchors |
| Q3, Q6 | Concern about transmission of a variant associated with Parkinson disease | 1 not at all to 5 very much |
| Q7 | Priority reproductive option after exposure | nominal: natural, ivf, pgt, test, donation, delay, nochild, undecided, other |
| Q8 | Genetic counseling consideration | 1–5 intention |
| Q9 | Most important factor | nominal: inheritance, uncertainty, testing, cost, medical, values, partner, access, equal, unknown, other |
| Q10–Q12 | Post-exposure factual comprehension | yes/no/unknown; correct: no, yes, yes, respectively |
| Q13 | Self-assessed understanding | 1–5 extent |
| Q14 | Perceived change in decision clarity | 1 much lower, 2 lower, 3 unchanged, 4 higher, 5 much higher |
| Q15 | Self-perceived information to discuss reproductive options with a specialist | 1–5 extent |

`na` (not applicable) and `skip` (prefer not to answer) are separate missingness categories, never numeric or neutral scores. For factual comprehension, `unknown` is a substantive response, scored incorrect when computing a descriptive 0–3 count; skipped items are missing. No overall questionnaire score is justified because the items cover distinct constructs. Q10–Q12 are post-only, so they cannot establish knowledge gain; Q14 is a retrospective self-assessment.

## Export and privacy
21 CSV columns: id, cohort, version, exploration_seconds, molecular_opened, estimate_available, Q1–Q15. Random session identifier; no names, exact probabilities, gene names, family history or reports exported. Estimate availability (0/1) is a coarse exposure descriptor, not a diagnosis or risk category; molecular_opened (0/1) means navigation, not confirmed engagement. Export remains voluntary and local. The current consent is for demonstration only. Before research recruitment, assess GDPR requirements, approved consent and information notice, secure storage, access, retention, withdrawal and whether these data constitute health-related personal data. Do not combine identifiable participant data with public repository assets.

## Analysis plan to prespecify
Describe paired distributions and individual transitions Q1→Q4, Q2→Q5, Q3→Q6. Primary outcome Q1→Q4; consider paired ordinal analysis or exact sign test with ties reported; effect estimates and uncertainty, not p-values alone. Secondary comparisons exploratory; report multiplicity, missingness and denominators. Cohort comparisons are exploratory with n=20 per cohort; stratify descriptively by estimate availability and optional laboratory opening where cell counts allow. No claim of disease risk prediction, efficacy of FIV, or clinical decision quality. No analysis by exact probability is possible with this export schema.

## Validation before participant recruitment
Independent clinical genetics/reproductive medicine and survey-methodology review of relevance, clarity, neutrality and coverage; bilingual equivalence review; cognitive interviews in the target groups; small usability pilot; check completion, missingness, ceiling/floor effects and comprehension. Revise, lock version and prespecify analysis before approved data collection. Technical browser tests do not establish content validity, reliability or clinical validity.

## Clinical background
ASRM 2023 committee opinion on indications and management of PGT-M; ASRM 2024 ethics opinion on PGT-M for adult-onset conditions; GeneReviews Monogenic Parkinson Disease. PGT-M is optional, indication-dependent, and does not guarantee absence of Parkinson disease or success of IVF.


## Integration update — 9 December 2026
The exposure now uses the M1.0 single-variant calculator embedded from `genetica-fiv/` in the same NALIA origin. Numerical output requires declared genotypes and explicit applicability assumptions; family history alone yields no percentage. A partial parental contribution counts as `estimate_available=1`; an attempted but blocked calculation counts as 0. This binary field does not distinguish partial from complete results. The exact percentage and variant are not included in the CSV. The exposure change is versioned as 1.2.0; do not silently pool it with 1.1.0.

The personal Q1.0 reflection module has 15 separate items, including a retrospective question. It is not the prospective RDGPA baseline. RDGPA retains its 3 prospective T0 and 12 T1 items and the 21-column CSV. During the RDGPA flow, the calculator uses a separate in-memory state, disables saving personal scenarios, and restores the pre-existing personal workspace after completion or withdrawal. Research form data are not written into the personal session/local storage. Reloading the page abandons the in-memory RDGPA session. No data are automatically submitted.
