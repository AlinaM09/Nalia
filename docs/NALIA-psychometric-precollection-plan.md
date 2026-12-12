# NALIA — Pre-collection psychometric analysis plan (draft 1.1, 2026-12-12)
**Status: proposed protocol, not approved for real recruitment.** This plan must be reviewed, accepted and time-stamped before access to real responses; no empirical validity or reliability is claimed. This repository and hosted professional staging are synthetic-only. This plan concerns interpretation of educational knowledge/reasoning scores, not diagnosis, licensing or employment decisions.
## 1. Instruments and version control
Each specialization has its own ten dichotomously scored, four-option items. Do not pool scores as a single construct or compare raw means as if forms were equated. Each final bank, stimulus and independently adjudicated answer key must be frozen before recruitment. The currently inspected candidate versions:
| Domain | Instrument | Source blob | Items |
|---|---|---|---|
| AMF | AMF-0.1-demo | `79b6b77568cbf5848ed1762615f9595203ffad21` | 10 |
| BFKT | BFKT-0.4.1-demo | `4b620e9d20a672316500c06f04e5605fd6a08c52` | 10 |
| AML | AML-0.2-demo | `383bda1e1d4b203e174176e0bf9abcc384953504` | 10 |
| AMG | AMG-0.1.1-demo | `afe2c1494986033fa25c5387b517934e76193b62` | 10 |
For GRI A/B and CRS Pharma/Embryo, retain their separate protocol, arms/forms, identifiers and scoring rules; do not merge them with AMF/AML/BFKT/AMG. For paired GRI testing, analyze each form and occasion with its own denominators and account for randomized order; evaluate equivalence only with a prespecified margin, not a nonsignificant difference. CRS common items do not by themselves establish cross-track equating.
## 2. Evidence before participant collection
- Specify intended population, construct(s), educational use and test blueprint (domain, learning objective and expected cognitive process for each item). Review coverage and distinguish knowledge/reasoning from attitudes or self-reported confidence.
- Recruit independent qualified experts for each instrument. Ask them to independently assess relevance, clarity, accuracy of item and stimulus, and choose the correct option with rationale. A single specialist per domain is useful review, not inter-rater validation. Do not show participants keys or feedback in research administration.
- For an item-level relevance scale 1–4, I-CVI = proportion rating 3 or 4 among evaluable experts; S-CVI/Ave = mean of I-CVI across items. Report numerator, denominator and missing ratings per item, and panel composition; do not calculate item-level CVI from existing block-level agreement ratings. Consider chance-adjusted agreement when design and panel allow. Review clarity separately. Proposed target I-CVI 0.78 with 6–10 experts, S-CVI/Ave 0.90; for smaller panels, report uncertainty and require stronger agreement (e.g., unanimity with 3–5 experts). These are review conventions, not universal pass/fail rules.
- Collect independent expert findings before finalizing candidate keys. Document disagreements and resolutions; if an item changes, assign new version and repeat relevant review.
- Conduct cognitive interviews / think-aloud pilot with a small target-population sample under approved procedures, with separate records from the main study. Review interpretation of question, response option selection and confidence meaning. Record ambiguities and usability issues, then freeze revised version before main recruitment.
## 3. Population and precision
Specify recruitment, eligibility, center/class, intended sample per instrument, duplicate-control, nonparticipation and exclusions before opening enrollment. Plan sample size for the main estimand, not a universal respondent-per-item rule. Example: for a binary item proportion near 0.5, 100 independent observations yield a Wilson 95% half-width of approximately 0.096; 50 yield about 0.134. Smaller samples support exploratory item analysis with wide intervals, not a comprehensive structural validation. Dependence by class/center reduces effective information; recruitment and analysis must address clustering. Do not infer independence from session identifiers alone.
## 4. Prespecified descriptive psychometric reporting per domain
Score each item 1 if correct, 0 otherwise, with final private version-bound key. Do not impute answers; report complete and incomplete/excluded sessions separately. In the current complete-session workflow, estimate conditional on completion and record attrition outside scoring. No rescoring after access to results except documented correction of genuine key error with sensitivity analysis and versioned audit.
| Metric | Interpretation / output |
|---|---|
| Distribution of total scores | n, mean, SD, median, histogram, floor and ceiling proportions |
| Item difficulty | p_correct with Wilson 95% CI; higher proportion means easier item |
| Corrected item-total | Pearson/point-biserial correlation with total excluding the item; undefined for constant data, n < 3 |
| Distractor analysis | Counts and proportions A–D, report nonfunctioning options as review signals; keep answer key private |
| Internal consistency | KR-20 (equivalent to alpha for binary items); report negative or undefined estimates transparently |
| KR-20 if deleted | Exploratory diagnostic, not a rule to maximize alpha or delete items |
| Confidence calibration | Descriptive Brier if confidence explicitly represents probability of correctness; not a measure of validity or reliability; do not treat item responses from a person as independent for intervals |
| Review flags | p < 0.20 or p > 0.90; corrected item-total r < 0.20 (negative separately). Proposed heuristics only; adjudicate content coverage and sample uncertainty, never automatic deletion |
Current private engine implements the above numeric diagnostics except distractor counts, which are already generated by the participant profile. KR-20 alone does not establish a single factor or validity. No threshold is a certification decision. Report psychometric version, bank and key digest, cohort, sample and exclusions, and keep confidential scoring outputs restricted. Export aggregates, not raw records publicly.
## 5. Conditional empirical analyses after collection
- Precision of KR-20 and item-total estimates: prespecify participant-level bootstrap (2,000 replicates, fixed seed 20261212; cluster-level resampling if independently sampled clusters and sufficient clusters). Report number of valid replicates, percentile 95% intervals and instability/degeneracy. Implemented as a separate private offline analysis (not live dashboard polling); cluster bootstrap requires a prespecified design and is not implemented. Report intervals only when at least 95% of replicates are estimable.
- Internal structure: assess theoretical dimensionality first. If sample, item distributions and model identification justify, evaluate tetrachoric correlations and EFA/parallel analysis for dichotomous items; reserve independent sample or subsequent study for CFA with categorical estimator (e.g., WLSMV). The private conditional R runner and numerical preflight are prepared; actual model choice, sample adequacy, and independent CFA design require approval. No automatic EFA/CFA for small/degenerate samples. Do not interpret pooled multidisciplinary scores as one latent construct without evidence. If a form intentionally samples heterogeneous knowledge domains, discuss reliability and score-use limits instead of forcing a one-factor model.
- Relationships to other variables: prespecify expected associations with an independent, appropriate external criterion or training level, if collected under approved protocol. Do not infer causal or criterion validity from item-total correlations.
- Stability: test–retest only if a separate approved administration without intervention and a defensible interval is planned; do not use intervention pre/post changes as stability evidence.
- Fairness: examine subgroup/center differences descriptively; formal DIF/invariance only with adequate group sizes, a defensible common measurement model and prespecified analysis. Do not infer item bias from raw group differences alone.
- Use and consequences: report intended low-stakes use, participant acceptability, limitations and any adverse/unintended effects.
## 6. Release checklist (all must be documented before real use)
[ ] Final blueprint and construct definitions
[ ] Independent item/stimulus and answer-key review complete
[ ] Cognitive pilot and version freeze
[ ] Approved research/ethics and data governance, voluntary consent, recruitment separated from grading, safeguards against coercion
[ ] Institution-authorized production environment, privacy/security testing, controlled credentials and secure private scoring/export; no real data in demo/staging
[ ] Prespecified sample-size rationale and analysis plan signed/time-stamped
[ ] Test suite verified, synthetic sessions separated from real study
[ ] Explicit launch authorization
After collection: run locked analysis, preserve raw data privately, independently reproduce principal estimates, report uncertainty and departures, adjudicate revisions and revalidate changed forms. For the medical atlas, separately evaluate the medical content and illustrations; its approval does not establish psychometric validity of questionnaires.
## 7. References
- AERA, APA, NCME. Standards for Educational and Psychological Testing (2014): https://www.testingstandards.net/
- Cook DA, Hatala R. Validation of educational assessments: a primer for simulation and beyond. Adv Simul (2016). https://doi.org/10.1186/s41077-016-0033-y
- Reeves TD, Marbach-Ad G. Contemporary Test Validity in Theory and Practice. CBE Life Sci Educ (2016). https://pmc.ncbi.nlm.nih.gov/articles/PMC4803101/
- Polit DF, Beck CT, Owen SV. Is the CVI an acceptable indicator of content validity? Appraisal and recommendations. Res Nurs Health (2007). https://doi.org/10.1002/nur.20199

