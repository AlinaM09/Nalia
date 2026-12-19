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

    // Native, dependency-free 3D animation. Each frame is geometry, not a photograph or slide.
    const preview=document.createElement('section');
    preview.className='nalia-neuro-preview nalia-live-neuro';
    preview.setAttribute('aria-label','Neurodezvoltare și neurodegenerare');
    preview.innerHTML='<div class="nalia-neuro-stage"><canvas class="nalia-neuro-canvas" role="img"></canvas><div class="nalia-neuro-overlay"><span class="nalia-neuro-phase"></span><h2 class="nalia-neuro-title"></h2><p class="nalia-neuro-desc"></p></div><div class="nalia-neuro-tags" aria-hidden="true"></div><div class="nalia-neuro-fail" hidden></div></div><div class="nalia-neuro-caption"><div class="nalia-neuro-foot"></div><div class="nalia-neuro-control"><div class="nalia-neuro-dots" aria-hidden="true"></div><button type="button" class="nalia-neuro-pause" aria-label="Pauză">Ⅱ</button></div></div>';
    workspace.append(preview);
    const stage=preview.querySelector('.nalia-neuro-stage'), canvas=preview.querySelector('canvas'), previewTitle=preview.querySelector('.nalia-neuro-title'), previewDesc=preview.querySelector('.nalia-neuro-desc'), phase=preview.querySelector('.nalia-neuro-phase'), tags=preview.querySelector('.nalia-neuro-tags'), pause=preview.querySelector('.nalia-neuro-pause'), dots=preview.querySelector('.nalia-neuro-dots'), foot=preview.querySelector('.nalia-neuro-foot'), fail=preview.querySelector('.nalia-neuro-fail');
    const moments=[
      [0,10,'Săptămânile 3–4 postfecundație','Weeks 3–4 after fertilization','Neurulația','Neurulation','Marginile plăcii neurale se apropie și fuzionează, formând tubul neural.','The neural folds converge and fuse, forming the neural tube.',['Placă neurală','Pliuri neurale','Somite'],['Neural plate','Neural folds','Somites']],
      [10,20,'Săptămânile 4–5','Weeks 4–5','Veziculele cerebrale','Brain vesicles','Regiunea craniană a tubului se dilată; diferențierea prozencefalului, mezencefalului și rombencefalului.','The cranial tube enlarges; forebrain, midbrain and hindbrain differentiate.',['Prozencefal','Mezencefal','Rombencefal'],['Forebrain','Midbrain','Hindbrain']],
      [20,32,'Perioada fetală','Fetal period','Dezvoltarea cortexului cerebral','Development of the cerebral cortex','Emisferele cresc, iar suprafața corticală se pliază progresiv în șanțuri și girusuri.','The hemispheres grow; the cortical surface progressively develops sulci and gyri.',['Emisfere cerebrale','Trunchi cerebral','Cerebel'],['Cerebral hemispheres','Brainstem','Cerebellum']],
      [32,43,'Viața adultă · circuit fiziologic','Adulthood · physiological circuit','Rețele neuronale funcționale','Functional neural networks','Neuronii comunică prin prelungiri și sinapse; impulsurile sunt reprezentate ilustrativ.','Neurons communicate through processes and synapses; signals are depicted illustratively.',['Dendrite','Corp neuronal','Axoni'],['Dendrites','Cell body','Axons']],
      [43,56,'Viața adultă · exemplu patologic','Adulthood · pathological example','Neurodegenerarea în boala Parkinson','Neurodegeneration in Parkinson disease','Pierderea progresivă a neuronilor dopaminergici afectează circuitul nigrostriatal; nu este o etapă inevitabilă a dezvoltării.','Progressive loss of dopaminergic neurons affects the nigrostriatal circuit; it is not an inevitable stage of development.',['Reducerea semnalizării','Pierdere neuronală'],['Reduced signaling','Neuronal loss']]
    ];
    moments.forEach(()=>{const d=document.createElement('span');d.className='nalia-neuro-dot';dots.append(d)});
    let sceneIndex=0, elapsed=0, request=0, last=0, lastPaint=0, userPaused=false, renderer=null;
    const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
    function makeRenderer(gl,software){
      let program,buffer,uniforms;
      if(gl){
      const vs='attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform vec3 right,up,forward,eye;uniform float aspect,zoom;varying vec3 vN,vP,vC;void main(){vec3 v=p-eye;float d=dot(v,forward);gl_Position=vec4(dot(v,right)*zoom/aspect,dot(v,up)*zoom,(d-4.0)*.10,1.0);vN=n;vP=p;vC=c;}';
      const fs='precision mediump float;varying vec3 vN,vP,vC;uniform vec3 eye;float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 N=normalize(vN),V=normalize(eye-vP);if(dot(N,V)<0.)N=-N;vec3 L=normalize(vec3(-3.,-4.,7.)),K=normalize(vec3(3.,4.,2.));float a=max(dot(N,L),0.),b=max(dot(N,K),0.);float spec=pow(max(dot(N,normalize(L+V)),0.),25.);float rim=pow(1.-max(dot(N,V),0.),2.);float tex=(noise(vP*18.)-.5)*.11+(noise(vP*65.)-.5)*.055;vec3 col=vC*(.34+.67*a+.22*b+tex)+vec3(.31,.18,.13)*rim+vec3(1.,.80,.65)*spec*.27;gl_FragColor=vec4(clamp(col,0.,1.),1.);}';
      function compile(k,s){const q=gl.createShader(k);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));return q}
      program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      ['p','n','c'].forEach((a,i)=>{const l=gl.getAttribLocation(program,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12)});
      uniforms={};['right','up','forward','eye','aspect','zoom'].forEach(k=>uniforms[k]=gl.getUniformLocation(program,k));
      gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
      }
      const PI=Math.PI,TAU=PI*2, sin=Math.sin,cos=Math.cos,exp=Math.exp,pow=Math.pow;
      const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
      const base=[.69,.28,.31], ecto=[.80,.40,.37], blue=[.72,.35,.48], warm=[.86,.50,.40], cream=[.95,.65,.48], dark=[.36,.18,.30], gold=[1,.72,.28];
      let data=[];
      function mesh(fn,nu,nv,col){
        if(software){nu=Math.max(8,Math.round(nu*.91));nv=Math.max(8,Math.round(nv*.91))}
        const rows=[];
        for(let i=0;i<=nu;i++){let row=[];for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv, p=fn(u,v), a=sub(fn(u+.001,v),fn(u-.001,v)),b=sub(fn(u,v+.001),fn(u,v-.001)),n=unit(cross(a,b));row.push([p,n])}rows.push(row)}
        const push=v=>{data.push(...v[0],...v[1],...col)};
        for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1];push(a);push(b);push(c);push(a);push(c);push(d)}
      }
      function ell(center,r,col,grooves=0,seed=0,nu=34,nv=24){mesh((u,v)=>{const t=TAU*u,h=PI*(v-.5),ch=cos(h);const g1=pow(.5+.5*sin(t*12+sin(h*8+seed)*2.2+sin(t*3+h*7)),5),g2=pow(.5+.5*sin(h*15+cos(t*6)*1.6),6);const factor=1+grooves*(.30*sin(t*4+h*7)+.42-.78*g1-.36*g2)*ch;return [center[0]+r[0]*ch*cos(t)*factor,center[1]+r[1]*ch*sin(t)*factor,center[2]+r[2]*sin(h)*factor]},nu,nv,col)}
      function tube(points,r0,r1,col,segments=12,rings=12){const f=u=>{const a=clamp(u)*(points.length-1),k=Math.min(points.length-2,Math.floor(a)),t=a-k;return points[k].map((x,i)=>mix(x,points[k+1][i],t))};mesh((u,v)=>{const p=f(u),d=unit(sub(f(u+.003),f(u-.003))),b=unit(cross(d,Math.abs(d[2])>.94?[0,1,0]:[0,0,1])),a=unit(cross(b,d)),theta=TAU*v,r=mix(r0,r1,clamp(u));return add(p,add(mul(a,r*cos(theta)),mul(b,r*sin(theta))))},segments,rings,col)}
      function neurulation(t){
        const f=smooth(t/9.3), len=2.15, width=.83;
        // Surrounding embryonic ectoderm and paired somites.
        ell([0,0,-.31],[2.25,1.32,.36],[.61,.26,.27],.025,0,38,24);
        for(let side of [-1,1]) {
          mesh((u,v)=>{const x=(u-.5)*4.25,w=width*(.72+.22*cos(x*.65)), y=side*(mix(w,.28,f)+v*(1.15-mix(w,.28,f)))*(.85+.15*cos(x*.6)), z=-.04+.08*cos(x*1.1)+.09*sin(v*PI);return [x,y,z]},42,10,ecto);
          for(let i=0;i<9;i++){let x=-1.85+i*.435,scale=.65+.35*smooth((t/10)*1.5-i*.055);ell([x,side*.73,-.032],[.17*scale,.24*scale,.17*scale],warm,.02,i,16,10)}
        }
        // Fold begins near the middle and extends towards the cranial and caudal neuropores.
        function fold(u,v,thick){const x=(u-.5)*4;let wave=smooth(f*1.32-Math.abs(x)*.17);let a=.16+(PI-.18)*wave,R=(.72+.20*sin(u*PI))/a,ang=(v*2-1)*a, y=R*sin(ang), z=R*(1-cos(ang))+.055+.10*cos(x*.95);const normalY=sin(ang),normalZ=-cos(ang);return [x,y+thick*normalY,z+thick*normalZ]}
        mesh((u,v)=>fold(u,v,.045),56,34,blue);
        mesh((u,v)=>fold(u,v,-.045),56,34,[.50,.19,.31]);
        for(let v of [0,1])mesh((u,w)=>fold(u,v,mix(-.045,.045,w)),48,5,cream);
        for(let u of [0,1])mesh((w,v)=>fold(u,v,mix(-.045,.045,w)),5,34,warm);
      }
      function vesicles(t){
        const g=smooth(t/9.2), curve=x=>[x,.16*sin(x*1.1)*g,.27+.27*cos(x*.8)*g];
        // Cranial end enlarges disproportionately; the caudal segment remains narrow.
        mesh((u,v)=>{const x=mix(-2.04,1.95,u), ga=(m,s)=>exp(-pow((u-m)/s,2));const r=.20+g*(.10*ga(.47,.15)+.25*ga(.65,.105)+.50*ga(.86,.14));const c=curve(x);return [c[0]+.10*g*sin(TAU*v)*ga(.9,.2),c[1]+r*cos(TAU*v),c[2]+r*sin(TAU*v)]},84,36,blue);
        ell(curve(1.82),[.18+.28*g,.20+.39*g,.20+.32*g],blue,.015,0,30,18);
        ell(curve(-2.02),[.11,.20,.20],blue,0,0,16,12);
        // Paired early telencephalic outgrowths emerge from the forebrain.
        if(g>.06){const k=smooth((g-.06)/.94);for(let side of [-1,1])ell([1.66,side*.32*k,.55+.23*k],[.24+.32*k,.20+.20*k,.22+.29*k],warm,.018,side,34,22)}
      }
      function brain(t){
        const g=smooth(t/11.2), fold=.015+.15*smooth((g-.18)/.82), scale=.63+.42*g;
        const xc=.18, z=.28;
        for(let side of [-1,1])ell([xc,side*(.35+.19*g),z+.22*g],[1.50*scale,.57*scale,.88*scale], [ .82,.42,.37 ],fold,side*1.6,110,76);
        // Brainstem and cerebellum, distinct posterior structures.
        tube([[.1,0,.14],[-.04,0,-.20],[-.15,0,-.59],[-.34,0,-.88],[-.45,0,-1.03]],.20*scale,.11*scale,warm,18,18);
        for(let side of [-1,1])ell([-.93*scale,side*.24,-.31*scale],[.55*scale,.38*scale,.31*scale],[.68,.30,.32],.115*g,side,52,32);
      }
      // A deliberately conceptual microcircuit: a change of scale, not a claim that fetal development causes PD.
      const cells=[[-1.60,.30,.27],[-.72,-.66,.25],[.25,.45,.44],[1.40,-.28,.27],[-.06,-.18,-.34],[1.49,.72,-.15]];
      const rnd=(i)=>{const x=sin(i*79.134+17.51)*43758.5453;return x-Math.floor(x)};
      function network(t,loss){
        const g=smooth(t/8), degeneration=loss?smooth(t/11):0;
        cells.forEach((c,i)=>{
          const affected=(i===1||i===2||i===4), survival=affected?1-degeneration*.93:1, growing=.88+.12*g;
          const radius=(.205+ .028*sin(i*7))*growing*survival;
          if(radius<.025)return;
          const nc=affected?mix(.80,.34,degeneration):.80;
          const tint=[nc,.37*survival+.13,.34*survival+.12];
          ell(c,[radius,radius*.92,radius*.82],tint,.09,i,25,18);
          ell(add(c,[0,-radius*.55,radius*.13]),[radius*.42,radius*.22,radius*.38],[.52,.23,.36],.02,i,18,12);
          for(let j=0;j<5;j++){
            const angle=TAU*j/5+i*1.7, dz=.35*(rnd(i*8+j)-.5), extent=(.46+.22*rnd(i*9+j))*survival*growing;
            const p0=c,p1=add(c,[cos(angle)*extent*.47,sin(angle)*extent*.47,dz*.65]),p2=add(c,[cos(angle+.2)*extent,sin(angle+.2)*extent,dz]);
            tube([p0,p1,p2],.062*survival,.011*survival,tint,10,9);
            for(let k of [-1,1]){const b=angle+k*.55, end=add(p2,[cos(b)*extent*.38,sin(b)*extent*.38,.10*k]);tube([p1,p2,end],.022*survival,.006*survival,tint,7,7)}
          }
        });
        const connections=[[0,1],[0,2],[1,4],[2,3],[2,5],[4,3],[3,5]];
        connections.forEach(([i,j],k)=>{
          const a=cells[i],b=cells[j],affected=[1,2,4].includes(i)||[1,2,4].includes(j),strength=affected?1-degeneration*.94:1;
          if(strength<.10)return;
          const p=[a,add(mul(add(a,b),.5),[.05,.05,.28*sin(k+1)]),b];
          const endpoint=add(a,mul(sub(b,a),Math.max(.15,strength)));
          const path=[p[0],p[1],strength<.95?endpoint:p[2]];
          tube(path,.039*strength,.021*strength,[.65,.35,.36],18,8);
          const s=(t*.28+k*.137)%1;
          if(!loss||!affected||s<strength*.9){const q=path[0].map((x,d)=>s<.5?mix(x,path[1][d],s*2):mix(path[1][d],path[2][d],(s-.5)*2));ell(q,[.038,.038,.038],gold,0,0,11,8)}
        });
      }
      function draw(seconds,index){
        const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
        const rate=software?Math.min(.85,680/rect.width):Math.min(window.devicePixelRatio||1,1.5);let w=Math.max(2,Math.round(rect.width*rate)),h=Math.max(2,Math.round(rect.height*rate));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
        if(gl){gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program)}else software.clearRect(0,0,w,h);
        let t=seconds-moments[index][0], eye,center,zoom;
        if(index===0){neurulation(t);eye=[3.5-.22*sin(t*.4),-6.4,4.4];center=[0,0,.28];zoom=.48}
        if(index===1){vesicles(t);eye=[2.5,-7.2,3.8];center=[0,0,.43];zoom=.55}
        if(index===2){brain(t);eye=[2.0+.45*sin(t*.21),-6.7,3.6];center=[.1,0,.08];zoom=.60}
        if(index>=3){network(t,index===4);eye=[.8,-6.8,4.5];center=[0,0,0];zoom=.72}
        // Camera-centred view, with a lowered composition to leave room for the visible title.
        let forward=unit(sub(center,eye)), right=unit(cross(forward,[0,0,1])),up=unit(cross(right,forward));
        // The shader uses an orthographic perspective. Shift camera and focal point together.
        eye=add(eye,mul(up,.20));
        zoom*=Math.min(1.36,Math.max(1,w/h/1.65));
        if(gl){
          ['right','up','forward','eye'].forEach((k,i)=>gl.uniform3fv(uniforms[k],[right,up,forward,eye][i]));
          gl.uniform1f(uniforms.aspect,w/h);gl.uniform1f(uniforms.zoom,zoom);
          gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/9);
        }else{
          // Software rasterizer: smoothly interpolated vertex illumination and a
          // pixel depth buffer preserve curved surfaces without low-poly facets.
          const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
          const L=unit([-3,-4,7]),K=unit([3,4,2]),scale=zoom*h*.5;
          const frame=software.createImageData(w,h),pixels=frame.data,zbuf=new Float32Array(w*h);zbuf.fill(Infinity);
          function project(i){
            const px=data[i],py=data[i+1],pz=data[i+2],x=px-eye[0],y=py-eye[1],z=pz-eye[2];
            const V=unit([-x,-y,-z]);let N=[data[i+3],data[i+4],data[i+5]];if(dot(N,V)<0)N=mul(N,-1);
            const a=Math.max(0,dot(N,L)),b=Math.max(0,dot(N,K)),spec=pow(Math.max(0,dot(N,unit(add(L,V)))),27),rim=pow(1-Math.max(0,dot(N,V)),2);
            const lit=.30+.69*a+.22*b;const tex=1+.025*sin(px*35+sin(py*24))*sin(pz*32+py*15);
            return [w*.5+(x*right[0]+y*right[1]+z*right[2])*scale,h*.5-(x*up[0]+y*up[1]+z*up[2])*scale,x*forward[0]+y*forward[1]+z*forward[2],
              255*clamp(data[i+6]*lit*tex+.28*rim+.25*spec),255*clamp(data[i+7]*lit*tex+.15*rim+.20*spec),255*clamp(data[i+8]*lit*tex+.14*rim+.16*spec)];
          }
          for(let k=0;k<data.length;k+=27){
            const a=project(k),b=project(k+9),c=project(k+18);
            const denom=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(denom)<.03)continue;
            const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
            const du=(b[1]-c[1])/denom,dv=(c[1]-a[1])/denom;
            for(let yy=y0;yy<=y1;yy++){
              const yp=yy+.5;let u=((b[1]-c[1])*(x0+.5-c[0])+(c[0]-b[0])*(yp-c[1]))/denom,v=((c[1]-a[1])*(x0+.5-c[0])+(a[0]-c[0])*(yp-c[1]))/denom;
              for(let xx=x0;xx<=x1;xx++,u+=du,v+=dv){
                const q=1-u-v;if(u<-.001||v<-.001||q<-.001)continue;
                const z=u*a[2]+v*b[2]+q*c[2],pi=yy*w+xx;if(z>=zbuf[pi])continue;zbuf[pi]=z;const it=pi*4;
                pixels[it]=u*a[3]+v*b[3]+q*c[3];pixels[it+1]=u*a[4]+v*b[4]+q*c[4];pixels[it+2]=u*a[5]+v*b[5]+q*c[5];pixels[it+3]=255;
              }
            }
          }
          software.putImageData(frame,0,0);
        }
        data=[];
      }
      return {draw};
    }
    try{renderer=gl?makeRenderer(gl,null):makeRenderer(null,canvas.getContext('2d'))}catch(err){console.warn('NALIA neuro animation',err)}
    function updatePreview(){
      const romanian=document.documentElement.lang==='ro',m=moments[sceneIndex];
      preview.setAttribute('aria-label',romanian?'Animație 3D: neurodezvoltare și neurodegenerare':'3D animation: neurodevelopment and neurodegeneration');
      phase.textContent=m[romanian?2:3];previewTitle.textContent=m[romanian?4:5];previewDesc.textContent=m[romanian?6:7];
      canvas.setAttribute('aria-label',m[romanian?4:5]);
      tags.replaceChildren(...m[romanian?8:9].map(v=>{const s=document.createElement('span');s.textContent=v;return s}));
      foot.textContent=romanian?'Model 3D conceptual Nalia em · Reprezentare educațională, nu măsurători anatomice':'Nalia em conceptual 3D model · Educational representation, not anatomical measurements';
      const stopped=userPaused||motionPref.matches;
      pause.textContent=stopped?'▶':'Ⅱ';pause.setAttribute('aria-label',romanian?(stopped?'Redă animația':'Pune animația pe pauză'):(stopped?'Play animation':'Pause animation'));pause.setAttribute('aria-pressed',String(stopped));pause.hidden=!renderer||motionPref.matches;
      for(let i=0;i<dots.children.length;i++)dots.children[i].classList.toggle('current',i===sceneIndex);
      if(!renderer){fail.hidden=false;fail.textContent=romanian?'Vizualizarea 3D necesită un browser cu accelerare grafică WebGL.':'The 3D visualization requires a WebGL-capable browser.'}
    }
    function frame(now){
      request=0;if(!renderer||preview.hidden||document.hidden||userPaused||motionPref.matches||!document.body.classList.contains('rn-home'))return;
      if(last)elapsed=(elapsed+Math.min((now-last)/1000,.30))%56;last=now;
      let next=moments.findIndex(m=>elapsed>=m[0]&&elapsed<m[1]);if(next<0)next=0;if(next!==sceneIndex){sceneIndex=next;updatePreview()}
      if(!lastPaint||now-lastPaint>33){renderer.draw(elapsed,sceneIndex);lastPaint=now}
      const m=moments[sceneIndex], progress=elapsed-m[0], remaining=m[1]-elapsed;
      canvas.style.opacity=String(Math.max(.10,Math.min(1,progress/.55,remaining/.55)));
      request=requestAnimationFrame(frame);
    }
    function syncPreview(){
      if(request)cancelAnimationFrame(request);request=0;last=0;lastPaint=0;updatePreview();
      if(!renderer||preview.hidden||document.hidden||!document.body.classList.contains('rn-home'))return;
      renderer.draw(elapsed,sceneIndex);canvas.style.opacity="1";
      if(!userPaused&&!motionPref.matches)request=requestAnimationFrame(frame);
    }
    pause.addEventListener('click',()=>{userPaused=!userPaused;syncPreview()});
    motionPref.addEventListener?.('change',syncPreview);document.addEventListener('visibilitychange',syncPreview);
    window.addEventListener('resize',()=>{if(!preview.hidden&&renderer)renderer.draw(elapsed,sceneIndex)});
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
