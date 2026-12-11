# NALIA BFKT — demonstrator BFKT-0.2-demo (11 decembrie 2026)

## Construct și design
Instrument pentru asistenți medicali BFKT: raționament profesional aplicat și interpretarea informațiilor biomedicale interdisciplinare, complementar AMF (raționament farmacologic) și distinct de DCE (preferințe între atribute). Ipoteza comună propusă: expunerea educațională integrativă poate îmbunătăți raționamentul profesional în contextul Parkinson–infertilitate–FIV/ICSI. Formularea finală a ipotezei și a contrastului experimental se stabilește în protocol; instrumentul nu testează etiologia comună a afecțiunilor.
 
| Domeniu | Itemi | Construct |
|---|---|---|
| Biomecanica mersului | 01–04 | Faze, variabilitate, încărcare bilaterală, control locomotor |
| Mobilitate și recuperare | 05–06 | Context medicamentos, facilitare externă |
| Siguranță reproductivă | 07–08 | Recunoașterea semnalelor de alarmă și adaptarea efortului în limitele responsabilității profesionale |
| Integrare interdisciplinară | 09–10 | Contextualizare longitudinală și contribuție funcțională |

## Proveniență și procesare
BFKT01, BFKT02 și BFKT03: date măsurate extrase din copia publică GitHub [ParkinsonCare-AI](https://github.com/Bhargavprasad-data/ParkinsonCare-AI), directorul gait-in-parkinsons-disease-1.0.0/gait-in-parkinsons-disease-1.0.0/. Sursa primară declarată: Hausdorff J. Gait in Parkinson's Disease, v1.0.0, PhysioNet, 2008, DOI [10.13026/C24H3N](https://doi.org/10.13026/C24H3N), [ODC Attribution 1.0](https://opendatacommons.org/licenses/by/1-0/). Citare PhysioNet: Pollard et al. (2026), PhysioNet as a global platform for biomedical research, Nature Health, DOI 10.1038/s44360-026-00096-z.

- BFKT01: GaCo01_01.txt, blob Git f9005d04f0d2a2d56a4cf3adef70882d50e04f8d; coloanele 18 și 19 (indexare de la 1), timp în coloana 1; interval [12,19) s, 700 eșantioane, frecvență nominală 100 Hz.
- BFKT02: GaCo01_01.txt și GaPt04_01.txt, al doilea blob a89fe604020065330fdc70e00904cc1ebb2b849c. În [12,30) s, primele opt durate consecutive dintre trecerile ascendente ale forței totale stângi de la <=20 N la >20 N. Durate 1,1699–1,3199 s; verificare interval 0,5–2,5 s. CV descriptiv al celor opt cicluri (SD eșantion / medie ×100): 1,6890% și 3,7479%. Secvențe selectate exploratoriu pentru contrast didactic, nu comparație inferențială între grupuri.
- BFKT03: GaPt03_01.txt, blob Git 77e2028783dc47a31928759f74ee365d2be0bfe6; aceeași extracție bilaterală ca BFKT01. Pragul de 20 N este reper operațional vizual, nu criteriu diagnostic; trecerile scurte de prag pot apărea în semnalul brut. Nu se calculează aici durate validate clinic.
- BFKT01/03: originea timpului afișat este 12 s; valorile de forță sunt nemodificate, fără netezire sau resampling, tabelul include toate eșantioanele. Masa corporală nu este utilizată pentru normalizare; nu se compară amplitudinile între persoane.
- BFKT04/05/09: date sintetice, deterministe, asociate cazurilor ipotetice (viteză, TUG, evoluție longitudinală). Nu reprezintă observații clinice, rezultate experimentale sau dovezi ale unor efecte terapeutice/reproductive.

Verificări efectuate la extracție: 1800 rânduri/fișier în [12,30) s, 19 câmpuri numerice finite, forțe totale nenegative, pas temporal 0,01 s cu toleranță 0,0002 s; câte 700 rânduri în [12,19) s; opt cicluri valide conform criteriului demonstrativ pentru fiecare secvență. Identitatea byte-for-byte cu sursa primară NU a fost verificată prin SHA256 oficial (descărcarea directă indisponibilă). Bloburile Git documentează copia folosită. Confirmarea cu fișierele originale, verificarea individuală a evenimentelor și aprobarea experților sunt condiții pentru înghețarea formei experimentale.

## Fundamentare
- Osborne et al. (2022). Physical Therapist Management of Parkinson Disease: A Clinical Practice Guideline From the American Physical Therapy Association. https://doi.org/10.1093/ptj/pzab302 — cueing, mers, mobilitate, intervenție individualizată.
- PhysioNet, metodologia de înregistrare și referințe primare: https://physionet.org/content/gaitpdb/1.0.0/ .
- RCOG, Ovarian Hyperstimulation Syndrome: https://www.rcog.org.uk/for-the-public/browse-our-patient-information/ovarian-hyperstimulation-syndrome/ — dispnee, oligurie și distensie ca semnale de alarmă, evitarea efortului solicitant în contextul relevant; recomandările echipei curante primează.
- ASRM (2023), Prevention of moderate and severe ovarian hyperstimulation syndrome: https://www.asrm.org/practice-guidance/practice-committee-documents/prevention-of-moderate-and-severe-ovarian-hyperstimulation-syndrome-a-guideline-2023 .

## Administrare și analiză propusă
10 răspunsuri unice obligatorii; 4 alternative/item; încredere opțională 0/25/50/75/100; timp cumulat de afișare pe item, incluzând eventuale întreruperi (nu timp cognitiv pur); navigare înapoi. Export local JSON/CSV cu instrument, mode, stimulus_set, session_id, item_id, response, confidence_pct, response_ms. Fără identificatori personali solicitați, scor afișat sau transmitere automată. Versiunea stimulilor este BFKT-mixed-0.2. Baremul se gestionează separat, restricționat. Propunere: scor brut 0–10 (1 punct/item corect); încrederea și timpul sunt variabile secundare; fără prag de competență sau subscoruri validate. Evaluare independentă a relevanței, clarității, plauzibilității distractorilor și exactității stimulilor, apoi pilotare (dificultate, discriminare, distribuția opțiunilor, fidelitate exploratorie, efecte plafon/podea). Scorurile domeniilor cu 2–4 itemi au caracter descriptiv. Nu se administrează forma publică drept pre/post-test confirmatoriu; pentru comparația experimentală se folosesc forme nepublice, echivalate, aprobate și versionate. Nu se colectează date reale ale participanților în această versiune demonstrativă.
