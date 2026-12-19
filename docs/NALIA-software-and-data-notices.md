# NALIA — componente software și surse de date
Document public de referință, 19.12.2026. Nu este o licență pentru codul original NALIA ori pentru conținutul biomedical. Licențele componentelor terțe se aplică în mod individual; versiunile de mai jos provin din declarațiile de dependențe ale sursei, nu din inventarul verificat al tuturor instanțelor live.

| Componentă | Versiune declarată | Sursa și termenii upstream |
|---|---|---|
| RDKit (module computaționale) | 2025.3.5 | [BSD-3-Clause / text upstream](https://github.com/rdkit/rdkit/blob/master/license.txt) |
| RDKit.js (browser) | 2025.3.4-1.0.0 | [Proiect și licență upstream](https://github.com/rdkit/rdkit-js) |
| NumPy | 2.2.6 | [BSD-3-Clause / text upstream](https://github.com/numpy/numpy/blob/main/LICENSE.txt) |
| SciPy | 1.15.3 | [BSD-3-Clause / text upstream](https://github.com/scipy/scipy/blob/main/LICENSE.txt) |
| scikit-learn | 1.6.1 (analiză locală); 1.5.2 (centralizator candidat) | [BSD-3-Clause / text upstream](https://github.com/scikit-learn/scikit-learn/blob/main/COPYING) |
| psycopg[binary] | >=3.2, <4 (colector/centralizator) | [LGPL-3.0 / text upstream](https://github.com/psycopg/psycopg/blob/master/LICENSE.txt); componente native auditate separat |
| gunicorn | 23.0.0 (colector/centralizator) | [MIT / text upstream](https://github.com/benoitc/gunicorn/blob/master/LICENSE) |
| Flask | >=3.1, <4 (centralizator candidat) | [Licență upstream](https://github.com/pallets/flask/blob/main/LICENSE.txt) |
| PyOTP | 2.9.0 | [Proiect și licență upstream](https://github.com/pyauth/pyotp) |
| factor_analyzer | 0.5.1 | [Proiect și licență upstream](https://github.com/EducationalTestingService/factor_analyzer) |
| CPython, Debian și R (unde sunt utilizate) | conform imaginii efective | [CPython](https://docs.python.org/3/license.html), [Debian](https://www.debian.org/legal/licenses/), [R](https://www.r-project.org/Licenses/) |

## Proveniență și utilizare a datelor
- ChEMBL: [sursă și termeni](https://www.ebi.ac.uk/chembl/); referințele și transformările specifice setului trebuie păstrate.
- TDC BBB Martins și AMES Xu: [catalog](https://tdcommons.ai/single_pred_tasks/adme/); redistribuirea seturilor, a derivatelor și a ponderilor neautorizate rămâne exclusă până la verificarea termenilor aplicabili.
- PubChem: [surse individuale](https://pubchem.ncbi.nlm.nih.gov/sources/); RCSB PDB: [politica de utilizare](https://www.rcsb.org/pages/usage-policy); UniProt: [licență](https://www.uniprot.org/help/license). Se verifică termenii specifici fiecărei înregistrări și atribuirea.
- Seturile de date și materialele de terți nu devin licențiate pentru redistribuire prin simpla citare ori integrare într-un model. Nu se acordă o licență generală asupra lor.
- Referințele de mai sus nu înlocuiesc textele obligatorii de licență și inventarul exact al componentelor incluse într-un artefact distribuit. Auditul include dependențe tranzitive, biblioteci native, imagini de bază, pachete R și acțiuni CI.

Pentru sesizări de proveniență sau drepturi: dumalina21@gmail.com.
