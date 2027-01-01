/* NALIA EM — shared, gold top-bar home navigation. */
(() => {
  'use strict';
  const destination = new URL('index.html', document.currentScript.src).href;
  const labels = {ro:'Acasă',en:'Home',fr:'Accueil',de:'Startseite',es:'Inicio',tr:'Ana sayfa',ru:'Главная',zh:'首页',ja:'ホーム',it:'Home',pt:'Início'};
  // Minimal Luxury: fine gold architectural outline on ivory.
  const icon = '<svg class="nalia-home-emblem" aria-hidden="true" focusable="false" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 23 L25 5 L46 23 M10 19 V44 H40 V19 M21 44 V29 H30 V44 M35 13 V7 H40 V17" stroke="#9b7637" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function init() {
    if (window.self !== window.top || document.getElementById('nalia-global-home')) return;
    const home = document.getElementById('home');
    const tab = document.getElementById('tab-home');
    const internal = !!(home && tab);
    const coverHome = internal && document.querySelector('#nalia-cover-nav .nalia-nav-current[data-nalia-action="top"]');
    // Keep a single legal entry beside About even if the cover markup changes.
    if (internal) {
      const about = document.querySelector('#nalia-cover-nav .nalia-nav-links button[data-nalia-action="about"]');
      if (about) {
        let integrity = document.getElementById('nalia-integrity-nav');
        if (!integrity) {
          integrity = document.createElement('a');
          integrity.id = 'nalia-integrity-nav';
          const label = document.createElement('span');
          label.dataset.ro = 'Integritate și conformitate';
          label.dataset.en = 'Integrity and compliance';
          label.textContent = document.documentElement.lang === 'en' ? label.dataset.en : label.dataset.ro;
          integrity.append(label);
        }
        integrity.href = new URL('nalia-legal-transparency.html', destination).href;
        if (about.nextElementSibling !== integrity) about.after(integrity);
        integrity.hidden = false;
      }
    }
    const style = document.createElement('style');
    style.textContent = `
      #nalia-home-topbar{position:sticky;top:0;z-index:40;display:flex;flex:0 0 auto;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:0;min-height:54px;padding:5px max(16px,env(safe-area-inset-right)) 5px max(16px,env(safe-area-inset-left));box-sizing:border-box;background:#fff8f1;border-bottom:1px solid #d5b47c;box-shadow:0 2px 8px #79552a12;color:#74501e;font-family:Georgia,serif}
      #nalia-home-topbar[hidden],#nalia-global-home[hidden]{display:none!important}
      #nalia-home-topbar .nalia-home-brand{font:500 19px/1 Georgia,serif;letter-spacing:.13em;color:#07543d}
      #nalia-global-home,body.rn-home #nalia-cover-nav .nalia-nav-links button.nalia-gold-home.nalia-nav-current[data-nalia-action="top"]{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;min-height:44px;height:auto;max-width:100%;padding:5px 15px!important;box-sizing:border-box;border:1px solid #b48b44!important;border-radius:5px!important;background:#fffcf5!important;color:#61431f!important;box-shadow:inset 0 0 0 2px #fff4d7,0 1px 3px #8b612614;transition:background-color .18s ease,border-color .18s ease;font:600 16px/1.2 Georgia,serif!important;text-decoration:none!important;white-space:nowrap;cursor:pointer}
      #nalia-global-home:hover,body.rn-home #nalia-cover-nav .nalia-nav-links button.nalia-gold-home.nalia-nav-current[data-nalia-action="top"]:hover{background:#f7ecd5!important;color:#61431f!important;border-color:#967033!important}
      #nalia-global-home:focus-visible,body.rn-home #nalia-cover-nav .nalia-nav-links button.nalia-gold-home.nalia-nav-current[data-nalia-action="top"]:focus-visible{outline:3px solid #79501b;outline-offset:3px}
      #nalia-global-home .nalia-home-emblem,#nalia-cover-nav .nalia-gold-home .nalia-home-emblem{display:block;width:24px;height:24px;max-width:none;flex:none;margin:0}
      @media(prefers-reduced-motion:reduce){#nalia-global-home,body.rn-home #nalia-cover-nav .nalia-nav-links button.nalia-gold-home.nalia-nav-current[data-nalia-action="top"]{transition:none!important}}
      #nalia-cover-nav .nalia-nav-links button:not(.nalia-gold-home),#nalia-cover-nav .nalia-nav-links a:not(.nalia-gold-home){display:inline-flex;align-items:center;justify-content:center;min-height:44px;box-sizing:border-box;padding:5px 15px!important;border:1px solid #cfa8b1!important;border-radius:5px!important;background:#eed6dc!important;color:#633945!important;box-shadow:inset 0 0 0 2px #f8e9ed;text-decoration:none!important;transition:background-color .18s ease}
      #nalia-cover-nav .nalia-nav-links button:not(.nalia-gold-home):hover,#nalia-cover-nav .nalia-nav-links a:not(.nalia-gold-home):hover{background:#e5c1cb!important}
      #nalia-cover-nav .nalia-nav-links button:not(.nalia-gold-home):focus-visible,#nalia-cover-nav .nalia-nav-links a:not(.nalia-gold-home):focus-visible{outline:2px solid #92596a;outline-offset:3px}
      @media(max-width:600px){#nalia-cover-nav .nalia-nav-links button:not(.nalia-gold-home),#nalia-cover-nav .nalia-nav-links a:not(.nalia-gold-home){padding:5px 9px!important}}
      @media(prefers-reduced-motion:reduce){#nalia-cover-nav .nalia-nav-links button,#nalia-cover-nav .nalia-nav-links a{transition:none!important}}
      body.nalia-home-nav-enhanced #nav #tab-home,body.nalia-home-nav-enhanced #nav #tab-neurodev{display:none!important}
      @media(max-width:600px){#nalia-home-topbar{min-height:52px;padding-left:12px;padding-right:12px}#nalia-home-topbar .nalia-home-brand{font-size:16px}#nalia-global-home,body.rn-home #nalia-cover-nav .nalia-nav-links button.nalia-gold-home.nalia-nav-current[data-nalia-action="top"]{font-size:14px!important;padding:5px 9px!important;gap:4px}#nalia-global-home .nalia-home-emblem,#nalia-cover-nav .nalia-gold-home .nalia-home-emblem{width:21px;height:21px}}
    `;
    document.head.append(style);
    const bar = document.createElement('nav');
    bar.id = 'nalia-home-topbar';
    const brand = document.createElement('span');
    brand.className = 'nalia-home-brand';
    brand.textContent = 'NALIA EM';
    const link = document.createElement('a');
    link.id = 'nalia-global-home';
    link.href = destination;
    link.innerHTML = icon + '<span></span>';
    bar.append(brand,link);
    if (coverHome) {
      coverHome.classList.add('nalia-gold-home');
      coverHome.querySelectorAll('svg.nalia-home-emblem').forEach(emblem => emblem.remove());
      // Preserve the cover's original animated person-entering-house icon.
      // The shared outline is only for the separate module top bar.
    }
    function sync() {
      const language = (internal ? document.documentElement.lang : (window.NaliaLocale?.getPreference() || document.documentElement.lang) || 'ro').toLowerCase().split('-')[0];
      const label = labels[language] || labels.en;
      link.querySelector('span').textContent = label;
      link.setAttribute('aria-label', label);
      bar.setAttribute('aria-label', label);
      bar.hidden = link.hidden = internal && !home.hidden;
    }
    if (internal) {
      document.body.classList.add('nalia-home-nav-enhanced');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        tab.click();
        if (coverHome) coverHome.focus({preventScroll:true});
        window.scrollTo(0,0);
      });
      new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
    }
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('nalia:localechange',sync);
    sync();
    document.body.prepend(bar);
    if (!internal && !document.getElementById('nalia-legal-footer') && !location.pathname.endsWith('/nalia-legal-transparency.html')) {
      const footer = document.createElement('footer');
      footer.id = 'nalia-legal-footer';
      footer.style.cssText = 'text-align:center;padding:18px 12px;color:#684451;font:14px/1.5 Georgia,serif';
      const legal = document.createElement('a');
      legal.href = new URL('nalia-legal-transparency.html', destination).href;
      legal.style.color = 'inherit';
      const localizeLegal=()=>{const l=window.NaliaLocale?.getPreference()||document.documentElement.lang;legal.textContent=l==='en'?'Integrity and compliance':l==='ro'?'Integritate și conformitate':window.NaliaLocale?.lookup('Integritate și conformitate',l)||'Integritate și conformitate / Integrity and compliance';};
      window.addEventListener('nalia:localechange',localizeLegal);localizeLegal();
      footer.append(legal);
      document.body.append(footer);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();

/* Shared language runtime, same-origin and compatible with self-only script CSP. */
(()=>{const current=document.currentScript;if(!current||window.NaliaLocale)return;const s=document.createElement('script');s.src=new URL('nalia-locale-sync.js?v=20261231-en-validation-1',current.src).href;document.head.append(s)})();

/* Homepage workspace: five persistent categories and a contextual page directory.
   Deliberately guarded so standalone modules and research collection are untouched. */
(() => {
  'use strict';
  function init() {
    const root = document.getElementById('nalia-home-cover');
    const cards = root?.querySelector('.nalia-category-cards');
    if (!cards || root.querySelector('#nalia-home-category-panel')) return;
    const neuroButton = document.createElement('button');
    neuroButton.type = 'button';
    neuroButton.id = 'nalia-neuroarchitecture-button';
    neuroButton.dataset.naliaCategory = 'neuroarchitecture';
    neuroButton.innerHTML = '<span class="nalia-card-art nalia-art-neuroarchitecture" aria-hidden="true"></span><span class="nalia-card-label" data-ro="Neuroarhitectură integrativă" data-en="Integrative Neuroarchitecture">Neuroarhitectură integrativă</span><span class="nalia-card-arrow" aria-hidden="true">›</span>';
    cards.append(neuroButton);
    const groups = {
      neuroarchitecture: [
        ['neurodev','Neurodezvoltare și neurodegenerare','Neurodevelopment and neurodegeneration','Explorează dezvoltarea sistemului nervos și mecanismele degenerării neuronale.','Explores nervous system development and neuronal degeneration.'],
        ['nalia-neuroarchitecture.html#neurodynamics','Neurodinamică','NeuroDynamics','Electrofiziologie și analiză electrobiochimică.','Electrophysiology and electrobiochemical analysis.'],
        ['nalia-neuroarchitecture.html#transcriptome','Dinamica transcriptomului','Transcriptome Dynamics','Expresie genică și corecția testării multiple.','Gene expression and multiple-testing correction.'],
        ['nalia-neuroarchitecture.html#mitochondria','Neurobiochimie și dinamică mitocondrială','NeuroBiochemistry / MitoDynamics','Metabolism neuronal și funcție mitocondrială.','Neuronal metabolism and mitochondrial function.'],
        ['nalia-neuroarchitecture.html#inflammation','Neuroinflamație','NeuroInflammation','Markeri ai răspunsului neuroinflamator.','Markers of neuroinflammatory response.'],
        ['nalia-neuroarchitecture.html#fate','Destin neuronal','Neuronal Fate','Viabilitate, apoptoză și supraviețuire celulară.','Viability, apoptosis and cell survival.'],
        ['nalia-neuroarchitecture.html#nigrostriatal','Profilare nigrostriatală','Nigrostriatal Profiler','Date experimentale ale căii nigrostriatale.','Experimental data on the nigrostriatal pathway.'],
        ['nalia-neuroarchitecture.html#recovery','Analiza neuroplasticității','Neuroplasticity Analytics','Adaptabilitate, plasticitate și recuperabilitate neuronală.','Neuronal adaptability, plasticity and functional recoverability.'],
        ['nalia-neuroarchitecture.html#behavior','Dinamică neurocomportamentală','NeuroBehavioral Dynamics','Fenotipuri comportamentale, inclusiv Danio rerio.','Behavioral phenotypes, including Danio rerio.'],
        ['nalia-neuroarchitecture.html#pharmacology','Neurofarmacologie','NeuroPharmacology','Acces la instrumentele farmacologice NALIA EM.','Access to NALIA EM pharmacology tools.'],
        ['nalia-neuroarchitecture.html#atlas','Atlas integrativ al neurodegenerării','Integrative Neurodegeneration Atlas','Reunește rezultatele analitice ale sesiunii.','Brings together analytical results from the session.'],
        ['nalia-family-pilot.html?v=20261228-menu','Istoric familial Parkinson în contextul FIV','Parkinson family history in the IVF context','Chestionar educațional privind antecedentele familiale și investigațiile genetice; exclusiv date fictive.','Educational questionnaire on family history and genetic investigations; fictional data only.'],
        ['nalia-family-pilot.html?v=20261228-menu&mode=research&start=calculator','Calculator probabilistic FIV–Parkinson','IVF–Parkinson probability calculator','Laborator de simulare a transmiterii genetice și a scenariilor probabilistice, cu date sintetice.','Simulation laboratory for genetic transmission and probability scenarios, using synthetic data.']
      ],
      research: [
        ['nalia-research-studio.html','Laboratorul de cercetare','Research laboratory','Reunește instrumentele de cercetare și prezentarea evaluării independente.','Brings together research instruments and independent evaluation.'],
        ['nalia-questionnaires-public.html','Chestionare oficiale','Official questionnaires','Formulare finale pentru consultare, inclusiv evaluarea independentă.','Final reference instruments, including specialist evaluation.'],
        ['nalia-research-studio.html#expertiza-title','Evaluare independentă de specialitate','Independent specialist evaluation','Prezintă cadrul metodologic pentru evaluarea instrumentelor de cercetare.','Introduces the methodological framework for independent review of research instruments.']
      ],
      learn: [
        ['ivf','FIV și PGT','IVF and PGT','Prezintă etapele fertilizării in vitro, ICSI și testarea genetică preimplantațională.','Explains IVF stages, ICSI and preimplantation genetic testing.'],
        ['fertage','Fertilitate și vârstă','Fertility and age','Explică relația dintre vârstă, rezerva ovariană și fertilitate.','Explains age, ovarian reserve and fertility.'],
        ['tests','Investigații medicale','Medical investigations','Prezintă investigații biologice, genetice și clinice relevante.','Introduces relevant biological, genetic and clinical investigations.'],
        ['clinical','Atlas clinic','Clinical atlas','Ilustrează manifestări clinice și neurologice asociate bolii Parkinson.','Illustrates clinical and neurological features of Parkinson disease.'],
        ['genes','Atlas genetic','Gene atlas','Descrie genele asociate bolii Parkinson, variantele și tiparele de transmitere.','Describes Parkinson-associated genes, variants and inheritance patterns.'],
        ['atlas','Atlas molecular','Molecular atlas','Explorează structuri și interacțiuni moleculare relevante biomedical.','Explores relevant biomedical molecular structures and interactions.'],
        ['sources','Bibliotecă științifică','Scientific library','Reunește referințe bibliografice și resurse de documentare.','Collects scientific references and learning resources.']
      ],
      modules: [
        ['motion','Embriologie animată','Animated embryology','Vizualizează dinamic etapele dezvoltării embrionare.','Visualizes stages of embryonic development dynamically.'],
        ['endo','Endocrinologie interactivă','Interactive endocrinology','Explorează reglarea hormonală feminină și masculină prin grafice și modele interactive.','Explores female and male hormonal regulation through interactive charts and models.'],
        ['epi','Simulare epigenetică','Epigenetics simulation','Explorează mecanismele epigenetice și efectele modelate asupra expresiei genice.','Explores epigenetic mechanisms and modeled effects on gene expression.'],
        ['inherit','Simulator de ereditate','Inheritance simulator','Simulează încrucișări mendeliene și distribuția probabilistică a genotipurilor.','Simulates Mendelian crosses and genotype probability distributions.'],
        ['molab','Laborator molecular','Molecular laboratory','Permite explorarea conceptelor și reprezentărilor moleculare.','Enables exploration of molecular concepts and representations.'],
        ['guide','Navigator științific','Scientific navigator','Orientează utilizatorul către module și resurse în funcție de tema explorată.','Guides users to modules and resources by topic.']
      ],
      analysis: [
        ['nalia-research-data.html','Analiză biostatistică','Biostatistical analysis','Importă date tabelare; efectuează statistici descriptive, teste inferențiale, corelații și regresii compatibile.','Imports tabular data and runs compatible descriptive statistics, inferential tests, correlations and regressions.'],
        ['nalia-predictive-studio.html','Farmacologie predictivă','Predictive pharmacology','Explorează structuri SMILES, descriptori moleculari și predicții ale modelelor NMPI disponibile.','Explores SMILES structures, molecular descriptors and available NMPI model predictions.'],
        ['nalia-predictive.html','Modele și metodologie predictivă','Predictive models and methodology','Prezintă metodologia și performanțele modelelor farmacologice.','Presents pharmacological model methodology and performance.'],
        ['nalia-bio-data.html','Analiză genomică și farmacoinformatică','Genomic and pharmacoinformatics analysis','Analizează expresia genică, testarea multiplă, pIC50 și selectivitatea.','Analyzes gene expression, multiple testing, pIC50 and selectivity.'],
        ['nalia-research-data.html#exporthtml','Raportare biostatistică','Biostatistical reporting','Permite exportul rezultatelor și generarea de rapoarte după analiză.','Exports results and generates reports after analysis.'],
        ['nalia-bio-data.html#figure','Vizualizare și raportare biomedicală','Biomedical visualization and reporting','Generează grafice și exporturi pentru analiza genomică și farmacologică.','Generates charts and exports for genomic and pharmacological analysis.'],
        ['nalia-analysis-studio.html#management-title','Centralizarea studiilor – prezentare','Study monitoring – overview','Prezintă mediul demonstrativ de centralizare; accesul la datele reale rămâne separat și autorizat.','Introduces the demonstration monitoring environment; real data access remains separate and authorized.'],
        ['nalia-analysis-studio.html','Toate instrumentele de analiză','All analysis tools','Reunește laboratoarele de calcul, analiză și raportare științifică.','Brings together computational, analytical and scientific reporting laboratories.']
      ]
    };
    // Each neuroarchitecture sector has a specific visual with a localized caption and origin.
    const sectorVisuals = {"neurodynamics":["Montaj conceptual de electrofiziologie neuronală (patch-clamp)","Conceptual neuronal electrophysiology setup (patch clamp)","raster"],"transcriptome":["Secvențiere și model molecular de ARN","Sequencing and an RNA molecular model","raster"],"mitochondria":["Reprezentarea conceptuală a structurii mitocondriale","Conceptual view of mitochondrial structure","raster"],"inflammation":["Interacțiuni între celule gliale și neuroni","Interactions between glial cells and neurons","raster"],"fate":["Model conceptual al modificărilor morfologice asociate apoptozei","Conceptual model of morphological changes associated with apoptosis","raster"],"nigrostriatal":["Model orientativ al regiunilor cerebrale profunde","Schematic model of deep brain regions","raster"],"recovery":["Model conceptual al extinderii unei prelungiri neuronale","Conceptual model of neuronal process outgrowth","raster"],"behavior":["Model experimental Danio rerio și monitorizarea comportamentului","Danio rerio experimental model and behavioral monitoring","raster"],"pharmacology":["Analiză moleculară și instrumente de laborator","Molecular analysis and laboratory equipment","raster"],"atlas":["Model multiscalar: anatomie, țesut și reprezentări analitice","Multiscale model: anatomy, tissue and analytical representations","raster"],"neurodev":["Neurulație: placa neurală, șanțul neural și tubul neural","Neurulation: neural plate, neural groove and neural tube","annotated"],"family":["Pedigree schematic: structura familială pe trei generații","Pedigree schematic: family structure across three generations","vector"],"probability":["Diagramă Punnett: exemplu de transmitere mendeliană Aa × aa","Punnett square: example of Mendelian inheritance Aa × aa","vector"]};
    const visualKey = target => target==='neurodev'?'neurodev':target.startsWith('nalia-neuroarchitecture.html#')?target.split('#')[1]:target.startsWith('nalia-family-pilot.html')?(target.includes('start=calculator')?'probability':'family'):null;
    const style = document.createElement('style');
    style.id = 'nalia-contextual-workspace-style';
    style.textContent = `
      body.rn-home #nalia-home-cover .nalia-quick{display:none!important}
      body.rn-home #nalia-home-cover .nalia-home-composition{justify-content:flex-start;padding-top:clamp(22px,3.8vh,44px);padding-bottom:40px}
      body.rn-home #nalia-home-cover .nalia-home-composition .nalia-wordmark{width:min(43vw,500px);margin-bottom:10px;mix-blend-mode:darken!important}
      body.rn-home #nalia-home-cover .nalia-home-title{width:min(760px,94%);max-width:760px;font-family:"Times New Roman",Times,serif!important;font-size:clamp(16px,1.2vw,18px)!important;font-weight:400!important;color:#84652f!important;line-height:1.55;text-wrap:pretty;text-shadow:none}
      #nalia-home-cover .nalia-workspace{display:grid;grid-template-columns:minmax(245px,300px) minmax(0,1fr);align-items:start;gap:clamp(18px,3vw,42px);width:min(94%,1220px);margin:clamp(24px,4vh,42px) auto 0;text-align:left}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;width:100%;max-width:none;margin:0;padding:0}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{display:grid;grid-template-columns:88px minmax(0,1fr) 22px;gap:12px;align-items:center;justify-items:start;min-height:84px;padding:10px 12px;border-radius:12px;transition:background .22s ease,border-color .22s ease,box-shadow .22s ease,transform .22s ease;text-align:left}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:88px;aspect-ratio:245/145;mask-image:none;border-radius:6px}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-art-neuroarchitecture{background-image:url('assets/nalia-neuroarchitecture.webp');background-size:contain;background-color:#f8ece8;background-position:center;background-repeat:no-repeat}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-label{font:400 18px/1.23 Georgia,serif;margin:0;overflow-wrap:anywhere}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-arrow{width:22px;height:22px;transition:transform .22s ease}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button[aria-expanded=true]{background:linear-gradient(145deg,#fff9f3,#efd5dc)!important;border-color:#a67a43;box-shadow:0 5px 16px #77515c20}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button[aria-expanded=true] .nalia-card-arrow{background:#e8cdd3;transform:rotate(90deg)}

      #nalia-home-cover .nalia-neuro-preview{grid-column:2;grid-row:1;min-width:0;align-self:start;position:relative;overflow:hidden;border:1px solid #d5beb16b;border-radius:20px;background:linear-gradient(145deg,#fff9f3c9,#f2dce28c);box-shadow:0 12px 40px #6f404916;isolation:isolate;animation:nalia-neuro-enter .45s ease both}
      #nalia-home-cover .nalia-neuro-preview[hidden]{display:none!important}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-stage{position:relative;height:clamp(225px,25vw,335px);overflow:hidden;background:radial-gradient(ellipse at 50% 50%,#fff9f5d9,#eac4ce40 72%,transparent);border-bottom:1px solid #c9ab9d55}
      #nalia-home-cover .nalia-neuro-preview figure{position:absolute;inset:0;display:grid;place-items:center;margin:0;padding:12px 16px;box-sizing:border-box;opacity:0;transition:opacity 1.15s ease;pointer-events:none}
      #nalia-home-cover .nalia-neuro-preview figure.current{opacity:1;z-index:1}
      #nalia-home-cover .nalia-neuro-preview figure img{display:block;width:100%;height:100%;min-height:0;object-fit:contain;max-width:none;max-height:none;mix-blend-mode:multiply;border-radius:10px;transform:scale(1.015);transition:transform 6s ease-out}
      #nalia-home-cover .nalia-neuro-preview figure.current img{transform:scale(1)}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-caption{padding:14px 20px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 16px;align-items:center}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-title{font:400 clamp(18px,2vw,24px)/1.2 Georgia,serif;color:#552934;margin:0}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-desc{font:400 13px/1.5 system-ui,sans-serif;color:#654953;margin:4px 0 0}
      #nalia-home-cover .nalia-neuro-source{display:inline-block;margin-top:3px;color:#79505b;font:11px/1.3 system-ui,sans-serif;text-decoration:underline}
      #nalia-home-cover .nalia-neuro-source[hidden]{display:none!important}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-control{display:flex;align-items:center;gap:9px}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-pause{display:grid;place-items:center;width:34px;height:34px;min-width:34px;margin:0;padding:0;border:1px solid #b59779;border-radius:50%;background:#fffaf6b0;color:#79505b;font:15px/1 system-ui,sans-serif;cursor:pointer}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-pause[hidden]{display:none!important}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-pause:focus-visible{outline:2px solid #9a6b55;outline-offset:3px}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-dots{display:flex;gap:5px;align-items:center}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-dot{width:7px;height:7px;border-radius:8px;background:#d6b8bf;transition:background .3s ease,width .3s ease}
      #nalia-home-cover .nalia-neuro-preview .nalia-neuro-dot.current{width:19px;background:#9c7353}
      #nalia-home-category-panel{grid-column:2;grid-row:1}
      #nalia-home-cover .nalia-live-neuro{background:#fffbf5dc;border:1px solid #c9ab9d80;box-shadow:0 12px 30px #63334d16}
      #nalia-home-cover .nalia-live-neuro .nalia-neuro-stage{height:clamp(335px,34vw,440px);background:radial-gradient(ellipse at 50% 52%,#81434b 0%,#4c2835 46%,#251723 100%);border-radius:19px 19px 0 0;isolation:isolate}
      #nalia-home-cover .nalia-neuro-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
      #nalia-home-cover .nalia-neuro-overlay{position:absolute;top:0;left:0;right:0;padding:19px 24px 12px;pointer-events:none;background:linear-gradient(180deg,#1d131edb,transparent);color:#fff3ec;text-shadow:0 1px 5px #261821}
      #nalia-home-cover .nalia-neuro-phase{font:500 10px/1.3 system-ui,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:#f2c0ac}
      #nalia-home-cover .nalia-live-neuro .nalia-neuro-title{color:#fff2e8;font:400 clamp(22px,2.4vw,31px)/1.15 Georgia,serif;margin:5px 0}
      #nalia-home-cover .nalia-live-neuro .nalia-neuro-desc{color:#f3e5e2;font:400 12.5px/1.4 system-ui,sans-serif;max-width:65ch;margin:0}
      #nalia-home-cover .nalia-neuro-tags{position:absolute;bottom:15px;left:22px;right:22px;display:flex;flex-wrap:wrap;justify-content:center;gap:7px;pointer-events:none}
      #nalia-home-cover .nalia-neuro-tags span{font:500 11px/1.3 system-ui,sans-serif;color:#f9eee8;background:#2c1c2ab5;border:1px solid #f1c0ac40;border-radius:20px;padding:5px 10px}
      #nalia-home-cover .nalia-neuro-foot{font:400 11px/1.35 system-ui,sans-serif;color:#76545f}
      #nalia-home-cover .nalia-neuro-fail{position:absolute;inset:120px 24px 50px;color:#ffe8df;text-align:center;padding:35px;font:14px/1.5 system-ui,sans-serif}
      #nalia-home-cover .nalia-neuro-fail[hidden]{display:none}
      @media(max-width:600px){#nalia-home-cover .nalia-live-neuro .nalia-neuro-stage{height:365px}#nalia-home-cover .nalia-neuro-overlay{padding:14px 14px 8px}#nalia-home-cover .nalia-neuro-tags{bottom:12px;left:6px;right:6px;gap:4px}#nalia-home-cover .nalia-neuro-tags span{font-size:10px;padding:4px 7px}}
      #nalia-home-cover .nalia-neuro-video-stage{width:100%;background:transparent}
      #nalia-home-cover .nalia-neuro-video{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}
      @keyframes nalia-neuro-enter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
      @media(max-width:600px){#nalia-home-cover .nalia-neuro-preview,#nalia-home-category-panel{grid-column:1;grid-row:2}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-stage{height:clamp(190px,53vw,285px)}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-caption{padding:12px 14px;gap:6px 12px}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-control{gap:7px}}
      @media(prefers-reduced-motion:reduce){#nalia-home-cover .nalia-neuro-preview,#nalia-home-cover .nalia-neuro-preview figure,#nalia-home-cover .nalia-neuro-preview figure img{animation:none!important;transition:none!important;transform:none!important}}
      #nalia-home-category-panel{min-width:0;background:#fffaf6f7;border:1px solid #d5beb1;border-radius:18px;padding:clamp(20px,3vw,32px);box-shadow:0 14px 44px #482a3426;opacity:0;transform:translateY(7px);transition:opacity .22s ease,transform .22s ease}
      #nalia-home-category-panel[hidden]{display:none!important}
      #nalia-home-category-panel.is-open{opacity:1;transform:translateY(0)}
      #nalia-home-category-panel .nalia-panel-top{display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:1px solid #dfcdc1;padding-bottom:13px;margin-bottom:16px}
      #nalia-home-category-panel h2{font:400 clamp(24px,2.7vw,34px)/1.2 Georgia,serif;color:#552934;margin:0;letter-spacing:-.02em}
      #nalia-home-category-panel .nalia-panel-close{background:transparent!important;border:0;border-radius:8px;display:grid;place-items:center;flex:none;width:42px;height:42px;padding:0;font:400 28px/1 Georgia,serif;color:#79505b}
      #nalia-home-category-panel .nalia-panel-close:hover{background:#f1e2e4!important}
      #nalia-home-category-panel .nalia-panel-pages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      #nalia-home-category-panel .nalia-page-entry{position:relative;display:flex;flex-direction:column;justify-content:flex-start;gap:5px;text-align:left;width:100%;min-height:100px;padding:13px 30px 13px 14px;background:#fffdf9!important;border:1px solid #e2d0c4;border-radius:10px;color:#593640;font:inherit;text-decoration:none;transition:background .2s ease,border-color .2s ease;box-sizing:border-box}
      #nalia-home-category-panel .nalia-page-entry:hover,#nalia-home-category-panel .nalia-page-entry:focus-visible{background:#f9edeb!important;border-color:#b59261}
      #nalia-home-category-panel .nalia-page-entry::after{content:"›";position:absolute;right:12px;top:14px;color:#9b773f;font:24px/1 Georgia,serif}
      #nalia-home-category-panel .nalia-page-title{font:400 17px/1.25 Georgia,serif;color:#552934}
      #nalia-home-category-panel .nalia-sector-image{display:block;width:100%;margin:0 0 7px;min-width:0}
      #nalia-home-category-panel .nalia-sector-image img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:contain;background:#fbf7f0;border:1px solid #e8d9cb;border-radius:8px;max-width:none;max-height:160px}
      #nalia-home-category-panel .nalia-sector-caption{display:block;color:#705b51;font:400 12px/1.35 "Times New Roman",Times,serif;margin:5px 0 0;overflow-wrap:anywhere}
      #nalia-home-category-panel .nalia-sector-source{display:block;color:#847361;font:400 11px/1.35 "Times New Roman",Times,serif;margin:2px 0 0}
      #nalia-home-category-panel .nalia-page-entry:has(.nalia-sector-image){padding:12px 30px 12px 12px}
      @media(max-width:600px){#nalia-home-category-panel .nalia-sector-image img{max-height:172px}}
      #nalia-home-category-panel .nalia-page-description{font:400 13px/1.52 system-ui,sans-serif;color:#654953}
      @media(max-width:850px){#nalia-home-cover .nalia-workspace{grid-template-columns:minmax(205px,245px) minmax(0,1fr);gap:16px;width:96%}body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{grid-template-columns:62px minmax(0,1fr) 20px;gap:9px;padding:10px;min-height:76px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:62px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-label{font-size:16px}#nalia-home-category-panel .nalia-panel-pages{grid-template-columns:1fr}}
      @media(max-width:600px){body.rn-home #nalia-home-cover .nalia-home-composition .nalia-wordmark{width:min(85vw,375px)}#nalia-home-cover .nalia-workspace{grid-template-columns:1fr;gap:18px;width:100%}body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{grid-template-columns:85px minmax(0,1fr) 24px;min-height:70px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:85px}#nalia-home-category-panel{padding:18px}#nalia-home-category-panel .nalia-page-entry{min-height:0}}
      @media(prefers-reduced-motion:reduce){#nalia-home-category-panel,#nalia-home-category-panel .nalia-page-entry,body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button,body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-arrow{transition:none!important}}
    `;
    document.head.append(style);
    root.querySelector('.nalia-quick')?.remove();
    const introduction = root.querySelector('.nalia-home-title');
    if (introduction) {
      introduction.dataset.ro = 'Platformă biomedicală integrativă, concepută la confluența neuroștiințelor, neurogeneticii, embriologiei și medicinei reproductive. Infrastructura sa computațională facilitează investigarea mecanismelor neurobiologice și moleculare, explorarea tehnologiilor de reproducere umană asistată, modelarea sistemelor biologice și estimarea probabilistică a susceptibilității genetice și a transmiterii ereditare, prin integrarea analizelor biostatistice, genomice și transcriptomice, a metodelor bioinformatice și a instrumentelor de predicție farmacologică.';
      introduction.dataset.en = 'An integrative biomedical platform conceived at the confluence of neuroscience, neurogenetics, embryology, and reproductive medicine. Its computational infrastructure facilitates the investigation of neurobiological and molecular mechanisms, the exploration of assisted reproductive technologies, the modelling of biological systems, and the probabilistic assessment of genetic susceptibility and hereditary transmission through the integration of biostatistical, genomic, and transcriptomic analyses, bioinformatics methods, and pharmacological prediction tools.';
      introduction.textContent = document.documentElement.lang === 'ro' ? introduction.dataset.ro : introduction.dataset.en;
    }
    const workspace = document.createElement('div');
    workspace.className = 'nalia-workspace';
    cards.before(workspace);
    workspace.append(cards);
    cards.setAttribute('role','group');
    const panel = document.createElement('div');
    panel.id = 'nalia-home-category-panel';
    panel.hidden = true;
    panel.setAttribute('role','region');
    panel.setAttribute('aria-labelledby','nalia-panel-title');
    panel.innerHTML = '<div class="nalia-panel-top"><h2 id="nalia-panel-title" tabindex="-1"></h2><button class="nalia-panel-close" type="button" aria-label="Închide">×</button></div><div class="nalia-panel-pages"></div>';

    // Temporary neurulation video, independent of WebGL. Original renderer remains in Git history.
    const preview=document.createElement('section');
    preview.className='nalia-neuro-preview nalia-live-neuro nalia-video-neuro';
    preview.innerHTML=' <div class="nalia-neuro-video-stage"><video class="nalia-neuro-video" controls muted loop playsinline preload="metadata"></video></div>';
    workspace.append(preview);
    const video=preview.querySelector('video');
    const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
    let userPaused=false, automaticPause=false, switchingSource=false, sourceSwitchId=0, pendingPosition=0;
    const activePreview=()=>!preview.hidden&&!document.hidden&&document.body.classList.contains('rn-home');
    function updatePreview(){
      const romanian=document.documentElement.lang==='ro';
      preview.setAttribute('aria-label',romanian?'Animație educațională: Neurodegenerarea':'Educational animation: Neurodegeneration');
      video.setAttribute('aria-label',romanian?'Neurodegenerarea':'Neurodegeneration');
      const source=romanian?'assets/nalia-neurodegenerare-v1.mp4?v=20261228':'assets/nalia-neurodegenerare-en-v1.mp4?v=20261228';
      if(video.getAttribute('src')===source)return;
      const position=switchingSource?pendingPosition:(Number.isFinite(video.currentTime)?video.currentTime:0);
      pendingPosition=position;
      const switchId=++sourceSwitchId;
      switchingSource=true;
      video.addEventListener('loadedmetadata',()=>{
        if(switchId!==sourceSwitchId)return;
        if(Number.isFinite(video.duration)&&position>0)video.currentTime=Math.min(position,Math.max(0,video.duration-0.1));
        switchingSource=false;
        syncPreview();
      },{once:true});
      video.src=source;
      video.load();
    }
    function syncPreview(){
      updatePreview();
      if(switchingSource)return;
      if(!activePreview()||motionPref.matches){if(!video.paused){automaticPause=true;video.pause()}return}
      if(!userPaused)video.play().catch(()=>{});
    }
    video.addEventListener('pause',()=>{if(!switchingSource&&!automaticPause&&activePreview())userPaused=true;automaticPause=false});
    video.addEventListener('play',()=>{userPaused=false});
    motionPref.addEventListener?.('change',syncPreview);document.addEventListener('visibilitychange',syncPreview);
    function showPreview(){preview.hidden=false;syncPreview()}
    function hidePreview(){preview.hidden=true;syncPreview()}
    updatePreview();
    workspace.append(panel);
    const heading = panel.querySelector('h2'), pages = panel.querySelector('.nalia-panel-pages'), close = panel.querySelector('button');
    const buttons = Array.from(cards.querySelectorAll('button'));
    const keyOf = b => b.dataset.naliaCategory || (b.dataset.naliaAction === 'research-studio' ? 'research' : '');
    const ro = () => document.documentElement.lang === 'ro';
    const local = (r,e) => ro() ? r : e;
    const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = null, timer = null;
    buttons.forEach(b => {b.setAttribute('aria-controls',panel.id);b.setAttribute('aria-expanded','false')});
    function render() {
      if (introduction) introduction.textContent = local(introduction.dataset.ro,introduction.dataset.en);
      neuroButton.querySelector('.nalia-card-label').textContent=local('Neuroarhitectură integrativă','Integrative Neuroarchitecture');
      cards.setAttribute('aria-label',local('Categorii NALIA EM','NALIA EM categories'));
      close.setAttribute('aria-label',local('Închide panoul','Close panel'));
      updatePreview();
      if (!active) return;
      heading.textContent = active.querySelector('.nalia-card-label')?.textContent || '';
      pages.replaceChildren();
      groups[keyOf(active)].forEach(([target,r,e,rd,ed]) => {
        const internal = !target.includes('.html');
        if (internal && !document.getElementById('tab-'+target)) return;
        const entry = document.createElement(internal ? 'button' : 'a');
        entry.className = 'nalia-page-entry';
        if (internal) {entry.type='button'; entry.addEventListener('click',()=>{hide(false);document.getElementById('tab-'+target)?.click()});}
        else if (target.startsWith('nalia-neuroarchitecture.html#')) {const url=new URL(target,location.href);url.searchParams.set('lang',ro()?'ro':'en');entry.href=url.href;}
        else if(target.startsWith('nalia-family-pilot.html')){const url=new URL(target,location.href);url.searchParams.set('lang',ro()?'ro':'en');if(!ro())url.pathname=url.pathname.replace('nalia-family-pilot.html','nalia-family-pilot-en.html');entry.href=url.href;}
        else {const en=document.documentElement.lang==='en';entry.href=en&&target==='nalia-questionnaires-public.html'?'nalia-questionnaires-public-en.html':target;}
        const title = document.createElement('span');title.className='nalia-page-title';title.textContent=local(r,e);
        const description = document.createElement('span');description.className='nalia-page-description';description.textContent=local(rd,ed);
        if(keyOf(active)==='neuroarchitecture'){
          const key=visualKey(target),v=sectorVisuals[key];
          if(v){
            const figure=document.createElement('span');figure.className='nalia-sector-image';
            const image=document.createElement('img');image.dataset.sector=key;
            image.src='assets/neuroarchitecture/'+key+(v[2]==='vector'?(ro()?'-ro.svg':'-en.svg'):v[2]==='annotated'?'-realistic-'+(ro()?'ro':'en')+'.webp':'.webp');
            image.alt=local(v[0],v[1]);image.loading='lazy';image.decoding='async';image.width=v[2]==='vector'?720:1200;image.height=v[2]==='vector'?420:800;
            const caption=document.createElement('span');caption.className='nalia-sector-caption';caption.textContent=local(v[0],v[1]);
            const source=document.createElement('span');source.className='nalia-sector-source';
            source.textContent=v[2]!=='vector'?local('Sursă: NALIA EM · OpenAI ImageGen','Source: NALIA EM · OpenAI ImageGen'):local('Sursă: NALIA EM · schemă originală','Source: NALIA EM · original diagram');
            figure.append(image,caption,source);entry.append(figure);
          }
        }
        entry.append(title,description);pages.append(entry);
      });
    }
    function hide(restore=true) {
      if (!active && panel.hidden) return;
      const previous = active;
      active = null;
      buttons.forEach(b=>b.setAttribute('aria-expanded','false'));
      panel.classList.remove('is-open');
      panel.inert = true;
      clearTimeout(timer);
      if (reduced()) {panel.hidden = true;showPreview()}
      else timer = setTimeout(()=>{if(!active){panel.hidden=true;showPreview()}},230);
      if (restore) previous?.focus({preventScroll:true});
    }
    function open(b) {
      if (active===b) {hide();return}
      clearTimeout(timer);
      active=b;
      hidePreview();
      buttons.forEach(x=>x.setAttribute('aria-expanded',String(x===b)));
      render();
      panel.hidden=false;panel.inert=false;
      panel.getBoundingClientRect();
      panel.classList.add('is-open');
      if(!reduced() && typeof pages.animate==='function') pages.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'ease-out'});
      heading.focus({preventScroll:true});
      if(window.matchMedia('(max-width:600px)').matches) panel.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
    }
    cards.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b || !groups[keyOf(b)])return;
      event.preventDefault();event.stopPropagation();open(b);
    });
    close.addEventListener('click',()=>hide());
    document.addEventListener('keydown',e=>{if(e.key==='Escape' && active && document.getElementById('nalia-cover-dialog')?.hidden!==false)hide()});
    root.querySelectorAll('[data-nalia-action="top"]').forEach(b=>b.addEventListener('click',()=>hide(false)));
    new MutationObserver(()=>{if(!document.body.classList.contains('rn-home'))hide(false);syncPreview()}).observe(document.body,{attributes:true,attributeFilter:['class']});
    new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    render();syncPreview();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();


