# ARCHIVED — NALIA RDGPA (retired 2026-12-11)

**Historical protocol only; do not administer, recruit, collect, or pool data under this instrument.** The 15-item RDGPA questionnaire and its CSV consolidator have been removed from the active JavaScript. Reproductive intentions, PGT-M acceptability, concern and preferences overlap with the original survey/DCE; the post-only factual items overlap with GRI. The educational genetic transmission calculator is retained independently, without a survey linkage. GRI and CRS are separate active demonstration prototypes, not validated or open for recruitment. The historical codebook below is preserved for traceability, not an active study plan.

# NALIA RDGPA — pilot protocol and codebook
Version: RDGPA-1.1.1-draft. Demonstration only; not a validated instrument or authorization to recruit.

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

## Illustrated revision and local consolidation (1.1.1)
All 15 items have a neutral SVG vignette; the three paired items use identical artwork before and after exposure. Vignettes do not label correct answers. Visual changes require review for content validity and response priming; keep version 1.1.0 and 1.1.1 records distinguishable. The coordinator can select multiple individual CSV files in the introductory module, validate 21-column records against allowed codes, deduplicate identical IDs, reject conflicting IDs/invalid files, and download a single CSV. The import is local and memory-only, not an online collection service. Cross-device transfers must use an authorized secure channel; the participant explicitly exports each response. No participant records belong in this public repository.
