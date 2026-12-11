# NMPI external validation — stage 02A, 2026-12-11
Status: candidate screening and reproducible provenance preflight only. No external performance metrics, no changes to trained models or public interface.

Three 2026 publications are registered (48 reported compounds, not 48 eligible molecules). Candidate DOI and study counts are in data/nalia-external-candidates-v0.1.json. No experimental tables redistributed. The DOI 10.1002/ddr.70349 paper is CC BY-NC-ND 4.0; clarify reuse of extracted factual data before publishing a dataset. The other licenses and exact endpoints require review. Do not equate reported compound counts with eligible IC50 records.

The workflow checks frozen raw-source hash, model version, document IDs from all retrieved activities and assays, and curated model references. It checks DOI and known PMID against ChEMBL and flags matches with the original source. No identifier hit means unresolved, never independent. Title/author/preprint checks and structure-level comparison against frozen reference remain mandatory; exclude reference drug duplicates and censored/nonhuman/incompatible measurements.

Next gate: independently reviewed exact human MAO-B IC50 values in nM and verified structures, at least 20 eligible molecules under existing CLI gate, ideally across independent studies and scaffolds; preserve frozen model and report MAE/RMSE/R2/Spearman and interval coverage. Do not retune on external data. BBB and Ames require separate experimental datasets with source and connectivity independence; no external claim yet. Original artifacts expire 2026-12-18; archive separately under applicable licenses.

Source runs: 48810343731 and 48811400146. Workflow: .github/workflows/nalia-external-preflight.yml.
