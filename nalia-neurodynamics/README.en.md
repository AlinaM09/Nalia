# NALIA EM · NeuroDynamics v0.1.0 / v0.2

**Language:** [Română (original)](README.md) · English

> Historical documentation: the v0.1 sections below describe the initial local prototype at the time of writing, before its public deployment. The v0.2 section records the subsequent experimental-data pilot. Neither section is a certification of clinical validity.

Independent local prototype for experimental Parkinson’s disease research. At the v0.1 stage it had not been published on GitHub/Render and did not replace any existing NALIA EM components. It does not store records, personal data or results on the server. It is not a medical device, diagnostic tool or therapeutic recommendation. It was not clinically validated or validated on real neuronal data at that stage.

## Local startup
Python 3.12. From the project directory:
```sh
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell, alternatively: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Open http://127.0.0.1:8000. Do not publish the service for sensitive data. The Dockerfile was prepared for a demonstration instance but, at this historical stage, had not been built or tested on Render. Access controls, authentication, rate limiting and dependency checks were required before deployment.

## Signal analysis
CSV with required columns `time_s,voltage_mV`. One trace, voltage in mV, time in seconds, 100–200,000 samples. Approximately uniform sampling without large gaps is required. Upward threshold crossings are detected with linear interpolation of event time and a configurable refractory period. Rate = event count / observed duration; ISI CV = sample SD / mean for at least two intervals. Events are not automatically confirmed action potentials, and neuronal identity cannot be inferred. No filtering, adaptive detection, spike sorting or NWB import was provided in this version. The original v0.1 examples were entirely synthetic and were marked accordingly.

## Longitudinal electrobiochemical analysis
CSV: `unit_id,condition,time_h,firing_hz,ros_au,atp_au,alpha_syn_au`.
Biochemical columns contain non-negative values comparable across observations, using consistent arbitrary units for each marker and protocol. Missing values are left blank and are not imputed. Cells, animals or cultures are accepted, not patients. Each unit has one condition, and its baseline is the first observation. Do not combine independent species, protocols or datasets. The user must confirm biological matching; the application cannot verify biological identity from a unit label alone.

Relative change: Δ% = 100 × (value − baseline) / baseline. A zero or missing baseline makes the result undefined. Operational directions of perturbation: decreased firing/ATP and increased ROS/α-synuclein. These directions are not universal rules. Defaults: 20% threshold, 5 percentage points for electrical-difference tolerance and 25 percentage points for biochemical difference. These thresholds were chosen for illustration and **are not validated**.

The first observed threshold crossing is interval-censored between the two available observations surrounding the crossing. Biological timing is not interpolated, and failure to observe a crossing does not demonstrate absence of dysfunction. For intervals E=[e0,e1], B=[b0,b1], the possible E−B lag is [e0−b1,e1−b0]. Temporal ordering is reported only when intervals are strictly separated; otherwise it is undetermined. This is not a causal model.

Exploratory pairs: within the same condition, at the same time and baseline, two units may exhibit similar electrical changes and different biochemical changes, or the reverse. Each marker is compared separately; the result does not establish a mechanism, functional identity, resilience or prognosis. Limits: 100 units, 2,000 rows, 500 exported pairs per direction, with the total count retained. No statistical inference or p-values are reported for pairs.

## Provenance and reproducibility
Mandatory metadata: source, species, biological level, protocol and declared experimental/synthetic origin. JSON export includes parameters, results, warnings, version and the SHA-256 hash of the received CSV string (not necessarily the hash of the original bytes before decoding). In v0.1 the source was not automatically verified. Known examples are rejected if declared experimental. No persistence or telemetry was intentionally added.

## Pilot library
Four bibliographic records from reviewed sources: Geibl et al. 2024 (DOI 10.1186/s13024-024-00756-2; source data 10.5281/zenodo.13837652), Zharikov et al. 2020 (PMC7486459), the 2022 zebrafish rotenone study (PMC10127151), and the PINK1/TigarB study (PMC4154126). Raw data were not included or reconstructed in the original v0.1 pilot. The next step was inventorying source files and clarifying biological units, licences, matching levels and import standards. If datasets are aggregated or measured in different cells, no artificial common identifier is introduced.

## Tests
Install `httpx==0.28.1` for the HTTP suites as well, then run:
```sh
python -m unittest discover -s tests -v
```
Tests cover the engine and HTTP responses, including static files. The original session did not have a functioning Chromium executable, so browser-based visual and interactive verification could not be completed; JavaScript passed syntax checks. These are software tests, not biological validation.

## Future integration at the v0.1 stage
Keep ADMET and prior research data separate. Start with a local pilot, followed by code review and security/resource testing; then use a test branch and a separate Render instance only after the owner has approved the deployment and recurring costs. Do not use clinical data in this version. Extensions not implemented at the v0.1 stage: NWB/ABF import, validation on real recordings, quantitative proteomics, statistical demonstration of originality, clinical monitoring and a therapeutic engine.

## v0.2 — public experimental electrophysiology pilot

- The public experimental examples are excerpted from the study authors' MIT-licensed repository, not generated or simulated: Kovacheva et al. (2025), [article](https://doi.org/10.7554/eLife.104037), [associated Dryad dataset](https://doi.org/10.5061/dryad.76hdr7t6z), [repository](https://github.com/Roeper-Lab/Kovacheva_et_al_2025). The original Dryad archive requires authenticated download; the authors' independently published GitHub examples were accessible.
- Signal: original `in_vitro_contCC_example.mat`, `Trace_1_2_1_1`, 200,200 native samples at 20 kHz; public CSV retains first 100,000 samples (0–4.99995 s). MATLAB source units V converted to mV; time rounded to the source acquisition grid, not resampled. The condition and exact biological identity of this current-clamp example are not given at file level. The user must not infer that this particular example represents the late-lesion group.
- Spike trains: original `in_vivo_late_6OHDA_ISIs.txt`; the authors' import script documents that these are **cumulative time stamps (seconds)**, not intervals. Nine source columns transformed independently to CSV `unit_id,time_s`; blank/NaN padding removed, all actual measurements retained. No assumption of independence at animal level. Rate = (N−1)/(last − first spike); sample CV of ISI; burst criteria as operationalized in the article (start <80 ms, continue <160 ms), with terminal censoring explicitly reported. Voltage amplitude or waveform cannot be recovered from timestamps.
- `examples/experimental_manifest.json`: links pinned to author commit, original Git blob and SHA-256, curated CSV SHA-256, exact transformation, independent SciPy and NumPy cross-checks. The server attaches canonical source metadata only to exact matching curated CSV content (CRLF normalized); this is a provenance checksum check, **not independent biological validation**. Arbitrary user uploads retain declared provenance.
- At build, `generate_experimental.py` decompresses the checked-in text packs, verifies their SHA-256, and writes the two public CSVs. No third-party data fetch or SciPy dependency at runtime. To regenerate from original downloaded examples, use `python prepare_experimental.py /path/to/originals` (with NumPy/SciPy and original license). The sample data remain subject to the source's included MIT license; cite the authors and data DOI.
- Software checks: 25 tests, including exact counts and per-cell summary against independent reference; neither biochemical pairing nor molecular mechanisms, diagnostic utility or survival prediction have been experimentally validated. We intentionally do not join unmatched ROS/ATP/α-synuclein/proteomics measurements. Only research data, no patient records.
