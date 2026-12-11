/* NALIA CRS prototype: public educational item bank; not validated. */
(function(root){const bank=[
  {
    "id": "P1",
    "track": "pharma",
    "title": "Fișa farmacoterapeutică — Parkinson",
    "context": "Pacient virtual, 64 ani, tratament prescris de neurolog: levodopa/carbidopa și rasagilină. Se analizează mecanismele, fără recomandări de dozaj.",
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
        "Date disponibile",
        "Schema prescrisă"
      ]
    ],
    "items": [
      [
        "P1a",
        "mecanism",
        "În asocierea prescrisă, ce efect explică de ce o proporție mai mare de levodopa poate ajunge la sistemul nervos central?",
        [
          "Reducerea conversiei levodopei în dopamină în periferie",
          "Reducerea metabolizării dopaminei prin MAO-B la nivel central",
          "Stimularea directă a receptorilor dopaminergici striatali",
          "Reducerea degradării levodopei prin inhibarea COMT"
        ],
        0
      ],
      [
        "P1b",
        "mecanism",
        "Ce mecanism explică contribuția rasagilinei la disponibilitatea dopaminei la nivel cerebral?",
        [
          "Reducerea metabolizării levodopei prin inhibarea COMT",
          "Activarea directă a receptorilor dopaminergici",
          "Reducerea degradării dopaminei prin inhibarea MAO-B",
          "Reducerea conversiei periferice a levodopei în dopamină"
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
        "Care este interpretarea inițială cea mai bine susținută de asocierea dintre tratament și manifestare?",
        [
          "Fluctuație motorie legată de sfârșitul efectului dozei",
          "Reacție adversă posibil asociată agonistului dopaminergic",
          "Manifestare de hipotensiune confirmată prin anamneză",
          "Tulburare primară de somn confirmată prin anamneză"
        ],
        1
      ],
      [
        "P2b",
        "siguranta",
        "Ce măsură are prioritate în limitele rolului asistentului de farmacie?",
        [
          "Notează episodul și amână îndrumarea până la controlul programat",
          "Solicită opinia farmacistului la următoarea eliberare a medicamentului",
          "Sugerează monitorizarea somnului înainte de a decide asupra conducerii",
          "Semnalează farmacistului, recomandă evitarea conducerii și contact medical prompt"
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
        "Preparat 1",
        "Follitropină alfa"
      ],
      [
        "Preparat 2",
        "Cetrorelix"
      ],
      [
        "Preparat 3",
        "Choriogonadotropină alfa"
      ]
    ],
    "items": [
      [
        "P3a",
        "fiv",
        "Ce efect al cetrorelixului justifică utilizarea sa înainte de declanșarea maturării finale?",
        [
          "Stimularea dezvoltării foliculare prin receptorii FSH",
          "Reducerea riscului de vârf prematur de LH prin antagonism GnRH",
          "Declanșarea maturării ovocitare prin receptorii LH/hCG",
          "Susținerea endometrului prin efect progestativ"
        ],
        1
      ],
      [
        "P3b",
        "fiv",
        "Pacienta relatează o abatere de temperatură la păstrarea unui preparat injectabil. Ce verificare fundamentează decizia farmacistului?",
        [
          "Identificarea preparatului, verificarea termenului și aspectului soluției",
          "Identificarea clasei, verificarea temperaturii uzuale pentru acea clasă",
          "Identificarea produsului, duratei și temperaturii expunerii, conform informației oficiale",
          "Identificarea substanței active, compararea cu condițiile altor prezentări"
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
        "Pentru planificarea stimulării ovariene, ce rezultat pot orienta predominant AMH și AFC?",
        [
          "Probabilitatea ca embrionii să fie euploizi",
          "Numărul estimat de ovocite obținute după stimulare",
          "Probabilitatea individuală de implantare după transfer",
          "Competența de dezvoltare a fiecărui ovocit"
        ],
        1
      ],
      [
        "E1b",
        "rezerva",
        "Pacienta întreabă dacă pe baza celor două valori se poate prezice șansa ei individuală de sarcină. Care este răspunsul justificat?",
        [
          "Valorile permit estimarea precisă a șansei de sarcină fără alte date",
          "Valorile reflectă direct competența cromozomială a ovocitelor",
          "Valorile orientează răspunsul ovarian; prognosticul necesită alte informații",
          "Valorile sunt utile numai după ce s-a observat răspunsul la stimulare"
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
        "Ce rezultat poate fi urmărit prin vitrificarea ovocitelor înaintea unei utilizări reproductive ulterioare?",
        [
          "Creșterea numărului de foliculi antrali disponibili la o stimulare ulterioară",
          "Îmbunătățirea competenței cromozomiale a ovocitelor recoltate",
          "Prelungirea funcției ovariene endocrine după recoltare",
          "Conservarea ovocitelor pentru o posibilă utilizare reproductivă"
        ],
        3
      ],
      [
        "E2b",
        "criostocare",
        "Alarma este activă, iar personalul prezent nu are autorizare pentru intervenții criogenice. Ce acțiune este prioritară?",
        [
          "Anunță imediat personalul autorizat și documentează incidentul conform procedurii",
          "Verifică vizual recipientul și decide dacă este necesară raportarea",
          "Așteaptă următoarea citire automată pentru a confirma abaterea",
          "Transferă informația la schimbul de tură pentru evaluarea ulterioară"
        ],
        0
      ]
    ]
  },
  {
    "id": "E3",
    "track": "embryo",
    "title": "Embriologie și monitorizare după stimulare",
    "context": "Într-o fișă virtuală de embriologie sunt descrise o cavitate delimitată de celule și o masă celulară internă. Într-un caz clinic separat, o pacientă relatează distensie abdominală accentuată și dispnee după stimularea ovariană.",
    "facts": [
      [
        "Observație microscopică",
        "Cavitate și masă celulară internă"
      ],
      [
        "Manifestare 1",
        "Distensie abdominală accentuată"
      ],
      [
        "Manifestare 2",
        "Dispnee"
      ]
    ],
    "items": [
      [
        "E3a",
        "embriologie",
        "Care etapă este susținută de observația unei cavități delimitate de celule și a unei mase celulare interne?",
        [
          "Zigot",
          "Blastocist",
          "Morulă",
          "Embrion în segmentare timpurie"
        ],
        1
      ],
      [
        "E3b",
        "siguranta",
        "Ce conduită este prioritară în fața distensiei abdominale accentuate și dispneei după stimulare?",
        [
          "Programează o reevaluare de rutină după monitorizarea simptomelor",
          "Solicită consemnarea simptomelor și așteaptă controlul planificat",
          "Solicită evaluare medicală de urgență pentru o posibilă complicație severă",
          "Recomandă reevaluare după măsurarea rezervei ovariene"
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
        "Ce informație trebuie consemnată ca fapt, fără inferențe neconfirmate?",
        [
          "Antecedent familial și model de transmitere dominantă presupus",
          "Antecedent familial și eligibilitate genetică probabilă pentru PGT-M",
          "Antecedent familial și rezultat genetic considerat negativ",
          "Antecedent familial relatat, rezultat molecular indisponibil și solicitarea pacientei"
        ],
        3
      ],
      [
        "C1b",
        "comunicare",
        "Ce etapă permite clarificarea riscului genetic și a opțiunilor reproductive fără a impune o decizie?",
        [
          "Evaluare genetică specializată și consiliere în echipa FIV",
          "Selectarea testului PGT-M exclusiv din diagnosticul părintelui",
          "Evaluarea riscului genetic exclusiv prin testarea aneuploidiilor",
          "Estimarea riscului genetic exclusiv din vârsta debutului părintelui"
        ],
        0
      ]
    ]
  }
],sources=[["NICE – Parkinson's disease in adults","https://www.nice.org.uk/guidance/ng71/chapter/Recommendations"],["ESHRE – ovarian stimulation 2025","https://www.eshre.eu/osguideline"],["EMA – Cetrotide","https://www.ema.europa.eu/en/medicines/human/EPAR/cetrotide"],["ASRM – ovarian reserve","https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/"],["ESHRE – IVF laboratory good practice","https://academic.oup.com/humrep/article/41/8/1245/8725314"],["RCOG – OHSS","https://www.rcog.org.uk/for-the-public/browse-our-patient-information/ovarian-hyperstimulation-syndrome/"],["GeneReviews – monogenic Parkinson","https://www.ncbi.nlm.nih.gov/books/NBK1223/"],["ASRM – PGT-M","https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/"]];const api={version:'CRS-0.1.2-demo',bank,sources};if(typeof module==='object'&&module.exports)module.exports=api;else root.NaliaCRS=api;})(globalThis);
