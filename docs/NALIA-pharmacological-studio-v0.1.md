# NALIA Pharmacological Intelligence Studio v0.1

Research/educational workbench, local execution. No public page or original background changed. No paid service. The initial comparison panel comprises 8 Parkinson drugs and 6 small molecules relevant to reproductive/endocrine pharmacology; not a recommended IVF regimen. PubChem CIDs were checked against compound records. Live retrieval of structures is required when the panel is run; identity is checked by matching InChIKey and formula to RDKit. No synthetic biological predictions are used. FSH/hCG glycoproteins and GnRH peptides have a documentation-only register until appropriate specialized methods are available.

## Descriptor workbench
Python 3.12 virtual environment, free RDKit. From repository root:
```sh
python -m pip install -r server/nalia-molecular-requirements.txt
python tests/nalia-molecular-test.py -v
python server/nalia_molecular.py --panel --out /path/outside/repository/nalia-panel
python server/nalia_molecular.py --cid 6047 --out /path/outside/repository/levodopa
python server/nalia_molecular.py --smiles CCO --out /path/outside/repository/demo
```
Open generated index.html locally. JSON includes source URL, retrieval time, source response hash, RDKit version and full calculated descriptors; CSV includes descriptor table and pairwise Morgan/Tanimoto matrix; SVG structures are generated directly from parsed molecular graph. A failed PubChem response or identity mismatch is explicitly recorded and command exits nonzero; no fabricated fallback. Public CID retrieval uses the documented PUG REST API, no private data. Use a separate output directory per run. Lipinski rules and QED are heuristics, not efficacy or safety criteria. Parent structures are not dosage forms or clinical regimens.

## Optional ADMET-AI
In a separate Python 3.11/3.12 virtual environment:
```sh
python -m pip install admet-ai==2.0.1
python server/nalia_admet.py /path/nalia-panel/molecular-report.json --out /path/nalia-panel/admet-predictions.json
```
Uses upstream ADMETModel.predict(), disables DrugBank reference set and duplicate physicochemical outputs. Package version must match; retain full environment lock, checkpoint hashes and endpoint definitions before research release. This adapter has a mocked API-contract test, not yet actual model-inference validation. It does not silently substitute predictions when model is absent. Raw model endpoint definitions and units, applicability domain and calibration must be checked before interpreting results. Unresolved stereochemistry (including clomiphene mixture) excluded. ADMET-AI is not PASS or ADMETlab, and results are attributed to upstream authors. Code/model/data license review before redistribution is still required. Do not use for individual care, interactions, or pregnancy safety. 

## Future
Real panel run, independent descriptor verification, actual ADMET inference and endpoint audit, ChEMBL bioactivity dataset curation and endpoint-specific QSAR validation (scaffold split, external test, uncertainty), comparison with documented pharmacology and integration with AMF scenarios. The local report is not yet a deployed public user interface. Keep source provenance, model outputs and documented evidence separate.
Sources: https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest ; https://www.rdkit.org/ ; https://github.com/swansonk14/admet_ai ; https://doi.org/10.1093/bioinformatics/btae416 ; https://pubmed.ncbi.nlm.nih.gov/41732035/ .
