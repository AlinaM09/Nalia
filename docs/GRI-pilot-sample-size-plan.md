# NALIA GRI — protocol de pilotare și dimensionarea loturilor
**Versiune 0.1 | 10 decembrie 2026 | propunere pentru coordonator**
Acest document nu autorizează recrutarea. Toate valorile numerice de mai jos sunt scenarii de planificare, nu rezultate obținute de la participanți. Instrumentul public GRI-0.1.3-demo conține chei accesibile și nu este un sistem de colectare a datelor reale.

## 1. Succesiunea etapelor și criterii de progresie
| Etapă | Obiectiv | Lot propus | Decizie |
|---|---|---|---|
| Revizuire independentă | Relevanță, claritate, corectitudine, distractori, traducere, comparabilitate conceptuală | Minimum 6 experți, conform auditului | Revizuiți orice eroare sau ambiguitate; nu decideți numai pe baza CVI. |
| Interviuri cognitive | Comprehensiune și procese de răspuns | 5–8 persoane per categorie vizată, în runde iterative | Documentați problemele și revizuiți înainte de pilot. |
| Pilot de fezabilitate | Dificultate, distribuția opțiunilor, timpi, abandon, variabilitatea scorului | Propunere 30–40 persoane/formă, 60–80 în total | Estimări descriptive; nu declarați echivalență sau eficacitate. |
| Studiu de comparabilitate A/B (dacă se urmărește echivalența formală) | IC 90% pentru diferența A–B în marja prespecificată | Calcul separat, vezi secțiunea 3 | TOST la alfa 0,05, cu marja aprobată înainte de date. |
| Studiu randomizat comparativ | Efectul pachetului interactiv asupra scorului T1 | Calcul separat, vezi secțiunea 4 | Estimare ajustată, IC 95%, raportare a abandonurilor. |

Etapele nu trebuie confundate și persoanele expuse la bancă în interviurile cognitive/pilot nu sunt reutilizate în studiul confirmator. O versiune revizuită a itemilor necesită un nou identificator de versiune. Înainte de orice colectare reală: aprobare coordonator, determinarea acoperirii etice, consimțământ, implementare controlată, protejarea cheilor și procedura de stocare.

## 2. Pilot de fezabilitate
Populația se definește înainte de recrutare. Dacă accesul real este limitat la persoane în formare medicală (G2), obiectivul primar și concluziile se limitează la G2; nu se fac afirmații despre G1/G3. Dacă toate cele trei cohorte sunt incluse, alocarea și raportarea pe cohorte se prespecifică; pilotul de 60–80 nu este dimensionat pentru comparații între cohorte.
Pentru diagnostic T0: randomizare 1:1 A/B, fără intervenție înainte de răspunsuri, aceleași condiții, limbă și instrucțiuni. Se poate organiza o etapă separată de fezabilitate pre/post pentru a estima corelația T0–T1 și variația reziduală; acestea nu se deduc din pilotul cu o singură formă. Modulul demonstrativ distinct `gri-pilot.html` implementează acum o singură formă alocată aleator, cu șapte răspunsuri și fără intervenție sau feedback; `gri-pilot-analysis.html` acceptă exclusiv exporturi JSON ale acestui protocol și produce patru CSV-uri descriptive. Nu constituie implementare aprobată pentru cercetare reală. Nu estimează abandonurile din exporturile complete. Analiza TOST demonstrativă este disponibilă separat în centralizatorul pilot, cu confirmarea explicită a marjei.
La n=30–40 per formă, IC Wilson 95% în jurul unei proporții de 0,5 are semilățimea aproximativ 0,17–0,15. Lotul oferă informație preliminară, nu precizie suficientă pentru decizii ferme despre itemi. Raportați n, IC, distribuții, item–rest, KR-20 exploratoriu, plafon/podea, proporția abandonurilor și fezabilitatea. Praguri de semnalare: p<0,30 sau >0,90, item–rest <0,20, distractor selectat de <5%; nu eliminați automat itemi. Nu tratați cele șapte răspunsuri per persoană ca șapte observații independente.

## 3. Comparabilitatea formală A/B (design paralel, fără intervenție)
Estimand: diferența mediilor scorului total A minus B, 0–7 puncte. Marjă simetrică m propusă ±0,5 puncte, de justificat în raport cu consecințele măsurării și de aprobat înainte de studiu. Alternativa ±0,75 este doar analiză de sensibilitate, nu o marjă adoptată. Două teste unilaterale la alfa 0,05: echivalența este susținută dacă întregul IC 90% se află între -m și +m. Un rezultat nesemnificativ al testului diferenței nu este dovadă de echivalență.
Planificare normală aproximativă: n = ceil[2*sigma^2*(z(0,95)+z((1+power)/2))^2/m^2] per formă, presupunând diferența adevărată zero, SD comună, observații independente, alocare egală, putere 80%. Aproximația folosește varianță cunoscută; un calcul exact TOST cu varianță estimată și simulare pentru scoruri discrete va fi necesar înainte de înghețarea protocolului. O diferență adevărată nenulă reduce puterea.
| SD scor | Marjă | n analizabil/formă | N total planificat (10% pierderi) |
|---:|---:|---:|---:|
| 1,0 | 0,50 | 69 | 154 |
| 1,0 | 0,75 | 31 | 70 |
| 1,5 | 0,50 | 155 | 346 |
| 1,5 | 0,75 | 69 | 154 |
| 2,0 | 0,50 | 275 | 612 |
| 2,0 | 0,75 | 122 | 272 |
Nu relaxați marja numai pentru a reduce lotul. Dacă resursele sunt insuficiente, limitați afirmația la comparabilitate descriptivă și utilizați alocare contrabalansată în studiul intervențional.

