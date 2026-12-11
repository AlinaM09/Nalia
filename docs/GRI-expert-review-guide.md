# NALIA GRI — ghidul modulului de evaluare independentă
Versiune evaluată: GRI-0.1.2-demo. Exclusiv demonstrație tehnică, cu coduri fictive. Pagina conține cheia itemilor; nu se trimite participanților. Nicio aprobare sau validare empirică nu este implicită.

## Flux demonstrativ
1. Deschideți https://alinam09.github.io/Nalia/gri-expert-review.html .
2. Introduceți un cod fictiv unic DEMO- urmat de 1–16 caractere alfanumerice.
3. Evaluați fiecare dintre cei 14 itemi pe cele cinci criterii (70 ratinguri), plus cele șapte perechi A/B (7 ratinguri). Nu completați cu date personale, clinice sau genetice.
4. Exportați JSON local. Formularul solicită toate ratingurile; observațiile sunt opționale. O evaluare incompletă nu este exportată.
5. În zona de centralizare importați fișierele demonstrative; verificarea schemei și a versiunii, codurile duplicate și conflictele sunt automate.
6. Descărcați CSV-ul indicatorilor per item și CSV-ul perechilor. Comentariile rămân în JSON-urile originale pentru analiză calitativă, nu în CSV-ul numeric. Nu încărcați fișiere de evaluare reale în GitHub.

## Scoruri și interpretare
Rating 1 = inadecvat, 2 = revizuire majoră, 3 = adecvat cu revizuire minoră, 4 = adecvat. I-CVI = numărul ratingurilor 3/4 la relevanță împărțit la numărul evaluărilor complete și valide; S-CVI/Ave = media celor 14 I-CVI. Pentru celelalte criterii și perechi se raportează proporțiile de ratinguri 3/4 separat, fără a le denumi I-CVI. Orice rating de corectitudine 1/2 este semnal pentru revizuire calitativă; modulul nu stabilește automat dacă o afirmație genetică este corectă. Praguri propuse pentru șase evaluatori: I-CVI ≥ 5/6 și S-CVI/Ave ≥ 0,90, supuse aprobării. Nu sunt praguri universale și nu se extind automat la alte dimensiuni de panel. Un lot cu mai puțin de șase evaluări complete este semnalat. Evaluările lipsă nu sunt imputate; numărul de invitați și de evaluări incomplete trebuie urmărit separat într-un studiu aprobat. Codul demonstrativ nu dovedește independența sau identitatea evaluatorului.

## Trasabilitate
Banca de itemi este o copie a versiunii 0.1.2-demo din nalia-rdgpa-v1.js, nu o bancă nouă. La revizuire actualizați sincron banca, cheile, versiunea, validatoarele și testele; nu amestecați versiunile. Păstrați documentele și observațiile originale în spațiul aprobat, nu în depozitul public. CSV-ul anterior (GRI-expert-review-template.csv) rămâne șablon de lucru manual și nu este importabil în noua pagină JSON.

## Înainte de utilizarea reală
Obțineți aprobarea coordonatorului, determinați acoperirea etică, selectați evaluatori independenți și stabiliți procedura de evaluare fără consultare reciprocă, gestionarea conflictelor de interese, accesul, stocarea și revizuirea. Versiunea publică este doar demonstrativă. Testele folosesc exclusiv evaluări sintetice și nu reprezintă rezultate ale cercetării.
