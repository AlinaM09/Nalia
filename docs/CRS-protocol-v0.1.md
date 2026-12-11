# NALIA Clinical Reasoning Simulation — CRS-0.1.2-demo
**Propunere de protocol; prototip demonstrativ; nu este o autorizare de recrutare.**

## Scop și diferențiere
CRS evaluează descriptiv raționamentul profesional aplicat în scenarii fictive, adaptate curriculumului asistenților medicali de farmacie (Pharma) și al asistenților medicali generaliști (Embryo). Nu este GRI, nu măsoară preferințe reproductive (DCE) și nu estimează riscul individual de Parkinson sau succesul FIV. Nu este test de competență clinică validat.

## Revizie 0.1.1 (11 decembrie 2026)
Itemul C1a a fost reproiectat pentru documentarea și transmiterea fidelă a informației către echipa medicală, nu pentru calculul sau interpretarea probabilităților genetice evaluate de GRI. C1b păstrează orientarea profesională. Cheia și numărul sarcinilor rămân neschimbate; versiunile CRS-0.1 și CRS-0.1.1 nu sunt interschimbabile și exporturile nu trebuie reunite. Validarea de conținut rămâne necesară.

## Administrare
Fiecare participant demonstrativ alege un singur traseu, parcurge trei cazuri specifice și un caz comun, cu două sarcini/caz (opt total). Durata orientativă este 10–15 minute, de verificat prin testare de utilizabilitate. Nu există pre/post, randomizare a intervenției sau comparabilitate automată între trasee. Încrederea în fiecare răspuns (0–100, trepte 10) și timpul browserului sunt înregistrate. Nu se afișează feedback înainte de final; cheia este accesibilă în codul public, motiv pentru care este necesară o versiune controlată pentru cercetare reală. Nu se solicită nume, date genetice, tratamente personale, dosare clinice sau decizii reproductive reale.

| Caz | Traseu | Obiectiv |
|---|---|---|
| P1 | Pharma | Mecanisme medicamentoase Parkinson |
| P2 | Pharma | Farmacovigilență și siguranță |
| P3 | Pharma | Medicația protocolului FIV și păstrarea produselor |
| E1 | Embryo | Interpretarea AMH/AFC și limite |
| E2 | Embryo | Prezervarea fertilității și siguranța criostocării |
| E3 | Embryo | Etape embrionare și recunoașterea semnelor de alarmă |
| C1 | Comun | Documentare neutră și comunicare profesională |

## Analiză descriptivă
Export JSON distinct: version, id, track, records (item, domain, answer, confidence_pct, response_ms). Centralizatorul CRS validează structura, recalculează corectitudinea din bancă, deduplică exporturi identice și exclude ID-uri conflictuale. Exportă CSV pe itemi, sesiuni și diagnostice pe item/traseu. Scor 0–8 (total), 0–6 (specific), 0–2 (comun), Brier 0–1, încredere medie și timpi per item. Nu se compară direct scorurile specifice între specializări; cei doi itemi comuni nu constituie o scală validată. Nicio afirmație cauzală despre eficacitate, fără design comparativ și măsurători adecvate. Analizele GRI nu se aplică automat CRS. Un studiu exploratoriu cu 20–30 cursanți adulți/specializare este doar o opțiune de fezabilitate, nu o dimensiune justificată pentru inferență confirmatorie.

## Guvernanță
Revizuirea clinică și curriculară de către farmacist, neurolog, specialist în reproducere asistată/embriolog și cadru AMG este necesară; verificați claritatea și dificultatea prin testări cognitive după aprobările aplicabile. Nu utilizați scheme fictive pentru prescriere, titrare sau substituție. Condițiile de conservare a medicamentelor se verifică în RCP-ul prezentării exacte; nu se atribuie universal o temperatură tuturor produselor FIV. Crioconservarea ovocitelor nu reface rezerva ovariană. Rolurile profesionale din cazuri sunt limitate la recunoaștere, raportare, informare și escaladare, nu la decizii terapeutice sau manipulări neautorizate. Pentru cursanții proprii, participarea trebuie să fie voluntară și separată de notare. Avizul existent nu se presupune aplicabil, iar aprobarea coordonatorului, acoperirea etică, consimțământul și planul datelor trebuie clarificate înaintea colectării reale.

## Surse pentru revizuirea conținutului
- NICE NG71: https://www.nice.org.uk/guidance/ng71/chapter/Recommendations
- ESHRE ovarian stimulation 2025: https://www.eshre.eu/osguideline
- EMA Cetrotide: https://www.ema.europa.eu/en/medicines/human/EPAR/cetrotide
- ASRM ovarian reserve: https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/
- ESHRE IVF laboratory good practice: https://academic.oup.com/humrep/article/41/8/1245/8725314
- RCOG OHSS: https://www.rcog.org.uk/for-the-public/browse-our-patient-information/ovarian-hyperstimulation-syndrome/
- GeneReviews monogenic Parkinson: https://www.ncbi.nlm.nih.gov/books/NBK1223/
- ASRM PGT-M: https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/

## Stadiu
Interfața inițială folosește fișe clinice structurate, nu încă ilustrații microscopice originale, simulări grafice sau prescripții cu doze. Nu se pretinde validitate empirică. Browser regression tests verifică ambele trasee, răspunsurile obligatorii, exporturile, scorarea, protocoalele incompatibile și dublurile.
