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

## Independent prediction engine — project direction
The project owner has chosen independent NALIA models. The optional third-party predictive adapter was withdrawn before any actual inference. No PASS Online, ADMETlab, ADMET-AI service, package or pretrained checkpoint will be used to generate NALIA predictions. External methods may be compared independently if their licenses permit, not embedded in NALIA or presented as its results.
RDKit is retained for deterministic descriptors and molecular graph processing. General-purpose numerical and machine-learning libraries may be used, with licensing and attribution.
Before providing predictions, select endpoint-specific experimental datasets with documented provenance, licensing, assay conditions, units and inclusion/exclusion criteria; curate structures and duplicate records; split by chemical scaffold without leakage; train and tune original models on development data; evaluate on untouched and preferably external test data; report performance, uncertainty, applicability domain and model/data version. Do not assign arbitrary activity probabilities or clinical safety labels. Parkinson and ART molecules are a research application panel, not the training dataset. Distinguish documented pharmacology, calculated descriptors and model predictions. No predictive model is trained or released in this version. No clinical treatment or reproductive safety decisions.
## Future
Run the real molecular panel, independently verify descriptors, select and curate licensed experimental data for initial bioactivity and pharmacokinetic endpoints, build NALIA-owned training/inference code and validate. Integrate with AMF scenarios only after review. Local descriptor report is not a deployed public user interface.
Sources: https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest ; https://www.rdkit.org/ .
