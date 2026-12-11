# NALIA CRS — colectare automată demonstrativă și guvernanță
**DEMO local, fără recrutare, fără date reale.** Versiune CRS-0.1.1-demo / informare CRS-DEMO-INFO-0.1. Nu reprezintă un sistem de producție sau o certificare GDPR.

Notă de versiune: utilizați un director/bază demonstrativă nouă pentru CRS-0.1.1; nu combinați exporturile cu versiunea 0.1 anterioară.

## Flux
În GitHub Pages butonul de transmitere rămâne dezactivat; exportul JSON local rămâne disponibil. În serverul demonstrativ, participantul confirmă informarea, rezolvă cele 8 sarcini, introduce codul de acces DEMO și apasă „Trimite răspunsurile DEMO”. Confirmarea apare numai după răspunsul serverului. Cercetătorul introduce un token distinct în centralizator și apasă „Actualizează din server”. Punctajele sunt recalculate din fișierele validate. Nicio încărcare manuală a fiecărui JSON nu este necesară în acest flux local.

## Rulare tehnică pe Linux/macOS, din rădăcina depozitului
Necesită Python 3.10+; pentru Windows se adaptează setarea variabilelor și permisiunile. Comenzile sunt pentru testare locală, NU pentru deschiderea către internet.
```sh
umask 077
mkdir -p "$HOME/.nalia-demo"
chmod 700 "$HOME/.nalia-demo"
export NALIA_DEMO_DB="$HOME/.nalia-demo/crs.sqlite"
export NALIA_ADMIN_TOKEN="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
export NALIA_PARTICIPANT_TOKEN="$(python -c 'import secrets; print(secrets.token_urlsafe(32))')"
python server/crs-demo-server.py
```
Accesați http://127.0.0.1:8766/crs.html și http://127.0.0.1:8766/crs-analysis.html pe același calculator. Tokenurile sunt variabile de mediu distincte; nu le introduceți în cod, depozit, capturi sau fișiere publice. Serverul este limitat la 127.0.0.1, fără HTTPS, fără expunere în rețea, fără conturi individuale. Tokenul de cercetător nu este stocat persistent în browser. Închideți serverul la final. Ștergerea lotului din browser nu șterge baza; eliminați explicit baza demonstrativă numai după oprirea serverului, dacă nu mai este necesară. Nu publicați baza.

## Protecții implementate și limite
Validare strictă a schemei (inclusiv versiune, informare, confirmare DEMO, domenii, itemi, răspunsuri, timpi); câmpuri suplimentare respinse; roluri cu tokenuri distincte, verificarea originii și hostului, limită payload, interogări SQLite parametrizate, duplicate idempotente, conflicte în carantină, no-store, fără jurnal HTTP în aplicație, bază în afara depozitului, permisiuni locale restrictive pe POSIX. Nu se acceptă un payload etichetat ca cercetare reală, însă sistemul nu poate distinge răspunsuri reale de răspunsuri fictive: operatorul trebuie să limiteze testarea la date sintetice. Un cod de sesiune nu garantează anonimatul. Nu există garanții de securitate de producție (autentificare individuală, HTTPS, rate limiting, backup, audit, retenție automată, retragere, monitorizare, verificări independente).

## Activarea viitoare a colectării între dispozitive
GitHub Pages este static. Pentru transmiterea de pe telefoanele cursanților către un centralizator comun este necesar un serviciu backend separat, ales și aprobat instituțional, cu HTTPS, stocare privată și protecții de producție. Nu expuneți acest server DEMO prin tunel, reverse proxy, port forwarding sau modificarea interfeței de ascultare. Înainte de dezvoltarea și lansarea producției: aviz/acoperire etică prospectivă și acord coordonator, operator și temei GDPR, informare/consimțământ, recrutare fără presiune, autorizare instituțională și contracte cu furnizorul după caz, plan retenție/retragere, audit de securitate, acces pe roluri și chei de scor protejate. Nu există o activare de tip comutator a cercetării reale în cod. Documentele etice și datele participanților nu trebuie publicate în acest depozit.