/* NALIA EM: English localization, educational atlas batch 1. 
   Source wording, figures, references and research instruments remain unchanged. */
(() => {
  'use strict';
  if (!document.getElementById('rnLanguages')) return;
  const reviewed = {
"AMH și AFC informează în principal despre cantitatea foliculară și răspunsul la stimulare. Nu prezic singure concepția naturală.": "AMH and AFC primarily provide information about follicle quantity and response to stimulation. Neither alone predicts natural conception.",
"Vârsta reproductivă": "Reproductive age",
"Vârsta ovocitară influențează riscul aneuploidiilor. La bărbați, modificările spermei și ale ADN pot varia considerabil între indivizi.": "Oocyte age influences the risk of aneuploidy. In men, changes in sperm parameters and DNA may vary considerably between individuals.",
"Neurodezvoltare și neurodegenerare": "Neurodevelopment and neurodegeneration",
"Dezvoltarea sistemului nervos de-a lungul vieții": "Nervous system development across the lifespan",
"Săptămânile 3–4": "Weeks 3–4",
"Perioada fetală": "Fetal period",
"Copilărie": "Childhood",
"Adult și senescență": "Adulthood and senescence",
"Neurulație": "Neurulation",
"Tubul neural formează precursorul encefalului și măduvei spinării.": "The neural tube forms the precursor of the brain and spinal cord.",
"Neuronii dopaminergici nigrostriatali participă la reglarea mișcării. Degenerarea lor contribuie la bradikinezie și rigiditate.": "Nigrostriatal dopaminergic neurons participate in movement regulation. Their degeneration contributes to bradykinesia and rigidity.",
"Investigații medicale": "Medical investigations",
"Deschide atlasul clinic în fereastră separată": "Open the clinical atlas in a separate window",
"Rezumatul rapid al investigațiilor": "Quick overview of investigations",
"Ce măsoară investigațiile?": "What do the investigations measure?",
"Spermogramă": "Semen analysis",
"FSH și estradiolul bazal se interpretează în contextul fazei foliculare precoce; AMH poate fi măsurat în orice fază.": "Basal FSH and estradiol are interpreted in the context of the early follicular phase; AMH may be measured during any cycle phase.",
"Investigații genetice": "Genetic investigations",
"Cariotipul examinează cromozomii; secvențierea identifică variante de secvență. O variantă cu semnificație incertă nu confirmă o afecțiune.": "Karyotyping examines chromosomes; sequencing identifies sequence variants. A variant of uncertain significance does not establish a diagnosis.",
"PGT-M țintește o afecțiune monogenică; PGT-A evaluează aneuploidiile; PGT-SR evaluează dezechilibre structurale.": "PGT-M targets a monogenic disorder; PGT-A assesses aneuploidy; PGT-SR assesses structural chromosomal imbalances.",
"Penetranță intergenerațională": "Intergenerational penetrance",
"Transmitere autozomal dominantă": "Autosomal dominant inheritance",
"Un părinte heterozigot, partener fără variantă.": "One heterozygous parent and a partner without the variant.",
"Pentru un părinte heterozigot cu variantă dominantă și un partener fără variantă, probabilitatea transmiterii este 1/2 la fiecare sarcină. Penetranța depinde de variantă și vârstă.": "For a heterozygous parent carrying a dominant variant and a partner without the variant, the probability of transmission is 1/2 in each pregnancy. Penetrance depends on the variant and age.",
"Transmitere recesivă": "Recessive inheritance",
"Doi părinți heterozigoți pentru aceeași afecțiune recesivă au probabilitatea de 1/4 pentru un genotip bialelic, în modelul mendelian simplu.": "Two parents heterozygous for the same recessive disorder have a 1/4 probability of a biallelic genotype under the simple Mendelian model.",

"Acasă": "Home",
"Integritate și conformitate": "Integrity and compliance",
"Platformă integrativă de cercetare în neuroștiințe, tehnologii de reproducere asistată, filiație celulară și ereditate genetică, fundamentată pe metode de analiză computațională.": "Integrative research platform in neuroscience, assisted reproductive technologies, cell lineage and genetic inheritance, grounded in computational analysis methods.",
"Genetică Parkinson": "Parkinson's disease genetics",
"Epigenetică": "Epigenetics",
"Dezvoltare embrionară": "Embryonic development",
"Analiză științifică": "Scientific analysis",
"Metilarea ADN și accesibilitatea cromatinei": "DNA methylation and chromatin accessibility",
"Selectează un exemplu": "Select an example",
"Cromatină deschisă": "Open chromatin",
"Cromatină compactă": "Compact chromatin",
"Relația epigenetică FIV–Parkinson: nivelul dovezilor": "The epigenetic relationship between IVF and Parkinson's disease: level of evidence",
"Distincție esențială: variantele ADN pot fi moștenite; reglarea epigenetică nu modifică secvența ADN. FIV nu este demonstrată drept cauză a bolii Parkinson la descendenți. Niciun rezultat de mai jos nu este un predictor clinic individual.": "Essential distinction: DNA variants can be inherited; epigenetic regulation does not alter the DNA sequence. IVF has not been demonstrated to cause Parkinson's disease in offspring. None of the results below constitutes an individual clinical predictor.",
"1. Reprogramare embrionară": "1. Embryonic reprogramming",
"Mecanism stabilit: după fertilizare are loc remodelarea extinsă a metilării ADN, cu protejarea unor regiuni de imprinting. Nu toate marcajele parentale persistă.": "Established mechanism: extensive remodelling of DNA methylation occurs after fertilisation, with protection of certain imprinted regions. Not all parental marks persist.",
"2. FIV și epigenom": "2. IVF and the epigenome",
"Asociere investigată: stimularea ovariană, metoda de fertilizare și cultura embrionară coincid cu ferestre sensibile. Studiile umane raportează diferențe de metilare heterogene, dependente de țesut și protocol; infertilitatea parentală poate confunda asocierea.": "Association under investigation: ovarian stimulation, fertilisation method and embryo culture coincide with sensitive developmental windows. Human studies report heterogeneous, tissue- and protocol-dependent methylation differences; parental infertility may confound the association.",
"3. Epigenetică Parkinson": "3. Parkinson's disease epigenetics",
"Asociere investigată: metilarea unor regiuni SNCA (gena alfa-sinucleinei) și expresia genică sunt studiate în țesuturi și modele celulare. Rezultatele depind de regiunea genomică, țesut, vârstă și context; asocierea nu demonstrează cauzalitate.": "Association under investigation: methylation of regions of SNCA (the alpha-synuclein gene) and gene expression are studied in tissues and cellular models. Findings depend on genomic region, tissue, age and context; association does not establish causality.",
"Ipoteză nevalidată: persistența unor modificări epigenetice după FIV și relevanța lor pentru căile neurodegenerative trebuie testate direct. Nu extrapolăm metilarea placentară sau sanguină la neuronii dopaminergici.": "Unvalidated hypothesis: the persistence of epigenetic alterations following IVF and their relevance to neurodegenerative pathways require direct testing. Placental or blood methylation is not extrapolated to dopaminergic neurons.",
"Ipoteză și proiect de cercetare": "Research hypothesis and design",
"H₁ (exploratorie): profilurile de metilare din regiuni reglatoare predefinite, inclusiv SNCA, ar putea diferi între grupuri concepute prin FIV și spontan, după controlul factorilor parentali și tehnici. H₀: nu există o diferență detectabilă în condițiile studiului.": "H₁ (exploratory): methylation profiles in predefined regulatory regions, including SNCA, may differ between IVF-conceived and spontaneously conceived groups after controlling for parental and technical factors. H₀: no detectable difference exists under the study conditions.",
"Design propus: cohortă observațională, grupuri comparabile, măsurarea CpG prin bisulfit sau platforme validate, control pentru vârsta parentală, infertilitate, sex, țesut, compoziție celulară și lot tehnic; corecție pentru testări multiple, replicare independentă. Persistența și relevanța neurologică necesită urmărire longitudinală. Nu se colectează date aici.": "Proposed design: observational cohort, comparable groups, CpG measurement using bisulfite-based methods or validated platforms, adjustment for parental age, infertility, sex, tissue, cellular composition and technical batch; multiple-testing correction and independent replication. Persistence and neurological relevance require longitudinal follow-up. No data are collected here.",
"Aprofundare biomedicală": "Advanced biomedical concepts",
"Formarea și menținerea 5-metilcitozinei": "Formation and maintenance of 5-methylcytosine",
"Metilarea ADN-ului vizează predominant reziduurile de citozină din dinucleotidele CpG, în care citozina precedă imediat guanina în sensul 5′→3′ al aceleiași catene. ADN-metiltransferazele transferă o grupare metil pe carbonul 5 al citozinei. Rezultă 5-metilcitozina (5mC), fără a se modifica secvența ADN-ului. DNMT3A și DNMT3B stabilesc noi tipare de metilare, iar DNMT1 contribuie la menținerea lor după replicarea ADN-ului.": "DNA methylation predominantly targets cytosine residues in CpG dinucleotides, in which cytosine immediately precedes guanine in the 5′→3′ direction of the same strand. DNA methyltransferases transfer a methyl group to carbon 5 of cytosine, producing 5-methylcytosine (5mC) without altering the DNA sequence. DNMT3A and DNMT3B establish new methylation patterns, while DNMT1 contributes to their maintenance after DNA replication.",
"Reglarea transcripției": "Transcriptional regulation",
"Promotorul este regiunea ADN-ului la nivelul căreia începe transcripția unei gene în ARN. Metilarea extinsă a unei regiuni bogate în CpG din promotor poate limita legarea unor factori de transcripție și poate favoriza recrutarea proteinelor care compactează cromatina. În acest context, transcripția este adesea redusă. În corpul genei, metilarea poate coexista cu o transcripție intensă.": "The promoter is the DNA region at which transcription of a gene into RNA is initiated. Extensive methylation of a CpG-rich promoter region may restrict binding of certain transcription factors and promote recruitment of chromatin-compacting proteins. In this context, transcription is often reduced. Within the gene body, methylation may coexist with high transcriptional activity.",
"Demetilarea activă și pasivă": "Active and passive demethylation",
"Enzimele TET oxidează 5mC la 5-hidroximetilcitozină (5hmC). Aceasta poate persista în ADN sau poate fi oxidată în continuare. Prin excizia produșilor de oxidare și repararea ADN-ului, celula poate restabili citozina nemodificată. În celulele care se divid, metilarea se poate diminua și pasiv, dacă tiparul inițial nu este reconstituit după replicare.": "TET enzymes oxidise 5mC to 5-hydroxymethylcytosine (5hmC), which may persist in DNA or undergo further oxidation. Excision of oxidation products and DNA repair can restore unmodified cytosine. In dividing cells, methylation may also decrease passively if the original pattern is not restored after replication.",
"Urmăriți carbonul 5 în structurile de jos. Gruparea metil (–CH₃) devine succesiv hidroximetil (–CH₂OH), formil (–CHO) și carboxil (–COOH). Enzima TDG excizează 5fC sau 5caC, iar repararea ADN-ului restabilește citozina.": "Follow carbon 5 in the structures below. The methyl group (–CH₃) is successively converted into hydroxymethyl (–CH₂OH), formyl (–CHO) and carboxyl (–COOH) groups. TDG excises 5fC or 5caC, and DNA repair restores cytosine.",
"Histone și cromatină": "Histones and chromatin",
"Nucleozomul și organizarea cromatinei": "The nucleosome and chromatin organisation",
"Cromatina este complexul format din ADN și proteinele asociate acestuia. În structura nucleozomului, aproximativ 147 de perechi de baze de ADN se înfășoară în jurul unui octamer histonic, alcătuit din câte două molecule de H2A, H2B, H3 și H4. Poziția și interacțiunile dintre nucleozomi influențează accesul proteinelor reglatoare la ADN.": "Chromatin is the complex of DNA and its associated proteins. In a nucleosome, approximately 147 DNA base pairs wrap around a histone octamer containing two molecules each of H2A, H2B, H3 and H4. Nucleosome positioning and interactions influence the access of regulatory proteins to DNA.",
"Acetilarea reversibilă a histonelor": "Reversible histone acetylation",
"Histon-acetiltransferazele (HAT) transferă grupări acetil de pe acetil-CoA pe anumite resturi de lizină ale histonelor. Acetilarea neutralizează sarcina pozitivă a lizinei și poate slăbi unele interacțiuni dintre histone și ADN. Lizinele acetilate sunt recunoscute și de proteine cu bromodomenii, care pot facilita recrutarea complexelor implicate în transcripție.": "Histone acetyltransferases (HATs) transfer acetyl groups from acetyl-CoA to specific histone lysine residues. Acetylation neutralises the positive charge of lysine and may weaken certain histone–DNA interactions. Acetylated lysines are also recognised by bromodomain-containing proteins, which can facilitate recruitment of transcriptional complexes.",
"Semnificația marcajului H3K27ac": "Significance of the H3K27ac mark",
"H3K27ac desemnează acetilarea lizinei din poziția 27 a histonei H3. Acest marcaj se întâlnește frecvent în promotori activi și în regiuni reglatoare care intensifică transcripția, numite enhanceri. Histon-deacetilazele (HDAC) îndepărtează grupările acetil. Efectul asupra expresiei unei gene depinde de regiunea genomică și de proteinele prezente în celulă.": "H3K27ac denotes acetylation of lysine 27 of histone H3. This mark is frequently found at active promoters and transcription-enhancing regulatory regions known as enhancers. Histone deacetylases (HDACs) remove acetyl groups. The effect on gene expression depends on the genomic region and proteins present in the cell.",
"În stânga, lizinele (Lys) acetilate sunt asociate cu o cromatină mai accesibilă pentru ARN-polimeraza II (RNAPII). În dreapta, nucleozomii sunt mai apropiați după deacetilare. ON și OFF reprezintă două extreme ale unei activități transcripționale care poate varia gradual.": "On the left, acetylated lysines (Lys) are associated with chromatin that is more accessible to RNA polymerase II (RNAPII). On the right, nucleosomes are closer together after deacetylation. ON and OFF represent two extremes of transcriptional activity, which may vary gradually.",
"Parkinson și mediu": "Parkinson's disease and the environment",
"Expunerile de mediu și vulnerabilitatea neuronală": "Environmental exposures and neuronal vulnerability",
"În boala Parkinson, degenerarea neuronilor dopaminergici din substanța neagră contribuie la apariția manifestărilor motorii. Cercetătorii investighează dacă anumite expuneri de mediu pot influența vulnerabilitatea acestor neuroni prin modificarea reglării genelor. Rotenona, un pesticid care inhibă complexul I al lanțului respirator mitocondrial, este utilizată în modele experimentale pentru a studia această ipoteză.": "In Parkinson's disease, degeneration of dopaminergic neurons in the substantia nigra contributes to motor manifestations. Researchers investigate whether certain environmental exposures may influence neuronal vulnerability by altering gene regulation. Rotenone, a pesticide that inhibits complex I of the mitochondrial respiratory chain, is used in experimental models to investigate this hypothesis.",
"Ce au măsurat cercetătorii?": "What did the researchers measure?",
"Freeman și colaboratorii au comparat celule umane HEK293 expuse la rotenonă cu celule de control tratate doar cu solventul DMSO. În celulele expuse au observat un semnal global mai redus pentru 5-metilcitozină și o creștere a acetilării histonei H3 la lizina 27. Cele două măsurători descriu modificări distincte, una la nivelul ADN-ului și cealaltă la nivelul histonelor.": "Freeman and colleagues compared human HEK293 cells exposed to rotenone with control cells treated only with the solvent DMSO. In exposed cells, they observed a lower global 5-methylcytosine signal and increased acetylation of histone H3 at lysine 27. These measurements describe distinct alterations, one at the DNA level and the other at the histone level.",
"De la modelul celular la interpretarea clinică": "From cellular models to clinical interpretation",
"HEK293 este o linie celulară de origine renală. Pentru a stabili dacă aceleași modificări apar în neuronii dopaminergici, sunt necesare studii pe celule și țesuturi relevante. Din aceste date nu se poate estima riscul individual de boală Parkinson și nici deduce transmiterea modificărilor epigenetice către descendenți.": "HEK293 is a cell line of renal origin. Studies in relevant cells and tissues are required to establish whether the same alterations occur in dopaminergic neurons. These data cannot estimate individual Parkinson's disease risk or establish transmission of epigenetic alterations to offspring.",
"Bibliotecă științifică": "Scientific library",
"De la codon la proteină": "From codon to protein",
"LRRK2 G2019S afectează domeniul kinazic. SNCA codifică alfa-sinucleina; variantele și multiplicările genei au efecte distincte.": "LRRK2 G2019S affects the kinase domain. SNCA encodes alpha-synuclein; gene variants and multiplications have distinct effects.",
"Formele recesive implică de regulă variante patogene bialelice. PRKN și PINK1 participă la controlul calității mitocondriale.": "Recessive forms generally involve biallelic pathogenic variants. PRKN and PINK1 participate in mitochondrial quality control.",
"GBA1 este asociată susceptibilității variabile; VPS35 este implicată în traficul endosomal.": "GBA1 is associated with variable susceptibility; VPS35 is involved in endosomal trafficking.",
"Fertilitate și vârstă": "Fertility and age",
"Modificări reproductive asociate vârstei": "Age-associated reproductive changes",
"Bărbat: vârstă avansată": "Male: advanced age",
"Rezerva ovariană": "Ovarian reserve",

"← NALIA EM – Laboratorul de cercetare": "← NALIA EM – Research Laboratory",
"Evaluarea independentă a concordanței interpretărilor biomedicale.": "Independent assessment of agreement in biomedical interpretations.",
"Versiune demonstrativă locală, exclusiv cu date sintetice.": "Local demonstration version using synthetic data exclusively.",
"Colectarea reală nu este activată. Accesul necesită serverul local și un token de test.": "Actual data collection is disabled. Access requires the local server and a test token.",
"Domeniul evaluat": "Field under evaluation",
"Farmacie": "Pharmacy",
"Balneofiziokinetoterapie și recuperare": "Physiotherapy and rehabilitation",
"Medicină de laborator": "Laboratory medicine",
"Asistență medicală generală": "General nursing",
"Token de acces DEMO": "DEMO access token",
"Încarcă lotul": "Load cohort",
"Închide accesul": "Close access",
"Serverul local DEMO nu este disponibil în GitHub Pages.": "The local DEMO server is unavailable on GitHub Pages.",
"Cerere respinsă.": "Request rejected.",
"Reprezentări și date din instrumentul original": "Illustrations and data from the original instrument",
"Imagine indisponibilă; consultați sursa de referință.": "Image unavailable; consult the reference source.",
"Sursa originală": "Original source",
"· Condiții de reutilizare": "· Reuse conditions",
"Reprezentare originală": "Original illustration",
"Acces închis.": "Access closed.",
"Backend local indisponibil; nu există colectare online.": "Local backend unavailable; no online data collection is enabled.",
"Analizați distribuția completă a răspunsurilor pentru fiecare bloc. Scala este ordinală, iar NE desemnează imposibilitatea evaluării sau competența insuficientă.": "Examine the complete response distribution for each block. The scale is ordinal; NE indicates inability to assess or insufficient expertise.",
"Dezacord total": "Strongly disagree",
"Dezacord": "Disagree",
"Neutru": "Neutral",
"Acord": "Agree",
"Acord total": "Strongly agree",
"Neevaluabil": "Not assessable",
"Am citit informațiile. Participarea la evaluarea demonstrativă este voluntară. Îmi exprim acordul pentru înregistrarea celor cinci evaluări de test sub codul DEMO alocat. Nu introduc date personale. Nu am acces la răspunsuri individuale sau la evaluările altor specialiști.": "I have read the information. Participation in the demonstration assessment is voluntary. I consent to the recording of the five test ratings under the assigned DEMO code. I will not enter personal data. I have no access to individual responses or other experts' assessments.",
"Transmite evaluarea DEMO": "Submit DEMO assessment",
"Evaluare înregistrată": "Assessment recorded",
"Cele cinci evaluări au fost confirmate de serverul local.": "The five ratings have been confirmed by the local server.",
"Transmitere confirmată.": "Submission confirmed.",
"Profilul statistic a fost încărcat.": "The statistical profile has been loaded.",

"← Platforma principală NALIA EM": "← NALIA EM main platform",
"Spațiu dedicat cercetării biomedicale interdisciplinare, colectării sistematice a datelor prin intermediul chestionarelor științifice și evaluării independente a instrumentelor de cercetare de către specialiști.": "A space dedicated to interdisciplinary biomedical research, systematic data collection through scientific questionnaires, and independent expert evaluation of research instruments.",
"NALIA EM NeuroDynamics — cercetare neurofiziologică în boala Parkinson": "NALIA EM NeuroDynamics — neurophysiological research in Parkinson's disease",
"Analiză integrativă a semnalelor neuronale și a biochimiei neuronale": "Integrative analysis of neuronal signals and neuronal biochemistry",
"Motor experimental pentru importul semnalelor electrofiziologice, evaluarea variațiilor ROS, ATP și α-sinucleinei, decalaje longitudinale electrobiochimice, identificarea perechilor divergente și consultarea bibliotecii experimentale Parkinson.": "Experimental engine for importing electrophysiological signals, assessing variations in ROS, ATP and α-synuclein, longitudinal electrobiochemical lags, identifying divergent pairs and consulting the experimental Parkinson's disease library.",
"Deschide NeuroDynamics": "Open NeuroDynamics",
"Prototip de cercetare, validat tehnic pe date sintetice explicit marcate. Necesită validare experimentală; nu este destinat utilizării clinice sau datelor personale.": "Research prototype technically validated on explicitly labelled synthetic data. Experimental validation is required; it is not intended for clinical use or personal data.",
"Serviciul gratuit poate necesita un interval de pornire.": "The free service may require a startup interval.",
"Chestionare pentru specializări medicale": "Questionnaires for healthcare specialties",
"Raționament clinic, endocrin și embriologic integrativ": "Integrative clinical, endocrine and embryological reasoning",
"Instrument demonstrativ pentru asistenții medicali generaliști: parcursul clinic al reproducerii umane asistate, monitorizarea endocrină, dezvoltarea embrionară și convergențele biomedicale interdisciplinare. Reprezentări științifice, grad de încredere și export local CSV/JSON.": "Demonstration instrument for general nurses: clinical pathways in assisted human reproduction, endocrine monitoring, embryonic development and interdisciplinary biomedical convergence. Scientific illustrations, confidence ratings and local CSV/JSON export.",
"Deschide chestionarul pentru asistenții medicali generaliști": "Open the general nursing questionnaire",
"Versiune pentru evaluare metodologică, înainte de validare și recrutare.": "Version for methodological evaluation prior to validation and recruitment.",
"Raționament farmacologic integrativ": "Integrative pharmacological reasoning",
"Instrument demonstrativ pentru asistenții medicali de farmacie: interpretarea farmacoterapiei antiparkinsoniene, a conexiunilor neuroendocrine și a rolurilor farmacologice în infertilitate și FIV/ICSI. Reprezentări moleculare, răspuns individual și export local de test.": "Demonstration instrument for pharmacy assistants: interpretation of antiparkinsonian pharmacotherapy, neuroendocrine connections and pharmacological roles in infertility and IVF/ICSI. Molecular illustrations, individual responses and local test export.",
"Deschide chestionarul pentru asistenții de farmacie": "Open the pharmacy assistant questionnaire",
"Raționament biologic și analitic integrativ": "Integrative biological and analytical reasoning",
"Instrument demonstrativ pentru asistenții medicali de laborator: etapa preanalitică, investigațiile biologice în medicina reproductivă și convergențele endocrine și farmacologice. Reprezentări vizuale, grad de încredere și export local CSV/JSON.": "Demonstration instrument for medical laboratory assistants: the preanalytical phase, biological investigations in reproductive medicine, and endocrine and pharmacological convergence. Visual illustrations, confidence ratings and local CSV/JSON export.",
"Deschide chestionarul pentru asistenții medicali de laborator": "Open the medical laboratory questionnaire",
"Raționament clinico-funcțional integrativ": "Integrative clinical-functional reasoning",
"Instrument demonstrativ pentru asistenții medicali de balneofiziokinetoterapie și recuperare: manifestările neuromotorii ale bolii Parkinson și convergențele biomedicale Parkinson–infertilitate–FIV/ICSI. Reprezentări vizuale, grad de încredere și export local CSV/JSON.": "Demonstration instrument for physiotherapy and rehabilitation assistants: neuromotor manifestations of Parkinson's disease and biomedical convergence across Parkinson's disease, infertility and IVF/ICSI. Visual illustrations, confidence ratings and local CSV/JSON export.",
"Deschide chestionarul pentru asistenții medicali de balneofiziokinetoterapie și recuperare": "Open the physiotherapy and rehabilitation questionnaire",
"Evaluare independentă de specialitate": "Independent expert evaluation",
"Evaluarea independentă a instrumentelor de cercetare": "Independent evaluation of research instruments",
"Evaluarea independentă a loturilor finalizate prin cinci blocuri tematice, în mediul local de testare.": "Independent evaluation of completed cohorts across five thematic blocks in the local test environment.",
"Evaluare independentă a specialiștilor": "Independent expert assessment",
"Interfață demonstrativă pentru evaluare metodologică.": "Demonstration interface for methodological evaluation.",

  "Spermatogeneza și maturarea epididimară": "Spermatogenesis and epididymal maturation",
  "Formarea spermatozoizilor în testicul durează aproximativ 74 de zile. Procesul este continuu, iar mai multe generații de celule se dezvoltă simultan. Primele patru etape urmăresc transformările din testicul. A cincea prezintă maturarea ulterioară în epididim.": "Sperm formation in the testis takes approximately 74 days. The process is continuous, with several generations of cells developing simultaneously. The first four stages follow the changes occurring within the testis. The fifth illustrates subsequent maturation in the epididymis.",
  "Redă etapele": "Play stages",
  "Spermatogeneza începe la periferia tubilor seminiferi. Unele spermatogonii se divid pentru a menține populația de celule stem, iar altele se diferențiază și dau naștere spermatocitelor primare.": "Spermatogenesis begins at the periphery of the seminiferous tubules. Some spermatogonia divide to maintain the stem-cell population, while others differentiate and give rise to primary spermatocytes.",
  "Localizați spermatogoniile lângă membrana bazală. Celulele Sertoli se întind spre lumen și susțin dezvoltarea celulelor germinale. FSH acționează asupra celulelor Sertoli, iar LH stimulează celulele Leydig să producă testosteron.": "Locate the spermatogonia near the basement membrane. Sertoli cells extend towards the lumen and support germ-cell development. FSH acts on Sertoli cells, while LH stimulates Leydig cells to produce testosterone.",
  "În panourile C și D se observă secțiuni de testicul uman. Panoul E folosește marcaje fluorescente pentru a localiza proteina TCF3 în raport cu markerii celulelor germinale, inclusiv GFRA1 și KIT, asociați unor stadii diferite de diferențiere.": "Panels C and D show sections of human testis. Panel E uses fluorescent labelling to locate TCF3 protein in relation to germ-cell markers, including GFRA1 and KIT, associated with different stages of differentiation.",
  "Zhou și colab. · Fig. 1 · CC BY 4.0 ↗": "Zhou et al. · Fig. 1 · CC BY 4.0 ↗",
  "După replicarea ADN-ului, spermatocitul primar parcurge două diviziuni. Prima separă cromozomii omologi, iar a doua separă cromatidele surori. Dintr-un spermatocit primar rezultă, în mod obișnuit, patru spermatide haploide, fiecare cu 23 de cromozomi.": "After DNA replication, a primary spermatocyte undergoes two divisions. The first separates homologous chromosomes and the second separates sister chromatids. One primary spermatocyte typically yields four haploid spermatids, each containing 23 chromosomes.",
  "Generațiile de celule germinale": "Generations of germ cells",
  "Urmăriți panoul B, dedicat spermatogenezei umane. În același tub coexistă celule aflate în stadii diferite. Cele șase coloane descriu asocieri celulare ale epiteliului seminifer. Panoul A prezintă separat modelul murin.": "Examine panel B, which depicts human spermatogenesis. Cells at different stages coexist in the same tubule. The six columns describe cellular associations in the seminiferous epithelium. Panel A separately depicts the mouse model.",
  "Ruthig și Lamb · Fig. 2 · CC BY 4.0 ↗": "Ruthig and Lamb · Fig. 2 · CC BY 4.0 ↗",
  "Cromozomii în profaza I": "Chromosomes in prophase I",
  "În rândul C, proteina SYCP3, marcată în verde, evidențiază axele cromozomiale ale spermatocitelor umane din proba de control. În această fază, cromozomii omologi se împerechează și pot face schimb de segmente de ADN. Rândul D prezintă un caz de blocaj meiotic.": "In row C, SYCP3 protein, labelled in green, highlights chromosome axes in human spermatocytes from the control sample. During this phase, homologous chromosomes pair and may exchange DNA segments. Row D depicts a case of meiotic arrest.",
  "Zheng și colab. · Fig. 3 · CC BY 4.0 ↗": "Zheng et al. · Fig. 3 · CC BY 4.0 ↗",
  "Spermatida rotundă se transformă într-o celulă alungită, fără o nouă diviziune. Cromatina se compactează, nucleul își schimbă forma, iar la unul dintre poli se formează acrozomul, o structură implicată ulterior în fecundație.": "The round spermatid develops into an elongated cell without further division. Chromatin becomes compacted, the nucleus changes shape, and the acrosome, a structure subsequently involved in fertilization, forms at one pole.",
  "Veziculele provenite din aparatul Golgi contribuie la formarea acrozomului. În panoul C, marcajul roșu identifică proteina Golgin97, asociată aparatului Golgi, iar albastrul evidențiază nucleul.": "Vesicles derived from the Golgi apparatus contribute to acrosome formation. In panel C, red labelling identifies Golgin97, a Golgi-associated protein, while blue highlights the nucleus.",
  "Campolo și colab. · Fig. 3 · CC BY 4.0 ↗": "Campolo et al. · Fig. 3 · CC BY 4.0 ↗",
  "Acrozomul în dezvoltare": "The developing acrosome",
  "În panoul B, semnalul roșu al proacrozinei delimitează treptat regiunea acrozomală deasupra nucleului albastru. Panoul D sintetizează schimbările de formă observate în spermatide.": "In panel B, the red proacrosin signal gradually delineates the acrosomal region above the blue nucleus. Panel D summarizes the morphological changes observed in spermatids.",
  "Campolo și colab. · Fig. 2 · CC BY 4.0 ↗": "Campolo et al. · Fig. 2 · CC BY 4.0 ↗",
  "Pe măsură ce spermatida se alungește, flagelul se organizează, iar mitocondriile se dispun în jurul segmentului său proximal. Celulele Sertoli îndepărtează excesul de citoplasmă. Eliberarea spermatozoizilor în lumenul tubului se numește spermiere.": "As the spermatid elongates, the flagellum becomes organized and mitochondria accumulate around its proximal segment. Sertoli cells remove excess cytoplasm. The release of spermatozoa into the tubule lumen is termed spermiation.",
  "În piesa intermediară, teaca mitocondrială înconjoară structurile axiale ale flagelului. Secțiunile transversale arată cum se modifică învelișurile de-a lungul cozii. Axonema asigură mecanismul de îndoire a flagelului.": "In the midpiece, the mitochondrial sheath surrounds the axial structures of the flagellum. Cross-sections show how the surrounding structures change along the tail. The axoneme provides the mechanism for flagellar bending.",
  "Dcunha și colab. · CC BY-SA 4.0 ↗": "Dcunha et al. · CC BY-SA 4.0 ↗",
  "Micrografia electronică de baleiaj arată conturul capului și flagelul lung al spermatozoizilor umani. Imaginea ilustrează forma rezultată în urma diferențierii. Mobilitatea se evaluează separat, pe celule vii.": "The scanning electron micrograph shows the outline of the head and the long flagellum of human spermatozoa. The image illustrates the morphology resulting from differentiation. Motility is assessed separately in living cells.",
  "După spermiere, spermatozoizii trec prin rețeaua testiculară și ductulele eferente spre epididim. În timpul tranzitului epididimar, membrana lor se remodelează și ei dobândesc capacitatea de mișcare progresivă. Capacitarea are loc ulterior, în tractul genital feminin sau în condiții adecvate de laborator.": "Following spermiation, spermatozoa pass through the rete testis and efferent ductules into the epididymis. During epididymal transit, their membranes are remodelled and they acquire the capacity for progressive motility. Capacitation occurs later, in the female reproductive tract or under suitable laboratory conditions.",
  "Secțiunile multiple aparțin unui canal foarte încolăcit. Epiteliul modifică lichidul din lumen prin absorbție și secreție. Contracțiile musculaturii netede din perete contribuie la transportul spermatozoizilor.": "The multiple sections belong to a highly coiled duct. The epithelium modifies luminal fluid through absorption and secretion. Contractions of the smooth muscle in the duct wall contribute to sperm transport.",
  "Epiteliul și lumenul · 400×": "Epithelium and lumen · 400×",
  "La această mărire, reperul 1 indică stereocilii, prelungiri apicale care măresc suprafața de schimb. Reperul 5 indică spermatozoizii din lumen. În coada epididimului, spermatozoizii sunt depozitați până la ejaculare.": "At this magnification, label 1 indicates stereocilia, apical extensions that increase the exchange surface. Label 5 indicates spermatozoa in the lumen. Spermatozoa are stored in the tail of the epididymis until ejaculation.",
  "Prima etapă compară selecția fiziologică a foliculului dominant cu răspunsul ovarian la FSH administrat în cadrul FIV. Selectați imaginile pentru a le examina la rezoluție mare. Etapele 2–4 prezintă foliculogeneza, maturarea ovocitului și diferența dintre ovulație și recoltare. Etapa 5 corelează morfologia corpului galben cu variațiile hormonale observate în FIV.": "The first stage compares physiological selection of the dominant follicle with the ovarian response to FSH administered during IVF. Select the images to examine them at high resolution. Stages 2–4 illustrate folliculogenesis, oocyte maturation, and the difference between ovulation and retrieval. Stage 5 relates corpus luteum morphology to hormonal changes observed in IVF.",
  "Xu și colab. (2026) · Fig. 1": "Xu et al. (2026) · Fig. 1",
  "Abbara și colab. (2019) · Fig. 1": "Abbara et al. (2019) · Fig. 1",
  "Endometrul în faza secretorie": "Endometrium in the secretory phase",
  "Progesteronul și estradiolul în faza luteală": "Progesterone and estradiol in the luteal phase",
  "Thomsen și colab. (2018) · Frontiers in Endocrinology · Fig. 5": "Thomsen et al. (2018) · Frontiers in Endocrinology · Fig. 5",
  "Corpul galben în sarcina timpurie": "Corpus luteum in early pregnancy",
  "Axa hipotalamo-hipofizo-gonadală": "Hypothalamic–pituitary–gonadal axis",
  "Hipotalamusul eliberează pulsatil hormonul de eliberare a gonadotropinelor (GnRH). Fiecare puls stimulează celulele gonadotrope ale hipofizei anterioare, care secretă hormonul foliculostimulant (FSH) și hormonul luteinizant (LH). Ovarele și testiculele răspund prin producția de hormoni steroizi și inhibine. Aceștia modulează, la rândul lor, activitatea hipofizei și a hipotalamusului prin mecanisme de feedback.": "The hypothalamus releases gonadotropin-releasing hormone (GnRH) in pulses. Each pulse stimulates gonadotroph cells in the anterior pituitary, which secrete follicle-stimulating hormone (FSH) and luteinizing hormone (LH). The ovaries and testes respond by producing steroid hormones and inhibins. These in turn modulate pituitary and hypothalamic activity through feedback mechanisms.",
  "Reglarea hormonală a ciclului ovarian": "Hormonal regulation of the ovarian cycle",
  "Tranziția dintre cicluri și menstruația": "Transition between cycles and menstruation",
  "În absența unei sarcini, regresia corpului galben reduce secreția de progesteron, estradiol și inhibină A. Scăderea progesteronului determină desprinderea stratului funcțional al endometrului. În paralel, diminuarea feedbackului negativ permite creșterea FSH încă de la sfârșitul ciclului precedent. FSH susține astfel dezvoltarea unui grup de foliculi antrali deja existenți.": "In the absence of pregnancy, regression of the corpus luteum reduces secretion of progesterone, estradiol and inhibin A. The decline in progesterone leads to shedding of the functional layer of the endometrium. At the same time, reduced negative feedback allows FSH to rise towards the end of the preceding cycle. FSH thus supports the development of an existing cohort of antral follicles.",
  "Faza foliculară și sinteza estradiolului": "Follicular phase and estradiol synthesis",
  "LH stimulează celulele tecii interne să sintetizeze androgeni, în special androstendion. Acești precursori ajung în celulele granuloasei, unde FSH stimulează expresia aromatazei. Enzima permite conversia androgenilor în estrogeni. Cooperarea celor două tipuri celulare explică de ce producția foliculară de estradiol depinde atât de LH, cât și de FSH.": "LH stimulates theca interna cells to synthesize androgens, particularly androstenedione. These precursors reach granulosa cells, where FSH stimulates aromatase expression. This enzyme converts androgens to estrogens. Cooperation between the two cell types explains why follicular estradiol production depends on both LH and FSH.",
  "Selecția foliculului dominant": "Selection of the dominant follicle",
  "Estradiolul și inhibina B secretate de foliculii în creștere reduc secreția hipofizară de FSH. Foliculul cu sensibilitate crescută la FSH continuă de regulă să se dezvolte, în timp ce majoritatea celorlalți foliculi din cohortă intră în atrezie. Estradiolul stimulează proliferarea endometrului și crește hidratarea mucusului cervical, facilitând trecerea spermatozoizilor.": "Estradiol and inhibin B secreted by growing follicles reduce pituitary FSH secretion. The follicle with increased sensitivity to FSH generally continues to develop, while most other follicles in the cohort undergo atresia. Estradiol stimulates endometrial proliferation and increases cervical mucus hydration, facilitating sperm passage.",
  "Feedbackul pozitiv și ovulația": "Positive feedback and ovulation",
  "Concentrația crescută și susținută a estradiolului modifică răspunsul axei hipotalamo-hipofizare. Feedbackul devine pozitiv și apare o creștere amplă a LH, însoțită de o creștere mai mică a FSH. Vârful preovulator de LH induce reluarea meiozei ovocitului, expansiunea celulelor cumulusului și procesele care duc la ruptura foliculului. Ovocitul secundar rămâne de regulă blocat în metafaza II până la fecundație.": "Sustained high estradiol concentrations alter the response of the hypothalamic–pituitary axis. Feedback becomes positive, producing a large LH surge accompanied by a smaller FSH rise. The preovulatory LH surge induces resumption of oocyte meiosis, cumulus-cell expansion and processes leading to follicular rupture. The secondary oocyte generally remains arrested at metaphase II until fertilization.",
  "Faza luteală și receptivitatea endometrială": "Luteal phase and endometrial receptivity",
  "După ovulație, sub influența LH, celulele foliculului rupt se luteinizează și formează corpul galben. Progesteronul produs de acesta transformă endometrul proliferativ într-un endometru secretor. Glandele uterine își intensifică secreția, iar stroma se pregătește pentru implantare. Progesteronul încetinește frecvența pulsurilor de GnRH, iar inhibina A limitează secreția de FSH.": "After ovulation, under the influence of LH, cells of the ruptured follicle undergo luteinization and form the corpus luteum. Its progesterone transforms the proliferative endometrium into a secretory endometrium. Uterine glands increase their secretion and the stroma prepares for implantation. Progesterone slows GnRH pulse frequency, while inhibin A limits FSH secretion.",
  "Implantarea și tranziția către secreția placentară": "Implantation and the transition to placental secretion",
  "Odată cu implantarea, sincitiotrofoblastul produce gonadotropină corionică umană (hCG). Prin activarea receptorului comun LH/hCG, acest hormon menține funcția corpului galben și secreția de progesteron. Pe parcursul primului trimestru, placenta preia treptat producția de progesteron. Curba de 28 de zile prezentată aici ilustrează evoluția unui ciclu fără sarcină.": "Following implantation, the syncytiotrophoblast produces human chorionic gonadotropin (hCG). By activating the shared LH/hCG receptor, this hormone maintains corpus luteum function and progesterone secretion. During the first trimester, the placenta gradually takes over progesterone production. The 28-day curve shown here illustrates a cycle without pregnancy.",
  "Hormonul anti-Müllerian și rezerva ovariană": "Anti-Müllerian hormone and ovarian reserve",
  "Hormonul anti-Müllerian (AMH) este secretat de celulele granuloasei din foliculii în creștere, în special din cei preantrali și antrali mici. AMH și numărul foliculilor antrali vizibili ecografic (AFC) contribuie la estimarea răspunsului ovarian la stimulare. Calitatea ovocitelor și probabilitatea unei nașteri necesită o evaluare distinctă.": "Anti-Müllerian hormone (AMH) is secreted by granulosa cells in growing follicles, particularly small preantral and antral follicles. AMH and the ultrasound-derived antral follicle count (AFC) help estimate ovarian response to stimulation. Oocyte quality and the probability of a live birth require separate assessment.",
  "Triller și colab. (2025) · Fig. 1 · CC BY 4.0 ↗": "Triller et al. (2025) · Fig. 1 · CC BY 4.0 ↗",
  "Ritmul diurn al testosteronului și rolul somnului": "Diurnal testosterone rhythm and the role of sleep",
  "Concentrația testosteronului circulant variază pe parcursul celor 24 de ore. Profilul observat rezultă din interacțiunea dintre ritmul circadian endogen, alternanța somn–veghe și secreția pulsatilă de LH. La persoanele cu somn nocturn regulat, testosteronul crește de obicei după adormire, se menține la valori relativ ridicate în a doua parte a nopții și scade progresiv după trezire. Momentul adormirii și continuitatea somnului pot modifica acest profil.": "Circulating testosterone concentration varies over 24 hours. The observed profile reflects the interplay between endogenous circadian rhythm, the sleep–wake cycle and pulsatile LH secretion. In individuals with regular nighttime sleep, testosterone usually rises after sleep onset, remains relatively high in the latter part of the night and gradually declines after waking. Sleep onset and continuity may alter this profile.",
  "Ce se întâmplă între două ore succesive?": "What happens between successive hours?",
  "Hipotalamusul eliberează GnRH în impulsuri. Hipofiza răspunde prin episoade de secreție a LH, urmate de creșteri tranzitorii ale producției de testosteron în celulele Leydig. Aceste oscilații se suprapun variației zilnice. Curba netedă sintetizează tendința pe 24 de ore, iar o determinare sanguină surprinde o singură valoare din acest proces dinamic.": "The hypothalamus releases GnRH in pulses. The pituitary responds with episodes of LH secretion, followed by transient increases in Leydig-cell testosterone production. These oscillations are superimposed on daily variation. The smooth curve summarizes the 24-hour trend, while a blood measurement captures a single value from this dynamic process.",
  "Testosteron total, testosteron liber și SHBG": "Total testosterone, free testosterone and SHBG",
  "În sânge, cea mai mare parte a testosteronului circulă legată de globulina de legare a hormonilor sexuali (SHBG) și de albumină. O fracțiune mică se găsește în formă liberă. Testosteronul total însumează fracțiunile liberă și legată. O variație a concentrației SHBG poate modifica testosteronul total fără o schimbare proporțională a fracțiunii libere.": "In blood, most testosterone circulates bound to sex hormone-binding globulin (SHBG) and albumin. A small fraction is unbound. Total testosterone comprises the free and bound fractions. A change in SHBG concentration may alter total testosterone without a proportional change in the free fraction.",
  "Cum se interpretează variația individuală?": "How is individual variation interpreted?",
  "Amplitudinea diferenței dintre dimineață și seară tinde să se reducă odată cu vârsta. Somnul fragmentat și munca în schimburi pot modifica relația dintre ora de pe ceas și momentul maximului hormonal. În evaluarea clinică, două determinări matinale în zile diferite, în condiții comparabile, ajută la confirmarea unei valori scăzute. Interpretarea integrează simptomele și contextul clinic.": "The magnitude of the morning-to-evening difference tends to decrease with age. Fragmented sleep and shift work may alter the relationship between clock time and the timing of the hormonal peak. In clinical assessment, two morning measurements on different days under comparable conditions help confirm a low value. Interpretation incorporates symptoms and clinical context.",
  "Reglarea endocrină a funcției testiculare": "Endocrine regulation of testicular function",
  "Nephron · Hematoxilină–eozină · CC BY-SA 3.0 ↗": "Nephron · Haematoxylin and eosin · CC BY-SA 3.0 ↗",
  "Organizarea funcțională a testiculului": "Functional organization of the testis",
  "Celulele Leydig sunt situate în interstițiul dintre tubii seminiferi și sintetizează testosteron. În interiorul tubilor, celulele Sertoli susțin diferențierea celulelor germinale. Aceste două compartimente funcționează coordonat. LH acționează în principal asupra celulelor Leydig, iar FSH asupra celulelor Sertoli.": "Leydig cells are located in the interstitium between seminiferous tubules and synthesize testosterone. Within the tubules, Sertoli cells support germ-cell differentiation. These two compartments function in coordination. LH acts primarily on Leydig cells, and FSH on Sertoli cells.",
  "LH și producția intratesticulară de testosteron": "LH and intratesticular testosterone production",
  "Legarea LH de receptorul său stimulează transportul colesterolului în mitocondriile celulelor Leydig, etapă esențială pentru sinteza hormonilor steroizi. Testosteronul ajunge în circulație și acționează local. În testicul, concentrația sa este mult mai mare decât în sânge. Prin receptorii androgenici ai celulelor Sertoli, testosteronul susține progresia meiozei și maturarea celulelor germinale.": "Binding of LH to its receptor stimulates cholesterol transport into Leydig-cell mitochondria, an essential step in steroid hormone synthesis. Testosterone enters the circulation and acts locally. Its concentration within the testis is much higher than in blood. Through androgen receptors in Sertoli cells, testosterone supports meiotic progression and germ-cell maturation.",
  "FSH, celulele Sertoli și inhibina B": "FSH, Sertoli cells and inhibin B",
  "FSH stimulează în celulele Sertoli procesele metabolice și secreția de factori necesari dezvoltării celulelor germinale. Joncțiunile dintre celulele Sertoli formează bariera hematotesticulară, care delimitează un mediu specializat pentru desfășurarea meiozei. Inhibina B produsă de celulele Sertoli exercită feedback negativ selectiv asupra secreției hipofizare de FSH.": "FSH stimulates metabolic processes and secretion of factors essential for germ-cell development in Sertoli cells. Junctions between Sertoli cells form the blood–testis barrier, defining a specialized environment for meiosis. Inhibin B produced by Sertoli cells exerts selective negative feedback on pituitary FSH secretion.",
  "Spermatogoniile se multiplică prin mitoză. Spermatocitele primare parcurg cele două diviziuni meiotice, din care rezultă spermatide haploide. În cursul spermiogenezei, nucleul se condensează, se formează acrozomul și flagelul, iar excesul de citoplasmă este eliminat. După eliberarea în lumenul tubilor seminiferi, spermatozoizii dobândesc progresiv motilitate și competență funcțională în epididim.": "Spermatogonia multiply through mitosis. Primary spermatocytes undergo two meiotic divisions, yielding haploid spermatids. During spermiogenesis, the nucleus condenses, the acrosome and flagellum form, and excess cytoplasm is removed. After release into the seminiferous tubule lumen, spermatozoa gradually acquire motility and functional competence in the epididymis.",
  "Metaboliții testosteronului și feedbackul endocrin": "Testosterone metabolites and endocrine feedback",
  "În anumite țesuturi, 5α-reductaza transformă testosteronul în dihidrotestosteron (DHT), androgen cu acțiune importantă la nivelul prostatei și al organelor genitale externe. Aromataza transformă o parte din testosteron în estradiol. Testosteronul și estradiolul contribuie la feedbackul negativ asupra axei hipotalamo-hipofizare și la reglarea secreției de LH.": "In certain tissues, 5α-reductase converts testosterone to dihydrotestosterone (DHT), an androgen with important effects on the prostate and external genitalia. Aromatase converts some testosterone to estradiol. Testosterone and estradiol contribute to negative feedback on the hypothalamic–pituitary axis and regulation of LH secretion.",
  "Ritmul zilnic și fertilitatea masculină": "Daily rhythm and male fertility",
  "În condițiile unui program obișnuit de somn nocturn, testosteronul circulant crește în timpul somnului și atinge frecvent valori mai mari în apropierea trezirii. Secreția pulsatilă se suprapune ritmului zilnic. Spermatogeneza se desfășoară continuu, în cohorte celulare aflate în stadii diferite, pe parcursul mai multor săptămâni. Din ora maximului hormonal nu se poate deduce un interval de fertilitate masculină.": "With a regular nighttime sleep schedule, circulating testosterone rises during sleep and often reaches higher levels around waking. Pulsatile secretion is superimposed on the daily rhythm. Spermatogenesis occurs continuously in cohorts of cells at different stages over several weeks. The timing of the hormone peak cannot establish a male fertility window.",
  "De ce diferă testosteronul seric de funcția reproductivă?": "Why does serum testosterone differ from reproductive function?",
  "Testosteronul administrat din exterior poate crește concentrația serică și, prin feedback negativ, poate reduce secreția de LH și FSH. În consecință, concentrația intratesticulară de testosteron poate scădea, cu diminuarea producției de spermatozoizi. Evaluarea funcției reproductive corelează istoricul clinic, profilul hormonal și analiza spermei.": "Exogenous testosterone can increase serum concentration and, through negative feedback, reduce LH and FSH secretion. Consequently, intratesticular testosterone may decrease, reducing sperm production. Reproductive assessment integrates clinical history, the hormonal profile and semen analysis.",
  "Prolactina, tiroida și funcția reproductivă": "Prolactin, the thyroid and reproductive function",
  "Prolactina și funcția tiroidiană": "Prolactin and thyroid function",
  "Prolactina susține lactația. O creștere persistentă a prolactinei poate reduce stimularea pulsatilă prin GnRH, cu perturbarea ovulației sau reducerea secreției testiculare de testosteron. Disfuncțiile tiroidiene pot modifica ciclul menstrual, concentrațiile proteinelor care transportă hormonii sexuali și funcția reproductivă. Aceste influențe se interpretează în context clinic.": "Prolactin supports lactation. Persistently elevated prolactin may reduce pulsatile GnRH stimulation, disrupting ovulation or reducing testicular testosterone secretion. Thyroid dysfunction may alter the menstrual cycle, concentrations of sex hormone transport proteins and reproductive function. These effects are interpreted in clinical context.",
  "Controlul hormonal în protocoalele de FIV": "Hormonal control in IVF protocols",
  "Susținerea dezvoltării multifoliculare": "Supporting multifollicular development",
  "FSH administrat în cadrul stimulării menține pentru mai mult timp stimulul necesar creșterii mai multor foliculi din cohorta disponibilă. În funcție de protocol, preparatele pot furniza și activitate de tip LH. Ecografia permite evaluarea numărului și dimensiunilor foliculilor, iar dozările hormonale pot completa monitorizarea.": "FSH administered during stimulation sustains the stimulus needed for growth of multiple follicles in the available cohort. Depending on the protocol, preparations may also provide LH-like activity. Ultrasound allows assessment of follicle number and size, and hormone measurements may complement monitoring.",
  "Controlul vârfului prematur de LH": "Control of a premature LH surge",
  "Antagoniștii GnRH blochează rapid receptorii hipofizari pentru GnRH. În protocoalele cu agonist GnRH administrat continuu, o stimulare inițială este urmată de desensibilizarea hipofizei. Ambele strategii pot preveni apariția unui vârf prematur de LH înaintea recoltării ovocitelor.": "GnRH antagonists rapidly block pituitary GnRH receptors. In protocols using continuous GnRH agonist administration, initial stimulation is followed by pituitary desensitization. Both strategies can prevent a premature LH surge before oocyte retrieval.",
  "PDBe · PDB 7BR3 · Yan și colab., Nature Communications (2020)": "PDBe · PDB 7BR3 · Yan et al., Nature Communications (2020)",
  "Maturarea finală și susținerea fazei luteale": "Final maturation and luteal-phase support",
  "hCG activează direct receptorul LH/hCG. În protocoalele adecvate cu antagonist, o administrare punctuală de agonist GnRH poate induce eliberarea de LH și FSH din hipofiză. Aceste mecanisme diferite permit declanșarea maturării finale a ovocitelor. În ciclurile cu transfer proaspăt, progesteronul susține transformarea secretorie a endometrului și sincronizarea cu dezvoltarea embrionului.": "hCG directly activates the LH/hCG receptor. In suitable antagonist protocols, a single GnRH agonist administration may induce pituitary release of LH and FSH. These distinct mechanisms allow final oocyte maturation to be triggered. In fresh-transfer cycles, progesterone supports secretory transformation of the endometrium and synchronization with embryonic development.",
  "Somnul și secreția de testosteron": "Sleep and testosterone secretion",
  "Spermatogoniile și diviziunea mitotică": "Spermatogonia and mitotic division",
  "Meioza și reducerea numărului de cromozomi": "Meiosis and chromosome-number reduction",
  "Spermiogeneza și formarea acrozomului": "Spermiogenesis and acrosome formation",
  "Formarea flagelului și spermierea": "Flagellar formation and spermiation",
  "Maturarea în epididim": "Epididymal maturation",
  "Selecția foliculară și răspunsul la FSH": "Follicular selection and response to FSH",
  "Transfer embrionar — ilustrație de context": "Embryo transfer — contextual illustration",
  "Monitorizarea sarcinii — ilustrație de context": "Pregnancy monitoring — contextual illustration",
  "Calculator endocrin: profilurile hormonale, dezvoltarea foliculară și modificările endometrului pe parcursul ciclului ovarian": "Endocrine calculator: hormone profiles, follicular development and endometrial changes during the ovarian cycle",
  "Selectați ora de pe curba testosteronului": "Select a time on the testosterone curve",
  "Ilustrație anatomică a dezvoltării foliculare în ciclul natural": "Anatomical illustration of follicular development in the natural cycle",
  "Ilustrație anatomică a evaluării foliculilor antrali înainte de stimulare": "Anatomical illustration of antral follicle assessment before stimulation",
  "Ovocitul și celulele cumulusului oofor": "Oocyte and cumulus oophorus cells",
  "Variația testosteronului în 24 de ore în două grupe de vârstă": "24-hour testosterone variation in two age groups",
  "Celule Leydig în interstițiul testicular": "Leydig cells in the testicular interstitium",
  "Testicul uman, tubi seminiferi și interstițiu": "Human testis, seminiferous tubules and interstitium",
  "Mărește imaginea": "Enlarge image",
  "Cum se identifică foliculii la ecografie": "How are follicles identified on ultrasound?",
  "Mărește imaginea — Zigot": "Enlarge image — Zygote",
  "Mărește imaginea — Segmentare": "Enlarge image — Cleavage",
  "Mărește imaginea — Morulă": "Enlarge image — Morula",
  "Mărește imaginea — Blastocist": "Enlarge image — Blastocyst",
  "Zigot · În interiorul zigotului se disting doi pronuclei.": "Zygote · Two pronuclei can be distinguished within the zygote.",
  "Segmentare · În fiecare embrion se disting celulele numite blastomere.": "Cleavage · Individual cells called blastomeres can be distinguished within each embryo.",
  "Morulă · Prin compactare, limitele dintre celule devin mai greu de distins.": "Morula · During compaction, the boundaries between cells become more difficult to distinguish.",
  "Blastocist · Se observă o cavitate și un strat celular periferic, trofectodermul.": "Blastocyst · A cavity and a peripheral cell layer, the trophectoderm, can be seen.",
  "Ce se vede în rezultatul genetic?": "What does the genetic result show?",
  "Cum se compară probele de la șase embrioni?": "How are samples from six embryos compared?",
  "Cum este păstrat blastocistul?": "How is the blastocyst preserved?",
  "Ovocit uman matur în metafaza II": "Mature human oocyte at metaphase II",
  "ICSI: injecție intracitoplasmatică a spermatozoidului": "ICSI: intracytoplasmic sperm injection",
  "Dezvoltarea embrionară preimplantațională": "Preimplantation embryonic development",
  "În interiorul zigotului se disting doi pronuclei.": "Two pronuclei can be distinguished within the zygote.",
  "În fiecare embrion se disting celulele numite blastomere.": "Individual cells called blastomeres can be distinguished within each embryo.",
  "Zigot": "Zygote",
  "Segmentare": "Cleavage",
  "Morulă": "Morula",
  "Blastocist": "Blastocyst",
  "Prin compactare, limitele dintre celule devin mai greu de distins.": "During compaction, the boundaries between cells become more difficult to distinguish.",
  "Domeniu public": "Public domain",
  "· Domeniu public": "· Public domain",
  "Se observă o cavitate și un strat celular periferic, trofectodermul.": "A cavity and a peripheral cell layer, the trophectoderm, can be seen.",
  "Micrografiile provin din observații diferite și ilustrează stadii succesive ale dezvoltării umane. Imaginile sunt prezentate la scări diferite.": "The micrographs come from different observations and illustrate successive stages of human development. The images are shown at different scales.",
  "Închide ×": "Close ×",
  "Caută module": "Search modules",
  "Navigare principală": "Main navigation",
  "NALIA EM – Acasă": "NALIA EM – Home",
  "Caută module / Search modules": "Search modules",
  "Limbă / Language": "Language",
  "Question / Întrebare": "Question",
  "Referințe / References:": "References:",
  "Foliculogeneză, AMH și inhibină B": "Folliculogenesis, AMH and inhibin B",
  "Relația dintre FSH și creșterea foliculară după stimulare": "Relationship between FSH and follicular growth after stimulation",
  "Diagrama urmărește dezvoltarea foliculară și perioadele în care celulele granuloasei secretă AMH și inhibină B. Succesiunea completă se desfășoară pe parcursul mai multor luni. Într-un ciclu ovulator natural, de regulă un singur folicul ajunge la ovulație.": "The diagram traces follicular development and the periods during which granulosa cells secrete AMH and inhibin B. The complete sequence takes place over several months. In a natural ovulatory cycle, typically only one follicle reaches ovulation.",
  "În panoul A, grupurile cu niveluri serice mai mari de FSH au avut, în medie, foliculi mai mari după cinci zile de stimulare. Panourile B și C arată variabilitatea răspunsului la FSH recombinant. Punctele reprezintă observații din studiu, iar distribuțiile se suprapun.": "In panel A, groups with higher serum FSH levels had, on average, larger follicles after five days of stimulation. Panels B and C illustrate variability in the response to recombinant FSH. The points represent study observations, and the distributions overlap.",
  "Ritmul circadian masculin": "Male circadian rhythm",
  "Laboratorul de cercetare": "Research Laboratory",
  "Ovar uman, detaliu folicular": "Human ovary, follicular detail",
  "Jpogi · Domeniu public ↗": "Jpogi · Public domain ↗",
  "Succesiune educațională a unui parcurs FIV, cu imagini ilustrative. Evaluarea genetică preimplantațională, crioconservarea și momentul transferului depind de indicație și protocol.": "Educational sequence of an IVF pathway, with illustrative images. Preimplantation genetic testing, cryopreservation and transfer timing depend on the indication and protocol.",
  "Micrografia în colorație hematoxilină–eozină evidențiază glandele endometriale cu lumen neregulat, delimitate de epiteliu și înconjurate de stromă. Sub acțiunea progesteronului, glandele intră în activitate secretorie, iar endometrul se pregătește pentru o posibilă implantare.": "The haematoxylin and eosin-stained micrograph shows endometrial glands with irregular lumina, lined by epithelium and surrounded by stroma. Under the influence of progesterone, the glands become secretory and the endometrium prepares for possible implantation.",
  "Panourile A și B prezintă două paciente din același studiu. Curba albastră indică progesteronul, citit pe axa din stânga, iar curba roșie indică estradiolul, citit pe axa din dreapta. Comparați evoluția fiecărui hormon în timp. Axele folosesc unități și scări diferite.": "Panels A and B show two patients from the same study. The blue curve represents progesterone, read on the left axis, and the red curve represents estradiol, read on the right axis. Compare each hormone's trajectory over time. The axes use different units and scales.",
  "În partea superioară a secțiunii ovariene se observă peretele galben, pliat, al unui corp galben matur din faza luteală. Dacă are loc implantarea, gonadotropina corionică umană (hCG) secretată de sincitiotrofoblast menține activitatea corpului galben până când placenta preia treptat sinteza progesteronului.": "The upper portion of the ovarian section shows the folded yellow wall of a mature corpus luteum in the luteal phase. If implantation occurs, human chorionic gonadotropin (hCG) secreted by the syncytiotrophoblast maintains corpus luteum activity until the placenta gradually takes over progesterone synthesis.",
  "Celulele granuloasei care înconjoară ovocitul formează cumulusul oofor și participă la maturarea ovocitului.": "Granulosa cells surrounding the oocyte form the cumulus oophorus and participate in oocyte maturation.",
  "Curbele modelate compară bărbații sub 45 de ani cu cei de 45 de ani și peste. În ambele grupuri, nivelul testosteronului este mai ridicat dimineața. Diferența dintre maxim și minim este mai mică la grupa de vârstă mai înaintată.": "The modelled curves compare men younger than 45 years with men aged 45 years and older. Testosterone levels are higher in the morning in both groups. The difference between the maximum and minimum is smaller in the older group.",
  "Celulele Leydig, grupate în centrul micrografiei, sintetizează testosteron sub acțiunea LH. În dreapta sus se distinge un vas de sânge cu eritrocite.": "Leydig cells, clustered in the centre of the micrograph, synthesize testosterone under the influence of LH. A blood vessel containing erythrocytes is visible at the upper right.",
  "În centrul imaginii se observă ovocitul, înconjurat de zona pelucidă și de celule foliculare.": "The oocyte is visible in the centre of the image, surrounded by the zona pellucida and follicular cells.",
  "În tubii seminiferi are loc spermatogeneza. Săgețile indică localizarea celulelor Leydig între tubi.": "Spermatogenesis takes place within the seminiferous tubules. Arrows indicate the location of Leydig cells between the tubules.",
  "Structura cristalină arată cum se leagă un antagonist, elagolixul, de receptorul uman pentru GnRH. Molecula din centru ocupă un situs de legare al receptorului. În stimularea ovariană, antagoniști precum cetrorelixul și ganirelixul reduc rapid eliberarea hipofizară de LH.": "The crystal structure shows how an antagonist, elagolix, binds to the human GnRH receptor. The molecule in the centre occupies a receptor-binding site. During ovarian stimulation, antagonists such as cetrorelix and ganirelix rapidly reduce pituitary LH release.",
  "În stânga jos, la ora 7, primul globul polar este încă legat de ovocit prin resturile fusului de diviziune. Micrografia în lumină polarizată surprinde telofaza I, înainte de metafaza II. După recoltare, progesteronul susține transformarea secretorie a endometrului în ciclurile cu transfer proaspăt.": "At the lower left, at the seven o'clock position, the first polar body is still connected to the oocyte by remnants of the division spindle. The polarized-light micrograph depicts telophase I, before metaphase II. After retrieval, progesterone supports secretory endometrial transformation in fresh-transfer cycles.",
  "Urmăriți același rând de la stânga la dreapta. În prima coloană se vede ecografia. În ultima, zona albă marchează foliculul identificat de evaluatori. Coloanele intermediare compară metode automate de delimitare. Fiecare rând arată un alt exemplu.": "Follow the same row from left to right. The first column shows the ultrasound image. In the last column, the white region marks the follicle identified by the reviewers. Intermediate columns compare automated segmentation methods. Each row shows a different example.",
  "În stânga, o pipetă menține ovocitul în poziție. Din dreapta intră micropipeta care conține spermatozoidul. Observați cum membrana ovocitului se curbează în jurul vârfului pipetei.": "On the left, a pipette holds the oocyte in position. The micropipette containing the spermatozoon enters from the right. Observe how the oocyte membrane curves around the pipette tip.",
  "Imaginile surprind același embrion uman la momente succesive. Citirea se face pe rânduri, de la stânga la dreapta. Urmăriți diviziunile celulare, compactarea și formarea cavității blastocistului. Orele aparțin acestei înregistrări.": "The images capture the same human embryo at successive time points. Read each row from left to right. Follow cell divisions, compaction and blastocyst cavity formation. The times refer to this recording.",
  "A și B arată embrionul în ziua 3 și apoi blastocistul. În C, săgeata indică o deschidere în învelișul protector. În D și E, urmăriți micropipeta din dreapta. În F, grupul mic de celule din dreapta este proba separată pentru analiză. Linia neagră măsoară 50 µm.": "A and B show the embryo on day 3 and then the blastocyst. In C, the arrow indicates an opening in the protective covering. In D and E, follow the micropipette on the right. In F, the small group of cells on the right is the sample separated for analysis. The black scale bar represents 50 µm.",
  "În acest caz de citrulinemie de tip 1, graficele de sus arată numărul de copii ale regiunilor cromozomiale. Curbele colorate de jos arată secvențele ADN la două poziții din gena ASS1. Săgețile roșii semnalează că una dintre copiile genetice a lipsit din citire. Au fost necesare verificări suplimentare.": "In this case of type I citrullinaemia, the upper graphs show copy numbers of chromosomal regions. The coloured traces below show DNA sequences at two positions in the ASS1 gene. Red arrows indicate that one genetic copy was not detected in the readout. Additional checks were required.",
  "Fiecare grafic corespunde unei probe. Pe orizontală sunt grupați cromozomii, iar pe verticală se estimează numărul de copii. Autorii au raportat patru rezultate euploide și două cu semnal de mozaicism. Aceste proporții descriu un singur caz.": "Each graph corresponds to one sample. Chromosomes are grouped along the horizontal axis, and estimated copy number is plotted vertically. The authors reported four euploid results and two with signals of mosaicism. These proportions describe a single case.",
  "Schema urmărește pregătirea blastocistului în soluțiile de echilibrare (ES) și vitrificare (VS), urmată de răcirea rapidă și păstrarea în azot lichid. Duratele din imagine aparțin protocolului ilustrat.": "The diagram follows blastocyst preparation in equilibration (ES) and vitrification (VS) solutions, followed by rapid cooling and storage in liquid nitrogen. The durations shown refer to the illustrated protocol.",
  "Foliculul ovarian uman": "Human ovarian follicle",
  "Monitorizarea mai multor foliculi": "Monitoring multiple follicles",
  "Ovocitul și celulele cumulusului": "Oocyte and cumulus cells",
  "Ovocit uman în metafaza II": "Human oocyte in metaphase II",
  "Foliculul preovulator": "Preovulatory follicle",
  "Recoltarea ovocitelor în FIV": "Oocyte retrieval in IVF",
  "Formarea corpului galben": "Corpus luteum formation",
  "Efectul progesteronului asupra endometrului": "Effect of progesterone on the endometrium",
  "În centrul micrografiei se distinge ovocitul, înconjurat de zona pelucidă și de celulele cumulusului. Sub influența FSH, celulele granuloasei susțin dezvoltarea foliculară și produc estradiol. Într-un ciclu natural, de regulă un folicul devine dominant.": "The oocyte is visible at the centre of the micrograph, surrounded by the zona pellucida and cumulus cells. Under the influence of FSH, granulosa cells support follicular development and produce estradiol. In a natural cycle, one follicle usually becomes dominant.",
  "Contururile colorate delimitează foliculii în trei planuri ecografice. Reconstrucția din dreapta jos arată volumul fiecăruia. În timpul stimulării, medicul urmărește creșterea întregii cohorte. Culorile identifică foliculii și nu indică maturitatea ovocitelor.": "Coloured outlines delineate follicles in three ultrasound planes. The reconstruction at the lower right shows the volume of each follicle. During stimulation, the clinician monitors growth of the whole cohort. The colours identify follicles and do not indicate oocyte maturity.",
  "Celulele din jurul ovocitului formează cumulusul oofor. Înainte de ovulație, semnalul inițiat de LH în celulele foliculare favorizează expansiunea cumulusului și reluarea meiozei. Imaginea prezintă structura implicată în acest proces.": "Cells surrounding the oocyte form the cumulus oophorus. Before ovulation, the LH-initiated signal in follicular cells promotes cumulus expansion and resumption of meiosis. The image shows the structure involved in this process.",
  "La ora 12, între ovocit și zona pelucidă, se observă primul globul polar. Imediat dedesubt se distinge fusul meiotic în lumină polarizată. Acesta este stadiul de maturitate nucleară urmărit după declanșarea maturării finale.": "At the twelve o'clock position, the first polar body can be seen between the oocyte and the zona pellucida. Immediately below, the meiotic spindle is visible under polarized light. This is the stage of nuclear maturity sought after triggering final maturation.",
  "În această ecografie Doppler, zona întunecată corespunde cavității foliculare pline cu lichid. Foliculul măsoară 20 × 24 mm. La polul inferior se distinge cumulusul oofor. Imaginea surprinde etapa anterioară rupturii foliculare, prin care se eliberează complexul ovocit–cumulus.": "In this Doppler ultrasound image, the dark area corresponds to the fluid-filled follicular cavity. The follicle measures 20 × 24 mm. The cumulus oophorus is visible at the lower pole. The image captures the stage preceding follicular rupture, which releases the oocyte–cumulus complex.",
  "În partea superioară a figurii sunt ilustrate sonda ecografică și aspirația lichidului folicular. Embriologul caută complexul ovocit–cumulus în lichidul recoltat. Partea inferioară prezintă prelucrarea probelor în studiul citat, o etapă de cercetare distinctă de procedura clinică.": "The upper part of the figure illustrates the ultrasound probe and aspiration of follicular fluid. The embryologist searches the retrieved fluid for the oocyte–cumulus complex. The lower part shows sample processing in the cited study, a research step distinct from the clinical procedure.",
  "În secțiunea anatomică, reperul 9 indică un folicul aproape matur, iar 9′ un folicul după ovulație. Reperul 10 identifică peretele pliat al corpului galben. Acesta se formează prin luteinizarea celulelor granuloasei și ale tecii interne și secretă progesteron.": "In the anatomical section, label 9 indicates an almost mature follicle and 9′ a follicle after ovulation. Label 10 identifies the folded wall of the corpus luteum. It forms through luteinization of granulosa and theca interna cells and secretes progesterone.",
  "Micrografia arată glandele sinuoase ale endometrului secretor, în colorație hematoxilină–eozină. După stimulare ovariană și recoltare, progesteronul administrat pentru susținerea fazei luteale favorizează această transformare a mucoasei uterine pregătite anterior de estradiol.": "The haematoxylin and eosin-stained micrograph shows the tortuous glands of the secretory endometrium. Following ovarian stimulation and retrieval, progesterone administered for luteal support promotes this transformation of the uterine mucosa previously primed by estradiol.",
  "Vandekerckhove și colab. (2014) · Fig. 1 · CC BY": "Vandekerckhove et al. (2014) · Fig. 1 · CC BY",
  "Wyse și colab. (2023) · Fig. 1 · CC BY 4.0": "Wyse et al. (2023) · Fig. 1 · CC BY 4.0",
  "Gray, Anatomy of the Human Body (1918) · Fig. 1163 · Domeniu public": "Gray, Anatomy of the Human Body (1918) · Fig. 1163 · Public domain"
};
  const originalText = new WeakMap(), originalAttributes = new WeakMap();
  const skip = 'script,style,noscript,textarea,input,[contenteditable],[data-nalia-no-translate],[data-ro],[data-en],#rnLanguages,#study,#family,#risk,#intergen';
  const locale = () => document.documentElement.lang === 'en';
  function translate(source) {
    const key = source.trim();
    const match = key.match(/^(\d+\s*\/\s*\d+\s*—\s*)(.+)$/);
    if (match) {
      const term = reviewed[match[2]] || window.NaliaLocale?.lookup(match[2], 'en');
      if (term && term !== match[2]) return source.replace(key, () => match[1] + term);
    }
    const normalized=key.replace(/\s+/g,' ');
    const value = reviewed[key] || reviewed[normalized] || window.NaliaLocale?.lookup(key,'en');
    return value && value !== key ? source.replace(key, () => value) : source;
  }
  function apply() {
    const english = locale();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node = walker.currentNode, parent = node.parentElement;
      if (!parent || parent.closest(skip)) continue;
      const current = node.nodeValue;
      if (!current.trim()) continue;
      let state = originalText.get(node);
      if (state && current !== state.last) state = null;
      if (!english && !state) continue;
      const source = state?.source ?? current;
      const next = english ? translate(source) : source;
      if (next !== current) node.nodeValue = next;
      if (english && next !== source) originalText.set(node, {source,last:next});
      else originalText.delete(node);
    }
    for (const element of document.querySelectorAll('[alt],[aria-label],[title],[placeholder],[aria-valuetext]')) {
      if(element.closest(skip.replace(',input',''))) continue;
      const entries = originalAttributes.get(element) || {};
      for (const name of ['alt','aria-label','title','placeholder','aria-valuetext']) {
        if (!element.hasAttribute(name) || (name==='alt' && element.hasAttribute('data-alt-ro'))) continue;
        const current = element.getAttribute(name);
        let state = entries[name];
        if(state && current !== state.last) state = null;
        if(!english && !state) continue;
        const source = state?.source ?? current;
        const next = english ? translate(source) : source;
        if(next !== current) element.setAttribute(name,next);
        if(english && next !== source) entries[name] = {source,last:next};
        else delete entries[name];
      }
      if(Object.keys(entries).length) originalAttributes.set(element,entries);
      else originalAttributes.delete(element);
    }
  }
  let pending = false;
  function schedule() {
    if(pending) return;
    pending = true;
    requestAnimationFrame(() => { pending=false; apply(); });
  }
  const observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['lang','alt','aria-label','title','placeholder','aria-valuetext']});
  window.addEventListener('nalia:localechange',schedule);
  schedule();
})();

