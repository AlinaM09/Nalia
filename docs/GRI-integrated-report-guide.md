# NALIA GRI — raport statistic integrat (DEMO)
**GRI-0.1.2-demo | 10 decembrie 2026 | propunere metodologică, fără recrutare autorizată**

## Utilizare
1. În centralizatorul GRI, validați fișierele demonstrative și descărcați CSV-ul pe itemi (18 coloane, 14 rânduri per sesiune). Nu folosiți fișierele pilot sau evaluările experților.
2. Într-un mediu R local, cu depozitul NALIA disponibil, instalați lme4 dacă lipsește. Executați din rădăcina depozitului:
   `Rscript scripts/gri-integrated-report.R NALIA_GRI_DEMO_long.csv raport_demo`
   sau adăugați `--cohort` numai dacă ajustarea după cohortă este prespecificată. Directorul de ieșire nu trebuie să existe.
3. Citiți README.txt, diagnosticele, stările de estimare și logul GLMM înainte de interpretare. Rapoartele sunt locale, nu se publică în GitHub. Datele DEMO nu reprezintă observații de cercetare.

## Fișiere
| Fișier | Conținut |
|---|---|
| README.txt | Versiune, MD5 al intrării, N, opțiunea de ajustare, status modele, limite |
| sessions.csv | Scoruri, Brier, diferență încredere–acuratețe, timpi mediani, zerouri și indicatori de expunere per sesiune |
| ancova.csv | H1 scor T1 și H2 Brier T1, cu estimare, HC3, IC 95%, p bilateral, diagnostice, status |
| glmm/ | H3 interacțiune braț × fază și diagnostice R/lme4, dacă estimabil |
| glmm-run.log | Mesaje de execuție, inclusiv erori |
| secondary_BH.csv | Familia H2/H3, p brut, q BH, mărimea familiei și status |
| timing_descriptive.csv | Mediană și Q1/Q3 pentru timpii mediani per persoană, durată și acțiuni de training, separat pe brațe |
| time_exploratory.csv | ANCOVA exploratorie log(mediană T1) ~ braț + log(mediană T0) + ordine (+ cohortă prespecificată), efect exponentiat și IC |
| calibration_descriptive.csv | Acuratețe observată per nivel de încredere, braț și fază, număr de răspunsuri; descriptiv, fără IC care presupun independența itemilor |
| sensitivity.csv | Diferența neajustată a schimbării și ANCOVA cu/fără cohortă, fără selectarea modelului după semnificație |
| session-info.txt | Versiuni R și mediul de analiză |

## Reguli statistice propuse
H1 rămâne endpointul primar, cu alfa bilateral 0,05. Familia secundară propusă cuprinde strict H2 (Brier ajustat) și H3 (interacțiune GLMM), q Benjamini–Hochberg la FDR 0,05. Dacă un model nu este estimabil, acesta rămâne în familie (n=2), fără p/q inventat; ajustarea celui disponibil utilizează n=2. IC-urile individuale de 95% nu sunt ajustate pentru multiplicitate. Timpul și sensibilitatea sunt exploratorii, nu intră în această familie. Orice extindere a familiei se prespecifică înainte de date. BH controlează FDR sub ipoteze standard de independență/dependență pozitivă; aceste ipoteze trebuie apreciate, nu presupuse demonstrate de demo.

Pentru analiza timpilor: unitatea este sesiunea. Se calculează mediana celor șapte timpi pozitivi în fiecare fază; timpii zero sunt contabilizați, nu substituiți. Faza fără timp pozitiv este lipsă doar pentru analiza timpului, nu pentru H1/H2/H3. Nicio tăiere automată a timpilor pozitivi; eventualele întreruperi reale trebuie gestionate conform protocolului aprobat. Raportul exponentiat exprimă raportul ajustat al mediilor geometrice ale medianelor individuale, nu diferența de viteză la nivel de item. Durata de training zero este păstrată. Corelațiile între itemi împiedică inferența naivă pe rânduri independente.

Scriptul refolosește validatorul strict al GLMM; GLMM este recalculat pe același fișier, nu importat ca valoare p izolată. Eșecurile modelelor sunt semnalate, nu înlocuite prin rezultate convenabile. MD5 este un identificator de trasabilitate, nu o garanție de securitate. Nu există inferență ITT fără logul recrutării și al abandonurilor, ajustare pentru clustering, imputare sau validare empirică. Nu există încă analiză formală a moderării armă × cohortă. Opțiunea de cohortă, familia BH, regulile timpilor și planul de sensibilitate necesită aprobarea coordonatorului înainte de colectarea reală.

## Teste
Workflow-ul GRI GLMM verifică pe sesiuni sintetice validarea, regresiile, BH față de p.adjust, HC3 față de formula matriceală, numărul de sesiuni și timpii zero, numărătoarea itemilor în calibrare și respingerea fișierelor invalide. Un test automat trecut nu validează științific instrumentul.
