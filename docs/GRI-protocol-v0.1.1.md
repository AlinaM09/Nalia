# NALIA — Genetic Reasoning Instrument (GRI)
**Protocol draft v0.1.1 • 10 December 2026 • demonstration only**
Status: technical prototype, not a clinically or psychometrically validated instrument. No recruitment or research-data collection is authorized by this repository. Do not upload participant exports or genetic records to GitHub.

## Objective and distinction from the existing DCE
The DCE estimates preferences and trade-offs between reproductive alternatives and attributes. GRI evaluates objectively scored performance in interpreting hypothetical genetic information relevant to IVF/PGT-M and Parkinson disease. It measures accuracy, confidence in one's own answer and elapsed task time; it does not elicit reproductive choices, measure clinical risk or predict actual decisions. Integration into a revised manuscript requires explicit approval of the coordinating investigator, appropriate ethics coverage and actual prospective data; no results should be fabricated or retroactively included.

## Demonstration design
- Parallel two-arm randomized pre/post design. At baseline the A/B form is assigned independently with probability 0.5. After baseline the arm (text vs interactive) is assigned independently with probability 0.5 using browser cryptographic random values. Four possible sequences: text AB, text BA, interactive AB, interactive BA. This is simple randomization, not stratified or blocked allocation, and does not guarantee numerical balance.
- Each form contains seven four-option single-answer tasks; one item per domain: dominant inheritance, recessive inheritance, penetrance, susceptibility, uncertainty, PGT-M limits and joint probability.
- Shared explanatory text in both arms. Interactive arm additionally explores hypothetical transmission scenarios and a hypothetical penetrance slider. The contrast is the incremental effect of the interactive learning package, not the isolated effect of one visual or of an algorithm. In the future study standardize instructions, exposure, language, and environment; record allocation and protocol deviations independently of the participant page.
- 3 demo cohorts: G1 healthcare professionals, G2 medical trainees, G3 no medical training. They are self-reported categories, not diagnoses. Each participant completes only one session under supervision. Participants must not inspect source code, consult external sources or use other NALIA modules during assessment. Public source includes the item bank; a controlled research deployment with restricted keys and independent allocation is required to limit contamination and duplicate participation.
- No answers or scores displayed before both forms are completed. The demonstration does not enforce a fixed training time or require a minimum number of interactions; zero interaction is retained in the assigned arm, not silently excluded.
- Demo session held in page memory; refresh/close discards it; export explicit and local. The separate educational calculator accepts inputs in page memory but is not part of GRI data collection. Do not enter real genetic information during GRI. The erase button cannot revoke a CSV already downloaded.
- No automatic research data transfer, no direct identifiers or personal genetic variants in the GRI export. Random session identifiers are not proof of anonymity or unique participants. Site hosting may generate ordinary technical access logs. For actual research establish controlled storage, consent/withdrawal procedures and retention rules. No participant-level CSVs in this public repository.

## Prespecified analysis (proposal, not results)
Primary endpoint: post-test total correct (0–7). Primary estimand: adjusted mean difference (interactive minus text) in post-test score, accounting for pre-test score and A/B order; consider cohort as prespecified covariate if sample size allows. Report estimate, 95% CI, sample sizes and missingness; assess residuals and bounded-score behavior. Use robust standard errors or an appropriate prespecified alternative if needed. Avoid claiming equivalence or clinical validity from non-significance.

Secondary analyses:
1. Item-level binomial mixed model: correct ~ arm * phase + form + domain + cohort, with participant random intercept; consider domain effects and item effects only under an identifiable parameterization (form/domain define items); report convergence and sensitivity analyses. Interaction arm × phase represents differential change.
2. Brier score per phase: mean[(confidence_pct/100 − correct)^2], range 0–1, lower is better; compare groups with baseline adjustment or paired changes. Brier reflects probabilistic accuracy, not calibration alone; additionally report mean confidence minus observed accuracy and a descriptive reliability plot if sufficient observations.
3. Elapsed response time per task and training duration in milliseconds. Use medians/IQR and appropriate skew-aware analysis (e.g. log-time mixed model). These are elapsed browser times, not verified active time; interruption and device effects are possible. Predefine handling of interruptions, missing/zero times and outliers.
4. Exploratory arm × cohort moderation, with interaction CIs and multiplicity control (e.g. BH for secondary hypothesis family); avoid separate subgroup significance comparisons.
5. Report training_actions as a process measure. Do not condition the primary arm comparison on this post-randomization variable. Adherence sensitivity analyses must be explicitly distinguished from randomized assignment.
6. Unit of inference is participant, not the 14 task rows. Use one participant-level row for ANCOVA and Brier summary; long-format rows for item-level models. No repeated imports counted as independent participants.