/* Unified NALIA academic typography across category directories and module pages. */
(()=>{function apply(){if(document.getElementById('nalia-academic-typography-v1'))return;const style=document.createElement('style');style.id='nalia-academic-typography-v1';style.textContent=`
body, main, section, article, p, label, input, select, textarea, button, table, td, th, figcaption, summary {font-family:"Times New Roman",Times,serif!important;}
main, section, article, p, label, input, select, textarea, button {font-size:14px!important;font-weight:400!important;}
table,td,th,figcaption {font-size:13px!important;}
h1,h2,h3,h4,h5,h6,summary {font-family:Georgia,serif!important;font-weight:700!important;color:#654638!important;}
h2{font-size:23px!important}h3,h4,h5,h6,summary{font-size:17px!important}
#nalia-home-category-panel h2{font:700 23px/1.3 Georgia,serif!important;color:#654638!important}
#nalia-home-category-panel .nalia-page-title{font:700 16px/1.3 Georgia,serif!important;color:#654638!important}
#nalia-home-category-panel .nalia-page-description{font:400 13px/1.55 "Times New Roman",Times,serif!important}
#nalia-home-cover .nalia-category-cards .nalia-card-label{font:400 15px/1.3 "Times New Roman",Times,serif!important}
`;document.head.append(style)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply()})();

/* About NALIA EM: dedicated bilingual modal copy. */
(()=>{const ro="Platformă biomedicală integrativă, proiectată în scopul aprofundării cercetării interdisciplinare la confluența neuroștiințelor, medicinei reproductive, geneticii, bioinformaticii și farmacologiei computaționale. Arhitectura sa funcțională reunește instrumente de explorare neurobiologică și moleculară, atlase biomedicale, laboratoare virtuale, modelare biologică și probabilistică, analize biostatistice, genomice și transcriptomice, predicție farmacologică și metodologii de investigare, vizualizare și interpretare multidimensională a datelor științifice.",en="An integrative biomedical platform designed to advance interdisciplinary research at the confluence of neuroscience, reproductive medicine, genetics, bioinformatics, and computational pharmacology. Its functional architecture encompasses tools for neurobiological and molecular exploration, biomedical atlases, virtual laboratories, biological and probabilistic modelling, biostatistical, genomic, and transcriptomic analyses, predictive pharmacology, and methodologies for the multidimensional investigation, visualisation, and interpretation of scientific data.";
function apply(){const box=document.querySelector('#nalia-dialog-options .nalia-about-copy');if(!box)return;const p=box.querySelector('p');if(!p)return;const value=document.documentElement.lang==='ro'?ro:en;if(p.dataset.ro!==ro)p.dataset.ro=ro;if(p.dataset.en!==en)p.dataset.en=en;if(p.textContent!==value)p.textContent=value;const version=box.querySelector('.nalia-about-version');if(version&&version.textContent!=='NALIA EM')version.textContent='NALIA EM';}
const observer=new MutationObserver(apply);observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['lang']});window.addEventListener('nalia:localechange',apply);apply();})();

/* Preserve original Romanian figures and select English derivatives when EN is active. */
(()=>{const update=()=>{const img=document.querySelector('.nalia-endo-cover img');if(!img)return;const en=document.documentElement.lang==='en';const next=en?'assets/calculator-endocrin-ciclu-ovarian-en.png?v=20261230':'assets/calculator-endocrin-ciclu-ovarian.webp?v=b6a7cb39';if(img.getAttribute('src')!==next)img.setAttribute('src',next);img.alt=en?'Endocrine calculator: hormone profiles, follicular development and changes in the endometrium during the ovarian cycle':'Calculator endocrin: profilurile hormonale, dezvoltarea foliculară și modificările endometrului pe parcursul ciclului ovarian';};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});window.addEventListener('nalia:localechange',update);})();
