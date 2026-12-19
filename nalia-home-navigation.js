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
      body.nalia-home-nav-enhanced #nav #tab-home{display:none!important}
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
      legal.textContent = 'Integritate și conformitate / Integrity and compliance';
      footer.append(legal);
      document.body.append(footer);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();

/* Shared language runtime, same-origin and compatible with self-only script CSP. */
(()=>{const current=document.currentScript;if(!current||window.NaliaLocale)return;const s=document.createElement('script');s.src=new URL('nalia-locale-sync.js',current.src).href;document.head.append(s)})();

/* Homepage workspace: four persistent categories and a contextual page directory.
   Deliberately guarded so standalone modules and research collection are untouched. */
(() => {
  'use strict';
  function init() {
    const root = document.getElementById('nalia-home-cover');
    const cards = root?.querySelector('.nalia-category-cards');
    if (!cards || root.querySelector('#nalia-category-panel')) return;
    const groups = {
      research: [
        ['nalia-research-studio.html','Laboratorul de cercetare','Research laboratory','Reunește instrumentele de cercetare și prezentarea evaluării independente.','Brings together research instruments and independent evaluation.'],
        ['nalia-amg-demo.html','AMG – Raționament clinic și embriologic','AMG – Clinical and embryological reasoning','Parcurs demonstrativ pentru reproducerea asistată, monitorizarea endocrină și dezvoltarea embrionară.','Demonstration of assisted reproduction, endocrine monitoring and embryonic development.'],
        ['nalia-amf-demo.html','AMF – Raționament farmacologic','AMF – Pharmacological reasoning','Explorează farmacoterapia antiparkinsoniană și conexiunile neuroendocrine cu FIV.','Explores Parkinson pharmacotherapy and neuroendocrine connections with IVF.'],
        ['nalia-aml-demo.html','AML – Raționament biologic și analitic','AML – Biological and analytical reasoning','Explorează etapa preanalitică și investigațiile de laborator în medicina reproductivă.','Explores preanalytical procedures and reproductive laboratory investigations.'],
        ['nalia-bfkt-demo.html','BFKT – Raționament clinico-funcțional','BFKT – Clinical and functional reasoning','Explorează manifestările neuromotorii și legăturile interdisciplinare Parkinson–FIV.','Explores neuromotor manifestations and interdisciplinary Parkinson–IVF connections.'],
        ['nalia-research-studio.html#expertiza-title','Evaluare independentă de specialitate','Independent specialist evaluation','Prezintă cadrul metodologic pentru evaluarea instrumentelor de cercetare.','Introduces the methodological framework for independent review of research instruments.']
      ],
      learn: [
        ['ivf','FIV și PGT','IVF and PGT','Prezintă etapele fertilizării in vitro, ICSI și testarea genetică preimplantațională.','Explains IVF stages, ICSI and preimplantation genetic testing.'],
        ['fertage','Fertilitate și vârstă','Fertility and age','Explică relația dintre vârstă, rezerva ovariană și fertilitate.','Explains age, ovarian reserve and fertility.'],
        ['neurodev','Neurodezvoltare și neurodegenerare','Neurodevelopment and neurodegeneration','Explorează dezvoltarea sistemului nervos și mecanismele degenerării neuronale.','Explores nervous system development and neuronal degeneration.'],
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
        ['guide','Navigator științific','Scientific navigator','Orientează utilizatorul către module și resurse în funcție de tema explorată.','Guides users to modules and resources by topic.'],
        ['nalia-family-pilot.html?v=20261213-v14','Calculator integrativ FIV–Parkinson','Integrated IVF–Parkinson calculator','Simulează scenarii de transmitere genetică și probabilități în scop educațional.','Simulates genetic inheritance and probabilities for educational purposes.']
      ],
      analysis: [
        ['nalia-family-pilot.html?v=20261213-v14','Calculator integrativ FIV–Parkinson','Integrated IVF–Parkinson calculator','Modelează scenarii genetice, genealogice și probabilistice în contextul FIV.','Models genetic, pedigree and probability scenarios in the IVF context.'],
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
    const style = document.createElement('style');
    style.id = 'nalia-contextual-workspace-style';
    style.textContent = `
      body.rn-home #nalia-home-cover .nalia-quick{display:none!important}
      body.rn-home #nalia-home-cover .nalia-home-composition{justify-content:flex-start;padding-top:clamp(22px,3.8vh,44px);padding-bottom:40px}
      body.rn-home #nalia-home-cover .nalia-home-composition .nalia-wordmark{width:min(43vw,500px);margin-bottom:10px;mix-blend-mode:darken!important}
      body.rn-home #nalia-home-cover .nalia-home-title{width:min(740px,94%);max-width:740px;font-size:clamp(15px,1.24vw,18px);line-height:1.48;text-wrap:pretty}
      #nalia-home-cover .nalia-workspace{display:grid;grid-template-columns:minmax(245px,300px) minmax(0,1fr);align-items:start;gap:clamp(18px,3vw,42px);width:min(94%,1220px);margin:clamp(24px,4vh,42px) auto 0;text-align:left}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;width:100%;max-width:none;margin:0;padding:0}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{display:grid;grid-template-columns:88px minmax(0,1fr) 22px;gap:12px;align-items:center;justify-items:start;min-height:84px;padding:10px 12px;border-radius:12px;transition:background .22s ease,border-color .22s ease,box-shadow .22s ease,transform .22s ease;text-align:left}
      body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:88px;aspect-ratio:245/145;mask-image:none;border-radius:6px}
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
      #nalia-category-panel{grid-column:2;grid-row:1}
      @keyframes nalia-neuro-enter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
      @media(max-width:600px){#nalia-home-cover .nalia-neuro-preview,#nalia-category-panel{grid-column:1;grid-row:2}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-stage{height:clamp(190px,53vw,285px)}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-caption{padding:12px 14px;gap:6px 12px}#nalia-home-cover .nalia-neuro-preview .nalia-neuro-control{gap:7px}}
      @media(prefers-reduced-motion:reduce){#nalia-home-cover .nalia-neuro-preview,#nalia-home-cover .nalia-neuro-preview figure,#nalia-home-cover .nalia-neuro-preview figure img{animation:none!important;transition:none!important;transform:none!important}}
      #nalia-category-panel{min-width:0;background:#fffaf6f7;border:1px solid #d5beb1;border-radius:18px;padding:clamp(20px,3vw,32px);box-shadow:0 14px 44px #482a3426;opacity:0;transform:translateY(7px);transition:opacity .22s ease,transform .22s ease}
      #nalia-category-panel[hidden]{display:none!important}
      #nalia-category-panel.is-open{opacity:1;transform:translateY(0)}
      #nalia-category-panel .nalia-panel-top{display:flex;align-items:center;justify-content:space-between;gap:14px;border-bottom:1px solid #dfcdc1;padding-bottom:13px;margin-bottom:16px}
      #nalia-category-panel h2{font:400 clamp(24px,2.7vw,34px)/1.2 Georgia,serif;color:#552934;margin:0;letter-spacing:-.02em}
      #nalia-category-panel .nalia-panel-close{background:transparent!important;border:0;border-radius:8px;display:grid;place-items:center;flex:none;width:42px;height:42px;padding:0;font:400 28px/1 Georgia,serif;color:#79505b}
      #nalia-category-panel .nalia-panel-close:hover{background:#f1e2e4!important}
      #nalia-category-panel .nalia-panel-pages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
      #nalia-category-panel .nalia-page-entry{position:relative;display:flex;flex-direction:column;justify-content:flex-start;gap:5px;text-align:left;width:100%;min-height:100px;padding:13px 30px 13px 14px;background:#fffdf9!important;border:1px solid #e2d0c4;border-radius:10px;color:#593640;font:inherit;text-decoration:none;transition:background .2s ease,border-color .2s ease;box-sizing:border-box}
      #nalia-category-panel .nalia-page-entry:hover,#nalia-category-panel .nalia-page-entry:focus-visible{background:#f9edeb!important;border-color:#b59261}
      #nalia-category-panel .nalia-page-entry::after{content:"›";position:absolute;right:12px;top:14px;color:#9b773f;font:24px/1 Georgia,serif}
      #nalia-category-panel .nalia-page-title{font:400 17px/1.25 Georgia,serif;color:#552934}
      #nalia-category-panel .nalia-page-description{font:400 13px/1.52 system-ui,sans-serif;color:#654953}
      @media(max-width:850px){#nalia-home-cover .nalia-workspace{grid-template-columns:minmax(205px,245px) minmax(0,1fr);gap:16px;width:96%}body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{grid-template-columns:62px minmax(0,1fr) 20px;gap:9px;padding:10px;min-height:76px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:62px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-label{font-size:16px}#nalia-category-panel .nalia-panel-pages{grid-template-columns:1fr}}
      @media(max-width:600px){body.rn-home #nalia-home-cover .nalia-home-composition .nalia-wordmark{width:min(85vw,375px)}#nalia-home-cover .nalia-workspace{grid-template-columns:1fr;gap:18px;width:100%}body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button{grid-template-columns:85px minmax(0,1fr) 24px;min-height:70px}body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-art{width:85px}#nalia-category-panel{padding:18px}#nalia-category-panel .nalia-page-entry{min-height:0}}
      @media(prefers-reduced-motion:reduce){#nalia-category-panel,#nalia-category-panel .nalia-page-entry,body.rn-home #nalia-home-cover .nalia-workspace .nalia-category-cards button,body.rn-home #nalia-home-cover .nalia-workspace .nalia-card-arrow{transition:none!important}}
    `;
    document.head.append(style);
    root.querySelector('.nalia-quick')?.remove();
    const introduction = root.querySelector('.nalia-home-title');
    if (introduction) {
      introduction.dataset.ro = 'Platformă biomedicală integrativă dedicată cercetării și formării academice în neuroștiințe, medicină reproductivă și genetică. Reunește resurse științifice, module interactive, chestionare de cercetare, modelare probabilistică, analize biostatistice și genomice, farmacologie predictivă și raportare științifică.';
      introduction.dataset.en = 'An integrative biomedical platform dedicated to research and academic education in neuroscience, reproductive medicine and genetics. It brings together scientific resources, interactive modules, research questionnaires, probabilistic modeling, biostatistical and genomic analyses, predictive pharmacology and scientific reporting.';
      introduction.textContent = document.documentElement.lang === 'ro' ? introduction.dataset.ro : introduction.dataset.en;
    }
    const workspace = document.createElement('div');
    workspace.className = 'nalia-workspace';
    cards.before(workspace);
    workspace.append(cards);
    cards.setAttribute('role','group');
    const panel = document.createElement('div');
    panel.id = 'nalia-category-panel';
    panel.hidden = true;
    panel.setAttribute('role','region');
    panel.setAttribute('aria-labelledby','nalia-panel-title');
    panel.innerHTML = '<div class="nalia-panel-top"><h2 id="nalia-panel-title" tabindex="-1"></h2><button class="nalia-panel-close" type="button" aria-label="Închide">×</button></div><div class="nalia-panel-pages"></div>';

    // Existing, locally hosted academic plates from the neurodevelopment atlas.
    // These are independent illustrative views across the lifespan, not a causal model.
    const scenes = [
      ['neurodevelopment/neural-induction.png','Inducția neurală embrionară','Embryonic neural induction','Placa neurală și organizarea primordială a sistemului nervos central.','Neural plate and the initial organization of the central nervous system.'],
      ['neuro-atlas-ro/atlas-2.jpg','Formarea veziculelor cerebrale','Formation of brain vesicles','Tubul neural se diferențiază în regiunile din care se formează encefalul.','The neural tube differentiates into the regions that form the brain.','OpenStax · Anatomy and Physiology · CC BY 4.0','https://commons.wikimedia.org/wiki/File:1302_Brain_Vesicle_DevN.jpg'],
      ['neuro-atlas-ro/ref-09-irm-fetal.webp','Dezvoltarea cerebrală intrauterină','Intrauterine brain development','Imagini IRM fetale în plan axial, sagital și coronal.','Fetal MRI in axial, sagittal and coronal planes.','Wang et al. (2022) · CC BY 4.0','https://doi.org/10.3389/fnins.2022.1027084'],
      ['neurodevelopment/neuron-maturation.png','Diferențiere și maturare neuronală','Neuronal differentiation and maturation','Organizarea corpului neuronal, a axonilor și a arborizațiilor dendritice.','Organization of neuronal bodies, axons and dendritic arbors.'],
      ['neurodevelopment/synaptic-network.png','Organizarea circuitelor neuronale','Organization of neural circuits','Conexiuni sinaptice și integrarea progresivă a semnalelor neuronale.','Synaptic connections and progressive integration of neuronal signaling.'],
      ['neuro-atlas-ro/ref-03.png','Maturizarea creierului uman','Human brain maturation','De la perioada neonatală până în copilărie, imaginile IRM evidențiază schimbările de organizare cerebrală.','MRI from the neonatal period through childhood illustrates changes in brain organization.','NIH · Pediatric MRI · Public domain','https://commons.wikimedia.org/wiki/File:Human_brain_development_1wk-3mo-1yr-2yr-10yr-T1W-MRI.PNG'],
      ['neurodevelopment/nigrostriatal-comparison.png','Neurodegenerarea nigrostriatală','Nigrostriatal neurodegeneration','Comparație ilustrativă între circuitele normale și modificările asociate bolii Parkinson; nu reprezintă o evoluție inevitabilă.','Illustrative comparison of normal circuits and Parkinson-associated changes; not an inevitable progression.']
    ];
    const preview = document.createElement('section');
    preview.className='nalia-neuro-preview';
    preview.setAttribute('aria-label','Neurodezvoltare și neurodegenerare');
    preview.innerHTML='<div class="nalia-neuro-stage"></div><div class="nalia-neuro-caption"><div><h2 class="nalia-neuro-title"></h2><p class="nalia-neuro-desc"></p><a class="nalia-neuro-source" target="_blank" rel="noopener noreferrer"></a></div><div class="nalia-neuro-control"><div class="nalia-neuro-dots" aria-hidden="true"></div><button type="button" class="nalia-neuro-pause" aria-label="Pauză">Ⅱ</button></div></div>';
    workspace.append(preview);
    const stage = preview.querySelector('.nalia-neuro-stage'), previewTitle=preview.querySelector('.nalia-neuro-title'), previewDesc=preview.querySelector('.nalia-neuro-desc'), credit=preview.querySelector('.nalia-neuro-source'), pause=preview.querySelector('.nalia-neuro-pause'), dots=preview.querySelector('.nalia-neuro-dots');
    const figures=scenes.map(([asset,r,e],i)=>{
      const figure=document.createElement('figure'), img=document.createElement('img'), dot=document.createElement('span');
      img.src='assets/'+asset;img.alt=r;img.decoding='async';if(i>0)img.loading='lazy';
      figure.append(img);stage.append(figure);dot.className='nalia-neuro-dot';dots.append(dot);
      return figure;
    });
    let sceneIndex=0,sceneTimer=null,userPaused=false;
    const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
    function updatePreview(){
      const romanian=document.documentElement.lang==='ro';
      preview.setAttribute('aria-label',romanian?'Neurodezvoltare și neurodegenerare':'Neurodevelopment and neurodegeneration');
      previewTitle.textContent=scenes[sceneIndex][romanian?1:2];
      previewDesc.textContent=scenes[sceneIndex][romanian?3:4];
      credit.textContent=scenes[sceneIndex][5]||'';
      credit.hidden=!scenes[sceneIndex][6];
      if(!credit.hidden)credit.href=scenes[sceneIndex][6];else credit.removeAttribute('href');
      figures.forEach((f,i)=>{
        f.classList.toggle('current',i===sceneIndex);
        f.setAttribute('aria-hidden',String(i!==sceneIndex));
        f.querySelector('img').alt=scenes[i][romanian?1:2];
        dots.children[i].classList.toggle('current',i===sceneIndex);
      });
      const stopped=userPaused||motionPref.matches;
      pause.textContent=stopped?'▶':'Ⅱ';
      pause.setAttribute('aria-label',romanian?(stopped?'Redă animația':'Pune animația pe pauză'):(stopped?'Play animation':'Pause animation'));
      pause.setAttribute('aria-pressed',String(stopped));
      pause.hidden=motionPref.matches;
    }
    function syncPreview(){
      clearInterval(sceneTimer);sceneTimer=null;
      updatePreview();
      if(!preview.hidden && !userPaused && !motionPref.matches && !document.hidden && document.body.classList.contains('rn-home')){
        sceneTimer=setInterval(()=>{sceneIndex=(sceneIndex+1)%scenes.length;updatePreview()},6200);
      }
    }
    pause.addEventListener('click',()=>{userPaused=!userPaused;syncPreview()});
    motionPref.addEventListener?.('change',syncPreview);
    document.addEventListener('visibilitychange',syncPreview);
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
      cards.setAttribute('aria-label',local('Categorii Nalia em','Nalia em categories'));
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
        else entry.href = target;
        const title = document.createElement('span');title.className='nalia-page-title';title.textContent=local(r,e);
        const description = document.createElement('span');description.className='nalia-page-description';description.textContent=local(rd,ed);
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
