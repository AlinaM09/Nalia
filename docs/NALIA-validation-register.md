# NALIA — Registru central de validare și porți de acceptare

Data auditului: 12 decembrie 2026. Registru de dovezi, nu certificat de validare clinică. Rezultatele se aplică versiunilor și condițiilor testate; modificările ulterioare necesită reverificare.

| Domeniu | Stadiu verificat | Dovadă | Condiție de închidere |
|---|---|---|---|
| Research Data Studio | PASS pe seturile sintetice de referință; 106/106 comparații numerice pentru 9 metode; eroare absolută maximă locală 4.440892098500626e-15 | [CI](https://github.com/AlinaM09/Nalia/actions/runs/48975928787), [test](../tests/nalia-rds-reference.py) | Regresii la actualizări; nu extrapolați la toate distribuțiile sau toate instrumentele statistice |
| SUS | Implementat; scorare și export local testate în Chromium/WebKit, identitate sursă/publicare verificată | [Modul](../nalia-sus.html), [CI](https://github.com/AlinaM09/Nalia/actions/runs/48976254144) | Revizie lingvistică, pilotare și răspunsuri reale după aprobare; scor SUS nu măsoară eficacitatea medicală |
| Accesibilitate | 9 pagini inițiale, 0 încălcări automate detectate; 42 verificări manuale semnalate (39 contrast, 3 ARIA) | [CI](https://github.com/AlinaM09/Nalia/actions/runs/48976254144) | Verificare manuală, tastatură, cititor de ecran și stări dinamice; auditul nu certifică WCAG 2.2 AA |
| Securitate — staging sintetic | PASS separare roluri, control acces, protecția baremelor, snapshot, expirare, backup/restore 8 tabele și privilegii | [CI](https://github.com/AlinaM09/Nalia/actions/runs/48975357608) | Audit complet al mediului de producție, configurare, dependențe, confidențialitate și autorizare instituțională; nu reprezintă test de penetrare sau certificare ASVS |
| Psihometrie | PASS flux sintetic, bootstrap/CVI și teste EFA/CFA pe eșantioane sintetice distincte; patru specialități | [CI](https://github.com/AlinaM09/Nalia/actions/runs/48975357608) | Date reale, plan analitic prestabilit, eșantion adecvat, examinarea rezultatelor și interpretare; EFA/CFA doar dacă justificată de structura instrumentului și dimensiunea eșantionului |
| Farmacoinformatică — NMPI v0.2 | Holdout intern: MAO-B n=688, MAE 0.82828, R² 0.25311; BBB n=322, AUC 0.869049, Brier 0.119812; AMES n=957, AUC 0.831064, Brier 0.167499 | [Rezultate interne](../data/nalia-nmpi-results-v0.2.json), [rulare](https://github.com/AlinaM09/Nalia/actions/runs/48811400146) | Nu sunt rezultate externe. Evaluare independentă pe endpoint, proveniență și suprapunere la nivel de compus/studiu |
| Farmacoinformatică — transfer BBB | B3DB snapshot fixat; model înghețat, fără refit; prima rulare a eșuat la canonicalizarea tautomerilor; corecție publicată, rezultat nou neconfirmat la redactare | [Rulare inițială](https://github.com/AlinaM09/Nalia/actions/runs/48976614372), [script](../server/nalia_bbb_transfer.py) | Raport final, verificarea independenței studiilor și endpointurilor; B3DB este o colecție istorică, eliminarea suprapunerii structurale nu garantează independența |
| Atlas medical | Registrul actualizat pentru 28 fișe și 34 resurse vizuale; criterii de evaluare și audit editorial prioritar | [Protocol](NALIA-medical-atlas-independent-review.md) | Evaluări clinice independente pe versiune, remedierea și reverificarea erorilor, fără scoruri precompletate |
| Validare educațională empirică | Neefectuată | Protocoale și fluxuri de cercetare | Aprobări, recrutare adecvată, consimțământ, pre/post sau design prestabilit; evaluarea de către specialiști nu înlocuiește rezultatele cursanților |

## Porți de lansare
1. Păstrați mediul demonstrativ exclusiv sintetic până la autorizarea colectării reale; nu încărcați date personale sau medicale în repository-ul public.
2. Înghețați versiunea fiecărui instrument, baremul, planul analitic și criteriile de acceptare înainte de recrutare.
3. Evaluați independent conținutul și corectați erorile critice. Documentați conflictele de interese.
4. Confirmați aprobările etice și instituționale aplicabile, gestionarea datelor și configurația de producție. Nu publicați bareme, chei sau date identificabile.
5. Separați rezultatele de validare tehnică, clinică, educațională, psihometrică și farmacoinformatică. Nu transformați un PASS sintetic într-o concluzie de eficacitate.
6. Păstrați artefactele de reproducibilitate autorizate, versiunile surselor și rapoartele agregate; nu redistribuiți datele/modelul BBB înainte de clarificarea licenței.

## Referințe metodologice
- SUS: Brooke, J. (1996), SUS: a quick and dirty usability scale.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/).
- B3DB: Meng et al., Scientific Data (2021), DOI [10.1038/s41597-021-01069-5](https://doi.org/10.1038/s41597-021-01069-5).