## 8. Implementation and private execution
- [Item blueprint](psychometrics/NALIA-professional-blueprint.md), [blank independent review CSV](psychometrics/NALIA-expert-item-review-template.csv), [expert and cognitive pilot procedure](psychometrics/NALIA-expert-and-cognitive-pilot.md). Send blank forms with the corresponding stimuli, not keys. Completed material must never be committed.
- Private item-level expert analysis: `python server/nalia_expert_cvi.py --domain AMF --input /private/review.csv --output /private/review-report.json`. Use one domain/version per file. Relevance I-CVI is distinct from clarity, accuracy and visual favorability. Report modified kappa, missing ratings and complete-panel S-CVI/Ave and S-CVI/UA. No automatic adjudication.
- Private bootstrap: `python server/nalia_psychometric_precision.py --input /private/scored-matrix.csv --output /private/precision.json --instrument APPROVED_VERSION --independent-units`. Header is unique item IDs only, rows are complete 0/1 scores from the approved version, no identifiers. The independence flag requires a justified design, not just unique participants. Keep input/output private. Do not mix pilot/main, forms or cohorts without a protocol.
- Conditional factor analysis: `Rscript server/nalia_factor_analysis.R efa /private/scored-matrix.csv /private/efa-out 1 independent` (factor count 1 is an example, not a preselected NALIA model). The script uses psych, tetrachoric matrix with no observed matrix smoothing, parallel analysis (100 iterations, continuity correction .5 for simulations), minres, oblimin for multiple factors. `Rscript server/nalia_factor_analysis.R cfa /private/independent-matrix.csv /private/cfa-out /private/locked-model.txt independent-confirmation` uses lavaan WLSMV. Model specification must be independent of confirmation data; numerical screens and convergence checks do not establish adequate design or construct validity. No real data in demo or CI. R dependencies must be verified in the target environment; these are offline runners, not a deployed browser feature.
- Protocol, blueprint, review and scoring versions remain candidates until independent approval, actual cognitive pilot, freeze and authorized research release. No claims of real recruitment readiness.
