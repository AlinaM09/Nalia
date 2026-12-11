/* NALIA CRS prototype: public educational item bank; not validated. */
(function(root){const bank=[
  {
    "id": "P1",
    "track": "pharma",
    "title": "Fișa farmacoterapeutică — Parkinson",
    "context": "Pacient virtual, 64 ani, tratament prescris de neurolog. Fișa de lucru conține levodopa/carbidopa și rasagilină; dozele nu fac obiectul sarcinii.",
    "facts": [
      [
        "Medicament 1",
        "Levodopa + carbidopa"
      ],
      [
        "Medicament 2",
        "Rasagilină"
      ],
      [
        "Obiectiv",
        "Recunoașterea mecanismelor"
      ]
    ],
    "items": [
      [
        "P1a",
        "mecanism",
        "Ce rol are carbidopa în asocierea cu levodopa?",
        [
          "Inhibă decarboxilarea periferică a levodopei",
          "Este agonist direct al receptorilor dopaminergici",
          "Inhibă selectiv MAO-B",
          "Blochează receptorii dopaminergici"
        ],
        0
      ],
      [
        "P1b",
        "mecanism",
        "În ce clasă se încadrează rasagilina?",
        [
          "Inhibitor COMT",
          "Agonist dopaminergic",
          "Inhibitor MAO-B",
          "Antagonist GnRH"
        ],
        2
      ]
    ]
  },
  {
    "id": "P2",
    "track": "pharma",
    "title": "Farmacovigilență — consultație la farmacie",
    "context": "Pacient virtual care utilizează pramipexol conform prescripției relatează episoade de adormire bruscă. Intenționează să conducă autoturismul.",
    "facts": [
      [
        "Medicament",
        "Pramipexol"
      ],
      [
        "Manifestare",
        "Adormire bruscă"
      ],
      [
        "Context",
        "Conducerea unui vehicul"
      ]
    ],
    "items": [
      [
        "P2a",
        "siguranta",
        "Ce problemă trebuie recunoscută?",
        [
          "Efect fiziologic fără relevanță",
          "Posibil efect advers al agonistului dopaminergic",
          "Dovadă de supradozaj cert",
          "Semn specific de hipoglicemie"
        ],
        1
      ],
      [
        "P2b",
        "siguranta",
        "Care este conduita adecvată în limitele rolului asistentului de farmacie?",
        [
          "Recomandă întreruperea bruscă a tratamentului",
          "Recomandă dublarea dozei",
          "Permite conducerea dacă pacientul se simte bine",
          "Semnalează farmacistului și recomandă evitarea conducerii și contact medical prompt"
        ],
        3
      ]
    ]
  },
  {
    "id": "P3",
    "track": "pharma",
    "title": "Prescripție virtuală — protocol FIV",
    "context": "Clinica a prescris o succesiune de medicamente într-un protocol individualizat. Nu se solicită selectarea dozelor sau modificarea tratamentului.",
    "facts": [
      [
        "Stimulare",
        "Follitropină alfa"
      ],
      [
        "Supresie",
        "Cetrorelix"
      ],
      [
        "Maturare finală",
        "Choriogonadotropină alfa"
      ]
    ],
    "items": [
      [
        "P3a",
        "fiv",
        "Care este rolul cetrorelixului în schema prezentată?",
        [
          "Susținerea fazei luteale",
          "Prevenirea ovulației premature prin antagonism GnRH",
          "Crioprotecția ovocitelor",
          "Inducerea proliferării endometriale ca estrogen"
        ],
        1
      ],
      [
        "P3b",
        "fiv",
        "Pacienta nu știe dacă preparatul injectabil a fost păstrat corect. Ce verifici înainte de eliberare?",
        [
          "Doar culoarea ambalajului",
          "O temperatură identică pentru toate medicamentele FIV",
          "Condițiile specifice produsului și prezentării, durata expunerii și informația oficială; sesizezi farmacistul",
          "Numai termenul de expirare"
        ],
        2
      ]
    ]
  },
  {
    "id": "E1",
    "track": "embryo",
    "title": "Evaluarea rezervei ovariene",
    "context": "Pacientă virtuală, 34 ani, solicită informații înaintea consultației de reproducere asistată. Valorile sunt fictive, fără interpretare diagnostică individuală.",
    "facts": [
      [
        "AMH",
        "0,8 ng/mL"
      ],
      [
        "AFC",
        "6 foliculi antrali"
      ],
      [
        "Context",
        "Consiliere de specialitate programată"
      ]
    ],
    "items": [
      [
        "E1a",
        "rezerva",
        "Ce informație oferă predominant AMH și AFC în contextul FIV?",
        [
          "Diagnosticul genetic al embrionului",
          "Estimarea răspunsului ovarian la stimulare",
          "Certitudinea unei sarcini spontane",
          "Calitatea exactă a fiecărui ovocit"
        ],
        1
      ],
      [
        "E1b",
        "rezerva",
        "Ce răspuns este corect dacă pacienta întreabă dacă AMH indică imposibilitatea unei sarcini?",
        [
          "Da, valoarea stabilește infertilitatea definitivă",
          "Da, valoarea stabilește singură calitatea ovocitelor",
          "Nu, markerul singur nu stabilește șansa individuală de sarcină",
          "Nu, markerul nu are nicio utilitate în FIV"
        ],
        2
      ]
    ]
  },
  {
    "id": "E2",
    "track": "embryo",
    "title": "Prezervarea fertilității — laboratorul de criostocare",
    "context": "Pacienta discută vitrificarea ovocitelor. Într-un exercițiu de siguranță, sistemul laboratorului semnalează abatere de la parametrii de stocare.",
    "facts": [
      [
        "Material",
        "Ovocite vitrificate"
      ],
      [
        "Echipament",
        "Sistem criogenic monitorizat"
      ],
      [
        "Incident",
        "Alarmă de stocare"
      ]
    ],
    "items": [
      [
        "E2a",
        "criostocare",
        "Care este scopul vitrificării ovocitelor?",
        [
          "Refacerea rezervei ovariene",
          "Garantarea unei sarcini viitoare",
          "Eliminarea tuturor variantelor genetice",
          "Prezervarea potențialului reproductiv prin crioconservarea ovocitelor"
        ],
        3
      ],
      [
        "E2b",
        "criostocare",
        "Care este răspunsul profesional adecvat la alarmă?",
        [
          "Anunțarea imediată a personalului autorizat, documentarea și respectarea procedurii laboratorului",
          "Dezactivarea alarmei fără raportare",
          "Manipularea neautorizată a probelor",
          "Ignorarea alarmei dacă recipientul pare intact"
        ],
        0
      ]
    ]
  },
  {
    "id": "E3",
    "track": "embryo",
    "title": "Embriologie și monitorizare după stimulare",
    "context": "O fișă virtuală prezintă succesiunea dezvoltării embrionare. Separat, pacienta semnalează distensie abdominală accentuată și dispnee după stimularea ovariană.",
    "facts": [
      [
        "Etape",
        "Morulă, blastocist, zigot, segmentare (ordine amestecată)"
      ],
      [
        "Semn clinic",
        "Distensie abdominală accentuată"
      ],
      [
        "Semn de alarmă",
        "Dispnee"
      ]
    ],
    "items": [
      [
        "E3a",
        "embriologie",
        "Care este succesiunea fiziologică a etapelor?",
        [
          "Blastocist → morulă → zigot → segmentare",
          "Zigot → segmentare → morulă → blastocist",
          "Morulă → zigot → blastocist → segmentare",
          "Segmentare → blastocist → zigot → morulă"
        ],
        1
      ],
      [
        "E3b",
        "siguranta",
        "Cum trebuie gestionată dispneea asociată distensiei accentuate?",
        [
          "Se amână evaluarea până la următorul control",
          "Se recomandă automedicație",
          "Se semnalează urgent echipei medicale pentru evaluare; dispneea poate indica o complicație severă",
          "Se consideră manifestare normală obligatorie"
        ],
        2
      ]
    ]
  },
  {
    "id": "C1",
    "track": "common",
    "title": "Consultație comună — antecedente familiale de Parkinson și FIV",
    "context": "Pacientă virtuală de 32 ani, cu un părinte diagnosticat cu Parkinson, fără rezultat molecular. Întreabă despre transmiterea genetică și PGT-M.",
    "facts": [
      [
        "Antecedent",
        "Parkinson la un părinte"
      ],
      [
        "Raport molecular",
        "Indisponibil"
      ],
      [
        "Solicitare",
        "Informații privind FIV și PGT-M"
      ]
    ],
    "items": [
      [
        "C1a",
        "documentare",
        "Ce consemnare este adecvată pentru transmiterea cazului către echipa medicală?",
        [
          "Se notează diagnostic genetic confirmat de Parkinson familial",
          "Se notează indicație certă de PGT-M înaintea evaluării genetice",
          "Se notează absența riscului deoarece nu există raport molecular",
          "Se notează antecedentul familial relatat, absența rezultatului molecular și solicitarea pacientei, fără a atribui un diagnostic genetic"
        ],
        3
      ],
      [
        "C1b",
        "comunicare",
        "Ce conduită este adecvată în cadrul consilierii profesionale?",
        [
          "Îndrumare către specialist în genetică medicală și echipa FIV pentru evaluare individualizată",
          "Promisiunea unui copil fără risc de Parkinson",
          "Recomandarea obligatorie a FIV",
          "Alegerea independentă a variantei pentru PGT-M"
        ],
        0
      ]
    ]
  }
],sources=[["NICE – Parkinson's disease in adults","https://www.nice.org.uk/guidance/ng71/chapter/Recommendations"],["ESHRE – ovarian stimulation 2025","https://www.eshre.eu/osguideline"],["EMA – Cetrotide","https://www.ema.europa.eu/en/medicines/human/EPAR/cetrotide"],["ASRM – ovarian reserve","https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/"],["ESHRE – IVF laboratory good practice","https://academic.oup.com/humrep/article/41/8/1245/8725314"],["RCOG – OHSS","https://www.rcog.org.uk/for-the-public/browse-our-patient-information/ovarian-hyperstimulation-syndrome/"],["GeneReviews – monogenic Parkinson","https://www.ncbi.nlm.nih.gov/books/NBK1223/"],["ASRM – PGT-M","https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/"]];const api={version:'CRS-0.1.1-demo',bank,sources};if(typeof module==='object'&&module.exports)module.exports=api;else root.NaliaCRS=api;})(globalThis);
