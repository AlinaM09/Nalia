# NALIA EM · NeuroDynamics v0.1.0

Prototip independent, local, pentru cercetare experimentală Parkinson. Nu a fost publicat în GitHub/Render și nu înlocuiește componentele NALIA EM existente. Nu stochează dosare, date personale sau rezultate pe server. Nu este dispozitiv medical, instrument diagnostic ori recomandare terapeutică. Nu este validat clinic sau pe date neuronale reale.

## Pornire locală
Python 3.12. Din directorul proiectului:
```sh
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell, alternativ: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```
Deschideți http://127.0.0.1:8000. Nu publicați serviciul pentru date sensibile. Dockerfile-ul este pregătit pentru o instanță demonstrativă, dar nu a fost construit/testat în Render. Accesul, autentificarea, limitarea solicitărilor și verificarea dependențelor trebuie realizate înaintea unei publicări.

## Analiza semnalelor
CSV cu coloane obligatorii `time_s,voltage_mV`. Un singur traseu, tensiune în mV, timp în secunde, 100–200.000 eșantioane. Eșantionare aproximativ uniformă, fără goluri mari. Detectăm trecerea ascendentă a pragului cu interpolare liniară a timpului evenimentului și o perioadă refractară configurabilă. Rată = număr de evenimente/durata observată; CV ISI = SD eșantion/medie pentru minimum două intervale. Evenimentele nu sunt automat potențiale de acțiune confirmate și identitatea neuronului nu se deduce. Nu există filtrare, detecție adaptivă, spike sorting ori import NWB în versiunea aceasta. Exemplele sunt complet sintetice și marcate astfel.

## Analiza electrobiochimică longitudinală
CSV: `unit_id,condition,time_h,firing_hz,ros_au,atp_au,alpha_syn_au`.
Coloanele biochimice conțin valori nenegative compatibile între observații; unități arbitrare consecvente per marker/protocol. Valorile lipsă se lasă goale, nu se impută. Sunt acceptate celule, animale sau culturi, nu pacienți. Fiecare unitate are o singură condiție și baseline-ul este prima observație. Nu se amestecă specii/protocoale/seturi de date independente. Utilizatorul trebuie să confirme potrivirea biologică; aplicația nu poate verifica identitatea biologică prin simpla etichetă a unității.

Schimbare relativă: Δ% = 100 × (valoare − baseline) / baseline. Baseline zero sau lipsă -> nedefinit. Direcțiile operaționale ale perturbării: scădere firing/ATP, creștere ROS/α-sinucleină. Aceste sensuri nu sunt reguli universale. Implicit: prag 20%, toleranță diferență electrică 5 puncte procentuale, diferență biochimică 25 puncte procentuale. Pragurile sunt alese pentru exemplificare, **nu sunt validate**.

Prima trecere observată a pragului este interval-cenzurată între ultimele două observații disponibile în jurul trecerii. Nu se interpolează momentul biologic și neobservarea trecerii nu dovedește absența disfuncției. Pentru intervalele E=[e0,e1], B=[b0,b1], decalajul posibil E−B este [e0−b1,e1−b0]. Ordinea se declară numai dacă intervalele sunt strict separate; altfel este nedeterminată. Nu este un model cauzal.

Perechi exploratorii: în aceeași condiție, la același timp și baseline, două unități pot avea variații electrice apropiate și variații biochimice diferite, ori invers. Fiecare marker este comparat separat; rezultatul nu demonstrează mecanism, identitate funcțională, reziliență sau prognostic. Limita: 100 unități, 2.000 rânduri, 500 perechi exportate pe direcție, numărul total păstrat. Nu se raportează inferență statistică sau p-valori pentru perechi.

## Proveniență și reproducibilitate
Metadate obligatorii: sursă, specie, nivel biologic, protocol, origine declarată experimentală/sintetică. Export JSON cu parametri, rezultate, avertismente, versiune și hash SHA-256 al șirului CSV primit (nu neapărat hash al octeților originali înaintea decodării). Sursa nu este verificată automat. Exemplele cunoscute sunt respinse dacă sunt declarate experimentale. Nu există persistență sau telemetrie adăugată intenționat.

