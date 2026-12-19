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
