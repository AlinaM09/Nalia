/* NALIA EM Neurodevelopment & Neurodegeneration Atlas v1.2; original explanatory diagrams and credited reference plates. */
(()=>{
"use strict";
const section=document.getElementById("neurodev"); if(!section||document.getElementById("nalia-neuro-atlas"))return;
const root=document.createElement("div");root.id="nalia-neuro-atlas";section.append(root);
const styles=document.createElement("style");styles.textContent="#neurodev>#neurodevpick,#neurodev>label[for=neurodevpick],#neurodev>#neurodevresult,#neurodev>.rnexpand,#neurodev>p{display:none!important}#nalia-neuro-atlas{color:#49343b;max-width:1100px;margin:auto}#nalia-neuro-atlas .nd-eyebrow{letter-spacing:.13em;text-transform:uppercase;font-size:.75rem;color:#79505b}#nalia-neuro-atlas .nd-intro{font-size:1.04rem;max-width:84ch}#nalia-neuro-atlas .nd-phase{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:7px;margin:18px 0}#nalia-neuro-atlas button{white-space:normal;text-align:left;line-height:1.35}#nalia-neuro-atlas button[aria-pressed=true]{background:#79505b;color:white}#nalia-neuro-atlas .nd-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:7px;margin:12px 0 22px}#nalia-neuro-atlas .nd-steps button{font-size:.87rem;min-height:54px}#nalia-neuro-atlas .nd-plate{margin:18px 0;background:white;border:1px solid #e2d6d3;border-radius:12px;padding:clamp(12px,3vw,26px);text-align:center}#nalia-neuro-atlas .nd-plate img{display:block;width:100%;max-height:620px;object-fit:contain;margin:auto;background:white}#nalia-neuro-atlas .nd-plate svg{display:block;width:100%;height:auto;margin:auto;max-width:900px}#nalia-neuro-atlas figcaption{font-size:.86rem;line-height:1.55;text-align:left;margin-top:12px;color:#604a50}#nalia-neuro-atlas .nd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:12px}#nalia-neuro-atlas .nd-card{background:#fff;border:1px solid #e5d7d4;border-radius:10px;padding:16px}#nalia-neuro-atlas .nd-card h4{margin:0 0 8px;color:#79505b;font:600 1.05rem Georgia,serif}#nalia-neuro-atlas .nd-card p{margin:0}#nalia-neuro-atlas .nd-controls{display:flex;justify-content:space-between;gap:12px;margin:18px 0}#nalia-neuro-atlas .nd-source{font-size:.86rem}#nalia-neuro-atlas .nd-note{border-left:3px solid #a35c70;padding:10px 15px;background:#f9f0ee;margin:15px 0}#nalia-neuro-atlas .nd-bar{height:5px;background:#ead9d7;border-radius:5px;overflow:hidden}#nalia-neuro-atlas .nd-bar i{display:block;height:100%;background:#79505b}#nalia-neuro-atlas a{overflow-wrap:anywhere}#nalia-neuro-atlas .nd-primary .nd-academic-image{width:100%;max-height:none;object-fit:contain;background:#fff}#nalia-neuro-atlas .nd-comparison-head{display:grid;grid-template-columns:1fr 1fr;gap:12px;font:600 clamp(14px,2.4vw,25px) Georgia,serif;color:#49343b;padding:8px 0}#nalia-neuro-atlas .nd-comparison-crop{aspect-ratio:1448/560;overflow:hidden;background:#fff}#nalia-neuro-atlas .nd-comparison-crop .nd-academic-image{transform:translateY(-48.4%)}#nalia-neuro-atlas .nd-provenance{font-size:.8rem;color:#6b5960}";document.head.append(styles);
const sources=[
["Stiles & Jernigan (2010), The Basics of Brain Development","https://doi.org/10.1007/s11065-010-9148-4"],
["Tau & Peterson (2010), Normal Development of Brain Circuits","https://doi.org/10.1038/npp.2009.115"],
["Copp et al. (2015), Neural tube defects","https://pmc.ncbi.nlm.nih.gov/articles/PMC4486472/"],
["Akula, Exposito-Alonso & Walsh (2023), Shaping the brain","https://pmc.ncbi.nlm.nih.gov/articles/PMC10793202/"],
["Bethlehem et al. (2022), Brain charts for the human lifespan","https://doi.org/10.1038/s41586-022-04554-y"],
["Cell biology of Parkinson's disease: Mechanisms of synaptic, lysosomal, and mitochondrial dysfunction (2024)","https://pubmed.ncbi.nlm.nih.gov/38306948/"],
["Berg et al. (2021), Prodromal Parkinson disease subtypes","https://doi.org/10.1038/s41582-021-00486-9"],
["National Institute on Aging, What Happens to the Brain in Alzheimer's Disease?","https://www.nia.nih.gov/health/what-happens-brain-alzheimers-disease"],
["Parkinson’s Disease: Etiology, Neuropathology, and Pathogenesis","https://www.ncbi.nlm.nih.gov/books/NBK536722/"],
["National Academies, The Developing Brain","https://www.ncbi.nlm.nih.gov/books/NBK225562/"]
];
// Every age in the embryonic/fetal sequence is postfertilization, not obstetric gestational age.
const stages=[
{p:0,t:["Inducția neurală","Neural induction"],age:["Săptămâna a treia după fecundație","Week 3 after fertilization"],d:["În timpul gastrulației, ectodermul dorsal dobândește identitate neurală sub influența țesuturilor axiale. Placa neurală apare aproximativ în ziua 18; este sursa neuroepiteliului care va forma sistemul nervos central.","During gastrulation, dorsal ectoderm acquires neural identity under the influence of axial tissues. The neural plate appears around day 18 and supplies the neuroepithelium that forms the CNS."],c:["Notocordul și organizatorii embrionari modulează BMP, WNT și SHH; inhibarea semnalizării BMP contribuie la inducția neurală.","The notochord and embryonic organizers modulate BMP, WNT and SHH; BMP inhibition contributes to neural induction."],f:["Se stabilește axa viitorului sistem nervos. Creasta neurală va contribui la structuri periferice.","The future nervous system axis is established. Neural crest contributes to peripheral structures."],k:["Secțiune transversală: placa neurală deasupra notocordului.","Transverse section: neural plate above the notochord."],art:0,refs:[0,2]},
{p:0,t:["Neurulația","Neurulation"],age:["Săptămânile 3–4 după fecundație","Weeks 3–4 after fertilization"],d:["Placa neurală se curbează, formează șanțul neural și apoi tubul neural prin apropierea și fuziunea pliurilor. Neuroporii se închid în mod obișnuit către zilele 25–28; datele sunt aproximative.","The neural plate bends into a groove and forms the neural tube as folds approach and fuse. Neuropores usually close around days 25–28; timing is approximate."],c:["Polaritatea celulară planară, adeziunea, remodelarea citoscheletului și semnalele folat-dependente participă la morfogeneză.","Planar cell polarity, adhesion, cytoskeletal remodeling and folate-dependent pathways contribute to morphogenesis."],f:["Tubul neural formează encefalul și măduva spinării; celulele crestei neurale migrează spre alte teritorii.","The neural tube forms the brain and spinal cord; neural crest cells migrate to other territories."],k:["Formarea tubului neural în secțiune transversală.","Neural tube formation in transverse section."],img:0,art:1,refs:[0,2]},
{p:0,t:["Veziculele cerebrale","Brain vesicles"],age:["Săptămânile 4–8 după fecundație","Weeks 4–8 after fertilization"],d:["Extremitatea cranială a tubului formează prozencefalul, mezencefalul și rombencefalul. Din prozencefal apar telencefalul și diencefalul; rombencefalul se subdivide în metencefal și mielencefal.","The cranial tube forms forebrain, midbrain and hindbrain. The forebrain divides into telencephalon and diencephalon; the hindbrain into metencephalon and myelencephalon."],c:["Gradienții SHH, BMP, WNT, FGF și acid retinoic contribuie la identitatea regională și dorsoventrală.","SHH, BMP, WNT, FGF and retinoic acid gradients contribute to regional and dorsoventral identity."],f:["Se configurează precursorii emisferelor, talamusului, hipotalamusului, trunchiului cerebral și cerebelului; lumenul devine sistemul ventricular.","Precursors of hemispheres, thalamus, hypothalamus, brainstem and cerebellum emerge; the lumen becomes the ventricular system."],k:["Vezicule cerebrale și organizare moleculară embrionară.","Brain vesicles and embryonic molecular patterning."],img:1,art:2,refs:[0,2]},
{p:0,t:["Neurogeneza și migrarea","Neurogenesis and migration"],age:["Din perioada embrionară, intens în prima jumătate a perioadei fetale","From embryonic stages, prominent in the first half of fetal development"],d:["Progenitorii neuroepiteliali și celulele gliale radiale se divid. Neuronii excitatori corticali migrează în principal radial, iar numeroși interneuroni migrează tangențial din eminențele ganglionare. În neocortex, straturile profunde se formează în general înaintea celor superficiale.","Neuroepithelial progenitors and radial glia divide. Cortical excitatory neurons migrate predominantly radially, while many interneurons migrate tangentially from ganglionic eminences. Deep neocortical layers generally form before superficial layers."],c:["PAX6, EOMES/TBR2, semnalizarea NOTCH și REELIN contribuie la identitatea progenitorilor, diferențiere și organizarea corticală.","PAX6, EOMES/TBR2, NOTCH signaling and REELIN contribute to progenitor identity, differentiation and cortical organization."],f:["Apar populațiile neuronale și arhitectura laminară care vor susține circuitele senzoriale, motorii și cognitive.","Neuronal populations and laminar architecture emerge to support sensory, motor and cognitive circuits."],k:["Progenitori și organizarea neocortexului fetal, figură din literatura academică.","Progenitors and fetal neocortical organization, figure from academic literature."],img:2,art:3,refs:[0,3]},
{p:0,t:["Diferențiere și conectivitate fetală","Fetal differentiation and connectivity"],age:["Perioada fetală, cu dezvoltare intensă în a doua jumătate","Second half of fetal development"],d:["Axonii urmează semnale de ghidare, dendritele se dezvoltă și se formează sinapse. Subplaca corticală temporară contribuie la organizarea conexiunilor talamocorticale. Girusurile și șanțurile devin progresiv mai evidente.","Axons follow guidance cues, dendrites grow and synapses form. The transient cortical subplate helps organize thalamocortical connections. Gyri and sulci become progressively more apparent."],c:["Netrinele, semaforinele și neurotrofinele participă la ghidare și supraviețuire; proliferarea glială și mielinizarea în anumite regiuni încep prenatal.","Netrins, semaphorins and neurotrophins participate in guidance and survival; glial proliferation and myelination in selected regions begin prenatally."],f:["Se dezvoltă circuite senzoriomotorii și rețele funcționale incipiente, într-un ritm dependent de regiune.","Sensorimotor circuits and early functional networks develop at region-dependent rates."],k:["Preparat anatomic de creier fetal uman. Imaginea ilustrează relieful emisferelor într-un stadiu fetal de vârstă nespecificată.","Gross anatomy of a human fetal brain; exact specimen age is unspecified in the source."],img:6,art:4,refs:[0,1,3]},
{p:1,t:["Nou-născutul","Newborn"],age:["Primele 28 de zile și tranziția spre perioada de sugar","First 28 days and transition to infancy"],d:["Sistemele senzoriale și trunchiul cerebral susțin adaptarea postnatală. Creierul continuă o creștere accelerată a dendritelor, sinapselor și substanței albe; reorganizarea circuitelor este influențată de activitatea neuronală.","Sensory systems and brainstem support postnatal adaptation. Dendrites, synapses and white matter grow rapidly; circuit reorganization is influenced by neural activity."],c:["Sinaptogeneza, activitatea dependentă de experiență și maturizarea astrocitelor și oligodendrocitelor contribuie la funcționarea rețelelor.","Synaptogenesis, experience-dependent activity and astrocyte and oligodendrocyte maturation contribute to network function."],f:["Reflexele, reglarea respirației, somnul și răspunsurile senzoriale se integrează în rețele aflate în maturizare.","Reflexes, respiratory control, sleep and sensory responses integrate into maturing networks."],k:["IRM T1 coronal: exemple anatomice de la o săptămână la 10 ani; imagini ilustrative ale vârstelor indicate.","Coronal T1 MRI: anatomical examples from one week to 10 years; illustrative scans at the indicated ages."],img:3,art:5,refs:[0,4,9]},
{p:1,t:["Primii ani și plasticitatea","Early years and plasticity"],age:["0–3 ani, interval orientativ","0–3 years, approximate interval"],d:["Conexiunile sinaptice se formează și se remodelează intens. Experiențele senzoriale, relaționale și motorii influențează consolidarea rețelelor; perioadele sensibile diferă între funcții și regiuni.","Synaptic connections form and remodel intensively. Sensory, social and motor experiences influence network consolidation; sensitive periods differ across functions and regions."],c:["Plasticitatea sinaptică, semnalizarea dependentă de activitate și maturizarea mielinei contribuie la eficientizarea comunicării neuronale.","Synaptic plasticity, activity-dependent signaling and myelin maturation contribute to efficient neural communication."],f:["Se dezvoltă coordonarea motorie, limbajul și interacțiunile sociale, cu variabilitate individuală.","Motor coordination, language and social interactions develop with individual variability."],k:["Creșterea dendritică și formarea sinapselor: schemă celulară conceptuală.","Dendritic growth and synapse formation: conceptual cellular diagram."],art:6,refs:[0,1,9]},
{p:1,t:["Copilăria și mielinizarea","Childhood and myelination"],age:["Copilărie – adolescență, procese suprapuse","Childhood – adolescence, overlapping processes"],d:["Oligodendrocitele învelesc segmentele axonale cu mielină. Nodurile Ranvier permit conducerea saltatorie. În paralel, conexiunile sinaptice sunt selectiv remodelate, iar circuitele motorii, senzoriale și cognitive devin mai specializate.","Oligodendrocytes wrap axon segments with myelin. Nodes of Ranvier enable saltatory conduction. Synapses are selectively remodeled while motor, sensory and cognitive circuits specialize."],c:["Mielina, activitatea axonală și interacțiunile glie–neuron susțin sincronizarea. Eliminarea fiziologică a unor sinapse diferă de pierderea neuronală patologică.","Myelin, axonal activity and glia–neuron interactions support synchronization. Physiological elimination of selected synapses differs from pathological neuronal loss."],f:["Crește eficiența transferului de informație, se consolidează învățarea și controlul mișcării.","Information transfer becomes more efficient; learning and motor control consolidate."],k:["Neuron mielinizat, ilustrație anatomică OpenStax.","Myelinated neuron, OpenStax anatomical illustration."],img:4,art:7,refs:[0,1]},
{p:2,t:["Adolescența","Adolescence"],age:["Adolescență și începutul vieții adulte","Adolescence and early adulthood"],d:["Rețelele frontoparietale, limbice și de control executiv se reorganizează pe traiectorii diferite. Maturizarea substanței albe și remodelarea sinaptică continuă într-un ritm specific fiecărei regiuni și fiecărei persoane.","Frontoparietal, limbic and executive-control networks reorganize along different trajectories. White matter maturation and synaptic remodeling continue; there is no universal completion age."],c:["Plasticitatea dependentă de activitate și modificările conectivității funcționale și structurale contribuie la rafinarea rețelelor.","Activity-dependent plasticity and changes in functional and structural connectivity refine networks."],f:["Se dezvoltă flexibilitatea cognitivă, autoreglarea și planificarea în interacțiune cu mediul.","Cognitive flexibility, self-regulation and planning develop in interaction with the environment."],k:["În animația NIMH, culorile indică variații ale substanței cenușii estimate prin IRM între 5 și 20 de ani.","NIMH MRI-based animation, ages 5–20: colors represent gray-matter differences, not direct synapse counts."],img:8,art:8,refs:[0,1,4]},
{p:2,t:["Creierul adult","Adult brain"],age:["Vârsta adultă","Adulthood"],d:["Rețelele mature păstrează capacitatea de plasticitate și adaptare. Homeostazia celulară depinde de aport energetic, proteostazie, transport axonal, funcționare sinaptică și suport glial și vascular.","Mature networks retain plasticity and adaptability. Cellular homeostasis depends on energy supply, proteostasis, axonal transport, synaptic function and glial and vascular support."],c:["Mitocondriile produc ATP; sistemele autofagie–lizozom și ubiquitină–proteazom contribuie la controlul calității proteinelor și organitelor.","Mitochondria produce ATP; autophagy–lysosome and ubiquitin–proteasome systems contribute to protein and organelle quality control."],f:["Circuitele corticale, cerebeloase și ale ganglionilor bazali susțin cogniția și controlul motor pe tot parcursul vieții.","Cortical, cerebellar and basal ganglia circuits sustain cognition and motor control across life."],k:["IRM T1 de înaltă rezoluție (7 T), exemplu de anatomie cerebrală sănătoasă.","High-resolution T1 MRI (7 T), example of healthy brain anatomy."],img:7,art:9,refs:[0,4,5]},
{p:2,t:["Îmbătrânirea fiziologică","Physiological aging"],age:["Vârsta adultă târzie, ritm individual","Later adulthood, individual trajectory"],d:["Volumele și proprietățile substanței albe se modifică diferit între regiuni. Pot apărea schimbări ale vitezei de procesare și rezervei funcționale; pierderea masivă și progresivă a neuronilor caracterizează mai degrabă anumite boli decât îmbătrânirea sănătoasă.","Volumes and white matter properties change differently across regions. Processing speed and functional reserve may change; extensive progressive neuronal loss is more characteristic of certain diseases than healthy aging."],c:["Modificări ale metabolismului, răspunsului inflamator și capacității de reparare pot influența reziliența; amploarea lor diferă individual.","Metabolic, inflammatory and repair changes can influence resilience; their extent varies among individuals."],f:["Îmbătrânirea este o traiectorie fiziologică; plasticitatea și funcționarea multor rețele persistă.","Aging is a physiological trajectory; plasticity and function of many networks persist."],k:["Curbele conceptuale ilustrează diversitatea traiectoriilor individuale de îmbătrânire.","Distinct conceptual trajectories, without quantitative data or a universal age threshold."],art:10,refs:[4,7]},
{p:3,t:["Vulnerabilitatea moleculară","Molecular vulnerability"],age:["Debut biologic variabil, fără vârstă fixă","Variable biological onset, no fixed age"],d:["În Parkinson, interacțiunile dintre susceptibilitatea genetică, vârstă și factori de mediu pot compromite homeostazia. Disfuncțiile sinaptice, mitocondriale și lizozomale se pot amplifica reciproc. Ordinea apariției acestor modificări poate varia.","In Parkinson disease, interactions among genetic susceptibility, age and environmental factors can compromise homeostasis. Synaptic, mitochondrial and lysosomal dysfunction can reinforce one another. No universal initiating sequence has been established."],c:["SNCA, LRRK2, GBA1, PINK1 și PRKN oferă exemple de căi implicate în agregare proteică, trafic vezicular, funcție lizozomală și controlul calității mitocondriale.","SNCA, LRRK2, GBA1, PINK1 and PRKN illustrate pathways involving protein aggregation, vesicle traffic, lysosomal function and mitochondrial quality control."],f:["Deficitele energetice, stresul oxidativ și disfuncția sinaptică pot reduce reziliența neuronilor vulnerabili înaintea simptomelor motorii.","Energy deficits, oxidative stress and synaptic dysfunction can reduce vulnerable neuronal resilience before motor symptoms."],k:["Săgețile indică influențele reciproce dintre mecanismele moleculare implicate în vulnerabilitatea neuronală.","Molecular network with reciprocal interactions, not an obligatory causal sequence."],art:11,refs:[5,6,8]},
{p:3,t:["Faza preclinică și prodromală","Preclinical and prodromal phase"],age:["Durată variabilă, uneori cu ani înainte de diagnostic","Variable; sometimes years before diagnosis"],d:["Procesele patologice pot preceda semnele motorii. Hiposmia, constipația și tulburarea de comportament în somnul REM sunt markeri prodromali posibili, cu specificitate diferită. Traiectoriile pot implica inițial teritorii centrale sau periferice diferite.","Pathology may precede motor signs. Hyposmia, constipation and REM sleep behavior disorder are possible prodromal markers with differing specificity. Trajectories may initially involve different central or peripheral territories."],c:["Agregatele de alfa-sinucleină și modificările funcției sinaptice sunt relevante în multe forme de Parkinson; tiparul propagării este heterogen.","Alpha-synuclein aggregates and altered synaptic function are relevant in many forms of Parkinson disease; propagation patterns are heterogeneous."],f:["Rezerva circuitelor poate compensa parțial modificările inițiale. Diagnosticul se bazează pe evaluarea clinică integrată.","Circuit reserve may partially compensate for early changes; isolated markers do not establish diagnosis."],k:["Durata și succesiunea manifestărilor variază de la o persoană la alta.","Conceptual phases with individual variability and no mandatory intervals."],art:12,refs:[5,6,8]},
{p:3,t:["Degenerarea nigrostriatală și Parkinson clinic","Nigrostriatal degeneration and clinical Parkinson disease"],age:["Manifestare clinică la o vârstă variabilă","Clinical manifestation at variable ages"],d:["Pierderea neuronilor dopaminergici din substantia nigra pars compacta și a terminațiilor lor striatale reduce modularea dopaminergică a ganglionilor bazali. Bradikinezia, rigiditatea și tremorul de repaus pot apărea în combinații diferite.","Loss of dopaminergic neurons in the substantia nigra pars compacta and their striatal terminals reduces dopaminergic modulation of basal ganglia. Bradykinesia, rigidity and resting tremor can occur in differing combinations."],c:["În numeroase cazuri se observă corpi și neurite Lewy cu alfa-sinucleină; neuroinflamația și disfuncțiile de proteostazie pot participa la patologie. Unele forme genetice au neuropatologie diferită.","Lewy bodies and neurites containing alpha-synuclein occur in many cases; neuroinflammation and impaired proteostasis can participate in pathology. Some genetic forms show different neuropathology."],f:["Alterarea circuitelor poate afecta inițierea și amplitudinea mișcării, mersul și echilibrul; simptomele non-motorii reflectă și afectarea altor sisteme.","Circuit alterations can affect movement initiation and amplitude, gait and balance; nonmotor symptoms also reflect involvement of other systems."],k:["Micrografiile histopatologice evidențiază corpi și neurite Lewy în țesut uman din substanța neagră.","Histopathology micrographs: substantia nigra, Lewy neurites and bodies; real clinical material, not synthetic imagery."],img:5,art:13,refs:[5,6,8]}
];
const images=[
null,
["Central nervous system embryology.png","Makrygianni & Chrousos (2021), Frontiers in Physiology, doi:10.3389/fphys.2021.621970","https://creativecommons.org/licenses/by/4.0/","CC BY 4.0"],
["The developing cerebral cortex.jpg","Akula, Exposito-Alonso & Walsh (2023), Developmental Cell","https://creativecommons.org/licenses/by/4.0/","CC BY 4.0"],
["Human brain development 1wk-3mo-1yr-2yr-10yr-T1W-MRI.PNG","National Institutes of Health, Pediatric MRI","https://creativecommons.org/publicdomain/mark/1.0/","Public domain"],
["1211 Myelinated Neuron.jpg","OpenStax Anatomy and Physiology (2016)","https://creativecommons.org/licenses/by/4.0/","CC BY 4.0"],
["Substantia nigra with Lewy body pathology.svg","Suraj Rajan (2012)","https://creativecommons.org/licenses/by-sa/3.0/","CC BY-SA 3.0"],
["Foetal brain gross anatomy.jpg","Dr. Roshan Nasimudeen, Department of Pathology, Government Medical College, Kozikode (2017)","https://creativecommons.org/licenses/by-sa/3.0/","CC BY-SA 3.0"],
["MRI of Human Brain.jpg","Asnaebsa (2022)","https://creativecommons.org/licenses/by-sa/4.0/","CC BY-SA 4.0"],
["Brain maturation ages 5-20.gif","National Institute of Mental Health (NIMH)","https://creativecommons.org/publicdomain/mark/1.0/","Public domain"],
["Pregnant Human and Fetus in Uterus (NIH BioArt 420 - 633838).png","Courtesy of NIAID, Ryan Kissinger (2024)","https://creativecommons.org/publicdomain/mark/1.0/","Public domain"]
];
const phases=[["Prenatal","Prenatal"],["Postnatal","Postnatal"],["Maturizare și îmbătrânire","Maturation and aging"],["Neurodegenerare • Parkinson","Neurodegeneration • Parkinson"]];
const ndLocale={
  "Neural induction": {
    "fr": "Induction neurale",
    "tr": "Nöral indüksiyon",
    "es": "Inducción neural",
    "ru": "Нейральная индукция",
    "zh": "神经诱导",
    "ja": "神経誘導",
    "de": "Neuralinduktion"
  },
  "Neurulation": {
    "fr": "Neurulation",
    "tr": "Nörülasyon",
    "es": "Neurulación",
    "ru": "Нейруляция",
    "zh": "神经胚形成",
    "ja": "神経管形成",
    "de": "Neurulation"
  },
  "Brain vesicles": {
    "fr": "Vésicules cérébrales",
    "tr": "Beyin vezikülleri",
    "es": "Vesículas cerebrales",
    "ru": "Мозговые пузыри",
    "zh": "脑泡",
    "ja": "脳胞",
    "de": "Hirnbläschen"
  },
  "Neurogenesis and migration": {
    "fr": "Neurogenèse et migration",
    "tr": "Nörogenez ve göç",
    "es": "Neurogénesis y migración",
    "ru": "Нейрогенез и миграция",
    "zh": "神经发生与迁移",
    "ja": "神経新生と移動",
    "de": "Neurogenese und Migration"
  },
  "Fetal differentiation and connectivity": {
    "fr": "Différenciation et connectivité fœtales",
    "tr": "Fetal farklılaşma ve bağlantısallık",
    "es": "Diferenciación y conectividad fetal",
    "ru": "Дифференцировка и связность мозга плода",
    "zh": "胎儿神经分化与连接",
    "ja": "胎児期の分化と神経結合",
    "de": "Fetale Differenzierung und Konnektivität"
  },
  "Newborn": {
    "fr": "Nouveau-né",
    "tr": "Yenidoğan",
    "es": "Recién nacido",
    "ru": "Новорождённый",
    "zh": "新生儿",
    "ja": "新生児",
    "de": "Neugeborenes"
  },
  "Early years and plasticity": {
    "fr": "Petite enfance et plasticité",
    "tr": "Erken çocukluk ve plastisite",
    "es": "Primeros años y plasticidad",
    "ru": "Раннее детство и пластичность",
    "zh": "幼年期与可塑性",
    "ja": "幼児期と可塑性",
    "de": "Frühe Kindheit und Plastizität"
  },
  "Childhood and myelination": {
    "fr": "Enfance et myélinisation",
    "tr": "Çocukluk ve miyelinizasyon",
    "es": "Infancia y mielinización",
    "ru": "Детство и миелинизация",
    "zh": "儿童期与髓鞘形成",
    "ja": "小児期と髄鞘形成",
    "de": "Kindheit und Myelinisierung"
  },
  "Adolescence": {
    "fr": "Adolescence",
    "tr": "Ergenlik",
    "es": "Adolescencia",
    "ru": "Подростковый возраст",
    "zh": "青春期",
    "ja": "思春期",
    "de": "Adoleszenz"
  },
  "Adult brain": {
    "fr": "Cerveau adulte",
    "tr": "Yetişkin beyni",
    "es": "Cerebro adulto",
    "ru": "Мозг взрослого",
    "zh": "成人脑",
    "ja": "成人の脳",
    "de": "Erwachsenes Gehirn"
  },
  "Physiological aging": {
    "fr": "Vieillissement physiologique",
    "tr": "Fizyolojik yaşlanma",
    "es": "Envejecimiento fisiológico",
    "ru": "Физиологическое старение",
    "zh": "生理性衰老",
    "ja": "生理的加齢",
    "de": "Physiologisches Altern"
  },
  "Molecular vulnerability": {
    "fr": "Vulnérabilité moléculaire",
    "tr": "Moleküler kırılganlık",
    "es": "Vulnerabilidad molecular",
    "ru": "Молекулярная уязвимость",
    "zh": "分子易损性",
    "ja": "分子レベルの脆弱性",
    "de": "Molekulare Vulnerabilität"
  },
  "Preclinical and prodromal phase": {
    "fr": "Phase préclinique et prodromique",
    "tr": "Preklinik ve prodromal evre",
    "es": "Fase preclínica y prodrómica",
    "ru": "Доклиническая и продромальная фаза",
    "zh": "临床前期与前驱期",
    "ja": "前臨床期と前駆期",
    "de": "Präklinische und prodromale Phase"
  },
  "Nigrostriatal degeneration and clinical Parkinson disease": {
    "fr": "Dégénérescence nigrostriée et maladie de Parkinson clinique",
    "tr": "Nigrostriatal dejenerasyon ve klinik Parkinson hastalığı",
    "es": "Degeneración nigroestriatal y enfermedad de Parkinson clínica",
    "ru": "Нигростриарная дегенерация и клиническая болезнь Паркинсона",
    "zh": "黑质纹状体变性与临床帕金森病",
    "ja": "黒質線条体変性と臨床期パーキンソン病",
    "de": "Nigrostriatale Degeneration und klinische Parkinson-Krankheit"
  },
  "Prenatal": {
    "fr": "Prénatal",
    "tr": "Doğum öncesi",
    "es": "Prenatal",
    "ru": "Пренатальный период",
    "zh": "产前期",
    "ja": "出生前",
    "de": "Pränatal"
  },
  "Postnatal": {
    "fr": "Postnatal",
    "tr": "Doğum sonrası",
    "es": "Posnatal",
    "ru": "Постнатальный период",
    "zh": "出生后",
    "ja": "出生後",
    "de": "Postnatal"
  },
  "Maturation and aging": {
    "fr": "Maturation et vieillissement",
    "tr": "Olgunlaşma ve yaşlanma",
    "es": "Maduración y envejecimiento",
    "ru": "Созревание и старение",
    "zh": "成熟与衰老",
    "ja": "成熟と加齢",
    "de": "Reifung und Altern"
  },
  "Neurodegeneration • Parkinson": {
    "fr": "Neurodégénérescence • Parkinson",
    "tr": "Nörodejenerasyon • Parkinson",
    "es": "Neurodegeneración • Parkinson",
    "ru": "Нейродегенерация • Паркинсон",
    "zh": "神经退行性变 • 帕金森病",
    "ja": "神経変性 • パーキンソン病",
    "de": "Neurodegeneration • Parkinson"
  },
  "Periods": {
    "fr": "Périodes",
    "tr": "Dönemler",
    "es": "Períodos",
    "ru": "Периоды",
    "zh": "时期",
    "ja": "時期",
    "de": "Zeiträume"
  },
  "Stages": {
    "fr": "Étapes",
    "tr": "Evreler",
    "es": "Etapas",
    "ru": "Этапы",
    "zh": "阶段",
    "ja": "段階",
    "de": "Phasen"
  },
  "Stage": {
    "fr": "Étape",
    "tr": "Evre",
    "es": "Etapa",
    "ru": "Этап",
    "zh": "阶段",
    "ja": "段階",
    "de": "Phase"
  },
  "Cellular and molecular mechanisms": {
    "fr": "Mécanismes cellulaires et moléculaires",
    "tr": "Hücresel ve moleküler mekanizmalar",
    "es": "Mecanismos celulares y moleculares",
    "ru": "Клеточные и молекулярные механизмы",
    "zh": "细胞与分子机制",
    "ja": "細胞・分子機構",
    "de": "Zelluläre und molekulare Mechanismen"
  },
  "Functional significance": {
    "fr": "Signification fonctionnelle",
    "tr": "İşlevsel önem",
    "es": "Importancia funcional",
    "ru": "Функциональное значение",
    "zh": "功能意义",
    "ja": "機能的意義",
    "de": "Funktionelle Bedeutung"
  },
  "← Previous stage": {
    "fr": "← Étape précédente",
    "tr": "← Önceki evre",
    "es": "← Etapa anterior",
    "ru": "← Предыдущий этап",
    "zh": "← 上一阶段",
    "ja": "← 前の段階",
    "de": "← Vorherige Phase"
  },
  "Next stage →": {
    "fr": "Étape suivante →",
    "tr": "Sonraki evre →",
    "es": "Etapa siguiente →",
    "ru": "Следующий этап →",
    "zh": "下一阶段 →",
    "ja": "次の段階 →",
    "de": "Nächste Phase →"
  },
  "Stage references": {
    "fr": "Références de l’étape",
    "tr": "Evre kaynakları",
    "es": "Referencias de la etapa",
    "ru": "Источники этапа",
    "zh": "阶段参考文献",
    "ja": "段階の参考文献",
    "de": "Literatur zur Phase"
  },
  "NALIA EM conceptual plate": {
    "fr": "Planche conceptuelle NALIA EM",
    "tr": "NALIA EM kavramsal çizimi",
    "es": "Lámina conceptual NALIA EM",
    "ru": "Концептуальная схема NALIA EM",
    "zh": "NALIA EM 概念图",
    "ja": "NALIA EM 概念図",
    "de": "NALIA-Konzeptgrafik"
  },
  "Explanatory diagram, not quantitatively scaled.": {
    "fr": "Schéma explicatif, sans échelle quantitative.",
    "tr": "Açıklayıcı şema, nicel ölçekli değildir.",
    "es": "Esquema explicativo, sin escala cuantitativa.",
    "ru": "Пояснительная схема, без количественного масштаба.",
    "zh": "解释性示意图，非定量比例。",
    "ja": "説明図、定量的な縮尺なし。",
    "de": "Erklärende Grafik, nicht maßstabsgetreu."
  },
  "Original image and attribution": {
    "fr": "Image originale et attribution",
    "tr": "Özgün görsel ve atıf",
    "es": "Imagen original y atribución",
    "ru": "Исходное изображение и авторство",
    "zh": "原图与署名",
    "ja": "原画像と出典",
    "de": "Originalbild und Urheberangabe"
  }
};
/* Chronology and scientific context, original Romanian/English retained. */
Object.assign(ndLocale,{
  "Week 3 after fertilization": {
    "fr": "3e semaine après la fécondation",
    "tr": "Döllenmeden sonraki 3. hafta",
    "es": "Semana 3 tras la fecundación",
    "ru": "3-я неделя после оплодотворения",
    "zh": "受精后第3周",
    "ja": "受精後第3週",
    "de": "3. Woche nach der Befruchtung"
  },
  "Weeks 3–4 after fertilization": {
    "fr": "3e–4e semaines après la fécondation",
    "tr": "Döllenmeden sonraki 3–4. haftalar",
    "es": "Semanas 3–4 tras la fecundación",
    "ru": "3–4-я недели после оплодотворения",
    "zh": "受精后第3–4周",
    "ja": "受精後第3〜4週",
    "de": "3.–4. Woche nach der Befruchtung"
  },
  "Weeks 4–8 after fertilization": {
    "fr": "4e–8e semaines après la fécondation",
    "tr": "Döllenmeden sonraki 4–8. haftalar",
    "es": "Semanas 4–8 tras la fecundación",
    "ru": "4–8-я недели после оплодотворения",
    "zh": "受精后第4–8周",
    "ja": "受精後第4〜8週",
    "de": "4.–8. Woche nach der Befruchtung"
  },
  "From embryonic stages, prominent in the first half of fetal development": {
    "fr": "Dès la période embryonnaire, particulièrement marqué durant la première moitié du développement fœtal",
    "tr": "Embriyonik dönemden itibaren, fetal gelişimin ilk yarısında belirgin",
    "es": "Desde la etapa embrionaria, destacado en la primera mitad del desarrollo fetal",
    "ru": "С эмбрионального периода, особенно выражено в первой половине внутриутробного развития плода",
    "zh": "始于胚胎期，在胎儿发育前半期尤为显著",
    "ja": "胚期から始まり、胎児期前半に顕著",
    "de": "Ab der Embryonalperiode, besonders ausgeprägt in der ersten Hälfte der Fetalentwicklung"
  },
  "Second half of fetal development": {
    "fr": "Seconde moitié du développement fœtal",
    "tr": "Fetal gelişimin ikinci yarısı",
    "es": "Segunda mitad del desarrollo fetal",
    "ru": "Вторая половина развития плода",
    "zh": "胎儿发育后半期",
    "ja": "胎児期後半",
    "de": "Zweite Hälfte der Fetalentwicklung"
  },
  "Birth – first months": {
    "fr": "Naissance – premiers mois",
    "tr": "Doğum – ilk aylar",
    "es": "Nacimiento – primeros meses",
    "ru": "Рождение — первые месяцы",
    "zh": "出生至最初数月",
    "ja": "出生〜生後数か月",
    "de": "Geburt bis zu den ersten Lebensmonaten"
  },
  "0–3 years, approximate interval": {
    "fr": "0–3 ans, intervalle approximatif",
    "tr": "0–3 yaş, yaklaşık aralık",
    "es": "0–3 años, intervalo aproximado",
    "ru": "0–3 года, ориентировочный интервал",
    "zh": "0–3岁，近似年龄范围",
    "ja": "0〜3歳（目安）",
    "de": "0–3 Jahre, ungefährer Zeitraum"
  },
  "Childhood – adolescence, overlapping processes": {
    "fr": "Enfance – adolescence, processus qui se chevauchent",
    "tr": "Çocukluk – ergenlik, örtüşen süreçler",
    "es": "Infancia – adolescencia, procesos superpuestos",
    "ru": "Детство — подростковый возраст, перекрывающиеся процессы",
    "zh": "儿童期至青春期，过程相互重叠",
    "ja": "小児期〜思春期（過程は重複）",
    "de": "Kindheit bis Jugend, überlappende Prozesse"
  },
  "Adolescence and early adulthood": {
    "fr": "Adolescence et début de l’âge adulte",
    "tr": "Ergenlik ve erken yetişkinlik",
    "es": "Adolescencia y adultez temprana",
    "ru": "Подростковый возраст и ранняя взрослость",
    "zh": "青春期及成年早期",
    "ja": "思春期および成人期初期",
    "de": "Jugend und frühes Erwachsenenalter"
  },
  "Adulthood": {
    "fr": "Âge adulte",
    "tr": "Yetişkinlik",
    "es": "Edad adulta",
    "ru": "Взрослый возраст",
    "zh": "成年期",
    "ja": "成人期",
    "de": "Erwachsenenalter"
  },
  "Later adulthood, individual trajectory": {
    "fr": "Âge adulte avancé, trajectoire individuelle",
    "tr": "İleri yetişkinlik, bireysel seyir",
    "es": "Adultez tardía, trayectoria individual",
    "ru": "Поздний взрослый возраст, индивидуальная траектория",
    "zh": "成年晚期，个体发展轨迹",
    "ja": "成人期後半（個人差あり）",
    "de": "Späteres Erwachsenenalter, individueller Verlauf"
  },
  "Variable biological onset, no fixed age": {
    "fr": "Début biologique variable, sans âge fixe",
    "tr": "Biyolojik başlangıç değişkendir, sabit bir yaş yoktur",
    "es": "Inicio biológico variable, sin edad fija",
    "ru": "Вариабельное биологическое начало, без фиксированного возраста",
    "zh": "生物学起始时间不定，无固定年龄",
    "ja": "生物学的発症時期は多様で、一定の年齢はない",
    "de": "Variabler biologischer Beginn, kein festes Alter"
  },
  "Variable; sometimes years before diagnosis": {
    "fr": "Variable ; parfois des années avant le diagnostic",
    "tr": "Değişken; bazen tanıdan yıllar önce",
    "es": "Variable; a veces años antes del diagnóstico",
    "ru": "Вариабельно; иногда за годы до диагностики",
    "zh": "时间不定；有时在诊断前数年",
    "ja": "時期は多様で、診断の数年前の場合もある",
    "de": "Variabel; mitunter Jahre vor der Diagnose"
  },
  "Clinical manifestation at variable ages": {
    "fr": "Manifestation clinique à des âges variables",
    "tr": "Klinik belirtiler farklı yaşlarda ortaya çıkar",
    "es": "Manifestación clínica a edades variables",
    "ru": "Клинические проявления в разном возрасте",
    "zh": "临床表现出现年龄不定",
    "ja": "臨床症状の出現年齢は多様",
    "de": "Klinische Manifestation in unterschiedlichem Alter"
  },
  "Explore nervous system development from intrauterine life through adulthood, physiological aging and Parkinson-related neurodegenerative mechanisms.": {
    "fr": "Explorez le développement du système nerveux de la vie intra-utérine à l’âge adulte, le vieillissement physiologique et les mécanismes neurodégénératifs associés à la maladie de Parkinson.",
    "tr": "Sinir sisteminin rahim içi dönemden yetişkinliğe gelişimini, fizyolojik yaşlanmayı ve Parkinson hastalığıyla ilişkili nörodejeneratif mekanizmaları inceleyin.",
    "es": "Explore el desarrollo del sistema nervioso desde la vida intrauterina hasta la edad adulta, el envejecimiento fisiológico y los mecanismos neurodegenerativos asociados a la enfermedad de Parkinson.",
    "ru": "Изучите развитие нервной системы от внутриутробного периода до взрослого возраста, физиологическое старение и механизмы нейродегенерации при болезни Паркинсона.",
    "zh": "探索从宫内期到成年期的神经系统发育、生理性衰老以及与帕金森病相关的神经退行性机制。",
    "ja": "胎内期から成人期までの神経系の発達、生理的加齢、パーキンソン病に関連する神経変性機構を学びます。",
    "de": "Erkunden Sie die Entwicklung des Nervensystems vom intrauterinen Leben bis zum Erwachsenenalter, die physiologische Alterung und Parkinson-assoziierte neurodegenerative Mechanismen."
  },
  "Prenatal timing uses postfertilisation age (approximately two weeks less than obstetric gestational age). Processes overlap. Figures using gestational age are marked with the abbreviation GW.": {
    "fr": "La chronologie prénatale utilise l’âge post-fécondation (environ deux semaines de moins que l’âge gestationnel obstétrical). Les processus se chevauchent. La neurodégénérescence pathologique suit des trajectoires distinctes de la maturation et du vieillissement.",
    "tr": "Doğum öncesi zamanlama döllenme sonrası yaşı esas alır (obstetrik gebelik yaşından yaklaşık iki hafta daha az). Süreçler örtüşür. Patolojik nörodejenerasyonun seyri olgunlaşma ve yaşlanmadan farklıdır.",
    "es": "La cronología prenatal utiliza la edad posfecundación (aproximadamente dos semanas menos que la edad gestacional obstétrica). Los procesos se superponen. La neurodegeneración patológica sigue trayectorias distintas de la maduración y el envejecimiento.",
    "ru": "Пренатальная хронология использует возраст после оплодотворения (примерно на две недели меньше акушерского срока беременности). Процессы перекрываются. Патологическая нейродегенерация имеет траектории, отличные от созревания и старения.",
    "zh": "产前时间采用受精后年龄（比产科孕龄约少两周）。各过程相互重叠。病理性神经退行性变的进程不同于成熟与衰老。",
    "ja": "出生前の時期は受精後年齢（産科的妊娠週数より約2週間短い）で示します。各過程は重複します。病的な神経変性は成熟や加齢とは異なる経過をたどります。",
    "de": "Die pränatale Zeitangabe verwendet das Alter nach Befruchtung (etwa zwei Wochen weniger als das geburtshilfliche Gestationsalter). Prozesse überlappen sich. Pathologische Neurodegeneration verläuft anders als Reifung und Alterung."
  },
  "Physiological maturation and aging have trajectories distinct from the progression of Parkinson’s disease. The relationship between prenatal development and later susceptibility remains an area of research.": {
    "fr": "Perspective de vie entière : la maturation et le vieillissement ne conduisent pas nécessairement à la maladie de Parkinson. La vulnérabilité prénatale et le risque ultérieur constituent des sujets de recherche distincts d’une causalité démontrée.",
    "tr": "Yaşam boyu bakış: olgunlaşma ve yaşlanma Parkinson hastalığına zorunlu bir ilerleme oluşturmaz. Doğum öncesi yatkınlık ve sonraki risk, kanıtlanmış nedensellikten ayrı araştırma konularıdır.",
    "es": "Perspectiva del ciclo vital: la maduración y el envejecimiento no constituyen una progresión inevitable hacia la enfermedad de Parkinson. La vulnerabilidad prenatal y el riesgo posterior son temas de investigación distintos de la causalidad demostrada.",
    "ru": "Перспектива жизненного цикла: созревание и старение не означают неизбежного развития болезни Паркинсона. Пренатальная уязвимость и последующий риск — темы исследований, отличные от доказанной причинности.",
    "zh": "全生命周期视角：成熟与衰老并不必然发展为帕金森病。产前易感性与后期风险是研究议题，不等同于已证实的因果关系。",
    "ja": "生涯の視点：成熟や加齢は必ずしもパーキンソン病への進行を意味しません。出生前の脆弱性と後年のリスクは、実証された因果関係とは区別される研究課題です。",
    "de": "Lebenslaufperspektive: Reifung und Alterung führen nicht zwangsläufig zur Parkinson-Krankheit. Pränatale Vulnerabilität und späteres Risiko sind Forschungsfragen und von nachgewiesener Kausalität zu unterscheiden."
  },
  "Fetus in uterus": {
    "fr": "Fœtus dans l’utérus",
    "tr": "Rahim içindeki fetüs",
    "es": "Feto en el útero",
    "ru": "Плод в матке",
    "zh": "子宫内胎儿",
    "ja": "子宮内の胎児",
    "de": "Fötus in der Gebärmutter"
  },
  "Intrauterine context: anatomical illustration, with no specified fetal age.": {
    "fr": "Contexte intra-utérin : illustration anatomique, sans âge fœtal précisé.",
    "tr": "Rahim içi bağlam: fetal yaş belirtilmeden anatomik çizim.",
    "es": "Contexto intrauterino: ilustración anatómica sin edad fetal especificada.",
    "ru": "Внутриутробный контекст: анатомическая иллюстрация без указания возраста плода.",
    "zh": "宫内情境：解剖示意图，未指定胎龄。",
    "ja": "胎内の状況：胎児年齢を特定しない解剖学的図。",
    "de": "Intrauteriner Kontext: anatomische Darstellung ohne Angabe des fetalen Alters."
  }
});
Object.assign(ndLocale,{
  "Week 3 after fertilization": {
    "fr": "3e semaine après la fécondation",
    "tr": "Döllenmeden sonra 3. hafta",
    "es": "Semana 3 tras la fecundación",
    "ru": "3-я неделя после оплодотворения",
    "zh": "受精后第3周",
    "ja": "受精後第3週",
    "de": "3. Woche nach der Befruchtung"
  },
  "Weeks 3–4 after fertilization": {
    "fr": "Semaines 3–4 après la fécondation",
    "tr": "Döllenmeden sonra 3–4. haftalar",
    "es": "Semanas 3–4 tras la fecundación",
    "ru": "3–4-я недели после оплодотворения",
    "zh": "受精后第3–4周",
    "ja": "受精後第3～4週",
    "de": "3.–4. Woche nach der Befruchtung"
  },
  "Weeks 4–8 after fertilization": {
    "fr": "Semaines 4–8 après la fécondation",
    "tr": "Döllenmeden sonra 4–8. haftalar",
    "es": "Semanas 4–8 tras la fecundación",
    "ru": "4–8-я недели после оплодотворения",
    "zh": "受精后第4–8周",
    "ja": "受精後第4～8週",
    "de": "4.–8. Woche nach der Befruchtung"
  },
  "From embryonic stages, prominent in the first half of fetal development": {
    "fr": "Dès la période embryonnaire, particulièrement durant la première moitié du développement fœtal",
    "tr": "Embriyonik dönemden itibaren, özellikle fetal gelişimin ilk yarısında",
    "es": "Desde la etapa embrionaria, especialmente en la primera mitad del desarrollo fetal",
    "ru": "С эмбрионального периода, особенно в первой половине развития плода",
    "zh": "始于胚胎期，在胎儿发育前半期尤为显著",
    "ja": "胚子期から始まり、胎児発生の前半に顕著",
    "de": "Ab der Embryonalzeit, besonders in der ersten Hälfte der Fetalentwicklung"
  },
  "Second half of fetal development": {
    "fr": "Seconde moitié du développement fœtal",
    "tr": "Fetal gelişimin ikinci yarısı",
    "es": "Segunda mitad del desarrollo fetal",
    "ru": "Вторая половина развития плода",
    "zh": "胎儿发育后半期",
    "ja": "胎児発生の後半",
    "de": "Zweite Hälfte der Fetalentwicklung"
  },
  "Birth – first months": {
    "fr": "Naissance – premiers mois",
    "tr": "Doğum – ilk aylar",
    "es": "Nacimiento – primeros meses",
    "ru": "Рождение — первые месяцы",
    "zh": "出生至最初数月",
    "ja": "出生から生後数か月",
    "de": "Geburt bis zu den ersten Monaten"
  },
  "0–3 years, approximate interval": {
    "fr": "0–3 ans, intervalle approximatif",
    "tr": "0–3 yaş, yaklaşık aralık",
    "es": "0–3 años, intervalo aproximado",
    "ru": "0–3 года, приблизительный интервал",
    "zh": "0–3岁，近似范围",
    "ja": "0～3歳、おおよその期間",
    "de": "0–3 Jahre, ungefährer Zeitraum"
  },
  "Childhood – adolescence, overlapping processes": {
    "fr": "Enfance – adolescence, processus concomitants",
    "tr": "Çocukluk – ergenlik, örtüşen süreçler",
    "es": "Infancia – adolescencia, procesos superpuestos",
    "ru": "Детство — подростковый возраст, перекрывающиеся процессы",
    "zh": "儿童期至青春期，过程相互重叠",
    "ja": "小児期から思春期、重複する過程",
    "de": "Kindheit bis Adoleszenz, überlappende Prozesse"
  },
  "Adolescence and early adulthood": {
    "fr": "Adolescence et début de l’âge adulte",
    "tr": "Ergenlik ve erken yetişkinlik",
    "es": "Adolescencia y adultez temprana",
    "ru": "Подростковый возраст и ранняя взрослость",
    "zh": "青春期及成年早期",
    "ja": "思春期と成人期初期",
    "de": "Adoleszenz und frühes Erwachsenenalter"
  },
  "Adulthood": {
    "fr": "Âge adulte",
    "tr": "Yetişkinlik",
    "es": "Edad adulta",
    "ru": "Взрослый возраст",
    "zh": "成年期",
    "ja": "成人期",
    "de": "Erwachsenenalter"
  },
  "Later adulthood, individual trajectory": {
    "fr": "Âge adulte avancé, trajectoire individuelle",
    "tr": "İleri yetişkinlik, bireysel seyir",
    "es": "Adultez tardía, trayectoria individual",
    "ru": "Поздний взрослый возраст, индивидуальная траектория",
    "zh": "成年晚期，个体化进程",
    "ja": "成人期後期、個人差のある経過",
    "de": "Späteres Erwachsenenalter, individueller Verlauf"
  },
  "Variable biological onset, no fixed age": {
    "fr": "Début biologique variable, sans âge fixe",
    "tr": "Biyolojik başlangıç değişkendir, sabit yaş yoktur",
    "es": "Inicio biológico variable, sin edad fija",
    "ru": "Вариабельное биологическое начало, без фиксированного возраста",
    "zh": "生物学起始时间不一，无固定年龄",
    "ja": "生物学的発症時期は多様で、一定の年齢はない",
    "de": "Variabler biologischer Beginn, kein festes Alter"
  },
  "Variable; sometimes years before diagnosis": {
    "fr": "Variable ; parfois des années avant le diagnostic",
    "tr": "Değişken; bazen tanıdan yıllar önce",
    "es": "Variable; a veces años antes del diagnóstico",
    "ru": "Вариабельно; иногда за годы до диагноза",
    "zh": "时间不一，有时早于诊断数年",
    "ja": "多様で、診断の数年前の場合もある",
    "de": "Variabel; teilweise Jahre vor der Diagnose"
  },
  "Clinical manifestation at variable ages": {
    "fr": "Manifestation clinique à des âges variables",
    "tr": "Klinik belirtiler farklı yaşlarda ortaya çıkar",
    "es": "Manifestación clínica a edades variables",
    "ru": "Клиническое проявление в различном возрасте",
    "zh": "临床表现出现年龄不一",
    "ja": "臨床症状の出現年齢は多様",
    "de": "Klinische Manifestation in unterschiedlichem Alter"
  }
});
/* Full scientific translations: physiological aging and Parkinson stages 11–14. */
Object.assign(ndLocale,{
  "Volumes and white matter properties change differently across regions. Processing speed and functional reserve may change; extensive progressive neuronal loss is more characteristic of certain diseases than healthy aging.": {
    "fr": "Les volumes et les propriétés de la substance blanche évoluent différemment selon les régions. La vitesse de traitement et la réserve fonctionnelle peuvent changer ; une perte neuronale progressive étendue caractérise davantage certaines maladies que le vieillissement sain.",
    "tr": "Hacimler ve beyaz cevher özellikleri bölgelere göre farklı biçimde değişir. İşlem hızı ve işlevsel rezerv değişebilir; yaygın ilerleyici nöron kaybı sağlıklı yaşlanmadan çok bazı hastalıkların özelliğidir.",
    "es": "Los volúmenes y las propiedades de la sustancia blanca cambian de manera diferente según la región. La velocidad de procesamiento y la reserva funcional pueden cambiar; la pérdida neuronal progresiva extensa es más característica de ciertas enfermedades que del envejecimiento saludable.",
    "ru": "Объёмы и свойства белого вещества изменяются неодинаково в разных областях. Скорость обработки информации и функциональный резерв могут меняться; обширная прогрессирующая потеря нейронов характернее для некоторых заболеваний, чем для здорового старения.",
    "zh": "不同脑区的体积和白质特性变化各异。信息处理速度和功能储备可能改变；广泛的进行性神经元丢失更常见于某些疾病，而非健康衰老。",
    "ja": "脳の体積や白質の特性は領域ごとに異なる変化を示す。情報処理速度や機能的予備能は変化しうる。広範な進行性神経細胞脱落は健康な加齢よりも特定の疾患に特徴的である。",
    "de": "Volumina und Eigenschaften der weißen Substanz verändern sich regional unterschiedlich. Verarbeitungsgeschwindigkeit und funktionelle Reserve können sich ändern; ein ausgeprägter fortschreitender Neuronenverlust ist eher für bestimmte Erkrankungen als für gesundes Altern charakteristisch."
  },
  "Metabolic, inflammatory and repair changes can influence resilience; their extent varies among individuals.": {
    "fr": "Les modifications métaboliques, inflammatoires et des mécanismes de réparation peuvent influencer la résilience ; leur ampleur varie selon les individus.",
    "tr": "Metabolik, inflamatuvar ve onarım süreçlerindeki değişiklikler dayanıklılığı etkileyebilir; bunların düzeyi kişiden kişiye değişir.",
    "es": "Los cambios metabólicos, inflamatorios y de reparación pueden influir en la resiliencia; su magnitud varía entre individuos.",
    "ru": "Метаболические и воспалительные изменения, а также изменения репарации могут влиять на устойчивость; их выраженность индивидуальна.",
    "zh": "代谢、炎症和修复过程的变化可能影响韧性，其程度因人而异。",
    "ja": "代謝、炎症、修復機構の変化はレジリエンスに影響しうる。その程度には個人差がある。",
    "de": "Metabolische, entzündliche und reparative Veränderungen können die Resilienz beeinflussen; ihr Ausmaß variiert individuell."
  },
  "Aging is a physiological trajectory; plasticity and function of many networks persist.": {
    "fr": "Le vieillissement est une trajectoire physiologique ; la plasticité et la fonction de nombreux réseaux persistent.",
    "tr": "Yaşlanma fizyolojik bir süreçtir; birçok ağın plastisitesi ve işlevi sürer.",
    "es": "El envejecimiento es una trayectoria fisiológica; persisten la plasticidad y la función de numerosas redes.",
    "ru": "Старение — физиологическая траектория; пластичность и функция многих сетей сохраняются.",
    "zh": "衰老是一种生理过程；许多神经网络仍保持可塑性与功能。",
    "ja": "加齢は生理的な過程であり、多くのネットワークの可塑性と機能は維持される。",
    "de": "Altern ist ein physiologischer Verlauf; Plastizität und Funktion vieler Netzwerke bleiben erhalten."
  },
  "Distinct conceptual trajectories, without quantitative data or a universal age threshold.": {
    "fr": "Trajectoires conceptuelles distinctes, sans données quantitatives ni seuil d’âge universel.",
    "tr": "Nicel veri veya evrensel yaş eşiği içermeyen farklı kavramsal seyirler.",
    "es": "Trayectorias conceptuales distintas, sin datos cuantitativos ni umbral de edad universal.",
    "ru": "Различные концептуальные траектории без количественных данных или универсального возрастного порога.",
    "zh": "不同的概念性轨迹，不含定量数据或统一年龄阈值。",
    "ja": "異なる概念的経過を示す。定量データや普遍的な年齢閾値はない。",
    "de": "Unterschiedliche konzeptionelle Verläufe ohne quantitative Daten oder universelle Altersgrenze."
  },
  "In Parkinson disease, interactions among genetic susceptibility, age and environmental factors can compromise homeostasis. Synaptic, mitochondrial and lysosomal dysfunction can reinforce one another. No universal initiating sequence has been established.": {
    "fr": "Dans la maladie de Parkinson, les interactions entre susceptibilité génétique, âge et facteurs environnementaux peuvent compromettre l’homéostasie. Les dysfonctions synaptiques, mitochondriales et lysosomales peuvent se renforcer mutuellement. Aucune séquence initiale universelle n’a été établie.",
    "tr": "Parkinson hastalığında genetik yatkınlık, yaş ve çevresel faktörler arasındaki etkileşimler homeostazı bozabilir. Sinaptik, mitokondriyal ve lizozomal işlev bozuklukları birbirini güçlendirebilir. Evrensel bir başlangıç dizisi gösterilmemiştir.",
    "es": "En la enfermedad de Parkinson, las interacciones entre susceptibilidad genética, edad y factores ambientales pueden comprometer la homeostasis. Las disfunciones sináptica, mitocondrial y lisosomal pueden reforzarse mutuamente. No se ha establecido una secuencia inicial universal.",
    "ru": "При болезни Паркинсона взаимодействие генетической предрасположенности, возраста и факторов среды может нарушать гомеостаз. Синаптическая, митохондриальная и лизосомальная дисфункции могут взаимно усиливаться. Универсальная начальная последовательность не установлена.",
    "zh": "在帕金森病中，遗传易感性、年龄与环境因素之间的相互作用可能破坏稳态。突触、线粒体和溶酶体功能障碍可能相互加剧。尚未确定普遍适用的起始顺序。",
    "ja": "パーキンソン病では、遺伝的感受性、年齢、環境因子の相互作用が恒常性を損なう可能性がある。シナプス、ミトコンドリア、リソソームの機能障害は相互に増強しうる。普遍的な発症機序の順序は確立されていない。",
    "de": "Bei der Parkinson-Krankheit können Wechselwirkungen zwischen genetischer Suszeptibilität, Alter und Umweltfaktoren die Homöostase beeinträchtigen. Synaptische, mitochondriale und lysosomale Funktionsstörungen können einander verstärken. Eine universelle initiale Abfolge ist nicht belegt."
  },
  "SNCA, LRRK2, GBA1, PINK1 and PRKN illustrate pathways involving protein aggregation, vesicle traffic, lysosomal function and mitochondrial quality control.": {
    "fr": "SNCA, LRRK2, GBA1, PINK1 et PRKN illustrent des voies impliquant l’agrégation protéique, le trafic vésiculaire, la fonction lysosomale et le contrôle qualité mitochondrial.",
    "tr": "SNCA, LRRK2, GBA1, PINK1 ve PRKN protein agregasyonu, vezikül trafiği, lizozomal işlev ve mitokondriyal kalite kontrolünü içeren yolakları örnekler.",
    "es": "SNCA, LRRK2, GBA1, PINK1 y PRKN ilustran vías relacionadas con la agregación proteica, el tráfico vesicular, la función lisosomal y el control de calidad mitocondrial.",
    "ru": "SNCA, LRRK2, GBA1, PINK1 и PRKN иллюстрируют пути, связанные с агрегацией белков, везикулярным транспортом, функцией лизосом и контролем качества митохондрий.",
    "zh": "SNCA、LRRK2、GBA1、PINK1 和 PRKN 体现了涉及蛋白质聚集、囊泡运输、溶酶体功能和线粒体质量控制的通路。",
    "ja": "SNCA、LRRK2、GBA1、PINK1、PRKNは、タンパク質凝集、小胞輸送、リソソーム機能、ミトコンドリア品質管理に関わる経路を例示する。",
    "de": "SNCA, LRRK2, GBA1, PINK1 und PRKN veranschaulichen Signal- und Funktionswege der Proteinaggregation, des Vesikeltransports, der lysosomalen Funktion und der mitochondrialen Qualitätskontrolle."
  },
  "Energy deficits, oxidative stress and synaptic dysfunction can reduce vulnerable neuronal resilience before motor symptoms.": {
    "fr": "Les déficits énergétiques, le stress oxydatif et la dysfonction synaptique peuvent réduire la résilience des neurones vulnérables avant les symptômes moteurs.",
    "tr": "Enerji yetersizliği, oksidatif stres ve sinaptik işlev bozukluğu, motor belirtilerden önce hassas nöronların dayanıklılığını azaltabilir.",
    "es": "Los déficits energéticos, el estrés oxidativo y la disfunción sináptica pueden reducir la resiliencia de las neuronas vulnerables antes de los síntomas motores.",
    "ru": "Энергетический дефицит, окислительный стресс и синаптическая дисфункция могут снижать устойчивость уязвимых нейронов до появления двигательных симптомов.",
    "zh": "能量不足、氧化应激和突触功能障碍可能在运动症状出现前降低易损神经元的韧性。",
    "ja": "エネルギー不足、酸化ストレス、シナプス機能障害は運動症状に先行して脆弱な神経細胞の抵抗力を低下させうる。",
    "de": "Energiedefizite, oxidativer Stress und synaptische Funktionsstörungen können die Widerstandsfähigkeit vulnerabler Neuronen bereits vor motorischen Symptomen vermindern."
  },
  "Molecular network with reciprocal interactions, not an obligatory causal sequence.": {
    "fr": "Réseau moléculaire avec interactions réciproques, et non une séquence causale obligatoire.",
    "tr": "Karşılıklı etkileşimleri gösteren moleküler ağ; zorunlu bir nedensel sıra değildir.",
    "es": "Red molecular con interacciones recíprocas, no una secuencia causal obligatoria.",
    "ru": "Молекулярная сеть с взаимными взаимодействиями, а не обязательная причинная последовательность.",
    "zh": "具有双向相互作用的分子网络，而非必然的因果顺序。",
    "ja": "相互作用を示す分子ネットワークであり、必然的な因果順序ではない。",
    "de": "Molekulares Netzwerk mit wechselseitigen Interaktionen, keine zwangsläufige Kausalkette."
  },
  "Pathology may precede motor signs. Hyposmia, constipation and REM sleep behavior disorder are possible prodromal markers with differing specificity. Trajectories may initially involve different central or peripheral territories.": {
    "fr": "La pathologie peut précéder les signes moteurs. L’hyposmie, la constipation et le trouble du comportement en sommeil paradoxal sont des marqueurs prodromaux possibles de spécificité variable. Les trajectoires peuvent initialement impliquer différents territoires centraux ou périphériques.",
    "tr": "Patoloji motor bulgulardan önce başlayabilir. Hiposmi, kabızlık ve REM uykusu davranış bozukluğu, özgüllükleri farklı olası prodromal belirteçlerdir. Hastalık seyri başlangıçta farklı merkezi veya periferik bölgeleri içerebilir.",
    "es": "La patología puede preceder a los signos motores. La hiposmia, el estreñimiento y el trastorno de conducta del sueño REM son posibles marcadores prodrómicos con distinta especificidad. Las trayectorias pueden implicar inicialmente diferentes territorios centrales o periféricos.",
    "ru": "Патология может предшествовать двигательным признакам. Гипосмия, запор и расстройство поведения в фазе быстрого сна — возможные продромальные маркеры различной специфичности. На ранних этапах могут вовлекаться различные центральные или периферические области.",
    "zh": "病理变化可能早于运动体征。嗅觉减退、便秘和快速眼动睡眠行为障碍是可能的前驱期标志物，其特异性各异。疾病进程最初可能涉及不同的中枢或外周区域。",
    "ja": "病理変化は運動徴候に先行しうる。嗅覚低下、便秘、REM睡眠行動障害は特異度の異なる前駆期マーカー候補である。初期には異なる中枢または末梢領域が関与する場合がある。",
    "de": "Die Pathologie kann motorischen Zeichen vorausgehen. Hyposmie, Obstipation und REM-Schlaf-Verhaltensstörung sind mögliche prodromale Marker mit unterschiedlicher Spezifität. Zu Beginn können unterschiedliche zentrale oder periphere Bereiche betroffen sein."
  },
  "Alpha-synuclein aggregates and altered synaptic function are relevant in many forms of Parkinson disease; propagation patterns are heterogeneous.": {
    "fr": "Les agrégats d’alpha-synucléine et l’altération de la fonction synaptique sont pertinents dans de nombreuses formes de maladie de Parkinson ; les schémas de propagation sont hétérogènes.",
    "tr": "Alfa-sinüklein agregatları ve değişen sinaptik işlev, Parkinson hastalığının birçok formunda önemlidir; yayılım örüntüleri heterojendir.",
    "es": "Los agregados de alfa-sinucleína y la alteración de la función sináptica son relevantes en muchas formas de enfermedad de Parkinson; los patrones de propagación son heterogéneos.",
    "ru": "Агрегаты альфа-синуклеина и нарушение синаптической функции значимы при многих формах болезни Паркинсона; паттерны распространения неоднородны.",
    "zh": "α-突触核蛋白聚集及突触功能改变与多种帕金森病形式相关；其传播模式具有异质性。",
    "ja": "αシヌクレイン凝集体とシナプス機能の変化は多くのパーキンソン病病型に関連する。伝播パターンは多様である。",
    "de": "Alpha-Synuclein-Aggregate und veränderte synaptische Funktion sind bei vielen Formen der Parkinson-Krankheit relevant; Ausbreitungsmuster sind heterogen."
  },
  "Circuit reserve may partially compensate for early changes; isolated markers do not establish diagnosis.": {
    "fr": "La réserve des circuits peut compenser partiellement les modifications précoces ; des marqueurs isolés ne permettent pas d’établir le diagnostic.",
    "tr": "Devre rezervi erken değişiklikleri kısmen telafi edebilir; tek başına belirteçler tanı koydurmaz.",
    "es": "La reserva de los circuitos puede compensar parcialmente los cambios tempranos; los marcadores aislados no establecen el diagnóstico.",
    "ru": "Функциональный резерв нейронных контуров может частично компенсировать ранние изменения; отдельные маркеры не позволяют установить диагноз.",
    "zh": "神经环路储备可能部分补偿早期变化；单独的标志物不足以确立诊断。",
    "ja": "神経回路の予備能は早期変化を部分的に代償しうる。個々のマーカーのみでは診断は確定しない。",
    "de": "Die Reserve neuronaler Schaltkreise kann frühe Veränderungen teilweise kompensieren; einzelne Marker sichern keine Diagnose."
  },
  "Conceptual phases with individual variability and no mandatory intervals.": {
    "fr": "Phases conceptuelles avec variabilité individuelle, sans intervalles obligatoires.",
    "tr": "Bireysel değişkenlik gösteren, zorunlu zaman aralıkları olmayan kavramsal evreler.",
    "es": "Fases conceptuales con variabilidad individual y sin intervalos obligatorios.",
    "ru": "Концептуальные фазы с индивидуальной вариабельностью, без обязательных временных интервалов.",
    "zh": "具有个体差异的概念性阶段，无必然时间间隔。",
    "ja": "個人差を伴う概念的な病期であり、必須の時間間隔はない。",
    "de": "Konzeptionelle Phasen mit individueller Variabilität und ohne verbindliche Zeitintervalle."
  },
  "Loss of dopaminergic neurons in the substantia nigra pars compacta and their striatal terminals reduces dopaminergic modulation of basal ganglia. Bradykinesia, rigidity and resting tremor can occur in differing combinations.": {
    "fr": "La perte des neurones dopaminergiques de la substance noire pars compacta et de leurs terminaisons striatales réduit la modulation dopaminergique des ganglions de la base. Bradykinésie, rigidité et tremblement de repos peuvent survenir selon différentes combinaisons.",
    "tr": "Substantia nigra pars compacta bölgesindeki dopaminerjik nöronların ve striatal uçlarının kaybı bazal gangliyonların dopaminerjik modülasyonunu azaltır. Bradikinezi, rijidite ve istirahat tremoru farklı kombinasyonlarda görülebilir.",
    "es": "La pérdida de neuronas dopaminérgicas de la sustancia negra pars compacta y de sus terminales estriatales reduce la modulación dopaminérgica de los ganglios basales. La bradicinesia, la rigidez y el temblor de reposo pueden aparecer en distintas combinaciones.",
    "ru": "Утрата дофаминергических нейронов компактной части чёрной субстанции и их стриарных окончаний снижает дофаминергическую модуляцию базальных ганглиев. Брадикинезия, ригидность и тремор покоя могут наблюдаться в различных сочетаниях.",
    "zh": "黑质致密部多巴胺能神经元及其纹状体末梢的丢失降低基底神经节的多巴胺能调节。运动迟缓、肌强直和静止性震颤可呈不同组合。",
    "ja": "黒質緻密部のドパミン作動性神経細胞とその線条体終末の脱落により、大脳基底核のドパミン性調節が低下する。運動緩慢、筋強剛、安静時振戦は様々な組み合わせで出現しうる。",
    "de": "Der Verlust dopaminerger Neuronen der Substantia nigra pars compacta und ihrer striatalen Endigungen vermindert die dopaminerge Modulation der Basalganglien. Bradykinese, Rigor und Ruhetremor können in unterschiedlichen Kombinationen auftreten."
  },
  "Lewy bodies and neurites containing alpha-synuclein occur in many cases; neuroinflammation and impaired proteostasis can participate in pathology. Some genetic forms show different neuropathology.": {
    "fr": "Les corps et neurites de Lewy contenant de l’alpha-synucléine sont présents dans de nombreux cas ; la neuroinflammation et l’altération de la protéostasie peuvent participer à la pathologie. Certaines formes génétiques présentent une neuropathologie différente.",
    "tr": "Alfa-sinüklein içeren Lewy cisimcikleri ve nöritleri birçok olguda görülür; nöroinflamasyon ve bozulmuş proteostaz patolojiye katkıda bulunabilir. Bazı genetik formlar farklı nöropatoloji gösterir.",
    "es": "Los cuerpos y neuritas de Lewy que contienen alfa-sinucleína aparecen en muchos casos; la neuroinflamación y la alteración de la proteostasis pueden participar en la patología. Algunas formas genéticas presentan una neuropatología diferente.",
    "ru": "Тельца и нейриты Леви, содержащие альфа-синуклеин, выявляются во многих случаях; нейровоспаление и нарушение протеостаза могут участвовать в патологии. Некоторые генетические формы имеют иную нейропатологию.",
    "zh": "许多病例中存在含α-突触核蛋白的路易小体和路易神经突；神经炎症和蛋白质稳态受损可能参与病理过程。某些遗传型具有不同的神经病理特征。",
    "ja": "多くの症例ではαシヌクレインを含むレビー小体とレビー神経突起がみられる。神経炎症とタンパク質恒常性障害が病態に関与しうる。一部の遺伝性病型では異なる神経病理像を示す。",
    "de": "Alpha-Synuclein-haltige Lewy-Körperchen und Lewy-Neuriten finden sich in vielen Fällen; Neuroinflammation und gestörte Proteostase können zur Pathologie beitragen. Einige genetische Formen weisen eine andere Neuropathologie auf."
  },
  "Circuit alterations can affect movement initiation and amplitude, gait and balance; nonmotor symptoms also reflect involvement of other systems.": {
    "fr": "Les altérations des circuits peuvent affecter l’initiation et l’amplitude des mouvements, la marche et l’équilibre ; les symptômes non moteurs reflètent également l’implication d’autres systèmes.",
    "tr": "Devre değişiklikleri hareketin başlatılmasını ve genliğini, yürüyüşü ve dengeyi etkileyebilir; motor dışı belirtiler başka sistemlerin tutulumunu da yansıtır.",
    "es": "Las alteraciones de los circuitos pueden afectar al inicio y la amplitud del movimiento, la marcha y el equilibrio; los síntomas no motores también reflejan la implicación de otros sistemas.",
    "ru": "Изменения нейронных контуров могут влиять на инициацию и амплитуду движений, походку и равновесие; немоторные симптомы также отражают вовлечение других систем.",
    "zh": "神经环路改变可能影响运动启动与幅度、步态和平衡；非运动症状也反映其他系统的受累。",
    "ja": "神経回路の変化は運動の開始や振幅、歩行、平衡に影響しうる。非運動症状には他の系の関与も反映される。",
    "de": "Veränderungen neuronaler Schaltkreise können Bewegungsbeginn und -amplitude, Gang und Gleichgewicht beeinträchtigen; nichtmotorische Symptome spiegeln auch die Beteiligung anderer Systeme wider."
  },
  "Histopathology micrographs: substantia nigra, Lewy neurites and bodies; real clinical material, not synthetic imagery.": {
    "fr": "Microphotographies histopathologiques : substance noire, neurites et corps de Lewy ; matériel clinique réel, et non imagerie synthétique.",
    "tr": "Histopatolojik mikrograflar: substantia nigra, Lewy nöritleri ve cisimcikleri; sentetik görüntü değil, gerçek klinik materyal.",
    "es": "Micrografías histopatológicas: sustancia negra, neuritas y cuerpos de Lewy; material clínico real, no imágenes sintéticas.",
    "ru": "Гистопатологические микрофотографии: чёрная субстанция, нейриты и тельца Леви; реальный клинический материал, не синтетические изображения.",
    "zh": "组织病理学显微图像：黑质、路易神经突和路易小体；真实临床材料，非合成图像。",
    "ja": "組織病理学的顕微鏡画像：黒質、レビー神経突起、レビー小体。合成画像ではなく実際の臨床材料。",
    "de": "Histopathologische Mikrofotografien: Substantia nigra, Lewy-Neuriten und Lewy-Körperchen; echtes klinisches Material, keine synthetische Bildgebung."
  }
});
/* Full scientific translations: prenatal stages 1–5. */
Object.assign(ndLocale,{
  "During gastrulation, dorsal ectoderm acquires neural identity under the influence of axial tissues. The neural plate appears around day 18 and supplies the neuroepithelium that forms the CNS.": {
    "fr": "Pendant la gastrulation, l’ectoderme dorsal acquiert une identité neurale sous l’influence des tissus axiaux. La plaque neurale apparaît vers le 18e jour et fournit le neuroépithélium qui formera le SNC.",
    "tr": "Gastrulasyon sırasında dorsal ektoderm, aksiyal dokuların etkisiyle nöral kimlik kazanır. Nöral plak yaklaşık 18. günde ortaya çıkar ve MSS’yi oluşturacak nöroepiteli sağlar.",
    "es": "Durante la gastrulación, el ectodermo dorsal adquiere identidad neural bajo la influencia de los tejidos axiales. La placa neural aparece hacia el día 18 y origina el neuroepitelio que formará el SNC.",
    "ru": "Во время гаструляции дорсальная эктодерма приобретает нейральную идентичность под влиянием осевых тканей. Нервная пластинка появляется примерно на 18-й день и даёт начало нейроэпителию, формирующему ЦНС.",
    "zh": "原肠胚形成期间，背侧外胚层在轴向组织的影响下获得神经命运。神经板约在第18天出现，并产生形成中枢神经系统的神经上皮。",
    "ja": "原腸形成期には、背側外胚葉が軸性組織の影響を受けて神経としての性質を獲得する。神経板は約18日目に現れ、中枢神経系を形成する神経上皮の起源となる。",
    "de": "Während der Gastrulation erlangt das dorsale Ektoderm unter dem Einfluss axialer Gewebe neurale Identität. Die Neuralplatte erscheint etwa am 18. Tag und bildet das Neuroepithel, aus dem das ZNS entsteht."
  },
  "The notochord and embryonic organizers modulate BMP, WNT and SHH; BMP inhibition contributes to neural induction.": {
    "fr": "La notochorde et les organisateurs embryonnaires modulent BMP, WNT et SHH ; l’inhibition de BMP contribue à l’induction neurale.",
    "tr": "Notokord ve embriyonik düzenleyiciler BMP, WNT ve SHH’yi modüle eder; BMP sinyalinin baskılanması nöral indüksiyona katkıda bulunur.",
    "es": "La notocorda y los organizadores embrionarios modulan BMP, WNT y SHH; la inhibición de BMP contribuye a la inducción neural.",
    "ru": "Хорда и эмбриональные организаторы модулируют BMP, WNT и SHH; подавление сигнального пути BMP способствует нейральной индукции.",
    "zh": "脊索和胚胎组织者调节BMP、WNT和SHH信号；抑制BMP信号有助于神经诱导。",
    "ja": "脊索と胚性オーガナイザーはBMP、WNT、SHHを調節し、BMPシグナルの抑制は神経誘導に寄与する。",
    "de": "Chorda dorsalis und embryonale Organisatoren modulieren BMP, WNT und SHH; die Hemmung der BMP-Signalübertragung trägt zur Neuralinduktion bei."
  },
  "The future nervous system axis is established. Neural crest contributes to peripheral structures.": {
    "fr": "L’axe du futur système nerveux se met en place. La crête neurale contribue aux structures périphériques.",
    "tr": "Gelecekteki sinir sisteminin ekseni belirlenir. Nöral krest periferik yapıların oluşumuna katkıda bulunur.",
    "es": "Se establece el eje del futuro sistema nervioso. La cresta neural contribuye a las estructuras periféricas.",
    "ru": "Закладывается ось будущей нервной системы. Нервный гребень участвует в формировании периферических структур.",
    "zh": "未来神经系统的轴向结构得以建立。神经嵴参与外周结构的形成。",
    "ja": "将来の神経系の軸が確立される。神経堤は末梢構造の形成に寄与する。",
    "de": "Die Achse des künftigen Nervensystems wird angelegt. Die Neuralleiste trägt zur Bildung peripherer Strukturen bei."
  },
  "Transverse section: neural plate above the notochord.": {
    "fr": "Coupe transversale : plaque neurale au-dessus de la notochorde.",
    "tr": "Enine kesit: notokordun üzerindeki nöral plak.",
    "es": "Corte transversal: placa neural por encima de la notocorda.",
    "ru": "Поперечный срез: нервная пластинка над хордой.",
    "zh": "横切面：脊索上方的神经板。",
    "ja": "横断面：脊索の上方にある神経板。",
    "de": "Querschnitt: Neuralplatte oberhalb der Chorda dorsalis."
  },
  "The neural plate bends into a groove and forms the neural tube as folds approach and fuse. Neuropores usually close around days 25–28; timing is approximate.": {
    "fr": "La plaque neurale se courbe en gouttière puis forme le tube neural par rapprochement et fusion des plis. Les neuropores se ferment habituellement vers les jours 25 à 28 ; ces dates sont approximatives.",
    "tr": "Nöral plak kıvrılarak nöral oluğu, ardından kıvrımların yaklaşması ve birleşmesiyle nöral tüpü oluşturur. Nöroporlar genellikle 25–28. günlerde kapanır; zamanlama yaklaşık değerlerdir.",
    "es": "La placa neural se curva formando un surco y después el tubo neural al aproximarse y fusionarse los pliegues. Los neuroporos suelen cerrarse hacia los días 25–28; las fechas son aproximadas.",
    "ru": "Нервная пластинка изгибается, образуя желобок, а затем нервную трубку при сближении и слиянии складок. Нейропоры обычно закрываются примерно на 25–28-й день; сроки приблизительны.",
    "zh": "神经板弯曲形成神经沟，随后神经褶靠拢并融合形成神经管。神经孔通常于第25–28天左右闭合；时间为近似值。",
    "ja": "神経板は湾曲して神経溝を形成し、神経ひだが接近・癒合して神経管となる。神経孔は通常25～28日頃に閉鎖するが、時期はおおよその目安である。",
    "de": "Die Neuralplatte krümmt sich zur Neuralrinne und bildet durch Annäherung und Verschmelzung der Falten das Neuralrohr. Die Neuroporen schließen sich gewöhnlich etwa am 25.–28. Tag; die Zeitangaben sind Näherungswerte."
  },
  "Planar cell polarity, adhesion, cytoskeletal remodeling and folate-dependent pathways contribute to morphogenesis.": {
    "fr": "La polarité cellulaire planaire, l’adhésion, le remodelage du cytosquelette et les voies dépendantes des folates participent à la morphogenèse.",
    "tr": "Düzlemsel hücre polaritesi, adezyon, hücre iskeletinin yeniden düzenlenmesi ve folata bağımlı yollar morfogeneze katkıda bulunur.",
    "es": "La polaridad celular planar, la adhesión, la remodelación del citoesqueleto y las vías dependientes del folato contribuyen a la morfogénesis.",
    "ru": "Плоскостная полярность клеток, адгезия, перестройка цитоскелета и фолат-зависимые пути участвуют в морфогенезе.",
    "zh": "平面细胞极性、细胞黏附、细胞骨架重塑及叶酸依赖性通路参与形态发生。",
    "ja": "平面内細胞極性、細胞接着、細胞骨格の再構築、葉酸依存性経路が形態形成に寄与する。",
    "de": "Planare Zellpolarität, Adhäsion, Umbau des Zytoskeletts und folatabhängige Signalwege tragen zur Morphogenese bei."
  },
  "The neural tube forms the brain and spinal cord; neural crest cells migrate to other territories.": {
    "fr": "Le tube neural forme l’encéphale et la moelle épinière ; les cellules de la crête neurale migrent vers d’autres territoires.",
    "tr": "Nöral tüp beyin ve omuriliği oluşturur; nöral krest hücreleri diğer bölgelere göç eder.",
    "es": "El tubo neural forma el encéfalo y la médula espinal; las células de la cresta neural migran hacia otros territorios.",
    "ru": "Нервная трубка формирует головной и спинной мозг; клетки нервного гребня мигрируют в другие области.",
    "zh": "神经管形成脑和脊髓；神经嵴细胞迁移至其他区域。",
    "ja": "神経管は脳と脊髄を形成し、神経堤細胞は他の領域へ移動する。",
    "de": "Das Neuralrohr bildet Gehirn und Rückenmark; Neuralleistenzellen wandern in andere Gebiete."
  },
  "Neural tube formation in transverse section.": {
    "fr": "Formation du tube neural en coupe transversale.",
    "tr": "Enine kesitte nöral tüp oluşumu.",
    "es": "Formación del tubo neural en corte transversal.",
    "ru": "Формирование нервной трубки на поперечном срезе.",
    "zh": "横切面中的神经管形成。",
    "ja": "横断面における神経管の形成。",
    "de": "Neuralrohrbildung im Querschnitt."
  },
  "The cranial tube forms forebrain, midbrain and hindbrain. The forebrain divides into telencephalon and diencephalon; the hindbrain into metencephalon and myelencephalon.": {
    "fr": "La partie crâniale du tube forme le prosencéphale, le mésencéphale et le rhombencéphale. Le prosencéphale se divise en télencéphale et diencéphale ; le rhombencéphale en métencéphale et myélencéphale.",
    "tr": "Tüpün kraniyal bölümü ön beyin, orta beyin ve arka beyni oluşturur. Ön beyin telensefalon ve diensefalona; arka beyin metensefalon ve miyelensefalona ayrılır.",
    "es": "La porción craneal del tubo forma el prosencéfalo, mesencéfalo y rombencéfalo. El prosencéfalo se divide en telencéfalo y diencéfalo; el rombencéfalo en metencéfalo y mielencéfalo.",
    "ru": "Краниальная часть трубки образует передний, средний и ромбовидный мозг. Передний мозг разделяется на конечный и промежуточный; ромбовидный — на задний и продолговатый мозг.",
    "zh": "神经管头端形成前脑、中脑和菱脑。前脑分为端脑和间脑，菱脑分为后脑和髓脑。",
    "ja": "神経管の頭側は前脳、中脳、菱脳を形成する。前脳は終脳と間脳に、菱脳は後脳と髄脳に分かれる。",
    "de": "Der kraniale Abschnitt des Neuralrohrs bildet Vorderhirn, Mittelhirn und Rautenhirn. Das Vorderhirn gliedert sich in Telencephalon und Diencephalon, das Rautenhirn in Metencephalon und Myelencephalon."
  },
  "SHH, BMP, WNT, FGF and retinoic acid gradients contribute to regional and dorsoventral identity.": {
    "fr": "Les gradients de SHH, BMP, WNT, FGF et d’acide rétinoïque contribuent aux identités régionales et dorsoventrales.",
    "tr": "SHH, BMP, WNT, FGF ve retinoik asit gradyanları bölgesel ve dorsoventral kimliğe katkıda bulunur.",
    "es": "Los gradientes de SHH, BMP, WNT, FGF y ácido retinoico contribuyen a la identidad regional y dorsoventral.",
    "ru": "Градиенты SHH, BMP, WNT, FGF и ретиноевой кислоты участвуют в формировании региональной и дорсовентральной идентичности.",
    "zh": "SHH、BMP、WNT、FGF和视黄酸梯度参与区域和背腹侧身份的建立。",
    "ja": "SHH、BMP、WNT、FGF、レチノイン酸の濃度勾配は領域および背腹軸のアイデンティティー形成に寄与する。",
    "de": "Gradienten von SHH, BMP, WNT, FGF und Retinsäure tragen zur regionalen und dorsoventralen Identität bei."
  },
  "Precursors of hemispheres, thalamus, hypothalamus, brainstem and cerebellum emerge; the lumen becomes the ventricular system.": {
    "fr": "Les précurseurs des hémisphères, du thalamus, de l’hypothalamus, du tronc cérébral et du cervelet apparaissent ; la lumière devient le système ventriculaire.",
    "tr": "Hemisferlerin, talamusun, hipotalamusun, beyin sapının ve beyinciğin öncülleri ortaya çıkar; lümen ventriküler sistemi oluşturur.",
    "es": "Surgen los precursores de los hemisferios, tálamo, hipotálamo, tronco encefálico y cerebelo; la luz se convierte en el sistema ventricular.",
    "ru": "Появляются зачатки полушарий, таламуса, гипоталамуса, ствола мозга и мозжечка; просвет превращается в желудочковую систему.",
    "zh": "大脑半球、丘脑、下丘脑、脑干和小脑的原基出现；管腔发育为脑室系统。",
    "ja": "大脳半球、視床、視床下部、脳幹、小脳の原基が現れ、管腔は脳室系となる。",
    "de": "Die Anlagen der Hemisphären, des Thalamus, Hypothalamus, Hirnstamms und Kleinhirns entstehen; aus dem Lumen wird das Ventrikelsystem."
  },
  "Brain vesicles and embryonic molecular patterning.": {
    "fr": "Vésicules cérébrales et organisation moléculaire embryonnaire.",
    "tr": "Beyin vezikülleri ve embriyonik moleküler örüntülenme.",
    "es": "Vesículas cerebrales y organización molecular embrionaria.",
    "ru": "Мозговые пузыри и эмбриональная молекулярная регионализация.",
    "zh": "脑泡及胚胎分子模式形成。",
    "ja": "脳胞と胚の分子パターニング。",
    "de": "Hirnbläschen und embryonale molekulare Musterbildung."
  },
  "Neuroepithelial progenitors and radial glia divide. Cortical excitatory neurons migrate predominantly radially, while many interneurons migrate tangentially from ganglionic eminences. Deep neocortical layers generally form before superficial layers.": {
    "fr": "Les progéniteurs neuroépithéliaux et la glie radiaire se divisent. Les neurones corticaux excitateurs migrent principalement de façon radiale, tandis que de nombreux interneurones migrent tangentiellement depuis les éminences ganglionnaires. Les couches profondes du néocortex se forment généralement avant les couches superficielles.",
    "tr": "Nöroepitelyal progenitörler ve radyal glia bölünür. Kortikal uyarıcı nöronlar ağırlıklı olarak radyal yönde, birçok internöron ise gangliyonik eminenslerden teğetsel yönde göç eder. Neokorteksin derin tabakaları genellikle yüzeyel tabakalardan önce oluşur.",
    "es": "Los progenitores neuroepiteliales y la glía radial se dividen. Las neuronas excitadoras corticales migran principalmente de forma radial, mientras que numerosas interneuronas migran tangencialmente desde las eminencias ganglionares. Las capas profundas de la neocorteza suelen formarse antes que las superficiales.",
    "ru": "Нейроэпителиальные клетки-предшественники и радиальная глия делятся. Возбуждающие нейроны коры мигрируют преимущественно радиально, а многие интернейроны — тангенциально из ганглионарных возвышений. Глубокие слои неокортекса обычно формируются раньше поверхностных.",
    "zh": "神经上皮祖细胞和放射状胶质细胞进行分裂。皮层兴奋性神经元主要沿放射方向迁移，而许多中间神经元从神经节隆起沿切向迁移。新皮层深层通常先于浅层形成。",
    "ja": "神経上皮前駆細胞と放射状グリアが分裂する。皮質の興奮性ニューロンは主に放射状に移動し、多くの介在ニューロンは神経節隆起から接線方向に移動する。新皮質の深層は一般に表層より先に形成される。",
    "de": "Neuroepitheliale Vorläuferzellen und radiale Glia teilen sich. Exzitatorische kortikale Neuronen wandern überwiegend radial, viele Interneuronen dagegen tangential aus den ganglionären Eminenzen. Tiefe neokortikale Schichten entstehen meist vor den oberflächlichen."
  },
  "PAX6, EOMES/TBR2, NOTCH signaling and REELIN contribute to progenitor identity, differentiation and cortical organization.": {
    "fr": "PAX6, EOMES/TBR2, la signalisation NOTCH et REELIN contribuent à l’identité des progéniteurs, à la différenciation et à l’organisation corticale.",
    "tr": "PAX6, EOMES/TBR2, NOTCH sinyali ve REELIN, progenitör kimliğine, farklılaşmaya ve kortikal organizasyona katkıda bulunur.",
    "es": "PAX6, EOMES/TBR2, la señalización NOTCH y REELIN contribuyen a la identidad de los progenitores, la diferenciación y la organización cortical.",
    "ru": "PAX6, EOMES/TBR2, сигнальный путь NOTCH и REELIN участвуют в определении идентичности клеток-предшественников, дифференцировке и организации коры.",
    "zh": "PAX6、EOMES/TBR2、NOTCH信号和REELIN参与祖细胞身份、分化和皮层组织的建立。",
    "ja": "PAX6、EOMES/TBR2、NOTCHシグナル、REELINは前駆細胞のアイデンティティー、分化、皮質の構築に寄与する。",
    "de": "PAX6, EOMES/TBR2, NOTCH-Signalübertragung und REELIN tragen zur Vorläuferzellidentität, Differenzierung und kortikalen Organisation bei."
  },
  "Neuronal populations and laminar architecture emerge to support sensory, motor and cognitive circuits.": {
    "fr": "Des populations neuronales et une architecture laminaire se mettent en place pour soutenir les circuits sensoriels, moteurs et cognitifs.",
    "tr": "Duyusal, motor ve bilişsel devreleri destekleyecek nöronal popülasyonlar ve tabakalı mimari ortaya çıkar.",
    "es": "Surgen poblaciones neuronales y una arquitectura laminar que sustentará los circuitos sensoriales, motores y cognitivos.",
    "ru": "Формируются популяции нейронов и слоистая архитектура, обеспечивающие сенсорные, двигательные и когнитивные сети.",
    "zh": "神经元群体和层状结构逐渐形成，为感觉、运动和认知回路提供基础。",
    "ja": "感覚、運動、認知回路を支える神経細胞集団と層構造が形成される。",
    "de": "Neuronale Populationen und eine laminare Architektur entstehen als Grundlage sensorischer, motorischer und kognitiver Schaltkreise."
  },
  "Progenitors and fetal neocortical organization, figure from academic literature.": {
    "fr": "Progéniteurs et organisation du néocortex fœtal, figure de la littérature scientifique.",
    "tr": "Progenitörler ve fetal neokorteksin organizasyonu; akademik literatürden şekil.",
    "es": "Progenitores y organización de la neocorteza fetal, figura de la literatura científica.",
    "ru": "Клетки-предшественники и организация неокортекса плода: рисунок из научной литературы.",
    "zh": "祖细胞与胎儿新皮层组织：学术文献中的图示。",
    "ja": "前駆細胞と胎児新皮質の構築：学術文献の図。",
    "de": "Vorläuferzellen und Organisation des fetalen Neokortex; Abbildung aus der Fachliteratur."
  },
  "Axons follow guidance cues, dendrites grow and synapses form. The transient cortical subplate helps organize thalamocortical connections. Gyri and sulci become progressively more apparent.": {
    "fr": "Les axones suivent des signaux de guidage, les dendrites croissent et les synapses se forment. La sous-plaque corticale transitoire contribue à l’organisation des connexions thalamocorticales. Les gyri et sillons deviennent progressivement plus visibles.",
    "tr": "Aksonlar yönlendirme sinyallerini izler, dendritler büyür ve sinapslar oluşur. Geçici kortikal alt plak talamokortikal bağlantıların düzenlenmesine yardımcı olur. Giruslar ve sulkuslar giderek belirginleşir.",
    "es": "Los axones siguen señales de guía, las dendritas crecen y se forman sinapsis. La subplaca cortical transitoria ayuda a organizar las conexiones talamocorticales. Las circunvoluciones y los surcos se hacen cada vez más evidentes.",
    "ru": "Аксоны следуют направляющим сигналам, дендриты растут и формируются синапсы. Временная субпластинка коры способствует организации таламокортикальных связей. Извилины и борозды постепенно становятся более выраженными.",
    "zh": "轴突沿导向信号生长，树突发育并形成突触。暂时性皮层下板有助于组织丘脑皮层连接。脑回和脑沟逐渐变得明显。",
    "ja": "軸索はガイダンスシグナルに従い、樹状突起が成長し、シナプスが形成される。一過性の皮質サブプレートは視床皮質結合の構築を助ける。脳回と脳溝が次第に明瞭になる。",
    "de": "Axone folgen Leitsignalen, Dendriten wachsen und Synapsen entstehen. Die vorübergehende kortikale Subplatte unterstützt die Organisation thalamokortikaler Verbindungen. Gyri und Sulci treten zunehmend deutlicher hervor."
  },
  "Netrins, semaphorins and neurotrophins participate in guidance and survival; glial proliferation and myelination in selected regions begin prenatally.": {
    "fr": "Les nétrines, sémaphorines et neurotrophines participent au guidage et à la survie ; la prolifération gliale et la myélinisation de certaines régions commencent avant la naissance.",
    "tr": "Netrinler, semaforinler ve nörotrofinler yönlendirme ve sağkalıma katkıda bulunur; glial proliferasyon ve belirli bölgelerde miyelinizasyon doğum öncesinde başlar.",
    "es": "Las netrinas, semaforinas y neurotrofinas participan en la guía y la supervivencia; la proliferación glial y la mielinización de determinadas regiones comienzan antes del nacimiento.",
    "ru": "Нетрины, семафорины и нейротрофины участвуют в направлении роста и выживании клеток; пролиферация глии и миелинизация отдельных областей начинаются пренатально.",
    "zh": "Netrin、Semaphorin和神经营养因子参与导向与存活；胶质细胞增殖及某些区域的髓鞘形成在出生前开始。",
    "ja": "ネトリン、セマフォリン、神経栄養因子は誘導と生存に関与し、グリアの増殖と一部領域の髄鞘形成は出生前から始まる。",
    "de": "Netrine, Semaphorine und Neurotrophine sind an der Wegfindung und am Überleben beteiligt; Gliazellproliferation und Myelinisierung bestimmter Regionen beginnen pränatal."
  },
  "Sensorimotor circuits and early functional networks develop at region-dependent rates.": {
    "fr": "Les circuits sensorimoteurs et les premiers réseaux fonctionnels se développent à des rythmes variables selon les régions.",
    "tr": "Sensorimotor devreler ve erken işlevsel ağlar bölgeye bağlı hızlarda gelişir.",
    "es": "Los circuitos sensoriomotores y las primeras redes funcionales se desarrollan a ritmos que dependen de la región.",
    "ru": "Сенсомоторные цепи и ранние функциональные сети развиваются с различной скоростью в зависимости от области.",
    "zh": "感觉运动回路和早期功能网络以区域特异性的速度发育。",
    "ja": "感覚運動回路と初期の機能的ネットワークは領域に応じた速度で発達する。",
    "de": "Sensomotorische Schaltkreise und frühe funktionelle Netzwerke entwickeln sich mit regional unterschiedlicher Geschwindigkeit."
  },
  "Gross anatomy of a human fetal brain; exact specimen age is unspecified in the source.": {
    "fr": "Anatomie macroscopique d’un cerveau fœtal humain ; l’âge exact du spécimen n’est pas précisé dans la source.",
    "tr": "İnsan fetal beyninin makroskopik anatomisi; örneğin kesin yaşı kaynakta belirtilmemiştir.",
    "es": "Anatomía macroscópica de un cerebro fetal humano; la fuente no especifica la edad exacta de la muestra.",
    "ru": "Макроскопическая анатомия головного мозга плода человека; точный возраст образца в источнике не указан.",
    "zh": "人类胎儿脑的大体解剖；来源未注明标本的确切胎龄。",
    "ja": "ヒト胎児脳の肉眼解剖：標本の正確な胎齢は出典に記載されていない。",
    "de": "Makroskopische Anatomie eines menschlichen fetalen Gehirns; das genaue Alter des Präparats ist in der Quelle nicht angegeben."
  }
});
/* Full scientific translations: postnatal and adult stages 6–10. */
Object.assign(ndLocale,{
  "Sensory systems and brainstem support postnatal adaptation. Dendrites, synapses and white matter grow rapidly; circuit reorganization is influenced by neural activity.": {
    "fr": "Les systèmes sensoriels et le tronc cérébral soutiennent l’adaptation postnatale. Les dendrites, les synapses et la substance blanche se développent rapidement ; l’activité neuronale influence la réorganisation des circuits.",
    "tr": "Duyu sistemleri ve beyin sapı doğum sonrası adaptasyonu destekler. Dendritler, sinapslar ve beyaz madde hızla gelişir; nöronal aktivite devrelerin yeniden düzenlenmesini etkiler.",
    "es": "Los sistemas sensoriales y el tronco encefálico sustentan la adaptación posnatal. Las dendritas, las sinapsis y la sustancia blanca crecen rápidamente; la actividad neuronal influye en la reorganización de los circuitos.",
    "ru": "Сенсорные системы и ствол мозга обеспечивают постнатальную адаптацию. Дендриты, синапсы и белое вещество быстро развиваются; нейронная активность влияет на реорганизацию цепей.",
    "zh": "感觉系统和脑干支持出生后的适应。树突、突触和白质迅速发育；神经元活动影响回路重组。",
    "ja": "感覚系と脳幹は出生後の適応を支える。樹状突起、シナプス、白質が急速に発達し、神経活動は回路の再編成に影響する。",
    "de": "Sensorische Systeme und Hirnstamm unterstützen die postnatale Anpassung. Dendriten, Synapsen und weiße Substanz entwickeln sich rasch; neuronale Aktivität beeinflusst die Reorganisation der Schaltkreise."
  },
  "Synaptogenesis, experience-dependent activity and astrocyte and oligodendrocyte maturation contribute to network function.": {
    "fr": "La synaptogenèse, l’activité dépendante de l’expérience et la maturation des astrocytes et des oligodendrocytes contribuent au fonctionnement des réseaux.",
    "tr": "Sinaptogenez, deneyime bağlı aktivite, astrosit ve oligodendrosit olgunlaşması ağ işlevine katkıda bulunur.",
    "es": "La sinaptogénesis, la actividad dependiente de la experiencia y la maduración de astrocitos y oligodendrocitos contribuyen a la función de las redes.",
    "ru": "Синаптогенез, активность, зависящая от опыта, и созревание астроцитов и олигодендроцитов способствуют функционированию сетей.",
    "zh": "突触发生、经验依赖性活动以及星形胶质细胞和少突胶质细胞的成熟有助于网络功能。",
    "ja": "シナプス形成、経験依存性活動、アストロサイトとオリゴデンドロサイトの成熟がネットワーク機能に寄与する。",
    "de": "Synaptogenese, erfahrungsabhängige Aktivität sowie die Reifung von Astrozyten und Oligodendrozyten tragen zur Netzwerkfunktion bei."
  },
  "Reflexes, respiratory control, sleep and sensory responses integrate into maturing networks.": {
    "fr": "Les réflexes, la régulation respiratoire, le sommeil et les réponses sensorielles s’intègrent dans les réseaux en maturation.",
    "tr": "Refleksler, solunum kontrolü, uyku ve duyusal yanıtlar olgunlaşan ağlara entegre olur.",
    "es": "Los reflejos, el control respiratorio, el sueño y las respuestas sensoriales se integran en redes en maduración.",
    "ru": "Рефлексы, регуляция дыхания, сон и сенсорные реакции интегрируются в созревающие сети.",
    "zh": "反射、呼吸调节、睡眠及感觉反应整合到逐渐成熟的网络中。",
    "ja": "反射、呼吸調節、睡眠、感覚応答が成熟途上のネットワークに統合される。",
    "de": "Reflexe, Atemregulation, Schlaf und sensorische Reaktionen werden in reifende Netzwerke integriert."
  },
  "Coronal T1 MRI: anatomical examples from one week to 10 years; illustrative scans at the indicated ages.": {
    "fr": "IRM T1 coronale : exemples anatomiques d’une semaine à dix ans ; images illustratives aux âges indiqués.",
    "tr": "Koronal T1 MRG: bir haftadan on yaşa kadar anatomik örnekler; belirtilen yaşlara ait örnek görüntüler.",
    "es": "RM T1 coronal: ejemplos anatómicos desde una semana hasta diez años; imágenes ilustrativas de las edades indicadas.",
    "ru": "Корональные Т1-взвешенные МРТ: анатомические примеры от одной недели до десяти лет; иллюстративные снимки указанных возрастов.",
    "zh": "冠状位T1加权MRI：一周至十岁的解剖示例，图像展示所标示年龄。",
    "ja": "冠状断T1強調MRI：生後1週から10歳までの解剖学的例。表示年齢における例示画像。",
    "de": "Koronale T1-MRT: anatomische Beispiele von einer Woche bis zehn Jahren; illustrative Aufnahmen der angegebenen Altersstufen."
  },
  "Synaptic connections form and remodel intensively. Sensory, social and motor experiences influence network consolidation; sensitive periods differ across functions and regions.": {
    "fr": "Les connexions synaptiques se forment et se remodèlent intensément. Les expériences sensorielles, sociales et motrices influencent la consolidation des réseaux ; les périodes sensibles varient selon les fonctions et régions.",
    "tr": "Sinaptik bağlantılar yoğun biçimde oluşur ve yeniden düzenlenir. Duyusal, sosyal ve motor deneyimler ağların pekişmesini etkiler; duyarlı dönemler işlev ve bölgeye göre değişir.",
    "es": "Las conexiones sinápticas se forman y remodelan intensamente. Las experiencias sensoriales, sociales y motoras influyen en la consolidación de las redes; los períodos sensibles varían según las funciones y regiones.",
    "ru": "Синаптические связи интенсивно формируются и перестраиваются. Сенсорный, социальный и двигательный опыт влияет на укрепление сетей; чувствительные периоды различаются по функциям и областям.",
    "zh": "突触连接密集形成并重塑。感觉、社交和运动经验影响网络巩固；敏感期随功能和脑区而异。",
    "ja": "シナプス結合が盛んに形成され、再編成される。感覚、社会的、運動経験がネットワークの強化に影響し、感受性期は機能や領域によって異なる。",
    "de": "Synaptische Verbindungen werden intensiv gebildet und umgebaut. Sensorische, soziale und motorische Erfahrungen beeinflussen die Festigung der Netzwerke; sensible Phasen unterscheiden sich nach Funktion und Region."
  },
  "Synaptic plasticity, activity-dependent signaling and myelin maturation contribute to efficient neural communication.": {
    "fr": "La plasticité synaptique, la signalisation dépendante de l’activité et la maturation de la myéline contribuent à l’efficacité de la communication neuronale.",
    "tr": "Sinaptik plastisite, aktiviteye bağlı sinyalleşme ve miyelin olgunlaşması etkin nöronal iletişime katkıda bulunur.",
    "es": "La plasticidad sináptica, la señalización dependiente de la actividad y la maduración de la mielina contribuyen a una comunicación neuronal eficiente.",
    "ru": "Синаптическая пластичность, активностно-зависимая сигнализация и созревание миелина обеспечивают эффективность нейронной коммуникации.",
    "zh": "突触可塑性、活动依赖性信号及髓鞘成熟有助于高效的神经元通信。",
    "ja": "シナプス可塑性、活動依存性シグナル、髄鞘の成熟は効率的な神経伝達に寄与する。",
    "de": "Synaptische Plastizität, aktivitätsabhängige Signalübertragung und Myelinreifung tragen zur effizienten neuronalen Kommunikation bei."
  },
  "Motor coordination, language and social interactions develop with individual variability.": {
    "fr": "La coordination motrice, le langage et les interactions sociales se développent avec une variabilité individuelle.",
    "tr": "Motor koordinasyon, dil ve sosyal etkileşimler bireysel farklılıklarla gelişir.",
    "es": "La coordinación motora, el lenguaje y las interacciones sociales se desarrollan con variabilidad individual.",
    "ru": "Двигательная координация, речь и социальное взаимодействие развиваются с индивидуальной вариабельностью.",
    "zh": "运动协调、语言和社会互动的发展存在个体差异。",
    "ja": "運動協調、言語、社会的相互作用は個人差を伴って発達する。",
    "de": "Motorische Koordination, Sprache und soziale Interaktionen entwickeln sich mit individuellen Unterschieden."
  },
  "Dendritic growth and synapse formation: conceptual cellular diagram.": {
    "fr": "Croissance dendritique et formation des synapses : schéma cellulaire conceptuel.",
    "tr": "Dendrit büyümesi ve sinaps oluşumu: kavramsal hücresel şema.",
    "es": "Crecimiento dendrítico y formación de sinapsis: esquema celular conceptual.",
    "ru": "Рост дендритов и образование синапсов: концептуальная клеточная схема.",
    "zh": "树突生长与突触形成：概念性细胞示意图。",
    "ja": "樹状突起の成長とシナプス形成：概念的細胞模式図。",
    "de": "Dendritenwachstum und Synapsenbildung: konzeptionelles Zellschema."
  },
  "Oligodendrocytes wrap axon segments with myelin. Nodes of Ranvier enable saltatory conduction. Synapses are selectively remodeled while motor, sensory and cognitive circuits specialize.": {
    "fr": "Les oligodendrocytes entourent des segments axonaux de myéline. Les nœuds de Ranvier permettent la conduction saltatoire. Les synapses sont remodelées sélectivement tandis que les circuits moteurs, sensoriels et cognitifs se spécialisent.",
    "tr": "Oligodendrositler akson segmentlerini miyelinle sarar. Ranvier düğümleri sıçrayıcı iletimi sağlar. Motor, duyusal ve bilişsel devreler özelleşirken sinapslar seçici olarak yeniden düzenlenir.",
    "es": "Los oligodendrocitos envuelven segmentos axonales con mielina. Los nodos de Ranvier permiten la conducción saltatoria. Las sinapsis se remodelan selectivamente mientras se especializan los circuitos motores, sensoriales y cognitivos.",
    "ru": "Олигодендроциты покрывают сегменты аксонов миелином. Перехваты Ранвье обеспечивают скачкообразное проведение импульса. Синапсы избирательно перестраиваются по мере специализации двигательных, сенсорных и когнитивных цепей.",
    "zh": "少突胶质细胞以髓鞘包裹轴突节段。郎飞结使跳跃式传导成为可能。运动、感觉和认知回路逐渐专门化，突触发生选择性重塑。",
    "ja": "オリゴデンドロサイトが軸索の一部を髄鞘で包む。ランビエ絞輪は跳躍伝導を可能にする。運動、感覚、認知回路の特化に伴い、シナプスが選択的に再編成される。",
    "de": "Oligodendrozyten umhüllen Axonabschnitte mit Myelin. Ranvier-Schnürringe ermöglichen die saltatorische Erregungsleitung. Synapsen werden selektiv umgebaut, während sich motorische, sensorische und kognitive Schaltkreise spezialisieren."
  },
  "Myelin, axonal activity and glia–neuron interactions support synchronization. Physiological elimination of selected synapses differs from pathological neuronal loss.": {
    "fr": "La myéline, l’activité axonale et les interactions glie-neurones favorisent la synchronisation. L’élimination physiologique de certaines synapses diffère de la perte neuronale pathologique.",
    "tr": "Miyelin, aksonal aktivite ve glia-nöron etkileşimleri senkronizasyonu destekler. Bazı sinapsların fizyolojik eliminasyonu patolojik nöron kaybından farklıdır.",
    "es": "La mielina, la actividad axonal y las interacciones glía-neurona favorecen la sincronización. La eliminación fisiológica de determinadas sinapsis difiere de la pérdida neuronal patológica.",
    "ru": "Миелин, аксональная активность и взаимодействия глии с нейронами способствуют синхронизации. Физиологическое устранение отдельных синапсов отличается от патологической гибели нейронов.",
    "zh": "髓鞘、轴突活动及胶质细胞与神经元的相互作用支持同步化。选定突触的生理性消除不同于病理性神经元丢失。",
    "ja": "髄鞘、軸索活動、グリアとニューロンの相互作用は同期を支える。一部のシナプスの生理的除去は病的な神経細胞喪失とは異なる。",
    "de": "Myelin, axonale Aktivität und Glia-Neuron-Interaktionen unterstützen die Synchronisation. Die physiologische Elimination ausgewählter Synapsen unterscheidet sich vom pathologischen Neuronenverlust."
  },
  "Information transfer becomes more efficient; learning and motor control consolidate.": {
    "fr": "La transmission de l’information gagne en efficacité ; l’apprentissage et le contrôle moteur se consolident.",
    "tr": "Bilgi aktarımı daha verimli hale gelir; öğrenme ve motor kontrol pekişir.",
    "es": "La transmisión de información se vuelve más eficiente; el aprendizaje y el control motor se consolidan.",
    "ru": "Передача информации становится эффективнее; укрепляются обучение и двигательный контроль.",
    "zh": "信息传递效率提高；学习与运动控制得到巩固。",
    "ja": "情報伝達が効率化し、学習と運動制御が強化される。",
    "de": "Die Informationsübertragung wird effizienter; Lernen und motorische Kontrolle festigen sich."
  },
  "Myelinated neuron, OpenStax anatomical illustration.": {
    "fr": "Neurone myélinisé, illustration anatomique OpenStax.",
    "tr": "Miyelinli nöron, OpenStax anatomik çizimi.",
    "es": "Neurona mielinizada, ilustración anatómica de OpenStax.",
    "ru": "Миелинизированный нейрон, анатомическая иллюстрация OpenStax.",
    "zh": "有髓神经元，OpenStax解剖学插图。",
    "ja": "有髄ニューロン：OpenStaxの解剖学的イラスト。",
    "de": "Myelinisiertes Neuron, anatomische Illustration von OpenStax."
  },
  "Frontoparietal, limbic and executive-control networks reorganize along different trajectories. White matter maturation and synaptic remodeling continue; there is no universal completion age.": {
    "fr": "Les réseaux frontopariétaux, limbiques et de contrôle exécutif se réorganisent selon des trajectoires différentes. La maturation de la substance blanche et le remodelage synaptique se poursuivent ; il n’existe pas d’âge universel d’achèvement.",
    "tr": "Frontopariyetal, limbik ve yürütücü kontrol ağları farklı seyirlerle yeniden düzenlenir. Beyaz madde olgunlaşması ve sinaptik yeniden yapılanma sürer; evrensel bir tamamlanma yaşı yoktur.",
    "es": "Las redes frontoparietales, límbicas y de control ejecutivo se reorganizan siguiendo trayectorias diferentes. Continúan la maduración de la sustancia blanca y la remodelación sináptica; no existe una edad universal de finalización.",
    "ru": "Лобно-теменные, лимбические сети и сети исполнительного контроля перестраиваются по различным траекториям. Созревание белого вещества и перестройка синапсов продолжаются; универсального возраста завершения нет.",
    "zh": "额顶叶网络、边缘系统和执行控制网络沿不同轨迹重组。白质成熟和突触重塑持续进行；不存在普遍适用的完成年龄。",
    "ja": "前頭頭頂ネットワーク、辺縁系、実行制御ネットワークは異なる軌跡で再編成される。白質の成熟とシナプスの再構築は続き、一律の完了年齢は存在しない。",
    "de": "Frontoparietale, limbische und exekutive Kontrollnetzwerke reorganisieren sich entlang unterschiedlicher Entwicklungsverläufe. Die Reifung der weißen Substanz und der synaptische Umbau setzen sich fort; ein allgemeingültiges Abschlussalter existiert nicht."
  },
  "Activity-dependent plasticity and changes in functional and structural connectivity refine networks.": {
    "fr": "La plasticité dépendante de l’activité et les modifications de la connectivité fonctionnelle et structurelle affinent les réseaux.",
    "tr": "Aktiviteye bağlı plastisite ile işlevsel ve yapısal bağlantısallıktaki değişiklikler ağları geliştirir.",
    "es": "La plasticidad dependiente de la actividad y los cambios de conectividad funcional y estructural refinan las redes.",
    "ru": "Активностно-зависимая пластичность и изменения функциональных и структурных связей совершенствуют сети.",
    "zh": "活动依赖性可塑性及功能和结构连接的变化使网络更加精细。",
    "ja": "活動依存性可塑性と機能的・構造的結合性の変化がネットワークを洗練する。",
    "de": "Aktivitätsabhängige Plastizität und Veränderungen funktioneller und struktureller Konnektivität verfeinern die Netzwerke."
  },
  "Cognitive flexibility, self-regulation and planning develop in interaction with the environment.": {
    "fr": "La flexibilité cognitive, l’autorégulation et la planification se développent en interaction avec l’environnement.",
    "tr": "Bilişsel esneklik, öz düzenleme ve planlama çevre ile etkileşim içinde gelişir.",
    "es": "La flexibilidad cognitiva, la autorregulación y la planificación se desarrollan en interacción con el entorno.",
    "ru": "Когнитивная гибкость, саморегуляция и планирование развиваются во взаимодействии со средой.",
    "zh": "认知灵活性、自我调节和计划能力在与环境的相互作用中发展。",
    "ja": "認知的柔軟性、自己調整、計画能力は環境との相互作用を通じて発達する。",
    "de": "Kognitive Flexibilität, Selbstregulation und Planung entwickeln sich in Wechselwirkung mit der Umwelt."
  },
  "NIMH MRI-based animation, ages 5–20: colors represent gray-matter differences, not direct synapse counts.": {
    "fr": "Animation du NIMH fondée sur l’IRM, de 5 à 20 ans : les couleurs représentent des différences de substance grise, non des comptages directs de synapses.",
    "tr": "NIMH MRG temelli animasyonu, 5–20 yaş: renkler doğrudan sinaps sayılarını değil, gri madde farklılıklarını gösterir.",
    "es": "Animación del NIMH basada en RM, de 5 a 20 años: los colores representan diferencias de sustancia gris, no recuentos directos de sinapsis.",
    "ru": "МРТ-анимация NIMH, возраст 5–20 лет: цвета обозначают различия серого вещества, а не прямой подсчёт синапсов.",
    "zh": "NIMH基于MRI的动画，5–20岁：颜色表示灰质差异，而非直接的突触计数。",
    "ja": "NIMHのMRIに基づく動画、5～20歳：色は灰白質の差を示し、シナプス数を直接示すものではない。",
    "de": "MRT-basierte NIMH-Animation, 5–20 Jahre: Farben zeigen Unterschiede der grauen Substanz, keine direkten Synapsenzählungen."
  },
  "Mature networks retain plasticity and adaptability. Cellular homeostasis depends on energy supply, proteostasis, axonal transport, synaptic function and glial and vascular support.": {
    "fr": "Les réseaux matures conservent plasticité et adaptabilité. L’homéostasie cellulaire dépend de l’apport énergétique, de la protéostasie, du transport axonal, du fonctionnement synaptique et du soutien glial et vasculaire.",
    "tr": "Olgun ağlar plastisite ve uyum yeteneğini korur. Hücresel homeostaz enerji teminine, proteostaza, aksonal taşımaya, sinaptik işleve, glial ve vasküler desteğe bağlıdır.",
    "es": "Las redes maduras conservan plasticidad y adaptabilidad. La homeostasis celular depende del suministro energético, la proteostasis, el transporte axonal, la función sináptica y el apoyo glial y vascular.",
    "ru": "Зрелые сети сохраняют пластичность и адаптивность. Клеточный гомеостаз зависит от энергоснабжения, протеостаза, аксонального транспорта, синаптической функции, глиальной и сосудистой поддержки.",
    "zh": "成熟网络仍保持可塑性和适应能力。细胞稳态依赖能量供应、蛋白质稳态、轴突运输、突触功能以及胶质和血管支持。",
    "ja": "成熟したネットワークは可塑性と適応性を維持する。細胞の恒常性はエネルギー供給、タンパク質恒常性、軸索輸送、シナプス機能、グリアと血管の支持に依存する。",
    "de": "Reife Netzwerke behalten Plastizität und Anpassungsfähigkeit. Die zelluläre Homöostase hängt von Energieversorgung, Proteostase, axonalem Transport, synaptischer Funktion sowie glialer und vaskulärer Unterstützung ab."
  },
  "Mitochondria produce ATP; autophagy–lysosome and ubiquitin–proteasome systems contribute to protein and organelle quality control.": {
    "fr": "Les mitochondries produisent de l’ATP ; les systèmes autophagie-lysosome et ubiquitine-protéasome contribuent au contrôle de la qualité des protéines et organites.",
    "tr": "Mitokondriler ATP üretir; otofaji-lizozom ve ubikuitin-proteazom sistemleri protein ve organel kalite kontrolüne katkıda bulunur.",
    "es": "Las mitocondrias producen ATP; los sistemas autofagia-lisosoma y ubiquitina-proteasoma contribuyen al control de calidad de proteínas y orgánulos.",
    "ru": "Митохондрии вырабатывают АТФ; аутофагически-лизосомная и убиквитин-протеасомная системы участвуют в контроле качества белков и органелл.",
    "zh": "线粒体产生ATP；自噬–溶酶体及泛素–蛋白酶体系统参与蛋白质与细胞器的质量控制。",
    "ja": "ミトコンドリアはATPを産生し、オートファジー・リソソーム系とユビキチン・プロテアソーム系はタンパク質や細胞小器官の品質管理に寄与する。",
    "de": "Mitochondrien erzeugen ATP; Autophagie-Lysosom- und Ubiquitin-Proteasom-Systeme tragen zur Qualitätskontrolle von Proteinen und Organellen bei."
  },
  "Cortical, cerebellar and basal ganglia circuits sustain cognition and motor control across life.": {
    "fr": "Les circuits corticaux, cérébelleux et des ganglions de la base soutiennent la cognition et le contrôle moteur tout au long de la vie.",
    "tr": "Kortikal, serebellar ve bazal gangliyon devreleri yaşam boyunca bilişi ve motor kontrolü destekler.",
    "es": "Los circuitos corticales, cerebelosos y de los ganglios basales sustentan la cognición y el control motor durante toda la vida.",
    "ru": "Корковые, мозжечковые цепи и цепи базальных ганглиев обеспечивают когнитивные функции и двигательный контроль на протяжении жизни.",
    "zh": "皮层、小脑和基底神经节回路在整个生命过程中支持认知和运动控制。",
    "ja": "大脳皮質、小脳、大脳基底核の回路は生涯にわたり認知と運動制御を支える。",
    "de": "Kortikale, zerebelläre und Basalganglien-Schaltkreise unterstützen Kognition und motorische Kontrolle über die Lebensspanne."
  },
  "High-resolution T1 MRI (7 T), example of healthy brain anatomy.": {
    "fr": "IRM T1 haute résolution (7 T), exemple d’anatomie cérébrale saine.",
    "tr": "Yüksek çözünürlüklü T1 MRG (7 T), sağlıklı beyin anatomisi örneği.",
    "es": "RM T1 de alta resolución (7 T), ejemplo de anatomía cerebral sana.",
    "ru": "Т1-взвешенная МРТ высокого разрешения (7 Тл), пример анатомии здорового мозга.",
    "zh": "高分辨率T1加权MRI（7 T），健康脑解剖示例。",
    "ja": "高解像度T1強調MRI（7 T）：健常脳の解剖学的例。",
    "de": "Hochauflösende T1-MRT (7 T), Beispiel gesunder Hirnanatomie."
  }
});
/* Localized SVG labels and external image status. */
Object.assign(ndLocale,{
  "Neural plate / neuroectoderm": {
    "fr": "Plaque neurale / neuroectoderme",
    "tr": "Nöral plak / nöroektoderm",
    "es": "Placa neural / neuroectodermo",
    "ru": "Нервная пластинка / нейроэктодерма",
    "zh": "神经板／神经外胚层",
    "ja": "神経板／神経外胚葉",
    "de": "Neuralplatte / Neuroektoderm"
  },
  "Notochord • inductive signals": {
    "fr": "Notochorde • signaux inducteurs",
    "tr": "Notokord • indüktif sinyaller",
    "es": "Notocorda • señales inductoras",
    "ru": "Хорда • индуктивные сигналы",
    "zh": "脊索 • 诱导信号",
    "ja": "脊索 • 誘導シグナル",
    "de": "Chorda dorsalis • Induktionssignale"
  },
  "Ectoderm": {
    "fr": "Ectoderme",
    "tr": "Ektoderm",
    "es": "Ectodermo",
    "ru": "Эктодерма",
    "zh": "外胚层",
    "ja": "外胚葉",
    "de": "Ektoderm"
  },
  "Neural plate": {
    "fr": "Plaque neurale",
    "tr": "Nöral plak",
    "es": "Placa neural",
    "ru": "Нервная пластинка",
    "zh": "神经板",
    "ja": "神経板",
    "de": "Neuralplatte"
  },
  "Neural groove": {
    "fr": "Gouttière neurale",
    "tr": "Nöral oluk",
    "es": "Surco neural",
    "ru": "Нервный желобок",
    "zh": "神经沟",
    "ja": "神経溝",
    "de": "Neuralrinne"
  },
  "Neural tube": {
    "fr": "Tube neural",
    "tr": "Nöral tüp",
    "es": "Tubo neural",
    "ru": "Нервная трубка",
    "zh": "神经管",
    "ja": "神経管",
    "de": "Neuralrohr"
  },
  "Notochord": {
    "fr": "Notochorde",
    "tr": "Notokord",
    "es": "Notocorda",
    "ru": "Хорда",
    "zh": "脊索",
    "ja": "脊索",
    "de": "Chorda dorsalis"
  },
  "Forebrain": {
    "fr": "Prosencéphale",
    "tr": "Ön beyin",
    "es": "Prosencéfalo",
    "ru": "Передний мозг",
    "zh": "前脑",
    "ja": "前脳",
    "de": "Vorderhirn"
  },
  "Midbrain": {
    "fr": "Mésencéphale",
    "tr": "Orta beyin",
    "es": "Mesencéfalo",
    "ru": "Средний мозг",
    "zh": "中脑",
    "ja": "中脳",
    "de": "Mittelhirn"
  },
  "Hindbrain": {
    "fr": "Rhombencéphale",
    "tr": "Arka beyin",
    "es": "Rombencéfalo",
    "ru": "Ромбовидный мозг",
    "zh": "菱脑",
    "ja": "菱脳",
    "de": "Rautenhirn"
  },
  "Cranial end → spinal cord": {
    "fr": "Extrémité crâniale → moelle épinière",
    "tr": "Kraniyal uç → omurilik",
    "es": "Extremo craneal → médula espinal",
    "ru": "Краниальный конец → спинной мозг",
    "zh": "头端 → 脊髓",
    "ja": "頭側端 → 脊髄",
    "de": "Kraniales Ende → Rückenmark"
  },
  "Pial surface": {
    "fr": "Surface piale",
    "tr": "Pial yüzey",
    "es": "Superficie pial",
    "ru": "Пиальная поверхность",
    "zh": "软脑膜面",
    "ja": "軟膜面",
    "de": "Piale Oberfläche"
  },
  "Ventricular zone • radial migration": {
    "fr": "Zone ventriculaire • migration radiale",
    "tr": "Ventriküler bölge • radyal göç",
    "es": "Zona ventricular • migración radial",
    "ru": "Вентрикулярная зона • радиальная миграция",
    "zh": "脑室区 • 放射状迁移",
    "ja": "脳室帯 • 放射状移動",
    "de": "Ventrikuläre Zone • radiale Migration"
  },
  "Selectively strengthened connections": {
    "fr": "Connexions renforcées sélectivement",
    "tr": "Seçici güçlenen bağlantılar",
    "es": "Conexiones reforzadas selectivamente",
    "ru": "Избирательно укреплённые связи",
    "zh": "选择性增强的连接",
    "ja": "選択的に強化された結合",
    "de": "Selektiv verstärkte Verbindungen"
  },
  "Axons, dendrites and synaptic contacts": {
    "fr": "Axones, dendrites et contacts synaptiques",
    "tr": "Aksonlar, dendritler ve sinaptik temaslar",
    "es": "Axones, dendritas y contactos sinápticos",
    "ru": "Аксоны, дендриты и синаптические контакты",
    "zh": "轴突、树突和突触接触",
    "ja": "軸索、樹状突起とシナプス接触",
    "de": "Axone, Dendriten und synaptische Kontakte"
  },
  "Cell body": {
    "fr": "Corps cellulaire",
    "tr": "Hücre gövdesi",
    "es": "Cuerpo celular",
    "ru": "Тело клетки",
    "zh": "胞体",
    "ja": "細胞体",
    "de": "Zellkörper"
  },
  "Axon": {
    "fr": "Axone",
    "tr": "Akson",
    "es": "Axón",
    "ru": "Аксон",
    "zh": "轴突",
    "ja": "軸索",
    "de": "Axon"
  },
  "Myelin and nodes of Ranvier": {
    "fr": "Myéline et nœuds de Ranvier",
    "tr": "Miyelin ve Ranvier düğümleri",
    "es": "Mielina y nodos de Ranvier",
    "ru": "Миелин и перехваты Ранвье",
    "zh": "髓鞘和郎飞结",
    "ja": "髄鞘とランビエ絞輪",
    "de": "Myelin und Ranvier-Schnürringe"
  },
  "Homeostasis: ATP • proteostasis • synapse": {
    "fr": "Homéostasie : ATP • protéostasie • synapse",
    "tr": "Homeostaz: ATP • proteostaz • sinaps",
    "es": "Homeostasis: ATP • proteostasis • sinapsis",
    "ru": "Гомеостаз: АТФ • протеостаз • синапс",
    "zh": "稳态：ATP • 蛋白质稳态 • 突触",
    "ja": "恒常性：ATP • タンパク質恒常性 • シナプス",
    "de": "Homöostase: ATP • Proteostase • Synapse"
  },
  "Circuit growth and maturation": {
    "fr": "Croissance et maturation des circuits",
    "tr": "Devre büyümesi ve olgunlaşması",
    "es": "Crecimiento y maduración de circuitos",
    "ru": "Рост и созревание цепей",
    "zh": "回路生长与成熟",
    "ja": "回路の成長と成熟",
    "de": "Wachstum und Reifung der Schaltkreise"
  },
  "Physiological trajectory": {
    "fr": "Trajectoire physiologique",
    "tr": "Fizyolojik seyir",
    "es": "Trayectoria fisiológica",
    "ru": "Физиологическая траектория",
    "zh": "生理性轨迹",
    "ja": "生理的軌跡",
    "de": "Physiologischer Verlauf"
  },
  "Pathological example": {
    "fr": "Exemple pathologique",
    "tr": "Patolojik örnek",
    "es": "Ejemplo patológico",
    "ru": "Патологический пример",
    "zh": "病理性示例",
    "ja": "病的経過の例",
    "de": "Pathologisches Beispiel"
  },
  "Time / age": {
    "fr": "Temps / âge",
    "tr": "Zaman / yaş",
    "es": "Tiempo / edad",
    "ru": "Время / возраст",
    "zh": "时间／年龄",
    "ja": "時間／年齢",
    "de": "Zeit / Alter"
  },
  "Proteostasis / SNCA": {
    "fr": "Protéostasie / SNCA",
    "tr": "Proteostaz / SNCA",
    "es": "Proteostasis / SNCA",
    "ru": "Протеостаз / SNCA",
    "zh": "蛋白质稳态／SNCA",
    "ja": "タンパク質恒常性／SNCA",
    "de": "Proteostase / SNCA"
  },
  "Mitochondria / PINK1–PRKN": {
    "fr": "Mitochondries / PINK1–PRKN",
    "tr": "Mitokondriler / PINK1–PRKN",
    "es": "Mitocondrias / PINK1–PRKN",
    "ru": "Митохондрии / PINK1–PRKN",
    "zh": "线粒体／PINK1–PRKN",
    "ja": "ミトコンドリア／PINK1–PRKN",
    "de": "Mitochondrien / PINK1–PRKN"
  },
  "Lysosomes / GBA1": {
    "fr": "Lysosomes / GBA1",
    "tr": "Lizozomlar / GBA1",
    "es": "Lisosomas / GBA1",
    "ru": "Лизосомы / GBA1",
    "zh": "溶酶体／GBA1",
    "ja": "リソソーム／GBA1",
    "de": "Lysosomen / GBA1"
  },
  "Synaptic dysfunction • oxidative stress • vesicle traffic": {
    "fr": "Dysfonction synaptique • stress oxydant • trafic vésiculaire",
    "tr": "Sinaptik işlev bozukluğu • oksidatif stres • vezikül trafiği",
    "es": "Disfunción sináptica • estrés oxidativo • tráfico vesicular",
    "ru": "Синаптическая дисфункция • окислительный стресс • транспорт везикул",
    "zh": "突触功能障碍 • 氧化应激 • 囊泡运输",
    "ja": "シナプス機能障害 • 酸化ストレス • 小胞輸送",
    "de": "Synaptische Dysfunktion • oxidativer Stress • Vesikeltransport"
  },
  "Risk": {
    "fr": "Risque",
    "tr": "Risk",
    "es": "Riesgo",
    "ru": "Риск",
    "zh": "风险",
    "ja": "リスク",
    "de": "Risiko"
  },
  "Preclinical": {
    "fr": "Préclinique",
    "tr": "Preklinik",
    "es": "Preclínico",
    "ru": "Доклиническая фаза",
    "zh": "临床前期",
    "ja": "前臨床期",
    "de": "Präklinisch"
  },
  "Prodromal": {
    "fr": "Prodromal",
    "tr": "Prodromal",
    "es": "Prodrómico",
    "ru": "Продромальная фаза",
    "zh": "前驱期",
    "ja": "前駆期",
    "de": "Prodromal"
  },
  "Clinical": {
    "fr": "Clinique",
    "tr": "Klinik",
    "es": "Clínico",
    "ru": "Клиническая фаза",
    "zh": "临床期",
    "ja": "臨床期",
    "de": "Klinisch"
  },
  "Variable trajectories; phases without fixed duration": {
    "fr": "Trajectoires variables ; phases sans durée fixe",
    "tr": "Değişken seyirler; sabit süresi olmayan evreler",
    "es": "Trayectorias variables; fases sin duración fija",
    "ru": "Различные траектории; фазы без фиксированной длительности",
    "zh": "轨迹多样；各阶段无固定时长",
    "ja": "多様な経過；各段階の期間は一定でない",
    "de": "Variable Verläufe; Phasen ohne feste Dauer"
  },
  "Parkinson": {
    "fr": "Parkinson",
    "tr": "Parkinson",
    "es": "Parkinson",
    "ru": "Болезнь Паркинсона",
    "zh": "帕金森病",
    "ja": "パーキンソン病",
    "de": "Parkinson"
  },
  "Physiological circuit": {
    "fr": "Circuit physiologique",
    "tr": "Fizyolojik devre",
    "es": "Circuito fisiológico",
    "ru": "Физиологическая цепь",
    "zh": "生理性回路",
    "ja": "生理的回路",
    "de": "Physiologischer Schaltkreis"
  },
  "Substantia nigra → striatum": {
    "fr": "Substance noire → striatum",
    "tr": "Substantia nigra → striatum",
    "es": "Sustancia negra → estriado",
    "ru": "Чёрная субстанция → стриатум",
    "zh": "黑质 → 纹状体",
    "ja": "黒質 → 線条体",
    "de": "Substantia nigra → Striatum"
  },
  "Reduced dopaminergic modulation": {
    "fr": "Modulation dopaminergique réduite",
    "tr": "Azalmış dopaminerjik modülasyon",
    "es": "Modulación dopaminérgica reducida",
    "ru": "Сниженная дофаминергическая модуляция",
    "zh": "多巴胺能调节减弱",
    "ja": "ドパミン作動性調節の低下",
    "de": "Verminderte dopaminerge Modulation"
  },
  "Dopaminergic modulation": {
    "fr": "Modulation dopaminergique",
    "tr": "Dopaminerjik modülasyon",
    "es": "Modulación dopaminérgica",
    "ru": "Дофаминергическая модуляция",
    "zh": "多巴胺能调节",
    "ja": "ドパミン作動性調節",
    "de": "Dopaminerge Modulation"
  },
  "Academic image unavailable; open the credited original below.": {
    "fr": "Image scientifique indisponible ; ouvrir l’original crédité ci-dessous.",
    "tr": "Akademik görsel yüklenemedi; aşağıdaki kaynak bağlantısını açın.",
    "es": "Imagen académica no disponible; abra el original acreditado abajo.",
    "ru": "Научное изображение недоступно; откройте оригинал по ссылке ниже.",
    "zh": "学术图像暂不可用；请打开下方署名原图。",
    "ja": "学術画像を読み込めません。下記の出典リンクから原画像をご覧ください。",
    "de": "Wissenschaftliche Abbildung nicht verfügbar; bitte das unten verlinkte Original öffnen."
  }
});
/* Academic plate captions and accessibility text. */
Object.assign(ndLocale,{
  "NALIA EM academic plate": {
    "fr": "Planche scientifique NALIA EM",
    "tr": "NALIA EM akademik görseli",
    "es": "Lámina académica NALIA EM",
    "ru": "Научная иллюстрация NALIA EM",
    "zh": "NALIA EM 学术图版",
    "ja": "NALIA EM 学術図版",
    "de": "NALIA-Fachillustration"
  },
  "AI-generated biomedical illustration": {
    "fr": "Illustration biomédicale générée par IA",
    "tr": "Yapay zekâ ile üretilen biyomedikal illüstrasyon",
    "es": "Ilustración biomédica generada con IA",
    "ru": "Биомедицинская иллюстрация, созданная ИИ",
    "zh": "AI 生成的生物医学插图",
    "ja": "AI生成の生物医学イラスト",
    "de": "KI-generierte biomedizinische Illustration"
  },
  "The embryonic cross-section illustrates the relationship between ectoderm, neural plate and notochord during neural induction.": {
    "fr": "Cette coupe embryonnaire illustre les relations entre ectoderme, plaque neurale et notochorde lors de l’induction neurale.",
    "tr": "Embriyonik kesit nöral indüksiyon sırasında ektoderm, nöral plak ve notokord arasındaki ilişkiyi gösterir.",
    "es": "El corte embrionario ilustra la relación entre el ectodermo, la placa neural y la notocorda durante la inducción neural.",
    "ru": "Эмбриональный срез иллюстрирует взаимосвязь эктодермы, нервной пластинки и хорды при нейральной индукции.",
    "zh": "胚胎横切面展示神经诱导过程中外胚层、神经板与脊索的关系。",
    "ja": "胚の横断面は神経誘導における外胚葉、神経板、脊索の関係を示す。",
    "de": "Der Embryonalquerschnitt veranschaulicht die Beziehung zwischen Ektoderm, Neuralplatte und Chorda dorsalis bei der Neuralinduktion."
  },
  "The illustration highlights the neuronal soma, dendritic arbor and axon, structures involved in the organization of maturing neural circuits.": {
    "fr": "L’illustration met en évidence le soma neuronal, l’arborisation dendritique et l’axone, impliqués dans l’organisation des circuits nerveux en maturation.",
    "tr": "İllüstrasyon olgunlaşan sinir devrelerinin organizasyonunda rol alan nöron gövdesini, dendritik dallanmayı ve aksonu gösterir.",
    "es": "La ilustración destaca el soma neuronal, las arborizaciones dendríticas y el axón, estructuras implicadas en la organización de los circuitos nerviosos en maduración.",
    "ru": "Иллюстрация показывает тело нейрона, дендритное дерево и аксон, участвующие в организации созревающих нервных цепей.",
    "zh": "插图展示参与成熟中神经回路组织的神经元胞体、树突分支与轴突。",
    "ja": "成熟途上の神経回路の構築に関わる細胞体、樹状突起の分枝、軸索を示す。",
    "de": "Die Illustration zeigt Zellkörper, dendritische Verzweigungen und Axon als Strukturen der sich entwickelnden neuronalen Schaltkreise."
  },
  "The illustrative network highlights axons, dendritic arbors and synaptic contacts involved in neural information transfer.": {
    "fr": "Ce réseau illustratif met en évidence les axones, arborisations dendritiques et contacts synaptiques impliqués dans la transmission de l’information neuronale.",
    "tr": "Örnek ağ, nöral bilgi aktarımında rol alan aksonları, dendritik dalları ve sinaptik temasları gösterir.",
    "es": "La red ilustrativa destaca los axones, las arborizaciones dendríticas y los contactos sinápticos implicados en la transmisión de información neuronal.",
    "ru": "Иллюстративная сеть показывает аксоны, дендритные деревья и синаптические контакты, участвующие в передаче нейронной информации.",
    "zh": "示意网络展示参与神经信息传递的轴突、树突分支与突触接触。",
    "ja": "例示ネットワークは神経情報伝達に関わる軸索、樹状突起の分枝、シナプス接触を示す。",
    "de": "Das illustrative Netzwerk zeigt Axone, dendritische Verzweigungen und synaptische Kontakte bei der neuronalen Informationsübertragung."
  },
  "The plate illustrates the general organization of a myelinated axon, with peripheral-type sheaths, and the role of nodes of Ranvier in saltatory conduction. In the CNS, oligodendrocytes form myelin.": {
    "fr": "La planche illustre l’organisation générale d’un axone myélinisé, avec des gaines de type périphérique, et le rôle des nœuds de Ranvier dans la conduction saltatoire. Dans le SNC, les oligodendrocytes forment la myéline.",
    "tr": "Görsel periferik tip kılıfları olan miyelinli bir aksonun genel yapısını ve Ranvier düğümlerinin sıçrayıcı iletimdeki rolünü gösterir. MSS’de miyelini oligodendrositler oluşturur.",
    "es": "La lámina ilustra la organización general de un axón mielinizado, con vainas de tipo periférico, y el papel de los nodos de Ranvier en la conducción saltatoria. En el SNC, los oligodendrocitos forman la mielina.",
    "ru": "Иллюстрация показывает общее строение миелинизированного аксона с оболочками периферического типа и роль перехватов Ранвье в скачкообразном проведении. В ЦНС миелин образуют олигодендроциты.",
    "zh": "图版展示具有外周型髓鞘的有髓轴突的一般结构及郎飞结在跳跃式传导中的作用。中枢神经系统的髓鞘由少突胶质细胞形成。",
    "ja": "末梢型の髄鞘を持つ有髄軸索の一般的構造と、跳躍伝導におけるランビエ絞輪の役割を示す。中枢神経系ではオリゴデンドロサイトが髄鞘を形成する。",
    "de": "Die Tafel veranschaulicht den allgemeinen Aufbau eines myelinisierten Axons mit peripher anmutenden Myelinscheiden und die Rolle der Ranvier-Schnürringe bei der saltatorischen Erregungsleitung. Im ZNS bilden Oligodendrozyten das Myelin."
  },
  "The integrated illustration presents examples of biological susceptibility, preclinical changes, prodromal and clinical manifestations. Individual trajectories vary; PRKN and GBA1 are the current gene symbols for PARK2 and GBA.": {
    "fr": "La représentation intégrée présente des exemples de susceptibilité biologique, de modifications précliniques et de manifestations prodromales et cliniques. Les trajectoires individuelles varient ; PRKN et GBA1 sont les symboles géniques actuels de PARK2 et GBA.",
    "tr": "Bütünleşik görsel biyolojik yatkınlık, preklinik değişiklikler, prodromal ve klinik belirtilerin örneklerini sunar. Bireysel seyirler değişkendir; PRKN ve GBA1, PARK2 ve GBA için güncel gen sembolleridir.",
    "es": "La representación integrada presenta ejemplos de susceptibilidad biológica, cambios preclínicos y manifestaciones prodrómicas y clínicas. Las trayectorias individuales varían; PRKN y GBA1 son los símbolos génicos actuales de PARK2 y GBA.",
    "ru": "Интегративная иллюстрация представляет примеры биологической предрасположенности, доклинических изменений, продромальных и клинических проявлений. Индивидуальные траектории различаются; PRKN и GBA1 — современные символы генов PARK2 и GBA.",
    "zh": "综合图展示生物易感性、临床前变化、前驱期和临床表现的示例。个体病程存在差异；PRKN 和 GBA1 分别为 PARK2 和 GBA 的现行基因符号。",
    "ja": "統合図は生物学的感受性、前臨床期の変化、前駆期と臨床期の症状の例を示す。個人の経過は多様であり、PRKN と GBA1 は PARK2 と GBA の現在の遺伝子記号である。",
    "de": "Die integrierte Darstellung zeigt Beispiele biologischer Anfälligkeit, präklinischer Veränderungen sowie prodromaler und klinischer Manifestationen. Individuelle Verläufe variieren; PRKN und GBA1 sind die aktuellen Gensymbole für PARK2 und GBA."
  },
  "The cellular and synaptic comparison illustrates physiological dopaminergic modulation and the reduction of striatal dopaminergic input associated with Parkinson disease.": {
    "fr": "La comparaison cellulaire et synaptique illustre la modulation dopaminergique physiologique et la réduction des afférences dopaminergiques striatales associée à la maladie de Parkinson.",
    "tr": "Hücresel ve sinaptik karşılaştırma fizyolojik dopaminerjik modülasyonu ve Parkinson hastalığıyla ilişkili striatal dopaminerjik girdinin azalmasını gösterir.",
    "es": "La comparación celular y sináptica ilustra la modulación dopaminérgica fisiológica y la reducción de aferencias dopaminérgicas estriatales asociada a la enfermedad de Parkinson.",
    "ru": "Сравнение на клеточном и синаптическом уровне иллюстрирует физиологическую дофаминергическую модуляцию и снижение дофаминергического входа в стриатум при болезни Паркинсона.",
    "zh": "细胞和突触层面的比较展示生理性多巴胺能调节及帕金森病相关纹状体多巴胺能输入的减少。",
    "ja": "細胞・シナプスレベルの比較は生理的ドパミン作動性調節と、パーキンソン病に関連する線条体へのドパミン作動性入力の低下を示す。",
    "de": "Der zelluläre und synaptische Vergleich zeigt die physiologische dopaminerge Modulation und den bei Parkinson verminderten dopaminergen Input ins Striatum."
  },
  "Explanatory representation of biological organization and functional relationships.": {
    "fr": "Représentation explicative de l’organisation biologique et des relations fonctionnelles.",
    "tr": "Biyolojik organizasyon ve işlevsel ilişkilerin açıklayıcı gösterimi.",
    "es": "Representación explicativa de la organización biológica y las relaciones funcionales.",
    "ru": "Пояснительное изображение биологической организации и функциональных связей.",
    "zh": "生物组织与功能关系的解释性图示。",
    "ja": "生物学的構築と機能的関係を示す説明図。",
    "de": "Erklärende Darstellung biologischer Organisation und funktioneller Beziehungen."
  },
  "Romanian image labels; localized caption.": {
    "fr": "Libellés de l’image en roumain ; légende localisée.",
    "tr": "Görsel etiketleri Romence; açıklama yerelleştirilmiştir.",
    "es": "Etiquetas en rumano; leyenda localizada.",
    "ru": "Подписи внутри изображения на румынском; легенда локализована.",
    "zh": "图内标签为罗马尼亚语；图注已本地化。",
    "ja": "図中ラベルはルーマニア語、キャプションは現地語。",
    "de": "Bildbeschriftung auf Rumänisch; lokalisierte Legende."
  },
  "Intrauterine context: reference anatomical illustration.": {
    "fr": "Contexte intra-utérin : illustration anatomique de référence.",
    "tr": "Rahim içi bağlam: referans anatomik illüstrasyon.",
    "es": "Contexto intrauterino: ilustración anatómica de referencia.",
    "ru": "Внутриутробный контекст: справочная анатомическая иллюстрация.",
    "zh": "宫内环境：参考解剖插图。",
    "ja": "胎内の状況：参考解剖図。",
    "de": "Intrauteriner Kontext: anatomische Referenzillustration."
  },
  "Consult the credited source below for the academic image.": {
    "fr": "Consulter la source créditée ci-dessous pour l’image scientifique.",
    "tr": "Akademik görsel için aşağıdaki kaynak bağlantısını açın.",
    "es": "Consulte la fuente acreditada de abajo para ver la imagen académica.",
    "ru": "Для просмотра научного изображения откройте указанный ниже источник.",
    "zh": "请通过下方注明的来源查看学术图像。",
    "ja": "学術画像は下記の出典リンクから参照できる。",
    "de": "Die wissenschaftliche Abbildung ist über die unten angegebene Quelle abrufbar."
  }
});
Object.assign(ndLocale,{"First 28 days and transition to infancy":{"fr":"28 premiers jours et transition vers la petite enfance","de":"Erste 28 Lebenstage und Übergang ins Säuglingsalter","es":"Primeros 28 días y transición a la lactancia","tr":"İlk 28 gün ve süt çocukluğu dönemine geçiş","ru":"Первые 28 дней и переход к младенческому возрасту","zh":"出生后最初28天及向婴儿期的过渡","ja":"生後28日間と乳児期への移行"}});
Object.assign(ndLocale,{
  "NEUROSCIENCE ATLAS": {
    "fr": "ATLAS DE NEUROSCIENCES",
    "de": "NEUROWISSENSCHAFTLICHER ATLAS",
    "es": "ATLAS DE NEUROCIENCIAS",
    "tr": "SİNİRBİLİM ATLASI",
    "ru": "НЕЙРОНАУЧНЫЙ АТЛАС",
    "zh": "神经科学图谱",
    "ja": "神経科学アトラス"
  },
  "Prenatal timing uses postfertilization age (approximately two weeks less than obstetric gestational age). Processes overlap. Figures that use gestational age are marked with the abbreviation GW.": {
    "fr": "La chronologie prénatale utilise l’âge post-fécondation (environ deux semaines de moins que l’âge gestationnel obstétrical). Les processus se chevauchent. Les figures utilisant l’âge gestationnel portent l’abréviation GW.",
    "de": "Die pränatale Chronologie verwendet das Alter seit der Befruchtung (etwa zwei Wochen weniger als das geburtshilfliche Gestationsalter). Die Prozesse überlappen sich. Abbildungen mit Gestationsalter sind mit GW gekennzeichnet.",
    "es": "La cronología prenatal utiliza la edad posfecundación (aproximadamente dos semanas menos que la edad gestacional obstétrica). Los procesos se solapan. Las figuras que utilizan la edad gestacional llevan la abreviatura GW.",
    "tr": "Doğum öncesi zamanlama döllenme sonrası yaşı kullanır (obstetrik gebelik yaşından yaklaşık iki hafta daha az). Süreçler örtüşür. Gebelik yaşını kullanan şekiller GW kısaltmasıyla işaretlenmiştir.",
    "ru": "Пренатальная хронология использует возраст после оплодотворения (примерно на две недели меньше акушерского гестационного возраста). Процессы перекрываются. На рисунках с гестационным возрастом указано сокращение GW.",
    "zh": "产前时间采用受精后年龄（比产科孕龄约少两周）。各过程相互重叠。使用孕龄的图示以缩写 GW 标注。",
    "ja": "出生前の時期は受精後齢（産科的妊娠週数より約2週間短い）で示す。各過程は重なり合う。妊娠週数を用いる図には略号GWを付す。"
  },
  "Lifespan perspective: maturation and aging do not constitute an obligatory progression to Parkinson disease. Prenatal vulnerability and later risk are research topics distinct from demonstrated causality.": {
    "fr": "Perspective sur la vie entière : la maturation et le vieillissement ne conduisent pas nécessairement à la maladie de Parkinson. La vulnérabilité prénatale et le risque ultérieur sont des sujets de recherche distincts d’une causalité démontrée.",
    "de": "Lebenslaufperspektive: Reifung und Alterung führen nicht zwangsläufig zur Parkinson-Krankheit. Pränatale Vulnerabilität und späteres Risiko sind Forschungsfragen und von nachgewiesener Kausalität zu unterscheiden.",
    "es": "Perspectiva del ciclo vital: la maduración y el envejecimiento no constituyen una progresión obligatoria hacia la enfermedad de Parkinson. La vulnerabilidad prenatal y el riesgo posterior son temas de investigación distintos de una causalidad demostrada.",
    "tr": "Yaşam boyu bakış açısı: olgunlaşma ve yaşlanma Parkinson hastalığına zorunlu bir ilerleme oluşturmaz. Doğum öncesi yatkınlık ve sonraki risk, kanıtlanmış nedensellikten ayrı araştırma konularıdır.",
    "ru": "Перспектива жизненного цикла: созревание и старение не означают неизбежного развития болезни Паркинсона. Пренатальная уязвимость и последующий риск — темы исследований, отличные от доказанной причинности.",
    "zh": "全生命周期视角：成熟与衰老并不必然发展为帕金森病。产前易感性与后期风险属于研究主题，应与已证实的因果关系区分。",
    "ja": "生涯の視点：成熟と加齢が必ずパーキンソン病へ進行するわけではない。出生前の脆弱性と後年のリスクは研究課題であり、実証された因果関係とは区別する。"
  }
});
const T=(pair)=>{const lang=document.documentElement.lang;return lang==="ro"?pair[0]:lang==="en"?pair[1]:(ndLocale[pair[1]]?.[lang]??window.rnTranslationBatch?.[pair[1]]?.[lang]??pair[1]);};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tx=(x,y,p,size=19,anchor="middle")=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="#49343b" font-family="system-ui,sans-serif">'+esc(T(p))+'</text>';
const circle=(x,y,r,f,s="#805764")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="2"/>';
const path=(d,c="#79505b",w=4,f="none",extra="")=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const arrow=(x,y,X,Y,c="#79505b",dash=false)=>path("M"+x+" "+y+" L"+X+" "+Y,c,3,"none",'marker-end="url(#ndarrow)"'+(dash?' stroke-dasharray="7 7"':""));
const panel=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="16" fill="#fcf8f6" stroke="#e5d4d0"/>';
const neuron=(x,y,scale=1,damaged=false,myelin=false)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+
path("M-12 -10 Q-36 -30 -60 -52 M-36 -30 L-68 -28 M-9 -17 Q-13 -50 2 -70 M-13 -40 L-31 -66 M12 -13 Q36 -43 60 -49 M32 -35 L48 -66 M-18 7 Q-44 15 -65 41 M-43 15 L-71 10 M12 14 Q40 31 58 47",damaged?"#a79a96":"#94616e",5)+circle(0,0,24,damaged?"#d7c6bf":"#e7b6ba")+circle(0,0,9,"#a16a79")+path("M24 4 Q80 0 113 12 T207 7",damaged?"#aaa09c":"#94616e",5,"none",damaged?'stroke-dasharray="12 9"':"")+
(myelin?[45,88,131,174].map(z=>'<rect x="'+z+'" y="-2" width="31" height="22" rx="9" fill="#dfc18d" stroke="#b48b50"/>').join(""):"")+(!damaged?path("M207 7 L229 -13 M207 7 L233 9 M207 7 L228 30","#94616e",4):"")+ (damaged?circle(7,-8,6,"#6e3e52"):"")+"</g>";
const diagram=n=>{
let s="";
if(n===0){s+=panel(155,30,590,300)+path("M230 110 Q450 110 670 110","#d2a183",30)+path("M340 110 Q450 110 560 110","#9a6476",24)+circle(450,215,25,"#d4b37a")+arrow(450,189,450,134,"#a87883",true)+tx(450,76,["Placă neurală / neuroectoderm","Neural plate / neuroectoderm"],19)+tx(450,267,["Notocord • semnale inductive","Notochord • inductive signals"],19)+tx(245,155,["Ectoderm","Ectoderm"],16);}else if(n===1){
const shapes=["M20 115 Q110 115 200 115","M20 105 Q65 105 85 143 Q110 169 135 143 Q155 105 200 105","M20 103 L200 103 M78 145 Q78 112 110 112 Q142 112 142 145 Q142 179 110 179 Q78 179 78 145"];
[0,1,2].forEach((a,i)=>{const x=28+i*293;s+='<g transform="translate('+x+' 44)">'+panel(0,0,250,265)+path("M20 105 L200 105","#d2a183",20)+path(shapes[a],"#9a6476",12)+circle(110,207,14,"#d4b37a")+ (i===2?circle(110,145,13,"white"):"")+tx(125,35,[["Placă neurală","Neural plate"],["Șanț neural","Neural groove"],["Tub neural","Neural tube"]][i],18)+tx(110,240,["Notocord","Notochord"],15)+"</g>";if(i<2)s+=arrow(x+255,180,x+288,180);});
}else if(n===2){
const cols=["#e8b3bd","#d8b27f","#b8b2cd"];const names=[["Prozencefal","Forebrain"],["Mezencefal","Midbrain"],["Rombencefal","Hindbrain"]];[0,1,2].forEach((i)=>{let x=160+i*290;s+=circle(x,133,66,cols[i])+tx(x,225,names[i],20);});
s+=path("M226 133 L384 133 M516 133 L674 133","#79505b",18)+path("M806 133 Q850 170 850 250","#79505b",18)+tx(450,305,["Extremitatea cranială → măduva spinării","Cranial end → spinal cord"],18);
}else if(n===3){
s+=panel(65,35,770,290);[0,1,2,3].forEach(i=>{s+='<rect x="95" y="'+(65+i*58)+'" width="710" height="45" rx="8" fill="'+["#e9c9cc","#f1dfd0","#dcd5e7","#f2e6df"][i]+'"/>';});
for(let i=0;i<6;i++){let x=170+i*110;s+=path("M"+x+" 290 Q"+(x-12)+" 190 "+(x+10)+" 80","#a97885",3)+circle(x,289,12,"#b78292")+circle(x+5,150+(i%3)*39,8,"#d6a36e")+arrow(x+22,250,x+22,110);}
s+=tx(450,23,["Suprafața pială","Pial surface"],16)+tx(450,349,["Zona ventriculară • migrare radială","Ventricular zone • radial migration"],18);
}else if(n===4||n===6||n===8){
const ns=[[115,110],[395,100],[670,110],[245,265],[545,265]];const edge=n===8?[[0,1],[1,2],[0,3],[2,4],[3,4]]:[[0,1],[1,2],[0,3],[1,3],[1,4],[2,4],[3,4],[0,4]];
edge.forEach(([a,b])=>s+=path("M"+ns[a][0]+" "+ns[a][1]+" Q450 185 "+ns[b][0]+" "+ns[b][1],"#c8a9ae",3,"none"));ns.forEach(([x,y])=>s+=neuron(x,y,.49,false,false));s+=tx(450,340,n===8?["Conexiuni selectiv consolidate","Selectively strengthened connections"]:["Axoni, dendrite și contacte sinaptice","Axons, dendrites and synaptic contacts"],18);
}else if(n===5||n===7||n===9){
s+=neuron(220,162,2,false,n===7||n===9)+tx(220,37,["Corp neuronal","Cell body"],19)+tx(630,105,["Axon","Axon"],18);
if(n===7)s+=tx(490,230,["Mielină și noduri Ranvier","Myelin and nodes of Ranvier"],20)+arrow(425,215,415,185)+arrow(575,215,575,180);
if(n===9)s+=circle(220,162,14,"#e1bd77")+tx(450,302,["Homeostazie: ATP • proteostazie • sinapsă","Homeostasis: ATP • proteostasis • synapse"],19);
if(n===5)s+=tx(450,310,["Creștere și maturizare a circuitelor","Circuit growth and maturation"],19);
}else if(n===10){
s+=panel(35,25,830,305)+path("M110 275 L110 70 M110 275 L820 275","#8a7779",2)+path("M120 210 Q270 80 440 90 T810 150","#597e81",5)+path("M120 210 Q270 80 440 90 Q590 100 650 185 T810 252","#a35c70",5,"none",'stroke-dasharray="10 8"')+tx(520,65,["Traiectorie fiziologică","Physiological trajectory"],17)+tx(680,224,["Exemplu patologic","Pathological example"],17)+tx(480,309,["Timp / vârstă","Time / age"],18);
}else if(n===11){
const nodes=[[450,72,["Proteostazie / SNCA","Proteostasis / SNCA"]],[220,250,["Mitocondrii / PINK1–PRKN","Mitochondria / PINK1–PRKN"]],[680,250,["Lizozomi / GBA1","Lysosomes / GBA1"]]];
[[450,105,250,205],[450,105,650,205],[300,250,600,250]].forEach(a=>{s+=arrow(...a,"#a87883");s+=arrow(a[2],a[3]+12,a[0],a[1]+12,"#a87883");});nodes.forEach(([x,y,l])=>{s+=panel(x-143,y-37,286,74)+tx(x,y+5,l,17);});s+=tx(450,335,["Disfuncție sinaptică • stres oxidativ • trafic vezicular","Synaptic dysfunction • oxidative stress • vesicle traffic"],17);
}else if(n===12){
[["Risc","Risk"],["Preclinic","Preclinical"],["Prodromal","Prodromal"],["Clinic","Clinical"]].forEach((l,i)=>{let x=22+i*220;s+=panel(x,86,190,115)+tx(x+95,150,l,21);if(i<3)s+=arrow(x+191,145,x+216,145,"#a87883",true);});s+=tx(450,260,["Traiectorii variabile; faze fără durată fixă","Variable trajectories; phases without fixed duration"],20);
}else if(n===13){
[0,1].forEach((i)=>{let x=30+i*440;s+=panel(x,30,410,290)+tx(x+205,58,i?["Parkinson","Parkinson"]:["Circuit fiziologic","Physiological circuit"],20);s+=neuron(x+100,150,.9,!!i,false)+tx(x+205,254,["Substantia nigra → striat","Substantia nigra → striatum"],16)+tx(x+205,287,i?["Modulare dopaminergică redusă","Reduced dopaminergic modulation"]:["Modulare dopaminergică","Dopaminergic modulation"],17);});
}
return '<svg role="img" aria-label="'+esc(T(stages[n].k))+'" viewBox="0 0 900 365" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ndarrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6Z" fill="#79505b"/></marker></defs><rect width="900" height="365" fill="white"/>'+s+'</svg>';
};
const academicPlates={0:{src:"assets/neurodevelopment/neural-induction.png",srcEn:"assets/neurodevelopment/neural-induction-en.png",note:["Secțiunea embrionară ilustrează relația dintre ectoderm, placa neurală și notocord în inducția neurală.","The embryonic cross-section illustrates the relationship between ectoderm, neural plate and notochord during neural induction."]},4:{src:"assets/neurodevelopment/synaptic-network.png",note:["Rețeaua ilustrativă evidențiază axonii, arborizațiile dendritice și contactele sinaptice implicate în transmiterea informației neuronale.","The illustrative network highlights axons, dendritic arbors and synaptic contacts involved in neural information transfer."]},5:{src:"assets/neurodevelopment/neuron-maturation.png",note:["Ilustrația evidențiază corpul neuronal, arborizațiile dendritice și axonul, structuri implicate în organizarea circuitelor nervoase în curs de maturizare.","The illustration highlights the neuronal soma, dendritic arbor and axon, structures involved in the organization of maturing neural circuits."]},6:{src:"assets/neurodevelopment/synaptic-network.png",note:["Rețeaua ilustrativă evidențiază axonii, arborizațiile dendritice și contactele sinaptice implicate în transmiterea informației neuronale.","The illustrative network highlights axons, dendritic arbors and synaptic contacts involved in neural information transfer."]},7:{src:"assets/neurodevelopment/myelinated-neuron.png",note:["Planșa ilustrează organizarea generală a unui axon mielinizat, cu aspect periferic al tecilor, și rolul nodurilor Ranvier în conducerea saltatorie. În SNC, oligodendrocitele formează mielina.","The plate illustrates the general organization of a myelinated axon, with peripheral-type sheaths, and the role of nodes of Ranvier in saltatory conduction. In the CNS, oligodendrocytes form myelin."]},12:{src:"assets/neurodevelopment/parkinson-trajectories.png",note:["Reprezentarea integrată prezintă exemple de susceptibilitate biologică, modificări preclinice, manifestări prodromale și clinice. Traiectoriile individuale sunt variabile; PRKN și GBA1 sunt simbolurile genice actuale pentru PARK2 și GBA.","The integrated illustration presents examples of biological susceptibility, preclinical changes, prodromal and clinical manifestations. Individual trajectories vary; PRKN and GBA1 are the current gene symbols for PARK2 and GBA."]},13:{src:"assets/neurodevelopment/nigrostriatal-comparison.png",note:["Comparația celulară și sinaptică ilustrează modularea dopaminergică fiziologică și reducerea aferențelor dopaminergice striatale asociată bolii Parkinson.","The cellular and synaptic comparison illustrates physiological dopaminergic modulation and the reduction of striatal dopaminergic input associated with Parkinson disease."],crop:true}};
const atlasFigures={"fetal":["assets/neuro-atlas-ro/ref-09-irm-fetal.webp", ["Creierul fetal în context intrauterin", "The fetal brain in utero"], ["Imaginile de rezonanță magnetică ponderate T2 prezintă același făt în trei planuri de achiziție. De la stânga la dreapta se disting secțiunile axială, sagitală și coronală. Urmăriți conturul capului fetal și poziția acestuia față de trunchi. În acest studiu, autorii au combinat imaginile din cele trei planuri pentru a reconstrui tridimensional creierul fetal.", "T2-weighted magnetic resonance images show the same fetus in axial, sagittal and coronal acquisition planes, from left to right. Observe the contour of the fetal head and its position relative to the trunk. The researchers combined the three acquisitions to reconstruct the fetal brain in three dimensions."], "J. Wang et al. · Frontiers in Neuroscience · 2022 · Fig. 1", "https://doi.org/10.3389/fnins.2022.1027084"],"crest":["assets/neuro-atlas-ro/ref-00-creasta-neurala.webp", ["Originea și migrarea celulelor crestei neurale", "Origin and migration of neural crest cells"], ["În secțiunea transversală din panoul A, celulele crestei neurale sunt marcate cu verde la nivelul feței dorsale a tubului neural. Săgețile indică direcțiile de migrare în embrionul uman (stadiul Carnegie 12) și în embrionul de șoarece (E10,5). Panoul B ilustrează contribuția acestor celule la formarea unor componente ale ganglionilor cranieni, a unor oase și cartilaje ale craniului și a melanocitelor.", "Panel A shows neural crest cells in green at the dorsal aspect of the neural tube. Arrows trace migration in human (Carnegie stage 12) and mouse (E10.5) embryos. Panel B illustrates contributions to cranial ganglia, craniofacial bones and cartilage, and melanocytes."], "Méndez-Maldonado et al. · Frontiers in Cell and Developmental Biology · 2020 · Fig. 1", "https://doi.org/10.3389/fcell.2020.00635"],"1": ["assets/neuro-atlas-ro/atlas-1.jpg", ["Închiderea tubului neural", "Neural tube closure"], ["În secțiune transversală, marginile plăcii neurale se ridică de o parte și de alta a șanțului neural. Pliurile se apropie și fuzionează pe linia mediană. Tubul neural se separă de ectodermul de suprafață, iar celulele crestei neurale se desprind din regiunea dorsală.", "Transverse sections show the neural folds converging and fusing at the midline. The neural tube separates from the surface ectoderm and neural crest cells delaminate dorsally."], "OpenStax · Anatomy and Physiology · 13.01", "https://commons.wikimedia.org/wiki/File:1301_Neural_Tube_Dev.jpg"], "2": ["assets/neuro-atlas-ro/atlas-2.jpg", ["De la veziculele cerebrale la structurile encefalului", "Brain vesicles and their derivatives"], ["Urmăriți prozencefalul în cele două vederi centrale. Din telencefal se dezvoltă emisferele cerebrale, iar din diencefal provin, între alte structuri, talamusul și hipotalamusul. Mezencefalul își păstrează individualitatea. Rombencefalul se divide în metencefal, din care se formează puntea și cerebelul, și mielencefal, din care se dezvoltă bulbul rahidian.", "The forebrain gives rise to the telencephalon and diencephalon. The midbrain remains distinct. The hindbrain gives rise to the metencephalon (pons and cerebellum) and myelencephalon (medulla)."], "OpenStax · Anatomy and Physiology · 13.02", "https://commons.wikimedia.org/wiki/File:1302_Brain_Vesicle_DevN.jpg"], "3": ["assets/neuro-atlas-ro/atlas-3.webp", ["Migrarea neuronilor în cortexul în formare", "Neuronal migration in the developing cortex"], ["În A, nucleul progenitorului își schimbă poziția în cursul ciclului celular. În B, corpul unui neuron tânăr se deplasează de-a lungul propriei prelungiri. În C, urmăriți neuronul de la baza imaginii spre placa corticală (CP). După o etapă multipolară, acesta se alungește și migrează de-a lungul unei fibre gliale radiale.", "A shows interkinetic nuclear migration, B somal translocation and C the transition from a multipolar stage to locomotion along radial glia toward the cortical plate (CP)."], "Azzarelli et al. · Frontiers in Neuroscience · 2015 · Fig. 1", "https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2015.00019/full"], "9": ["assets/neuro-atlas-ro/atlas-9.jpg", ["Compartimentele funcționale ale neuronului", "Functional compartments of a neuron"], ["Dendritele și corpul celular primesc majoritatea contactelor sinaptice. Axonul conduce potențialele de acțiune către terminațiile sinaptice. În sistemul nervos central, oligodendrocitele formează segmente de mielină. Între acestea, la nodurile Ranvier, curentul ionic prin membrană regenerează potențialul de acțiune.", "Dendrites and the soma receive synaptic input. Action potentials travel along the axon and are regenerated at nodes of Ranvier between segments of myelin formed by oligodendrocytes in the central nervous system."], "OpenStax · Anatomy and Physiology · 12.06", "https://commons.wikimedia.org/wiki/File:1206_The_Neuron.jpg"], "14": ["assets/neuro-atlas-ro/atlas-14.webp", ["Flexia anterioară și înclinarea laterală a trunchiului", "Forward and lateral trunk flexion"], ["În A, unghiul de flexie globală se măsoară între segmentele care unesc glezna, regiunea lombară (L5) și baza gâtului (C7). În B, punctul de referință se mută la nivelul curburii maxime a trunchiului. În C, privirea din față permite aprecierea înclinării laterale în raport cu axa jumătății inferioare a corpului. Aceste tipare posturale apar la o parte dintre persoanele cu boala Parkinson.", "A shows the total angle using the lateral malleolus, L5 and C7. B uses the spinal fulcrum. C shows lateral deviation relative to the lower body axis. These patterns occur in some people with Parkinson’s disease."], "Schlenstedt et al. · Frontiers in Neurology · 2019 · Fig. 1", "https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2019.01254/full"], "17": ["assets/neuro-atlas-ro/atlas-17.webp", ["Mersul în boala Parkinson, cadru cu cadru", "Walking in Parkinson’s disease, frame by frame"], ["Urmăriți de la stânga la dreapta siluetele din rândurile b și d. În b, la persoana din grupul de control, brațul se desprinde vizibil de trunchi în timpul pasului. În d, la persoana cu boala Parkinson, balansul brațului este mai restrâns, trunchiul rămâne aplecat, iar genunchii se mențin ușor flectați. Rândurile a și c prezintă cadrele video corespunzătoare. Comparația este calitativă și privește cele două persoane filmate.", "Compare the control participant in row b with the participant with Parkinson’s disease in row d. The latter shows reduced arm swing, forward trunk flexion and slightly bent knees. Rows a and c show corresponding video frames. This is a qualitative comparison of two individuals."], "Chu et al. · Frontiers in Neurology · 2026 · Fig. 4", "https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2026.1944666/full"], "18": ["assets/neuro-atlas-ro/atlas-18.webp", ["Bradikinezia și amplitudinea mișcărilor repetitive", "Bradykinesia and amplitude of repetitive movements"], ["Persoana apropie și depărtează repetat policele și indexul. În A, segmentul roșu unește vârfurile celor două degete. În B, fiecare vârf al curbei indică deschiderea maximă dintr-un ciclu. La mâna dreaptă (turcoaz), deschiderea scade față de primele repetări și variază de la un gest la altul. La mâna stângă (roșu), mișcările au în medie o amplitudine mai mică și mai constantă. Tabelul C sintetizează măsurătorile acestui participant.", "The participant repeatedly opens and closes the thumb and index finger. A marks fingertip distance. In B, each peak represents maximal opening in a cycle. Right-hand movements become smaller and fluctuate, whereas left-hand movements are smaller on average and more consistent. C summarizes this participant’s measurements."], "Su et al. · Frontiers in Neurology · 2026 · Fig. 1", "https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2026.1758218/full"], "15": ["assets/neuro-atlas-ro/atlas-15.webp", ["Micrografia progresivă", "Progressive micrographia"], ["Comparați primele cinci litere „e” cu ultimele cinci, marcate prin acolade. Pe măsură ce mișcarea se repetă, dimensiunea literelor se reduce. Detaliul mărit arată cum se măsoară amplitudinea verticală și orizontală a gestului grafic.", "Compare the first and last five letters. Letter size decreases with repetition. The enlarged example illustrates horizontal and vertical stroke amplitudes."], "Zham et al. · Frontiers in Neurology · 2019 · Fig. 1", "https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2019.00403/full"], "16": ["assets/neuro-atlas-ro/atlas-16.webp", ["Tremorul de repaus", "Rest tremor"], ["În panourile E și G, traseul inferior redă oscilațiile mâinii în repaus. Deasupra se văd descărcările unei unități motorii și semnalul electromiografic. În panoul A, vârful principal indică o frecvență de 5,5 Hz, adică aproximativ cinci până la șase oscilații pe secundă în această înregistrare.", "The lower traces in E and G show hand acceleration at rest, beneath motor unit spikes and intramuscular electromyography. The dominant peak in A corresponds to 5.5 oscillations per second in this recording."], "Agapaki et al. · Frontiers in Human Neuroscience · 2018 · Fig. 2", "https://www.frontiersin.org/journals/human-neuroscience/articles/10.3389/fnhum.2018.00179/full"]};
const Z=(a,b)=>esc(T([a,b]));
function plate(i){
 const [src,h,d,credit,url]=atlasFigures[i],title=esc(T(h));
 return `<div class="ndPlus"><figure ${typeof i==='string'?'id="nd-fig-'+i+'"':''} class="zFigure ${i<14?'nd-primary':''}"><button class="ndZoom" type="button" aria-label="${Z('Mărește','Enlarge')} · ${title}"><img ${i<14?'data-nd-academic="'+i+'"':''} src="${src}" loading="lazy" alt="${title}"></button><figcaption><strong>${title}</strong>${esc(T(d))}<small><a target="_blank" rel="noopener noreferrer" href="${url}">${credit} ↗</a> · ${'<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>'}</small></figcaption></figure></div>`;
}
function clinical(){
 return `<section class="ndPlus"><h4>${Z("Manifestări motorii în boala Parkinson","Motor manifestations of Parkinson’s disease")}</h4><p>${Z("La examenul clinic, bradikinezia se evidențiază prin încetinirea mișcării, însoțită de reducerea amplitudinii sau a vitezei pe măsură ce gestul se repetă. Un exemplu este apropierea repetată a policelui de index. Rigiditatea se apreciază prin rezistența la mobilizarea pasivă a unui segment. Cele cinci figuri ilustrează postura, mersul, mișcările fine ale degetelor, scrisul și tremorul de repaus.","Bradykinesia is assessed by observing slowness and a decrease in amplitude or speed during repetitive movements such as finger tapping. Rigidity is assessed by resistance to passive movement. The examples below illustrate posture, gait, finger movements, handwriting and rest tremor.")}</p>${[14,17,18,15,16].map(plate).join('')}</section>`;
}
function pager(bottom){
 function go(back){
 const n=current+(back?-1:1), label=back?Z('Înapoi','Back'):Z('Înainte','Next');
 return `<button type="button" class="${back?'zBack':'zNext'}" data-nd-jump="${n}" ${stages[n]?'':'disabled'} aria-label="${label}${stages[n]?' · '+esc(T(stages[n].t)):''}">${back?'← ':''}${label}${back?'':' →'}</button>`;
 }
 const pick=`<select aria-label="${Z('Alege etapa','Choose stage')}">${stages.map((a,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+(i+1)+'. '+esc(T(a.t))+'</option>').join('')}</select>`;
 return `<div class="zPager">${go(true)}${bottom?'<span>'+(current+1)+' / '+stages.length+'</span>':pick}${go(false)}</div>`;
}
function navigation(){return '<nav class="zNav" tabindex="-1" aria-label="'+Z("Navigare între etape","Stage navigation")+'">'+pager(false)+'</nav>'}
root.addEventListener("change",e=>{if(e.target.matches(".zNav select")){current=Number(e.target.value);draw();root.querySelector(".zNav select").focus({preventScroll:true});root.querySelector(".zNav").scrollIntoView({block:"start"})}});
styles.textContent+=`
#neurodev,#neurodev *,#ndLarge button{font-family:"Times New Roman",Times,"Liberation Serif",serif!important}
#neurodev :is(h1,h2,h3,h4,h5,h6),#neurodev #nalia-neuro-atlas :is(h3,h4,h5),#neurodev :is(h2,h3,h4) *{font-family:Georgia,"Noto Serif",serif!important;color:#896319!important}
#neurodev #nalia-neuro-atlas{font-size:20px;line-height:1.55;--wine:#763d50;--line:#ddc7bf;--paper:#fffaf6;--rose:#f6e5e3}
#nalia-neuro-atlas article h3{margin:8px 0 18px;font-size:clamp(26px,3vw,36px);line-height:1.22}
#nalia-neuro-atlas article p{margin:0 0 16px}
#nalia-neuro-atlas .nd-eyebrow{font-size:15px;letter-spacing:.08em}
#nalia-neuro-atlas .nd-note{font-size:17px}
#nalia-neuro-atlas .ndPlus figcaption{font-size:18px}
#nalia-neuro-atlas .zNav{scroll-margin-top:94px;outline:none}
#nalia-neuro-atlas .zPager{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:26px 0;padding:18px 0;border-block:1px solid #dfcfbd;color:var(--wine)}
#nalia-neuro-atlas .zPager :is(button,select){box-sizing:border-box;font:normal 20px/1.3 "Times New Roman",serif;min-height:50px;margin:0;padding:10px 20px;border:1px solid #ba9497;border-radius:10px;cursor:pointer;background:#fffcf8;color:#683644;white-space:nowrap;min-width:0}
#nalia-neuro-atlas .zPager select{width:min(490px,55%);text-align:center;text-overflow:ellipsis}
#nalia-neuro-atlas .zPager button{width:150px;text-align:center}
#nalia-neuro-atlas .zPager .zNext{background:var(--wine);color:white;border-color:var(--wine)}
#nalia-neuro-atlas .zPager button:disabled{opacity:.5;cursor:default}
#nalia-neuro-atlas .zPager :is(button,select):focus-visible{outline:2px solid #a47730;outline-offset:3px}
@media(max-width:720px){
#nalia-neuro-atlas .zPager{gap:9px;flex-wrap:wrap;margin:15px 0;padding:12px 0}
#nalia-neuro-atlas .zPager select{order:-1;width:100%;padding:8px;font-size:18px}
#nalia-neuro-atlas .zPager button{width:auto;flex:1;padding:8px;font-size:18px}
#neurodev #nalia-neuro-atlas{font-size:18px}
}`;
/* English interface overlays for the original NALIA EM illustrations; original raster assets are preserved. Coordinates follow the original artwork. */
const ndEnglishPlateLabels={
 "4": {
  "width": 1448,
  "height": 1086,
  "items": [
   [
    333,
    947,
    785,
    66,
    46,
    "Axons, dendrites and synaptic contacts"
   ]
  ]
 },
 "5": {
  "width": 1448,
  "height": 1054,
  "items": [
   [
    231,
    76,
    293,
    51,
    39,
    "Neuronal soma"
   ],
   [
    325,
    913,
    800,
    65,
    46,
    "Growth and maturation of neural circuits"
   ]
  ]
 },
 "6": {
  "width": 1448,
  "height": 1086,
  "items": [
   [
    333,
    947,
    785,
    66,
    46,
    "Axons, dendrites and synaptic contacts"
   ]
  ]
 },
 "7": {
  "width": 1440,
  "height": 1054,
  "items": [
   [
    186,
    126,
    262,
    52,
    38,
    "Neuronal soma"
   ],
   [
    691,
    747,
    467,
    48,
    38,
    "Myelin and nodes of Ranvier"
   ]
  ]
 },
 "12": {
  "width": 1448,
  "height": 1056,
  "items": [
   [
    17,
    182,
    304,
    58,
    40,
    "Risk",
    "#f6eee7"
   ],
   [
    364,
    182,
    331,
    58,
    40,
    "Preclinical",
    "#f6eee7"
   ],
   [
    726,
    182,
    343,
    58,
    40,
    "Prodromal",
    "#f6eee7"
   ],
   [
    1110,
    182,
    330,
    58,
    40,
    "Clinical",
    "#f6eee7"
   ],
   [
    32,
    247,
    277,
    59,
    23,
    "Genetic predisposition\nand biological vulnerability"
   ],
   [
    371,
    247,
    317,
    59,
    23,
    "Early neuronal pathology\nwithout overt symptoms"
   ],
   [
    734,
    247,
    332,
    59,
    23,
    "Early non-motor\nmanifestations"
   ],
   [
    1118,
    247,
    314,
    59,
    23,
    "Overt motor symptoms\nand established disease"
   ],
   [
    33,
    572,
    144,
    48,
    20,
    "Mitochondrial\ndysfunction",
    null,
    "left"
   ],
   [
    234,
    821,
    85,
    49,
    21,
    "Oxidative\nstress",
    null,
    "left"
   ],
   [
    570,
    355,
    124,
    80,
    19,
    "Aggregated\nα-synuclein\n(Lewy bodies)",
    null,
    "left"
   ],
   [
    566,
    532,
    125,
    87,
    19,
    "Dopaminergic\nneuron\n(early degeneration)",
    null,
    "left"
   ],
   [
    392,
    813,
    285,
    69,
    20,
    "Substantia nigra\n(early loss of dopaminergic neurons)"
   ],
   [
    951,
    371,
    117,
    68,
    19,
    "Hyposmia\n(reduced sense\nof smell)",
    null,
    "left"
   ],
   [
    950,
    528,
    117,
    91,
    19,
    "Constipation\n(slow intestinal\ntransit)",
    null,
    "left"
   ],
   [
    939,
    706,
    132,
    119,
    19,
    "REM sleep\nbehaviour disorder\n(dream enactment)",
    null,
    "left"
   ],
   [
    1303,
    414,
    137,
    72,
    19,
    "• Bradykinesia\n(slowness of\nmovement)",
    null,
    "left"
   ],
   [
    1303,
    511,
    137,
    53,
    19,
    "• Muscle\nrigidity",
    null,
    "left"
   ],
   [
    1303,
    590,
    137,
    49,
    19,
    "• Rest\ntremor",
    null,
    "left"
   ],
   [
    1303,
    664,
    137,
    55,
    19,
    "• Postural\ninstability",
    null,
    "left"
   ],
   [
    356,
    937,
    737,
    58,
    39,
    "Variable trajectories; phases without fixed duration"
   ]
  ]
 },
 "13": {
  "width": 1440,
  "height": 1054,
  "items": [
   [
    172,
    87,
    424,
    53,
    46,
    "Physiological circuit"
   ],
   [
    959,
    87,
    288,
    53,
    46,
    "Parkinson"
   ],
   [
    183,
    870,
    387,
    43,
    32,
    "Substantia nigra → striatum"
   ],
   [
    151,
    934,
    449,
    47,
    33,
    "Dopaminergic modulation"
   ],
   [
    895,
    870,
    395,
    43,
    32,
    "Substantia nigra → striatum"
   ],
   [
    813,
    934,
    565,
    47,
    33,
    "Reduced dopaminergic modulation"
   ]
  ]
 }
};
styles.textContent+=`
#nalia-neuro-atlas .nd-localized-plate{position:relative;container-type:inline-size;width:100%;margin:auto;background:#fff;isolation:isolate}
#nalia-neuro-atlas .nd-localized-plate[hidden]{display:none!important}
#nalia-neuro-atlas .nd-localized-plate .nd-academic-image{display:block;width:100%;height:auto;max-height:none;transform:none}
#nalia-neuro-atlas .nd-comparison-crop .nd-localized-plate{transform:translateY(-48.4%)}
#nalia-neuro-atlas .nd-en-label{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;white-space:pre-line;text-align:center;line-height:1.05;font-weight:400;letter-spacing:normal;color:#171015;background:#fffdfc;pointer-events:none;overflow:visible}
#nalia-neuro-atlas .nd-en-label[data-align="left"]{justify-content:flex-start;text-align:left}
`;
function ndEnglishPlate(img,art){
 const entry=ndEnglishPlateLabels[art];
 if(document.documentElement.lang!=='en'||!entry)return img;
 const {width,height,items}=entry;
 const overlay=items.map(([x,y,w,h,size,label,bg,align])=>'<span class="nd-en-label" data-align="'+(align||'center')+'" style="left:'+(100*x/width).toFixed(3)+'%;top:'+(100*y/height).toFixed(3)+'%;width:'+(100*w/width).toFixed(3)+'%;height:'+(100*h/height).toFixed(3)+'%;font-size:'+(100*size/width).toFixed(3)+'cqw;'+(bg?'background:'+bg+';':'')+'">'+esc(label)+'</span>').join('');
 return '<div class="nd-localized-plate">'+img+overlay+'</div>';
}
function academicPlate(st){if(atlasFigures[st.art])return plate(st.art);const a=academicPlates[st.art];if(!a)return '<figure class="nd-plate nd-primary">'+diagram(st.art)+'<figcaption><strong>'+esc(T(["Planșă conceptuală NALIA EM","NALIA EM conceptual plate"]))+'</strong> · '+esc(T(["Reprezentare explicativă a organizării biologice și a relațiilor funcționale.","Explanatory representation of biological organization and functional relationships."]))+'</figcaption></figure>';const img='<img class="nd-academic-image" data-nd-academic="'+st.art+'" loading="eager" decoding="async" src="'+esc(document.documentElement.lang==='en'&&a.srcEn?a.srcEn:a.src)+'" alt="'+esc(T(a.note))+'">';const localized=ndEnglishPlate(img,st.art);const visual=a.crop?'<div class="nd-comparison-head"><span>'+esc(T(["Circuit fiziologic","Physiological circuit"]))+'</span><span>'+esc(T(["Parkinson","Parkinson"]))+'</span></div><div class="nd-comparison-crop">'+localized+'</div>':localized;return '<figure class="nd-plate nd-primary">'+visual+'<figcaption><strong>'+esc(T(["Planșă academică NALIA EM","NALIA EM academic plate"]))+'</strong> · '+esc(T(a.note))+'<br><span class="nd-provenance">'+esc(T(["Ilustrație biomedicală generată cu IA","AI-generated biomedical illustration"]))+(document.documentElement.lang==='en'&&(a.srcEn||ndEnglishPlateLabels[st.art])?' · English-label edition':document.documentElement.lang==="ro"?'':' · '+esc(T(["Etichete în limba română; legendă localizată.","Romanian image labels; localized caption."])))+'</span></figcaption></figure>';}
const ndNew=["<div class=\"ndPlus\"><h4>De la gastrulație la placa neurală</h4><p>În a treia săptămână după fecundație, celulele epiblastului se reorganizează și formează cele trei foițe embrionare. Din mezodermul axial se diferențiază notocordul, un reper de-a lungul axei embrionului. Deasupra sa, o parte a ectodermului se îngroașă și formează placa neurală. Celulele acesteia capătă o formă alungită și se organizează într-un epiteliu cu două suprafețe distincte.</p><p>Identitatea neurală se stabilește prin interacțiunea mai multor semnale. Reducerea locală a activității proteinelor BMP favorizează diferențierea neurală. Semnalele WNT și FGF contribuie la distribuirea identităților regionale de-a lungul axei dintre viitorul cap și extremitatea caudală. La marginea plăcii se conturează și teritoriul din care vor proveni celulele crestei neurale.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · De la ectoderm la neuroepiteliu\"><img src=\"assets/neuro-atlas-ro/01-1.jpg\" loading=\"lazy\" alt=\"De la ectoderm la neuroepiteliu\"></button><figcaption><strong>De la ectoderm la neuroepiteliu</strong> Urmăriți îngroșarea ectodermului deasupra notocordului, apoi curbarea plăcii. Secțiunile transversale arată cum o suprafață deschisă ajunge să delimiteze o cavitate.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00082/full\">LaMarca și colab. (2018) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Închiderea tubului neural și originea nervilor periferici</h4><p>În neurulația primară, celulele plăcii își modifică forma, iar pliurile neurale se ridică și fuzionează progresiv. Ectodermul de suprafață se reface deasupra tubului. Deschiderile temporare de la capete, numite neuropori, se închid succesiv, de regulă mai întâi cranial, apoi caudal. În regiunea cea mai caudală, neurulația secundară implică organizarea unui cordon celular și formarea unui lumen în interiorul său.</p><p>Celulele crestei neurale se desprind din regiunea dorsală și migrează pe trasee distincte. Ele dau naștere neuronilor ganglionilor spinali, multor neuroni autonomi și enterici, precum și celulelor Schwann. Placodele ectodermice craniene contribuie la formarea structurilor senzoriale și a unor ganglioni ai nervilor cranieni. Astfel, formarea sistemului nervos periferic începe în paralel cu organizarea celui central.</p><p>Un arc reflex spinal ilustrează întâlnirea celor două sisteme. Corpul neuronului senzitiv se află în ganglionul spinal, iar prelungirea sa centrală pătrunde prin rădăcina dorsală. Axonul motoneuronului părăsește măduva prin rădăcina ventrală și formează cu fibra musculară o joncțiune neuromusculară.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Apropierea și fuziunea pliurilor neurale\"><img src=\"assets/neuro-atlas-ro/02-1.jpg\" loading=\"lazy\" alt=\"Apropierea și fuziunea pliurilor neurale\"></button><figcaption><strong>Apropierea și fuziunea pliurilor neurale</strong> Rândul A urmărește neurulația. Galbenul marchează precursorii crestei neurale la marginile plăcii. Rândul B prezintă un model celular de laborator folosit pentru studiul organizării neuroepiteliului.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2023.1134091/full\">Miotto și colab. (2023) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Organizarea măduvei spinării\"><img src=\"assets/neuro-atlas-ro/02-2.jpg\" loading=\"lazy\" alt=\"Organizarea măduvei spinării\"></button><figcaption><strong>Organizarea măduvei spinării</strong> În panoul B, semnalul SHH dinspre notocord și placa planșeului contribuie la specificarea domeniilor ventrale, inclusiv a precursorilor motoneuronilor. Semnalele BMP și WNT participă la organizarea domeniilor dorsale implicate în prelucrarea informației senzitive.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2022.942742/full\">Iyer și Ashton (2022) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Originea regiunilor encefalului și a sistemului ventricular</h4><p>Pereții tubului neural cresc în ritmuri diferite, iar extremitatea cranială se curbează. Din telencefal se dezvoltă emisferele cerebrale, inclusiv cortexul, hipocampul și nucleii bazali. Diencefalul contribuie la formarea talamusului, hipotalamusului și retinei. Mezencefalul păstrează denumirea veziculei inițiale și cuprinde, între alte structuri, substanța neagră.</p><p>Din metencefal se formează puntea și cerebelul, iar din mielencefal, bulbul rahidian. Cavitatea inițială a tubului se transformă odată cu pereții săi. Ventriculele laterale se dezvoltă în emisfere, ventriculul al treilea în diencefal, apeductul cerebral în mezencefal, iar ventriculul al patrulea în rombencefal. Caudal, cavitatea se continuă cu canalul central al măduvei spinării.</p><p>În regiunea ventrală a mezencefalului se diferențiază și precursorii neuronilor dopaminergici. O parte dintre acești neuroni se grupează în substanța neagră și își proiectează axonii către striat. Această origine embrionară explică poziția și conexiunile circuitului studiat ulterior în boala Parkinson.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Cele trei vezicule primare și cele cinci regiuni secundare\"><img src=\"assets/neuro-atlas-ro/03-1.jpg\" loading=\"lazy\" alt=\"Cele trei vezicule primare și cele cinci regiuni secundare\"></button><figcaption><strong>Cele trei vezicule primare și cele cinci regiuni secundare</strong> În panoul B, culorile permit urmărirea fiecărei regiuni inițiale spre derivații săi. Panoul C detaliază expansiunea prozencefalului. Abrevierea GW desemnează săptămânile gestaționale folosite în figura originală.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2026.1962790/full\">Barry și colab. (2026) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Construirea cortexului cerebral, strat cu strat</h4><p>În zona ventriculară, diviziunile progenitorilor extind inițial populația celulară. Ulterior, celulele gliale radiale generează neuroni direct sau prin progenitori intermediari. La primate, zona subventriculară externă conține o populație abundentă de celule gliale radiale externe, implicată în expansiunea suprafeței corticale.</p><p>Neuronii care ajung devreme în placa corticală formează în principal straturile profunde. Cei generați ulterior trec printre neuronii deja instalați și se așază mai aproape de suprafață. Celulele Cajal–Retzius din zona marginală secretă reelina, o proteină care contribuie la poziționarea neuronilor. Interneuronii inhibitori ajung în cortex pe trasee predominant tangențiale, apoi se distribuie între straturi.</p><p>Odată cu schimbarea competenței progenitorilor, producția de neuroni este însoțită și apoi depășită în numeroase regiuni de formarea astrocitelor și a oligodendrocitelor. Microglia are o origine distinctă. Precursorii ei provin în principal din sacul vitelin și colonizează devreme țesutul nervos.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Celulele Cajal–Retzius din stratul superficial\"><img src=\"assets/neuro-atlas-ro/04-1.jpg\" loading=\"lazy\" alt=\"Celulele Cajal–Retzius din stratul superficial\"></button><figcaption><strong>Celulele Cajal–Retzius din stratul superficial</strong> Micrografiile cortexului motor uman, obținute prin metoda Golgi, evidențiază varietatea formelor celulare în panourile A–D. În E–H se disting prelungiri fine care se ramifică paralel cu suprafața corticală.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2015.00021/full\">Marín-Padilla (2015) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>De la traseele axonale la relieful emisferelor</h4><p>La capătul axonului în creștere, conul de creștere detectează semnale locale de atracție și respingere. Unele fibre rămân în aceeași emisferă, altele traversează linia mediană, iar fibrele de proiecție leagă cortexul de regiuni profunde. Subplaca fetală oferă un suport temporar pentru organizarea conexiunilor dintre talamus și cortex.</p><p>În paralel cu extinderea suprafeței corticale apar șanțurile și girusurile. Creșterea diferențiată a țesuturilor și proprietățile lor mecanice contribuie la pliere. Pe măsură ce regiunile frontale, parietale și temporale se extind, ele acoperă treptat insula. În cerebel, proliferarea precursorilor granulari și migrarea lor spre interior continuă și după naștere.</p><p>În cursul dezvoltării, o parte dintre neuronii formați inițial sunt eliminați prin apoptoză, un proces reglat de moarte celulară. În anumite populații, supraviețuirea depinde de accesul la factori trofici furnizați de țesuturile-țintă. Remodelarea selectivă a sinapselor poate păstra neuronul și modifica doar o parte dintre conexiunile sale.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Primele fascicule vizibile prin disecție\"><img src=\"assets/neuro-atlas-ro/05-1.jpg\" loading=\"lazy\" alt=\"Primele fascicule vizibile prin disecție\"></button><figcaption><strong>Primele fascicule vizibile prin disecție</strong> Pe fața medială a emisferei, verdele identifică fibrele corpului calos, iar albastrul-deschis marchează fornixul. Seria permite compararea traseelor în preparate de vârste diferite. GW indică vârsta gestațională.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2020.584266/full\">Horgos și colab. (2020) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Relieful cerebral în perioada fetală\"><img src=\"assets/neuro-atlas-ro/05-2.jpg\" loading=\"lazy\" alt=\"Relieful cerebral în perioada fetală\"></button><figcaption><strong>Relieful cerebral în perioada fetală</strong> Pe fața laterală a emisferelor se pot urmări șanțul central (cs), fisura laterală (sf) și insula (i). Comparați acoperirea insulei de către regiunile vecine în succesiunea preparatelor anatomice.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2020.584266/full\">Horgos și colab. (2020) · Fig. 2</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Tranziția de la viața fetală la cea neonatală</h4><p>La naștere, rețelele din trunchiul cerebral coordonează ritmul respirator și participă la reglarea funcțiilor cardiovasculare. Alimentația implică sincronizarea suptului, deglutiției și respirației. Aceste comportamente reunesc informația senzitivă, activitatea nucleilor nervilor cranieni și comenzile motorii.</p><p>În cortex, dendritele se alungesc și se ramifică, extinzând suprafața disponibilă pentru contacte sinaptice. Astrocitele reglează concentrația ionilor și recaptarea neurotransmițătorilor. Oligodendrocitele încep să formeze mielină în anumite regiuni încă din perioada prenatală, iar maturizarea lor continuă după naștere.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Neuronii piramidali înainte și după naștere\"><img src=\"assets/neuro-atlas-ro/06-1.jpg\" loading=\"lazy\" alt=\"Neuronii piramidali înainte și după naștere\"></button><figcaption><strong>Neuronii piramidali înainte și după naștere</strong> Preparatele Golgi prezintă cortexul prefrontal uman la 21 și 32 de săptămâni după concepție, la naștere și la o lună. Barele de scară oferă reperul pentru compararea dimensiunilor între panouri.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek și colab. (2019) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Cum se stabilizează contactele sinaptice</h4><p>La o sinapsă chimică, sosirea unui impuls în terminația axonului deschide canale de calciu. Intrarea calciului favorizează eliberarea neurotransmițătorului, care se leagă de receptori ai celulei postsinaptice. Activitatea repetată poate modifica eficiența transmisiei prin schimbări ale receptorilor și ale probabilității de eliberare a neurotransmițătorului.</p><p>Formarea, consolidarea și eliminarea selectivă a sinapselor se suprapun. Microglia și astrocitele participă la remodelarea unor contacte. În circuitele vizuale, de exemplu, tiparele de activitate provenite de la cei doi ochi contribuie la organizarea conexiunilor corticale. Perioadele de sensibilitate crescută diferă între sistemele senzoriale și cele implicate în limbaj.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Ramificarea dendritelor în primul an\"><img src=\"assets/neuro-atlas-ro/07-1.jpg\" loading=\"lazy\" alt=\"Ramificarea dendritelor în primul an\"></button><figcaption><strong>Ramificarea dendritelor în primul an</strong> Panourile A și B arată neuroni piramidali din două straturi ale cortexului prefrontal la șapte luni. Panoul C compară modificarea arborizațiilor dendritice bazale între șapte și douăsprezece luni.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek și colab. (2019) · Fig. 5</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Mielina și sincronizarea semnalelor</h4><p>În sistemul nervos central, un oligodendrocit poate înveli segmente ale mai multor axoni. În nervii periferici, fiecare celulă Schwann mielinizantă formează un singur segment de mielină pe un axon. Între segmente rămân nodurile Ranvier, regiuni bogate în canale de sodiu unde se regenerează potențialul de acțiune.</p><p>Mielinizarea reduce pierderile de curent prin membrana axonală și permite propagarea rapidă a impulsurilor între noduri. Lungimea segmentelor, grosimea tecii și diametrul axonului influențează timpul de conducere. Ajustarea acestor proprietăți contribuie la sincronizarea mesajelor care ajung din regiuni diferite ale sistemului nervos.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Un oligodendrocit și mai multe segmente de mielină\"><img src=\"assets/neuro-atlas-ro/08-1.jpg\" loading=\"lazy\" alt=\"Un oligodendrocit și mai multe segmente de mielină\"></button><figcaption><strong>Un oligodendrocit și mai multe segmente de mielină</strong> Urmăriți prelungirile oligodendrocitului violet până la axonii pe care îi învelesc. Porțiunile scurte dintre două segmente consecutive de mielină corespund nodurilor Ranvier.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cellular-neuroscience/articles/10.3389/fncel.2015.00340/full\">Michalski și Kothary (2015) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Maturizarea conexiunilor la distanță</h4><p>În adolescență, fasciculele care leagă regiuni îndepărtate continuă să își modifice organizarea. În corpul calos, fibrele comisurale permit schimbul de informații între emisfere. Fibrele de asociere, precum cele din fasciculul longitudinal superior, conectează regiuni frontale și parietale și contribuie la coordonarea atenției cu acțiunea.</p><p>Imagistica prin rezonanță magnetică de difuzie descrie modul în care apa se deplasează în țesut. Orientarea fibrelor, densitatea axonilor, mielina și intersectarea fasciculelor contribuie împreună la semnal. Interpretarea unei schimbări imagistice ține seama de regiune, de metoda de măsurare și de variația dintre persoane.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Organizarea substanței albe de la sugar la adolescent\"><img src=\"assets/neuro-atlas-ro/09-1.jpg\" loading=\"lazy\" alt=\"Organizarea substanței albe de la sugar la adolescent\"></button><figcaption><strong>Organizarea substanței albe de la sugar la adolescent</strong> Coloanele prezintă modele de grup pentru patru vârste, de la aproximativ patru luni la 17 ani și jumătate. În rândul A, culorile codifică direcția predominantă a difuziei apei. Rândul B arată diferențe locale de dimensiune față de modelul de referință.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2025.1624779/full\">Nayak și colab. (2025) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Plasticitate și întreținerea circuitelor adulte</h4><p>Învățarea unei secvențe motorii implică modificări ale eficienței sinapselor în rețele corticale, cerebeloase și ale ganglionilor bazali. Prin repetare, activitatea acestor rețele se reorganizează. La nivel celular, modificarea numărului de receptori și a formei spinilor dendritici poate contribui la stabilizarea unor conexiuni.</p><p>Menținerea unui axon lung presupune transportul proteinelor, veziculelor și mitocondriilor între corpul celular și terminațiile sale. Microtubulii constituie suportul pentru acest transport. La nivelul terminalelor sinaptice, energia furnizată de mitocondrii susține refacerea gradientelor ionice și reciclarea veziculelor.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · De la suprafața emisferei la arhitectura corticală\"><img src=\"assets/neuro-atlas-ro/10-1.jpg\" loading=\"lazy\" alt=\"De la suprafața emisferei la arhitectura corticală\"></button><figcaption><strong>De la suprafața emisferei la arhitectura corticală</strong> Imaginea pune în relație localizarea cortexului frontal cu aspectul microscopic al neuronilor piramidali. Arborizațiile dendritice primesc semnale, iar axonii transmit informația către alte celule.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek și colab. (2019) · Fig. 2</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Variația cerebrală de-a lungul vieții adulte</h4><p>Unele regiuni corticale prezintă o reducere treptată a grosimii sau a volumului odată cu înaintarea în vârstă. La nivel microscopic se pot modifica arborizația dendritică, densitatea unor sinapse și integritatea mielinei. Aceeași valoare a volumului cerebral poate corespunde unor combinații diferite de modificări celulare și vasculare.</p><p>Rezerva cognitivă descrie diferențele dintre persoane în capacitatea de a susține performanța în prezența unor modificări cerebrale. Pentru a înțelege evoluția individuală, sunt relevante măsurătorile repetate, autonomia cotidiană și profilul funcțiilor cognitive. Comparațiile între grupe de vârstă descriu în primul rând tendințe ale populației studiate.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Anatomia cerebrală medie pe grupe de vârstă\"><img src=\"assets/neuro-atlas-ro/11-1.jpg\" loading=\"lazy\" alt=\"Anatomia cerebrală medie pe grupe de vârstă\"></button><figcaption><strong>Anatomia cerebrală medie pe grupe de vârstă</strong> Panoul A prezintă secțiuni axiale, iar panoul B secțiuni sagitale mediane. Fiecare imagine reprezintă un model mediu calculat din examinările IRM ale mai multor participanți din aceeași grupă de vârstă.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2015.00044/full\">Fillmore și colab. (2015) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>De la întreținerea celulară la vulnerabilitatea neuronală</h4><p>Neuronii dopaminergici din porțiunea compactă a substanței negre susțin arborizații axonale extinse. Distribuirea energiei, reglarea calciului și reciclarea componentelor sinaptice sunt esențiale pentru funcționarea acestor terminații. Perturbarea uneia dintre aceste funcții poate crește solicitarea celorlalte sisteme de întreținere celulară.</p><p>Prin autofagie, celula izolează componente deteriorate și le direcționează către lizozomi pentru degradare. Mitofagia reprezintă eliminarea selectivă a mitocondriilor afectate. În boala Parkinson, cercetătorii investighează felul în care aceste procese interacționează cu acumularea unor forme de alfa-sinucleină și cu modificările transmisiei sinaptice.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Distribuția factorului de transcripție TFE3\"><img src=\"assets/neuro-atlas-ro/12-1.jpg\" loading=\"lazy\" alt=\"Distribuția factorului de transcripție TFE3\"></button><figcaption><strong>Distribuția factorului de transcripție TFE3</strong> Panoul A compară secțiuni de substanță neagră umană din grupul de control și din grupul cu boala Parkinson. Panoul B arată un raport nuclear–citoplasmatic mai mic al semnalului TFE3 în grupul cu Parkinson. Rezultatul descrie o asociere observată în țesutul studiat.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2021.761773/full\">He și colab. (2021) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>Semnificația manifestărilor prodromale</h4><p>Termenul preclinic desemnează modificări biologice care preced manifestările observabile. În perioada prodromală pot apărea manifestări clinice înainte de îndeplinirea criteriilor pentru boala Parkinson. Tulburarea de comportament în somnul REM este un exemplu studiat în relație cu mai multe sinucleinopatii.</p><p>În somnul REM fiziologic, activitatea majorității mușchilor scheletici este puternic redusă. În această tulburare, diminuarea atoniei poate permite vocalizări și mișcări asociate viselor. Evaluarea clinică și video-polisomnografia ajută la caracterizarea episoadelor. Interpretarea riscului individual integrează istoricul, examenul neurologic și evoluția în timp.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Imagistica trunchiului cerebral sensibilă la neuromelanină\"><img src=\"assets/neuro-atlas-ro/13-1.jpg\" loading=\"lazy\" alt=\"Imagistica trunchiului cerebral sensibilă la neuromelanină\"></button><figcaption><strong>Imagistica trunchiului cerebral sensibilă la neuromelanină</strong> Panoul A compară regiunea substanței negre în mai multe sindroame parkinsoniene și la un participant de control. Panoul B prezintă regiunea locus coeruleus la un participant de control și la o persoană cu tulburare de comportament în somnul REM. Imaginile provin de la persoane diferite.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2020.00665/full\">Chougar și colab. (2020) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>", "<div class=\"ndPlus\"><h4>De ce se modifică inițierea mișcării</h4><p>În circuitul nigrostriatal, dopamina eliberată în striat modulează răspunsul neuronilor la semnalele venite din cortex. Receptorii D1 și D2 predomină în populații de neuroni de proiecție diferite. Activitatea coordonată a căilor directă și indirectă contribuie la selectarea acțiunilor și la ajustarea amplitudinii mișcării.</p><p>Reducerea aportului dopaminergic modifică activitatea rețelelor care leagă ganglionii bazali, talamusul și cortexul. Clinic, bradikinezia poate deveni vizibilă prin încetinirea și micșorarea progresivă a mișcărilor repetitive ale degetelor. Implicarea altor circuite contribuie la diversitatea manifestărilor senzoriale, autonome, cognitive și ale somnului.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Mărește imaginea · Căile dopaminergice mezencefalice\"><img src=\"assets/neuro-atlas-ro/14-1.jpg\" loading=\"lazy\" alt=\"Căile dopaminergice mezencefalice\"></button><figcaption><strong>Căile dopaminergice mezencefalice</strong> În panoul A, traseul verde pornește din grupul neuronal A9 al substanței negre și ajunge în striat. Celelalte culori diferențiază proiecțiile spre regiuni limbice și prefrontale. Panoul B localizează țintele striatale, iar panoul C arată corpurile celulare din mezencefal.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2022.1071731/full\">Prakash (2022) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Imagine redimensionată</small></figcaption></figure></div>"];
/* Complete English counterpart: same images, citations, and explanatory content. */
const ndNewEnglish=["<div class=\"ndPlus\"><h4>From gastrulation to the neural plate</h4><p>During the third week after fertilisation, epiblast cells reorganise to form the three embryonic germ layers. The notochord differentiates from axial mesoderm, providing a landmark along the embryonic axis. Above it, a region of ectoderm thickens to form the neural plate. Its cells become elongated and organise into an epithelium with two distinct surfaces.</p><p>Neural identity is established through the interaction of multiple signals. Local reduction in BMP protein activity favours neural differentiation. WNT and FGF signals contribute to the distribution of regional identities along the axis extending from the future head to the caudal extremity. The territory from which neural crest cells will arise also emerges at the edge of the plate.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · From ectoderm to neuroepithelium\"><img src=\"assets/neuro-atlas-ro/01-1.jpg\" loading=\"lazy\" alt=\"From ectoderm to neuroepithelium\"></button><figcaption><strong>From ectoderm to neuroepithelium</strong> Observe the thickening of the ectoderm above the notochord, followed by curvature of the plate. The transverse sections show how an open surface eventually encloses a cavity.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/pediatrics/articles/10.3389/fped.2018.00082/full\">LaMarca et al. (2018) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Neural tube closure and the origin of peripheral nerves</h4><p>During primary neurulation, the cells of the plate change shape, while the neural folds rise and gradually fuse. Surface ectoderm is re-established above the tube. Temporary openings at either end, known as neuropores, close successively, usually first cranially and then caudally. In the most caudal region, secondary neurulation involves the organisation of a cellular cord and the formation of a lumen within it.</p><p>Neural crest cells detach from the dorsal region and migrate along distinct pathways. They give rise to neurons of the spinal ganglia, numerous autonomic and enteric neurons, and Schwann cells. Cranial ectodermal placodes contribute to sensory structures and certain cranial nerve ganglia. Formation of the peripheral nervous system therefore begins in parallel with organisation of the central nervous system.</p><p>A spinal reflex arc illustrates the convergence of these two systems. The sensory neuron's cell body lies in the spinal ganglion, and its central process enters through the dorsal root. The motor neuron's axon leaves the spinal cord through the ventral root and forms a neuromuscular junction with a muscle fibre.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Approximation and fusion of the neural folds\"><img src=\"assets/neuro-atlas-ro/02-1.jpg\" loading=\"lazy\" alt=\"Approximation and fusion of the neural folds\"></button><figcaption><strong>Approximation and fusion of the neural folds</strong> Row A follows neurulation. Yellow identifies neural crest precursors at the edges of the plate. Row B presents a laboratory cellular model used to investigate neuroepithelial organisation.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2023.1134091/full\">Miotto et al. (2023) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Organisation of the spinal cord\"><img src=\"assets/neuro-atlas-ro/02-2.jpg\" loading=\"lazy\" alt=\"Organisation of the spinal cord\"></button><figcaption><strong>Organisation of the spinal cord</strong> In panel B, SHH signalling from the notochord and floor plate contributes to specification of ventral domains, including motor neuron precursors. BMP and WNT signals participate in organising dorsal domains involved in sensory information processing.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2022.942742/full\">Iyer and Ashton (2022) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Origins of brain regions and the ventricular system</h4><p>The walls of the neural tube grow at different rates, and its cranial end bends. The cerebral hemispheres, including the cortex, hippocampus and basal nuclei, develop from the telencephalon. The diencephalon contributes to the formation of the thalamus, hypothalamus and retina. The midbrain retains the name of its original vesicle and includes, among other structures, the substantia nigra.</p><p>The pons and cerebellum arise from the metencephalon, while the medulla oblongata arises from the myelencephalon. The original cavity of the tube changes as its walls develop. The lateral ventricles form within the hemispheres, the third ventricle within the diencephalon, the cerebral aqueduct within the midbrain and the fourth ventricle within the hindbrain. Caudally, the cavity continues as the central canal of the spinal cord.</p><p>Dopaminergic neuronal precursors also differentiate in the ventral midbrain. Some of these neurons cluster in the substantia nigra and project their axons towards the striatum. This embryonic origin explains the location and connectivity of the circuit subsequently investigated in Parkinson's disease.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · The three primary vesicles and five secondary regions\"><img src=\"assets/neuro-atlas-ro/03-1.jpg\" loading=\"lazy\" alt=\"The three primary vesicles and five secondary regions\"></button><figcaption><strong>The three primary vesicles and five secondary regions</strong> In panel B, the colours allow each initial region to be followed to its derivatives. Panel C details expansion of the forebrain. GW denotes the gestational weeks used in the original figure.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2026.1962790/full\">Barry et al. (2026) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Building the cerebral cortex, layer by layer</h4><p>In the ventricular zone, progenitor divisions initially expand the cell population. Radial glial cells subsequently generate neurons directly or through intermediate progenitors. In primates, the outer subventricular zone contains an abundant population of outer radial glial cells involved in cortical surface expansion.</p><p>Neurons arriving early in the cortical plate predominantly form the deep layers. Those generated later migrate past established neurons and settle closer to the surface. Cajal–Retzius cells in the marginal zone secrete reelin, a protein contributing to neuronal positioning. Inhibitory interneurons reach the cortex along predominantly tangential pathways and subsequently distribute across the layers.</p><p>As progenitor competence changes, neuronal production is accompanied and, in many regions, subsequently surpassed by the formation of astrocytes and oligodendrocytes. Microglia have a distinct origin. Their precursors arise primarily from the yolk sac and colonise neural tissue early.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Cajal–Retzius cells in the superficial layer\"><img src=\"assets/neuro-atlas-ro/04-1.jpg\" loading=\"lazy\" alt=\"Cajal–Retzius cells in the superficial layer\"></button><figcaption><strong>Cajal–Retzius cells in the superficial layer</strong> Golgi-stained micrographs of the human motor cortex illustrate diverse cellular shapes in panels A–D. In E–H, fine processes can be distinguished branching parallel to the cortical surface.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2015.00021/full\">Marín-Padilla (2015) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>From axonal pathways to the surface morphology of the hemispheres</h4><p>At the tip of a growing axon, the growth cone detects local attractive and repulsive signals. Some fibres remain in the same hemisphere, others cross the midline, and projection fibres link the cortex to deeper regions. The fetal subplate provides temporary support for the organisation of thalamocortical connections.</p><p>Sulci and gyri emerge in parallel with expansion of the cortical surface. Differential tissue growth and mechanical properties contribute to folding. As the frontal, parietal and temporal regions expand, they gradually cover the insula. In the cerebellum, proliferation of granule cell precursors and their inward migration continue after birth.</p><p>During development, some initially formed neurons are eliminated by apoptosis, a regulated process of cell death. In certain populations, survival depends on access to trophic factors supplied by target tissues. Selective synaptic remodelling may preserve the neuron while modifying only some of its connections.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · The first fibre bundles visible by dissection\"><img src=\"assets/neuro-atlas-ro/05-1.jpg\" loading=\"lazy\" alt=\"The first fibre bundles visible by dissection\"></button><figcaption><strong>The first fibre bundles visible by dissection</strong> On the medial surface of the hemisphere, green identifies corpus callosum fibres and light blue identifies the fornix. The series allows pathways to be compared in specimens of different ages. GW indicates gestational age.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2020.584266/full\">Horgos et al. (2020) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Cerebral surface morphology during fetal development\"><img src=\"assets/neuro-atlas-ro/05-2.jpg\" loading=\"lazy\" alt=\"Cerebral surface morphology during fetal development\"></button><figcaption><strong>Cerebral surface morphology during fetal development</strong> On the lateral surface of the hemispheres, the central sulcus (cs), lateral fissure (sf) and insula (i) can be followed. Compare how the insula becomes covered by adjacent regions across the sequence of anatomical specimens.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neuroanatomy/articles/10.3389/fnana.2020.584266/full\">Horgos et al. (2020) · Fig. 2</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Transition from fetal to neonatal life</h4><p>At birth, brainstem networks coordinate respiratory rhythm and contribute to regulation of cardiovascular functions. Feeding requires synchronisation of sucking, swallowing and breathing. These behaviours integrate sensory information, cranial nerve nuclei activity and motor commands.</p><p>In the cortex, dendrites elongate and branch, extending the surface available for synaptic contacts. Astrocytes regulate ion concentrations and neurotransmitter uptake. Oligodendrocytes begin forming myelin in certain regions prenatally, and their maturation continues after birth.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Pyramidal neurons before and after birth\"><img src=\"assets/neuro-atlas-ro/06-1.jpg\" loading=\"lazy\" alt=\"Pyramidal neurons before and after birth\"></button><figcaption><strong>Pyramidal neurons before and after birth</strong> Golgi preparations show the human prefrontal cortex at 21 and 32 weeks after conception, at birth and at one month. Scale bars provide a reference for comparing dimensions across panels.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek et al. (2019) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>How synaptic contacts become stabilised</h4><p>At a chemical synapse, arrival of an impulse at the axon terminal opens calcium channels. Calcium influx promotes neurotransmitter release, and the neurotransmitter binds to receptors on the postsynaptic cell. Repeated activity can alter transmission efficiency through changes in receptors and neurotransmitter release probability.</p><p>Formation, consolidation and selective elimination of synapses overlap. Microglia and astrocytes participate in remodelling certain contacts. In visual circuits, for example, patterns of activity from both eyes contribute to cortical connectivity. Periods of heightened sensitivity vary across sensory systems and those involved in language.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Dendritic branching during the first year\"><img src=\"assets/neuro-atlas-ro/07-1.jpg\" loading=\"lazy\" alt=\"Dendritic branching during the first year\"></button><figcaption><strong>Dendritic branching during the first year</strong> Panels A and B show pyramidal neurons from two layers of the prefrontal cortex at seven months. Panel C compares changes in basal dendritic arborisation between seven and twelve months.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek et al. (2019) · Fig. 5</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Myelin and signal synchronisation</h4><p>In the central nervous system, one oligodendrocyte can ensheath segments of multiple axons. In peripheral nerves, each myelinating Schwann cell forms a single myelin segment on one axon. Nodes of Ranvier remain between segments: sodium-channel-rich regions where the action potential is regenerated.</p><p>Myelination reduces current loss through the axonal membrane and allows rapid impulse propagation between nodes. Segment length, sheath thickness and axon diameter influence conduction time. Adjustment of these properties contributes to the synchronisation of signals arriving from different regions of the nervous system.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · One oligodendrocyte and multiple myelin segments\"><img src=\"assets/neuro-atlas-ro/08-1.jpg\" loading=\"lazy\" alt=\"One oligodendrocyte and multiple myelin segments\"></button><figcaption><strong>One oligodendrocyte and multiple myelin segments</strong> Follow the processes of the purple oligodendrocyte to the axons they ensheath. The short regions between consecutive myelin segments correspond to nodes of Ranvier.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cellular-neuroscience/articles/10.3389/fncel.2015.00340/full\">Michalski and Kothary (2015) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Maturation of long-range connections</h4><p>During adolescence, fibre bundles linking distant regions continue to undergo organisational changes. In the corpus callosum, commissural fibres enable information exchange between the hemispheres. Association fibres, such as those in the superior longitudinal fasciculus, connect frontal and parietal regions and contribute to coordination of attention and action.</p><p>Diffusion magnetic resonance imaging describes how water moves through tissue. Fibre orientation, axonal density, myelin and crossing fibre bundles all contribute to the signal. Interpretation of an imaging change takes account of the region, measurement method and interindividual variation.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · White matter organisation from infancy to adolescence\"><img src=\"assets/neuro-atlas-ro/09-1.jpg\" loading=\"lazy\" alt=\"White matter organisation from infancy to adolescence\"></button><figcaption><strong>White matter organisation from infancy to adolescence</strong> The columns present group templates for four ages, from approximately four months to seventeen and a half years. In row A, colours encode the predominant direction of water diffusion. Row B shows local size differences relative to the reference template.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2025.1624779/full\">Nayak et al. (2025) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Plasticity and maintenance of adult circuits</h4><p>Learning a motor sequence involves changes in synaptic efficiency in cortical, cerebellar and basal ganglia networks. With repetition, activity within these networks reorganises. At the cellular level, changes in receptor number and dendritic spine morphology can contribute to stabilisation of certain connections.</p><p>Maintenance of a long axon requires transport of proteins, vesicles and mitochondria between the cell body and its terminals. Microtubules provide the structural tracks for this transport. At synaptic terminals, energy supplied by mitochondria supports restoration of ionic gradients and vesicle recycling.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · From the hemispheric surface to cortical architecture\"><img src=\"assets/neuro-atlas-ro/10-1.jpg\" loading=\"lazy\" alt=\"From the hemispheric surface to cortical architecture\"></button><figcaption><strong>From the hemispheric surface to cortical architecture</strong> The image relates the location of the frontal cortex to the microscopic appearance of pyramidal neurons. Dendritic arbors receive signals, and axons transmit information to other cells.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2019.00122/full\">Petanjek et al. (2019) · Fig. 2</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Cerebral variation across adult life</h4><p>Some cortical regions exhibit a gradual decline in thickness or volume with advancing age. At the microscopic level, dendritic arborisation, the density of certain synapses and myelin integrity may change. The same cerebral volume may reflect different combinations of cellular and vascular changes.</p><p>Cognitive reserve describes differences among individuals in their capacity to sustain performance in the presence of cerebral changes. Repeated measurements, everyday independence and the cognitive profile are relevant to understanding individual trajectories. Comparisons across age groups primarily describe trends in the population studied.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Average cerebral anatomy by age group\"><img src=\"assets/neuro-atlas-ro/11-1.jpg\" loading=\"lazy\" alt=\"Average cerebral anatomy by age group\"></button><figcaption><strong>Average cerebral anatomy by age group</strong> Panel A presents axial sections and panel B midsagittal sections. Each image represents an average template computed from MRI examinations of several participants in the same age group.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/aging-neuroscience/articles/10.3389/fnagi.2015.00044/full\">Fillmore et al. (2015) · Fig. 3</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>From cellular maintenance to neuronal vulnerability</h4><p>Dopaminergic neurons in the substantia nigra pars compacta maintain extensive axonal arbors. Energy distribution, calcium regulation and recycling of synaptic components are essential to the function of these terminals. Disruption of one of these functions can increase the demand on other cellular maintenance systems.</p><p>Through autophagy, cells sequester damaged components and direct them to lysosomes for degradation. Mitophagy is the selective removal of damaged mitochondria. In Parkinson's disease, researchers investigate how these processes interact with accumulation of certain forms of alpha-synuclein and changes in synaptic transmission.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Distribution of the transcription factor TFE3\"><img src=\"assets/neuro-atlas-ro/12-1.jpg\" loading=\"lazy\" alt=\"Distribution of the transcription factor TFE3\"></button><figcaption><strong>Distribution of the transcription factor TFE3</strong> Panel A compares sections of human substantia nigra from a control group and a group with Parkinson's disease. Panel B shows a lower nuclear-to-cytoplasmic ratio of TFE3 signal in the Parkinson's group. This finding describes an association observed in the tissue studied.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/cell-and-developmental-biology/articles/10.3389/fcell.2021.761773/full\">He et al. (2021) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Significance of prodromal manifestations</h4><p>The term preclinical denotes biological changes preceding observable manifestations. During the prodromal period, clinical manifestations may emerge before the criteria for Parkinson's disease are met. REM sleep behaviour disorder is an example investigated in relation to several synucleinopathies.</p><p>During physiological REM sleep, activity in most skeletal muscles is markedly reduced. In this disorder, reduced atonia may permit vocalisations and movements associated with dreams. Clinical evaluation and video polysomnography help characterise episodes. Interpretation of individual risk integrates medical history, neurological examination and progression over time.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Neuromelanin-sensitive brainstem imaging\"><img src=\"assets/neuro-atlas-ro/13-1.jpg\" loading=\"lazy\" alt=\"Neuromelanin-sensitive brainstem imaging\"></button><figcaption><strong>Neuromelanin-sensitive brainstem imaging</strong> Panel A compares the substantia nigra region in several parkinsonian syndromes and in a control participant. Panel B presents the locus coeruleus region in a control participant and an individual with REM sleep behaviour disorder. The images are from different individuals.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2020.00665/full\">Chougar et al. (2020) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>","<div class=\"ndPlus\"><h4>Why movement initiation changes</h4><p>In the nigrostriatal circuit, dopamine released in the striatum modulates neuronal responses to cortical signals. D1 and D2 receptors predominate in different populations of projection neurons. Coordinated activity of the direct and indirect pathways contributes to action selection and adjustment of movement amplitude.</p><p>Reduced dopaminergic input alters the activity of networks connecting the basal ganglia, thalamus and cortex. Clinically, bradykinesia can become apparent through progressive slowing and reduction in amplitude of repetitive finger movements. Involvement of other circuits contributes to the diversity of sensory, autonomic, cognitive and sleep manifestations.</p><figure><button class=\"ndZoom\" type=\"button\" aria-label=\"Enlarge image · Midbrain dopaminergic pathways\"><img src=\"assets/neuro-atlas-ro/14-1.jpg\" loading=\"lazy\" alt=\"Midbrain dopaminergic pathways\"></button><figcaption><strong>Midbrain dopaminergic pathways</strong> In panel A, the green pathway starts in the A9 neuronal group of the substantia nigra and reaches the striatum. The other colours distinguish projections towards limbic and prefrontal regions. Panel B locates the striatal targets, and panel C shows cell bodies in the midbrain.<small><a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2022.1071731/full\">Prakash (2022) · Fig. 1</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · Resized image</small></figcaption></figure></div>"];
const view=document.createElement('dialog');view.id='ndLarge';view.innerHTML='<button type="button">Închide ×</button><img alt="">';section.append(view);
view.querySelector('button').onclick=()=>view.close();
root.addEventListener('click',e=>{const b=e.target.closest('.ndZoom');if(b){const a=b.querySelector('img'),t=view.querySelector('img');t.src=a.src;t.alt=a.alt;view.showModal();view.scrollTo(0,0)}});
styles.textContent+=' #nalia-neuro-atlas .ndPlus h4{font:600 clamp(21px,2.4vw,27px)/1.25 Georgia;color:#633d4a;margin:24px 0 14px}#nalia-neuro-atlas .ndPlus p{max-width:84ch;line-height:1.75}#nalia-neuro-atlas .ndPlus figure{max-width:900px;margin:26px auto;background:#fff;border:1px solid #e4d7ce;border-radius:16px;overflow:hidden}#nalia-neuro-atlas button.ndZoom{display:block;width:100%;margin:0;padding:14px;border:0;background:#fff;cursor:zoom-in}#nalia-neuro-atlas .ndZoom img{display:block;width:100%;max-height:510px;object-fit:contain}#nalia-neuro-atlas .ndPlus figcaption{padding:18px 22px;background:#fcf4ef;line-height:1.6}#nalia-neuro-atlas .ndPlus strong,#nalia-neuro-atlas .ndPlus small{display:block;margin:4px 0}#ndLarge{max-width:95vw;max-height:92vh;padding:8px;border:0;border-radius:12px;overflow:auto}#ndLarge img{display:block;max-width:none;height:auto}#ndLarge button{position:sticky;top:0;left:0}#ndLarge::backdrop{background:#281b22bb}';
const ndReferenceImages=[null, "assets/neuro-atlas-ro/ref-01.png", "assets/neuro-atlas-ro/ref-02.jpg", "assets/neuro-atlas-ro/ref-03.png", "assets/neuro-atlas-ro/ref-04.jpg", "assets/neuro-atlas-ro/ref-05.svg", "assets/neuro-atlas-ro/ref-06.jpg", "assets/neuro-atlas-ro/ref-07.jpg", "assets/neuro-atlas-ro/ref-08.gif", null];const initialPlate=location.hash==='#neurulatia'?'crest':location.hash==='#irm-fetal'?'fetal':null;let current=initialPlate==='crest'?1:initialPlate==='fetal'?4:0;
function draw(){
const st=stages[current],tr=T;const L=(a,b)=>esc(tr([a,b]));view.querySelector('button').textContent=tr(['Închide ×','Close ×']);const other=st.img===undefined?null:images[st.img];const context=images[9];
root.innerHTML='<div class="nd-eyebrow">NALIA EM • '+L("ATLAS DE NEUROȘTIINȚE","NEUROSCIENCE ATLAS")+'</div><p class="nd-intro">'+L("Explorează dezvoltarea sistemului nervos din perioada intrauterină până la vârsta adultă, îmbătrânirea fiziologică și mecanismele neurodegenerative asociate bolii Parkinson.","Explore nervous system development from intrauterine life through adulthood, physiological aging and Parkinson-related neurodegenerative mechanisms.")+'</p><p class="nd-note">'+L("Cronologia prenatală folosește vârsta după fecundație (aproximativ cu două săptămâni mai mică decât vârsta gestațională obstetricală). Procesele se suprapun. Figurile care folosesc vârsta gestațională sunt marcate prin abrevierea GW.","Prenatal timing uses postfertilization age (approximately two weeks less than obstetric gestational age). Processes overlap. Figures that use gestational age are marked with the abbreviation GW.")+'</p>'+navigation()+'<article aria-live="polite"><p class="nd-eyebrow">'+L('Etapa','Stage')+' '+(current+1)+' / '+stages.length+' · '+esc(tr(st.age))+'</p><h3>'+esc(tr(st.t))+'</h3><p>'+esc(tr(st.d))+'</p>'+(current===13?clinical():'')+(document.documentElement.lang==='ro'?ndNew[current]:document.documentElement.lang==='en'?ndNewEnglish[current]:'')+academicPlate(st)+''+
(current===4?plate("fetal"):"")+
(current===1?plate("crest"):other?'<figure class="nd-plate"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="'+ndReferenceImages[st.img]+'" alt="'+esc(tr(st.k))+'"><figcaption>'+esc(tr(st.k))+'<br>'+esc(other[1])+' · <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(other[0].replace(/ /g,"_"))+'">'+L("Imagine originală și atribuire","Original image and attribution")+'</a> · <a href="'+other[2]+'" target="_blank" rel="noopener noreferrer">'+other[3]+'</a></figcaption></figure>':"")+
'<div class="nd-grid"><div class="nd-card"><h4>'+L("Mecanisme celulare și moleculare","Cellular and molecular mechanisms")+'</h4><p>'+esc(tr(st.c))+'</p></div><div class="nd-card"><h4>'+L("Semnificație funcțională","Functional significance")+'</h4><p>'+esc(tr(st.f))+'</p></div></div><details class="nd-source"><summary>'+L("Bibliografia etapei","Stage references")+'</summary><ol>'+st.refs.map(i=>'<li><a href="'+sources[i][1]+'" target="_blank" rel="noopener noreferrer">'+esc(sources[i][0])+'</a></li>').join("")+'</ol></details>'+pager(true)+'</article><p class="nd-note">'+L("Maturizarea și îmbătrânirea fiziologică au traiectorii distincte de evoluția bolii Parkinson. Relația dintre dezvoltarea prenatală și susceptibilitatea ulterioară rămâne un domeniu de cercetare.","Lifespan perspective: maturation and aging do not constitute an obligatory progression to Parkinson disease. Prenatal vulnerability and later risk are research topics distinct from demonstrated causality.")+'</p>';
root.querySelectorAll("img").forEach(img=>{const showFailure=()=>{if(img.dataset.ndFailed)return;img.dataset.ndFailed="true";img.hidden=true;img.style.display="none";const localized=img.closest(".nd-localized-plate");if(localized)localized.hidden=true;const message=document.createElement("p");message.className="nd-note";message.setAttribute("role","status");message.textContent=tr(["Pentru consultarea imaginii academice, accesează sursa atribuită mai jos.","Consult the credited source below for the academic image."]);(localized||img).after(message);};img.addEventListener("error",showFailure,{once:true});if(img.complete&&!img.naturalWidth)showFailure();});
}
root.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;if(b.dataset.ndPhase!==undefined)current=stages.findIndex(x=>x.p===Number(b.dataset.ndPhase));else if(b.dataset.ndJump!==undefined)current=Number(b.dataset.ndJump);else if(b.dataset.ndStep!==undefined)current=Number(b.dataset.ndStep);else if(b.hasAttribute("data-nd-prev"))current=Math.max(0,current-1);else if(b.hasAttribute("data-nd-next"))current=Math.min(stages.length-1,current+1);else return;draw();const n=root.querySelector(".zNav");n.focus({preventScroll:true});n.scrollIntoView({block:"start"});});
new MutationObserver(()=>draw()).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
draw();
if(initialPlate){const figure=root.querySelector('#nd-fig-'+initialPlate);if(figure){const images=[...root.querySelectorAll('article img')];images.forEach(im=>im.loading='eager');Promise.allSettled(images.map(im=>im.decode())).then(()=>{if(figure.isConnected&&window.scrollY===0)figure.scrollIntoView({block:'start'})})}}
})();