## Bibliotecă-pilot
Patru fișe bibliografice din surse verificate: Geibl et al. 2024 (DOI 10.1186/s13024-024-00756-2; date sursă 10.5281/zenodo.13837652), Zharikov et al. 2020 (PMC7486459), studiu rotenonă zebrafish 2022 (PMC10127151), studiu PINK1/TigarB (PMC4154126). Datele brute nu sunt incluse ori reconstituite. Următorul pas este inventarierea fișierelor sursă și clarificarea unităților biologice, licențelor, nivelului de potrivire și standardelor de import; dacă seturile sunt agregate ori măsurate pe celule distincte, nu se introduce un identificator artificial comun.

## Teste
Instalați și `httpx==0.28.1` pentru suitele HTTP, apoi:
```sh
python -m unittest discover -s tests -v
```
Testele acoperă motorul și răspunsurile HTTP, inclusiv fișierele statice. Sesiunea nu a dispus de un executabil Chromium funcțional, deci nu s-a putut valida vizual/interactiv interfața în browser; JavaScript a trecut verificarea sintactică. Testele sunt de software, nu validare biologică.

## Integrare viitoare
Păstrați ADMET și datele cercetării anterioare separate. Pilot local, apoi revizie de cod și test de securitate/resurse; ulterior branch de test și instanță Render separată, numai după aprobarea proprietarei și a costului recurent. Nu folosiți date clinice în această versiune. Extensii neimplementate: import NWB/ABF, validare pe înregistrări reale, proteomică cantitativă, demonstrarea statistică a originalității, monitorizare clinică și motor terapeutic.

## v0.2 — public experimental electrofiziology pilot

- The public experimental examples are excerpted from the study authors' MIT-licensed repository, not generated or simulated: Kovacheva et al. (2025), [article](https://doi.org/10.7554/eLife.104037), [associated Dryad dataset](https://doi.org/10.5061/dryad.76hdr7t6z), [repository](https://github.com/Roeper-Lab/Kovacheva_et_al_2025). The original Dryad archive requires authenticated download; the authors' independently published GitHub examples were accessible.
- Signal: original `in_vitro_contCC_example.mat`, `Trace_1_2_1_1`, 200,200 native samples at 20 kHz; public CSV retains first 100,000 samples (0–4.99995 s). MATLAB source units V converted to mV; time rounded to the source acquisition grid, not resampled. The condition and exact biological identity of this current-clamp example are not given at file level. The user must not infer that this particular example represents the late-lesion group.
- Spike trains: original `in_vivo_late_6OHDA_ISIs.txt`; the authors' import script documents that these are **cumulative time stamps (seconds)**, not intervals. Nine source columns transformed independently to CSV `unit_id,time_s`; blank/NaN padding removed, all actual measurements retained. No assumption of independence at animal level. Rate = (N−1)/(last − first spike); sample CV of ISI; burst criteria as operationalized in the article (start <80 ms, continue <160 ms), with terminal censoring explicitly reported. Voltage amplitude or waveform cannot be recovered from timestamps.
- `examples/experimental_manifest.json`: links pinned to author commit, original Git blob and SHA-256, curated CSV SHA-256, exact transformation, independent SciPy and NumPy cross-checks. The server attaches canonical source metadata only to exact matching curated CSV content (CRLF normalized); this is a provenance checksum check, **not independent biological validation**. Arbitrary user uploads retain declared provenance.
- At build, `generate_experimental.py` decompresses the checked-in text packs, verifies their SHA-256, and writes the two public CSVs. No third-party data fetch or SciPy dependency at runtime. To regenerate from original downloaded examples, use `python prepare_experimental.py /path/to/originals` (with NumPy/SciPy and original license). The sample data remain subject to the source's included MIT license; cite the authors and data DOI.
- Software checks: 25 tests, including exact counts and per-cell summary against independent reference; neither biochemical pairing nor molecular mechanisms, diagnostic utility or survival prediction have been experimentally validated. We intentionally do not join unmatched ROS/ATP/α-synuclein/proteomics measurements. Only research data, no patient records.
