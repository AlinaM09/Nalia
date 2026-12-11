# NALIA Molecular Predictive Intelligence — independent QSAR v0.1

First experimental endpoint: human monoamine oxidase B (MAO-B, CHEMBL2039, UniProt P27338), IC50 in nM converted to pIC50 = 9 − log10(IC50 in nM). ChEMBL supplies measured data, not predictions. No PASS, ADMETlab, ADMET-AI, external pretrained model or proprietary predictor is integrated. RDKit calculates fingerprints, scikit-learn fits an independent Ridge model.

Source: https://www.ebi.ac.uk/chembl/ ; API https://chembl.gitbook.io/chembl-interface-documentation/web-services/chembl-data-web-services ; ChEMBL data CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/ . Retain attribution and share-alike for redistributed adapted source datasets. Do not equate public access to unrestricted downstream rights.

Protocol: confirm human single protein target and accession; select direct confidence-9 binding/biochemical assays mentioning inhibition, human or unspecified assay organism, exact IC50 in nM, standardized records, no flagged validity or potential duplicates. Reject invalid structures and measurements. Collapse duplicates by InChIKey using median pIC50; exclude compounds with >2 log units disagreement. Lexical assay filtering is provisional, not a manual assay-by-assay audit. Do not pool Ki or EC50. Preserve measurement, assay and document IDs, data release, retrieval hashes and counts.

Train on Morgan 2048-bit chiral fingerprints. Murcko scaffold group holdout and 5-fold group CV within development for Ridge alpha (1, 10, 100). Acyclic molecules grouped by connectivity. Untouched internal scaffold holdout compares MAE, RMSE, R² and Spearman against development median baseline. No claims of independent external validation. Release remains blocked pending manual assay curation, prospective/external evaluation, calibrated uncertainty, applicability domain, and audit of overlap with the PD/ART panel. No clinical or pregnancy safety inference. No ADMET/PK model yet. No UI or background changes.

Local reproducibility:
```sh
python -m pip install -r server/nalia-qsar-requirements.txt
python tests/nalia-qsar-test.py -v
python server/nalia_qsar.py --out /path/to/new/private/research-output
```
The workflow runs code tests before attempting real experimental data retrieval and training. Outputs are audit artifacts: source snapshot, provenance, curation, grouped partitions, holdout metrics, research coefficients. Failure is explicit; there is no fabricated dataset fallback. Synthetic fixtures in unit tests only test software behavior. Actual model metrics are not reported until a successful training run and inspected validation artifact. Output JSON model is experimental, not released in the public interface.
