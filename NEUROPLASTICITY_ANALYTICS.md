# NALIA EM — Neuroplasticity Analytics v0.1.0

Exploratory research software. This release adds six independent analyses to the existing #recovery route, preserving legacy longitudinal recovery and calibration methods. The name describes the expanded analytical scope, not a validated biological or clinical prediction. Data are processed locally. Separate records for the six analyses appear in the atlas, avoiding replacement of the legacy recovery result. Only the most recent result for each individual analysis is retained. Download outputs for long-term preservation.

| Analysis | Endpoint / algorithm | Minimum data |
|---|---|---|
| Synaptic | Mean late EPSC magnitude relative to mean baseline; signed percent change | Matched unit/condition, ≥2 baseline and ≥2 late observations in prespecified windows |
| Intrinsic | OLS firing–current slope change, mean firing and first observed active current | ≥3 matched current levels per phase |
| Homeostatic | 1 − absolute final baseline deviation / absolute perturbed baseline deviation, percentage; first observed return within 10% for two consecutive followups | Baseline ≥2; perturbed ≥1; followup ≥2, ordered times |
| Structural | Paired absolute and percentage change in neurite length, branch count, spine density | Same unit, metric, measurement unit and condition |
| Molecular | Paired marker change, fold change and log2 fold change when defined | Same unit, marker, unit and condition |
| Prediction | Equal-group-weighted ridge with training-only standardization, lambda 1; observed functional restoration target; separate group calibration and holdout test | One row per neuron, disjoint donor/animal IDs, same phenotype/protocol/time horizon; ≥3 train groups and ≥6 train units; 90% group-level split-conformal interval only when rank is finite (≥9 calibration groups); at least one test group |

Restoration = 100 × (followup − injury) / (baseline − injury). A value outside 0–100 is permissible: deterioration or overshoot. For the predictive module features must be computed exclusively from pre-intervention observations; label followup never enters the fit or transformation. Time columns enforce ordering but cannot verify that declared features are genuinely pre-intervention. The external test and calibration partitions must be assigned before examining outcomes; group exchangeability is required for conformal coverage. Do not mix independent cohorts into a single biological unit. Report test performance with the number of independent groups, not neuron counts as independent replicates. This release does not infer a clinical benefit, causal mechanism, new neuron generation, or a validated LTP/LTD label from descriptive changes. Synthetic tests are software checks only.

## Format and provenance
Each function supplies the exact CSV column template; JSON arrays with equivalent fields are accepted. IDs are pseudonymous. Origin, source, methodological confirmation, input count and file SHA-256 when available are retained in the JSON record and ZIP manifest. Digitized aggregate estimates cannot be used for individual prediction. Scientific data sharing and source licensing remain the responsibility of the researcher.

