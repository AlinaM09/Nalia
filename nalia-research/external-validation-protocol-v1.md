# NALIA — External evaluation protocol v1.0 (draft)
Status: research prototype; no clinical calibration or external prognostic validation claimed.

## A. Independent professional review
Recruit independent neurologists, medical geneticists and reproductive medicine specialists, subject to the approved ethics scope. Use only synthetic cases. Reviewers receive the locked case inputs, independently derive expected genetic results before seeing NALIA outputs, then assess numerical concordance, variant interpretation, uncertainty, source traceability, communication and usability. Record specialty, anonymous reviewer code, case ID, expected answer, discrepancy, severity and recommendation; never collect patient identifiers. Separate objective correctness from ordinal opinion. Do not equate agreement with clinical validity. For a single reviewer report descriptive findings only; with multiple reviewers report distributions and agreement with uncertainty where appropriate. Prespecify adjudication by two independent reviewers and a third for unresolved discrepancies. Do not remove dissenting ratings.

## B. External prognostic validation
Freeze model version, target variant, population, index time, outcome definition and age horizon before evaluation. Eligible independent data must contain relevant confirmed genotype, age at observation/onset, event status, ascertainment and follow-up. Obtain data access and ethics authorization separately as needed. Exclude overlapping development participants and related families across splits. Use family-clustered inference where needed. Assess ascertainment, delayed entry, censoring, competing mortality and missingness. Report participant flow, event counts, calibration-in-the-large, calibration slope, discrimination, Brier score at specified horizons and confidence intervals using appropriate survival methods; assess subgroup transportability only when adequate data exist. Sample size requires anticipated event incidence and desired precision. Do not use questionnaire opinions as observed clinical events. Recalibration, if necessary, must be evaluated on separate data. Report according to TRIPOD+AI (https://www.bmj.com/content/385/bmj-2023-078378). No clinical deployment until appropriate independent assessment.

## C. Synthetic acceptance cases
C01 heterozygote × noncarrier: 0/1/2 copies = .5/.5/0.
C02 heterozygote × heterozygote: .25/.5/.25.
C03 noncarrier × two-copy genotype: 0/1/2 = 0/1/0.
C04 unknown variant: no variant-specific penetrance assigned.
C05 VUS: no pathogenic classification inferred.
C06 PGT-M binary target prior .5, sensitivity/specificity .99, no inconclusive results: posterior .01 after negative.
C07 same prior, inconclusive probabilities .1 outside target and .2 inside target: posterior 2/3 after inconclusive.
C08 zero-probability observation: posterior undefined.
C09 missing phenotype: likelihood neutral.
C10 incompatible molecular reports: no automatic pooling.
C11 GBA1 historical and current aliases: same reference entry, no transfer of prevalence estimates into cumulative incidence.
C12 no independent clinical data: validation status remains pending.

## D. Release gates
Synthetic math checks; full browser navigation and error handling; source transcription audit; privacy review; independent professional review; separate clinical validation. Software testing may proceed before clinical data are acquired. This document does not establish approval or validation.
