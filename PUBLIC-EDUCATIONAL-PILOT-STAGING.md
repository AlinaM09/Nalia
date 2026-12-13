# NALIA — public educational pilot candidate (staging 0.2.0)

This is an independently reconstructed educational scenario simulator. It is not the original private Work preview, a validated questionnaire, or a clinical prediction model. The public GitHub staging branch is visible to anyone with repository access; it contains synthetic material only and is not the production website.

## Scope
- Four fictional Mendelian scenarios: LRRK2 parent/grandparent, PRKN and PINK1 biallelic.
- Fictional likelihoods, editable hypothetical test sensitivity/specificity, prior and posterior probabilities, conditional penetrance at a reference age, and hypothetical live-birth probability.
- No evidence of medical validity for default values. No personal identifiers, actual family/genetic data, recruitment, persistent storage, transmission or server-side data collection.
- Existing GRI and CRS experiments are separate and unchanged. This candidate is not the IVF manuscript's DCE.

## Mathematical specification
G = target genotype; E = hypothetical evidence about G; M = phenotype by an explicitly chosen age; B = live birth. For E positive, likelihoods are Se and 1-Sp; for E negative, 1-Se and Sp; for no evidence, both 1.
Posterior = prior × likelihood(G) / [prior × likelihood(G) + (1-prior) × likelihood(not G)]. A zero denominator is undefined and must never be treated as zero risk.
The illustrative product P(G∩M | E) = P(G | E) × p assumes P(M | G,E) = p. The additional product P(B∩G∩M | E) = f × P(G | E) × p assumes hypothetical independence of B and the other modeled variables. The age is a reference label, not a fitted age-dependent curve. The hypothetical product is not a clinical estimate, risk after PGT-M, or an observed IVF success rate. The event excludes phenotype from other causes.
Monte Carlo uses a reproducible 32-bit LCG seed of 20261213 and 100000 synthetic iterations; it checks numerical agreement, not clinical validity. This PRNG is not suitable for security.

## Reproduction
Run `node public-educational-pilot-test.cjs` from repository root with Node.js. The test extracts the actual inline kernel from the candidate HTML and checks 1728 combinations (1548 defined, 180 correctly undefined), invalid inputs, reproducibility, and 12 analytic-vs-simulated comparisons (three evidence states × four events). It also compiles both inline scripts and performs a static check for selected network/storage APIs. This is not a browser or privacy audit.
Independent analytic reference scripts in R and GNU Octave are supplied as newly authored references, not recovered original files.

## Release gates
1. Compare exact requirements and visuals against original private Work project if it becomes available.
2. Execute full browser tests (desktop/mobile, keyboard, reset, adaptive fields, exports, SVG, print, invalid inputs), validate scientific wording independently, and resolve any issues.
3. Review public demonstration and publication authorization. No collection of real responses.
4. Any future research recruitment requires a separate protocol, validated instrument, ethics/data protection review and access-controlled infrastructure.
No production merge or public website deployment is represented by this branch.

## Main integration — pilot 0.3.0
The synthetic demo is linked from the existing family genetics module. This is the reconstructed pilot, not the inaccessible private Work original. An adaptive bank of 18 educational items with local feedback has been added; it is not a validated survey and responses are not exported or stored. Responsive CSS now constrains grid and table width. Independent numerical tests from staging passed before integration; the mobile overflow fix and new questionnaire require a new CI run. The real-data collection gate remains closed.
