# NALIA integrated probabilistic framework — protocol v1.0 (draft)
Development and Computational Validation of an Integrated Probabilistic Framework for Parkinson’s Disease Genetic Transmission in Assisted Human Reproduction.

## Scope
Synthetic families only; no identifying or real health data collected by the new module. The input state is in-memory and export is initiated locally. No clinical prediction, clinical eligibility decision, or individualized reproductive advice is claimed. The previous educational calculator remains separate. Variant classification and medical counseling are outside the simulator.

## Model
Autosomal single-allele model, genotypes 0/1/2, Hardy–Weinberg founders and independent unrelated partner. Exact enumeration of 3^8 genotype assignments in a three-generation pedigree; known genotypes act as hard evidence. Optional phenotype likelihood is explicitly synthetic: F_g(a)=F_g(80) min(1,(a/80)^3). Affected evidence contributes F_g(a); unaffected evidence contributes 1-F_g(a). No age-of-onset density, assay uncertainty, population structure, related partner, compound heterozygosity, or de novo events are modeled. Unknown values do not contribute likelihood. Contradictory evidence must fail closed.

Offspring distribution combines the index posterior and unrelated partner genotype distribution through Mendelian segregation. PGT-M illustration uses a hypothetical binary test with user-defined sensitivity and specificity: P(target|negative) = (1-Se)P(target)/[(1-Se)P(target)+Sp(1-P(target))]. For recessive examples target is two copies of the SAME allele; for dominant and susceptibility examples it is any copy, not disease status. No clinical eligibility rule is implemented. Hypothetical live birth per transfer is separated from genetic probability; repeated-transfer illustration assumes independence and constant probability. CDC clinical estimator is linked, not reproduced.

## Evidence register
- Kmiecik et al., Brain 2024, table 3, doi:10.1093/brain/awae073: LRRK2 G2019S and non-carrier cumulative incidence at ages 40, 50, 60, 70, 80; model-based 95% CIs, not an individual forecast. No extrapolation to other variants.
- GeneReviews, Monogenic Parkinson Disease Overview: https://www.ncbi.nlm.nih.gov/books/NBK1223/
- MDS Bayesian methodological precedent: https://pubmed.ncbi.nlm.nih.gov/31412427/
- CDC IVF Success Estimator: https://www.cdc.gov/art/ivf-success-estimator/
- ASRM PGT-M 2023: https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/
- PGT-M/A single-centre cohort: https://doi.org/10.1007/s10815-025-03416-6 (572 cycles in title; endpoint and denominator must be matched before comparison). Not Parkinson-specific external validation.
- CDC cognitive interviews: https://www.cdc.gov/nchs/ccqder/question-evaluation/cognitive-interviewing.html

## Verification
JavaScript executed 2026-12-13: 100,000 synthetic offspring in nine parental genotype crosses, fixed seed 20261213, all nine within 5 Monte Carlo standard errors; maximum absolute difference 0.0085050851; 6/6 deterministic checks passed. These are engineering checks, not clinical validation. R and Octave independent scripts provided, not executed in this session. They use independent random number streams and are expected to agree within statistical tolerance, not identical counts. Test rare priors, impossible evidence, missing age, zero probability of a negative test, and each user-interface conditional path before release.

## Pilot and validation gates
1. Freeze question wording, branch logic, data dictionary and version; core question blocks: gene/variant, reproductive context, partner, founder assumptions, phenotype-model opt-in, 8 relatives × genotype and diagnosis; ages and reproductive/test inputs conditional. This is a draft instrument, not a finalized 18–20-item questionnaire.
2. Cognitive interviews in purposively sampled general-population adults (CDC describes typical samples of 20–50). Use fictional scenarios and probes on comprehension, recall, judgment and response selection. Record consent, recruitment criteria, protocol version, errors and revision log separately after ethics authorization. No automatic collection enabled.
3. Analyze missingness, branch navigation, interpretation errors, completion time, and agreement for objective fictional tasks. No Cronbach alpha for heterogeneous factual fields without a justified reflective scale.
4. Re-run independent R and Octave reference checks; archive outputs, environment, seed, code and hashes. Expand sensitivity to prior, phenotype curve and PGT assumptions with refitting of posterior as a separate exercise.
5. External clinical evaluation requires an independent dataset with genotype, ages, disease outcomes, ancestry/context and appropriate censoring; reproductive component needs endpoint-matched IVF cohort. Define discrimination/calibration where appropriate and uncertainty before testing. No clinical performance results yet.
6. Review ethics, data governance and applicable clinical requirements before any real-person deployment. No professional panel is required for mathematical verification, but independent clinical assessment is necessary before any clinical-use claim.

## Status
Computational research prototype; public-site deployment/browser verification and real-participant pilot not confirmed.