Analysis populations: demo exports are synthetic/testing only, never research observations. Before recruitment, freeze protocol, item bank, code, allocation, analysis population, missing-data strategy and sample-size calculation. A complete-case analysis of only exported files cannot identify all randomized dropouts; maintain a separate approved enrollment/allocation log for actual research and report flow. Do not claim intention-to-treat unless randomized participants and missingness are handled appropriately.

## Export data dictionary
Each completed CSV has exactly 14 data rows and 18 columns.
| Field | Meaning / coding |
|---|---|
| id | 32-character hexadecimal random session ID |
| version | GRI-0.1.1-demo |
| cohort | G1 / G2 / G3 |
| arm | text / interactive |
| form_order | AB / BA |
| pre_score, post_score | integer 0–7, repeated within session |
| delta | post_score minus pre_score |
| training_ms | elapsed milliseconds between baseline completion and post-test start |
| training_actions | number of interactive control changes (text = 0) |
| phase | pre / post |
| form | A / B |
| item | A1–A7 or B1–B7 |
| domain | dominant / recessive / penetrance / susceptibility / uncertainty / pgt / joint |
| answer | selected option 1–4, not a clinical response |
| correct | 0 / 1 |
| confidence_pct | 0–100 in increments of 10; belief that selected answer is correct |
| response_ms | elapsed milliseconds from item presentation to submission |

Validate exact schema, version, 14 distinct items, seven per phase, matching form order, valid domains/codes, participant-level consistency and recomputed scores; deduplicate exact repeated exports by ID; quarantine conflicting duplicate IDs. Keep raw exports read-only and use separate derived files. Avoid mixing instrument versions.

## Validation and release gates
1. Technical: verify source, both browser engines, all four arm/form paths, validation of mandatory responses, scoring, CSV, session erasure, mobile layout and regression of other modules. A passing CI is not evidence of psychometric validity.
2. Content: independent panel of medical genetics, reproductive medicine, neurology and research-methodology experts; assess relevance, clarity, correctness, translations and content coverage. Document revisions and expert ratings, not fictional endorsements.
3. Cognitive interviews and pilot: evaluate comprehension, item difficulty, discrimination, distractors, ceiling/floor effects, missingness and administration burden. Assess internal consistency cautiously for seven heterogeneous domains, with uncertainty; avoid claiming unidimensionality without evidence.
4. A/B comparability: randomize forms independently in an appropriate no-intervention pilot or suitable counterbalanced design, assess differences in difficulty and precision, prespecify equivalence margin and CI-based assessment if justified; do not infer equivalence merely because p > .05. Current forms are content-matched candidates, not validated parallel forms.
5. Research governance: obtain coordinating investigator approval, determine whether new/amended ethics approval and consent are required, establish data governance and conflict-of-interest disclosure (developer/investigator relationship and any financial interests). Existing DCE approval must not be assumed to cover GRI.
6. Freeze a research-only release, ensure independent allocation and protected scoring keys as appropriate; preregister hypotheses and analysis, and calculate sample size using a justified minimally important effect and pilot variability. Recruit only after all approvals.

## Scientific reference basis
- GeneReviews, Monogenic Parkinson Disease Overview: https://www.ncbi.nlm.nih.gov/books/NBK1223/
- GeneReviews, LRRK2-Related Parkinson Disease: https://www.ncbi.nlm.nih.gov/books/NBK1208/
- ASRM Practice Committee (2023), Indications and management of preimplantation genetic testing for monogenic conditions: https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/

The inheritance exercises assume explicit genotypes and simplified Mendelian transmission. GBA1-associated susceptibility is not a deterministic diagnosis; penetrance examples are deliberately fictional. Joint transmission-and-manifestation probability is not the total disease risk. PGT-M targets a specific variant and has technical limitations. Nothing in GRI is an individualized clinical estimate or a reproductive recommendation.