## Primary research context
- Bottorff et al. (2023), [homeostatic firing-rate plasticity](https://pmc.ncbi.nlm.nih.gov/articles/PMC10769829/), [public dataset](https://figshare.com/projects/Basal_Forebrain_Cholinergic_Activity_is_Necessary_for_Upward_Firing_Rate_Homeostasis_in_Rodent_Visual_Cortex/187710). Not Parkinson-specific; an independent methodological validation candidate.
- Tozzi et al. (2021), [nigrostriatal synaptic plasticity after α-synuclein](https://pmc.ncbi.nlm.nih.gov/articles/PMC8677552/). Individual records are available on request; not yet obtained.
- [LRRK2 G2019S iPSC-derived networks](https://pmc.ncbi.nlm.nih.gov/articles/PMC8253775/) for biological context; availability of compatible longitudinal individual measurements must be established.

Biological and external validation remain pending. No claim of novelty or direct biological validation is made.

### v0.1.1 — numerical threshold handling (2027-01-01)
The homeostatic computation now treats floating-point roundoff at a mathematically zero perturbation as undefined, and ties at the inclusive 10% baseline band consistently. The tolerance is relative to the compared magnitudes (64 machine epsilons); it is not a physiological threshold. All other analysis formulas and source input fields are unchanged. The regression test covers exact zero, both inclusive band boundaries, outside-band rejection and a small nonzero deficit. The independent Tyssowski et al. (2019) supplementary data reconstruction (DOI 10.1523/JNEUROSCI.1108-19.2019.F1-1) involved 2,078 units and 822,888 five-minute observations used in the test. The candidate matched 16,624 independently calculated fields within numerical tolerance; ten original boundary disagreements were corrected. The supplement was supplied as PDF, and workbook sheet labels were not recoverable. This demonstrates numerical behavior on the reconstructed observations, not clinical or Parkinson-specific predictive validity.


### v0.2.0 — frozen exploratory MEA homeostatic predictor (2027-01-02)

A seventh mode, **MEA homeostatic prediction (Tyssowski)**, uses eight pre-follow-up features from 36 five-minute spike-count bins per early window. Data source: Tyssowski et al., J Neurosci (2019), [Figure 1-1](https://doi.org/10.1523/JNEUROSCI.1108-19.2019), original data as supplied in XLSX format; SHA-256 is recorded in the frozen model. The nine PTX sheets contain 887 spike-sorted units. The separate DMSO sheets contain 1,191 units and are not used in the PTX model. The windows are reconstructed as zero-based half-open ranges [0,36), [42,78), [360,396) of the 397 observations following the header (baseline, 0.5–3.5 h post-PTX, reconstructed 27–30 h endpoint). The final window is used for model development and retrospective validation only.

Features: log2 baseline mean spike count, log2 stimulation/baseline mean, population CV and OLS log1p-count slope for each early window, and fraction of zero bins in each. Ridge predicts log2(final mean/baseline mean). Inner GroupKFold(3) chooses alpha from 0.1, 1, 10, 100, 1000 by MAE; outer leave-one-replicate-out evaluates predictions. Logistic C=1 models separately estimate membership in the symmetric multiplicative bands [1/1.3,1.3] and [0.5,2]. Raw scores are uncalibrated. All standardization and fitting for validation occur within the training folds.

| Historical, unit-weighted pooled LOBO estimate | Value |
|---|---:|
| Ridge MAE, log2 ratio | 0.872823 |
| Ridge RMSE, log2 ratio | 1.273311 |
| Ridge R² | 0.205002 |
| Factor 1.3 AUROC | 0.654898 |
| Factor 1.3 Brier | 0.210325 |
| Factor 2 AUROC | 0.709409 |
| Factor 2 Brier | 0.194767 |

The browser inference coefficients were refit on all nine PTX replicates, with selected ridge alpha=100. Performance above applies to the retrospective pipeline, not the all-data fitted coefficients on independent samples. Outcomes used for selection of sustained activity in the original experiment can induce selection bias; no prospective or independent external validation, prediction interval or clinical interpretation is claimed. The two logistic estimates are separately fitted and not constrained to order. Predictions outside any individual feature's observed training range are withheld. This simple marginal-range guard does not validate multivariate applicability. Exploratory predicted HRI = 100 × (1 − |estimated final − baseline| / |mean early perturbation − baseline|), null for exact zero perturbation; this uses a mean perturbation, rather than the last single perturbation measurement in the existing descriptive analysis.

Import one row per unit: group_id, unit_id, condition (PTX), baseline_counts, stimulation_counts. Both arrays contain exactly 36 consecutive nonnegative integer spike counts; CSV cells hold quoted JSON arrays. Users confirm protocol compatibility. Results integrate with the existing atlas, persistence and export options. No individual experimental data are included in the repository. Training reproduction: scripts/train_tyssowski_homeostatic.py <spreadsheet.xlsx> <model.json>; requires NumPy, pandas, openpyxl, scikit-learn (tested with 1.8.0). The JS fixture is synthetic and compares independently calculated Python features and outputs.
