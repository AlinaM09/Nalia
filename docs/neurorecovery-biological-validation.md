# NeuroRecovery independent biological validation

Status: protocol only; no biological validation claimed.

Candidate: Motaharinia et al., Nature Communications (2021), DOI 10.1038/s41467-021-26405-6. Longitudinal stroke VIP interneuron observations are a candidate for methodological transfer, not evidence of dopaminergic recovery. Confirm source data, license, individual animal and neuron identifiers, longitudinal matching and pre/post-injury measurements before analysis.

Required fields: animal, neuron, time, function. Document units, injury time, baseline definition, intervention and outcome horizon. Optional M3–M7 covariates must be measured by prediction cutoff; do not impute unavailable modalities as observed. Exclude ambiguous identities, duplicate times and insufficient baseline deficits with counts. Freeze cutoff, horizon, minimum deficit, threshold and model configuration before outcome inspection.

Primary endpoint: NFRI = 100*(followup-postinjury)/(baseline-postinjury), undefined for insufficient deficit. Compare persistence and training mean with Ridge; hold out entire animals. Report animal-weighted MAE/RMSE, calibration Brier/log loss, finite conformal intervals and simultaneous animal coverage where feasible. Report missingness and selection bias. External prospective validation requires independent cohort and frozen model, not merely cross-validation. No causal intervention-window claim without suitable design.

No numerical results are reported until real source data have been acquired and verified. Parkinson-specific validation requires independent longitudinal dopaminergic data.