## Demonstration implementation: primary ANCOVA
The researcher centralizer now fits participant/session-level OLS: post_score ~ intercept + interactive_vs_text + pre_score + BA_vs_AB, with optional dummy variables for observed cohort categories (alphabetically first observed category is reference). The default omits cohort; inclusion must be prespecified, not chosen according to p-values. The adjusted contrast is in score points, interactive minus text. Estimates use reorthogonalized modified Gram–Schmidt QR; inference uses HC3 heteroskedasticity-consistent standard errors and approximate Student t reference with n−p residual degrees of freedom. Classical SE is exported for comparison, not the primary inference. The CSV contains coefficients, SE, 95% CI, two-sided p, sample sizes, degrees of freedom, R², adjusted R², residual RMSE, maximum leverage, number with leverage >2p/n, and count of fitted values outside 0–7. Nonidentifiable models, inadequate residual degrees of freedom, unit leverage and essentially zero residual variance are rejected; coefficient-level near-zero HC3 SE produces undefined inference. A warning is shown for n<30; neither n≥30 nor full rank guarantees reliable inference. No automatic adjustment for clustering or missing outcomes, no automatic assumption validation, no claim of ITT, and no real participant data. The module uses only deduplicated valid complete demonstration session exports. An independent synthetic 16-session numerical fixture was calculated using statsmodels OLS.fit(cov_type='HC3', use_t=True), with and without cohort adjustment; browser regression tests compare the treatment coefficient, SE, CI, p, R², RMSE and maximum leverage. A separate analysis of actual approved study data must inspect residuals, functional form, common baseline slope, bounded score and independence, with prespecified missing-data and sensitivity analyses. Secondary analyses are now implemented as described below.

## Secondary analysis implementations
- Brier: mean squared probability error per session and phase, recomputed from validated item rows. The browser estimates Brier T1 ~ arm + Brier T0 + form order (+ prespecified cohort), using the same QR/HC3 engine and t approximation as primary ANCOVA, with endpoint bounds 0–1. Negative adjusted interactive-minus-text difference favors lower Brier. Report raw two-sided p, 95% CI and diagnostics; these p-values are not multiplicity adjusted. Confidence calibration is not synonymous with Brier. Complete demo sessions only.
- Longitudinal GLMM: the researcher page links to `scripts/gri-longitudinal-glmm.R` for offline R/lme4, not a browser estimator. Usage: `Rscript scripts/gri-longitudinal-glmm.R NALIA_GRI_DEMO_long.csv output_dir [--cohort]`. Requires a new output directory. Model: correct ~ arm * phase + form + domain (+ prespecified cohort) + (1|id), binomial logit, nAGQ=9, bobyqa optimizer. The arm × phase coefficient exponentiated is a conditional ratio of post/pre odds ratios across arms, not a risk ratio or a marginal effect. The script revalidates the full 18-column schema, 14 distinct rows per session, keys, scores and metadata; rejects incompatible versions, insufficient sessions, empty outcome cells and rank deficiency. It withholds inferential outputs on singular fit, optimizer warnings or indicated instability and writes diagnostics and R session info. These gates are not exhaustive separation or model adequacy tests, nor a sample-size justification. Wald 95% CI and unadjusted p-values are approximate. No automatic fallback or data deletion; review convergence and prespecified alternatives. The separate synthetic CI workflow `gri-glmm.yml` is intended to test estimation, cohort sensitivity, exports and malformed-input rejection. No observed participant data are used.
- Confirmatory multiplicity strategy and missing-data handling must be finalized before enrollment. Individual browser/R model outputs remain unadjusted; the new offline integrated report (`scripts/gri-integrated-report.R`, see `docs/GRI-integrated-report-guide.md`) recomputes models on one validated dataset and applies BH to the proposed two-hypothesis secondary family (H2 Brier, H3 GLMM interaction), preserving n=2 when either is unavailable. It adds exploratory participant-level timing, calibration and sensitivity reports, without treating them as confirmatory. Cohort moderation, clustering and missing-outcome inference remain unimplemented. No recruitment or research data collection is authorized by the demo.
