# NALIA — Audit documentar al modulului Epigenetică

Data: 10 decembrie 2026. Statut: evaluare documentară internă a conținutului educațional, nu validare independentă de experți sau validare clinică.

## Obiect și trasabilitate
- Implementarea celor patru ilustrații: commit 63caf8a7d0db33033c62a421b5671117aeb2bfaf.
- Testul de regresie: commit 0a401c23a16b088ee425b9d088869c549db560b4.
- [Execuția GitHub Actions nr. 27](https://github.com/AlinaM09/Nalia/actions/runs/48541051420): succes în Chromium și WebKit mobil emulat, atât pe copia locală, cât și pe GitHub Pages. Testul verifică patru SVG-uri distincte și vizibile, legendele, schimbarea selectorului și revenirea la prima opțiune.
- Codul consultat: index.html, blob c98c017caac0724db524186015d09282f050cf12; funcția rnEpiMolecular.

## Audit mecanistic
| Reprezentare | Interpretare susținută | Limită grafică / interpretativă |
|---|---|---|
| Cromatină deschisă | Accesibilitatea ADN-ului poate facilita legarea factorilor de transcripție. | Accesibilitatea nu este echivalentă cu transcripția efectivă. |
| Metilarea promotorului | DNMT catalizează metilarea carbonului 5 al citozinei; efectele reglatoare depind de locus și de tipul celular. | Simbolurile CH₃ sunt conceptuale; nu reprezintă o structură chimică atomistică, o secvență CpG măsurată sau harta locusului SNCA. |
| Cromatină compactă | Organizarea nucleozomilor și interacțiunile asociate pot restricționa accesul ADN-ului. | Nu implică o fibră rigidă universală sau reprimare absolută. |
| Acetilarea histonelor | HAT/KAT acetilează lizinele histonelor; accesibilitatea crescută este frecvent asociată cu această modificare. | Nu garantează activarea transcripției; desenul nu identifică o lizină sau o modificare specifică. |

## Separarea dovezilor
1. Parkinson: Jowaed et al. (2010) au raportat reglarea expresiei SNCA prin metilarea intronului 1. Acesta nu trebuie confundat cu orice promotor generic. Alte studii au raportat rezultate diferite; diferențele de regiune cerebrală, tip celular și metodă împiedică generalizarea directă.
2. Reproducerea asistată: studiile la om analizează posibile diferențe de metilare asociate ART, cu dovezi eterogene și limitări privind persistența și semnificația funcțională.
3. Intersecția FIV–Parkinson: sursele consultate nu demonstrează că FIV cauzează boala Parkinson, nu estimează riscul individual de Parkinson după FIV și nu permit transpunerea modificărilor epigenetice în probabilități de transmitere a variantelor genetice.

## Referințe consultate
- Klokkaris A, Migdalska-Richards A. An Overview of Epigenetic Changes in the Parkinson’s Disease Brain. IJMS (2024);25:6168. https://doi.org/10.3390/ijms25116168
- Jowaed A et al. Methylation regulates alpha-synuclein expression and is decreased in Parkinson's disease patients' brains. J Neurosci (2010). https://pubmed.ncbi.nlm.nih.gov/20445061/
- Hypomethylation of intron1 of α-synuclein gene does not correlate with Parkinson’s disease. https://pmc.ncbi.nlm.nih.gov/articles/PMC5297217/
- DNA methylation profiles after ART during human lifespan: a systematic review and meta-analysis. Human Reproduction Update (2022). https://pubmed.ncbi.nlm.nih.gov/35259267/
- Assisted reproductive technologies are associated with limited epigenetic variation at birth that largely resolves by adulthood. Nature Communications (2019). https://doi.org/10.1038/s41467-019-11929-9

## Condiții pentru validare independentă
Evaluarea de către un specialist în genetică moleculară/epigenetică și un specialist în embriologie; verificarea separată a fiecărei reprezentări, a terminologiei și a relației text–imagine; documentarea observațiilor, corecțiilor și versiunii acceptate. Testarea browserului nu substituie aceste etape. Ilustrațiile sunt vectoriale conceptuale, nu micrografii sau modele structurale experimentale.