## 4. Studiul comparativ randomizat (text versus interactiv)
Scor T1 (0–7) ca endpoint primar, model ANCOVA cu braț, T0, ordine AB/BA și covariate prespecificate; cohortă numai dacă există mai multe categorii și designul permite. Estimand: diferența medie ajustată interactiv minus text. Ipoteze de planificare: SD T1 = 1,5, alfa bilateral 0,05, putere 80%, alocare 1:1, fără clustering și fără interacțiuni primare.
Formula aproximativă n = ceil[2*sigma^2*(1-rho^2)*(z(1-alpha/2)+z(power))^2/Delta^2] per braț. Delta este diferența minimă relevantă pentru obiectivul educațional, nu un prag clinic; rho este corelația T0–T1, nu o proprietate cunoscută a GRI. N recrutare = 2*ceil(n/0,90).
| Delta (puncte) | rho=0: n/braț; N recrutare | rho=0,5 | rho=0,7 |
|---:|---:|---:|---:|
| 0,50 | 142; 316 | 106; 236 | 73; 164 |
| 0,75 | 63; 140 | 48; 108 | 33; 74 |
| 1,00 | 36; 80 | 27; 60 | 19; 44 |

Scenariu orientativ: Delta 0,75, SD 1,5, rho 0,5, 80% putere: 48 analizabili/braț, 96 total; 54 de recrutat/braț, 108 total. La 90% putere: 64/braț, 128 analizabili; 144 de recrutat. Scenariul conservator rho=0 la 80%: 140 de recrutat. Nu fixați N=108 sau 140 fără justificarea diferenței minime și reevaluare pe baza pilotului; la plafon puterea poate fi mai mică. Pentru eșantion mic, aproximația normală ignoră gradele de libertate și incertitudinea covariatelor; confirmați cu simulare sau calcul adecvat înainte de recrutare. 10% pierderi este o ipoteză, nu o rată observată.

## 5. Alocare și guvernanță
Într-o versiune de cercetare aprobată, recomandare pentru coordonator: alocare individuală 1:1 pe braț și ordine AB/BA, cu randomizare centrală și secvență ascunsă până după T0; blocuri cu mărimi variabile și stratificare după cohortă numai dacă este fezabil. Mențineți o evidență aprobată separată pentru invitați, consimțământ, alocare, abandon și motive, fără identificatori în exportul GRI. Nu schimbați randomizarea demo fără versiune nouă. Dacă se randomizează clase/centre în loc de persoane, recalculează lotul pentru design cluster și numărul de clustere; nu folosiți formula individuală ca atare. Dacă se administrează în aceleași clase, controlați contaminarea și luați în calcul dependența intracluster. Stabiliți fereastra de expunere, limbă, mediu, întreruperi, planul pentru date lipsă și analiza după alocarea inițială.

## 6. Referințe metodologice și reproducibilitate
- Borm GF, Fransen J, Lemmens WAJG (2007). A simple sample size formula for analysis of covariance in randomized clinical trials. J Clin Epidemiol 60:1234–1238. https://pubmed.ncbi.nlm.nih.gov/17998077/
- Lakens D, Scheel AM, Isager PM (2018). Equivalence Testing for Psychological Research: A Tutorial. https://doi.org/10.1177/2515245918770963
- Shieh G (2016). Exact Power and Sample Size Calculations for the Two One-Sided Tests of Equivalence. https://doi.org/10.1371/journal.pone.0162093
- Script independent, fără date de participanți: scripts/gri-sample-size.py.

## 7. Implementarea statistică demonstrativă
- Planificare: `gri-sample-size.html` și `gri-statistics.js`; ANCOVA și TOST prin aproximațiile din secțiunile 3–4, cu export CSV al ipotezelor și rezultatelor. Nu este calcul exact de putere.
- Analiza pilotului: Welch TOST pe scoruri totale independente A/B, diferență A–B, SE, grade de libertate Welch–Satterthwaite, IC 90% și IC 95% pe distribuția t, două p unilaterale și max(p1,p2). Alfa 0,05; criteriul numeric este p1<0,05 și p2<0,05 (echivalent cu IC 90% strict interior marjei, în precizia numerică). Minimum două sesiuni valide per formă și SE pozitiv; două varianțe zero produc rezultat nedefinit. n mic, discreția scorurilor, dependența între persoane și selecția exporturilor complete limitează inferența. Confirmarea din interfață nu demonstrează prespecificarea marjei; aceasta trebuie documentată separat înainte de examinarea datelor. Rezultatele DEMO nu validează formularele.
- Testele automate compară IC 90% și p unilaterale cu valori independente din scipy.stats.t (patru scenarii sintetice: echivalență, neechivalență, putere insuficientă și o varianță zero). Nu constituie verificare exhaustivă a domeniului numeric sau validare empirică.
