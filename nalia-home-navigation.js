/* NALIA — shared, gold top-bar home navigation. */
(() => {
  'use strict';
  const destination = new URL('index.html', document.currentScript.src).href;
  const labels = {ro:'Acasă',en:'Home',fr:'Accueil',de:'Startseite',es:'Inicio',tr:'Ana sayfa',ru:'Главная',zh:'首页',ja:'ホーム',it:'Home',pt:'Início'};
  // Original decorative vector: a little crawling baby entering an open house.
  const icon = '<svg class="nalia-home-emblem" aria-hidden="true" focusable="false" viewBox="0 0 34 26" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="#77501d" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11 22 3l10 8M15 10v12h5m8 0h2V10" fill="#fff5da"/><path d="M20 22v-9h8v9M24 13v9" stroke="#a57a37"/><path d="M27 5V2h3v6" stroke="#a57a37"/><g class="nalia-home-baby"><path d="M4 20c-1-3 1-5 4-5l4 1 4-2 2 3-4 3H9l-2 3H3m9-3 2 3h4" fill="#f3d9d4"/><circle cx="18" cy="12" r="4.3" fill="#ffe5ce"/><path d="M16.5 8.2q-1-2 1-2.6M20 11.6h.1m.4 2.3q-1 .6-2 0" stroke-width="1.15"/><path d="m8 16 1 4" stroke="#b88d64"/></g></g></svg>';
  function init() {
    if (window.self !== window.top || document.getElementById('nalia-global-home')) return;
    const home = document.getElementById('home');
    const tab = document.getElementById('tab-home');
    const internal = !!(home && tab);
    const coverHome = internal && document.querySelector('#nalia-cover-nav .nalia-nav-current[data-nalia-action="top"]');
    const style = document.createElement('style');
    style.textContent = `
      #nalia-home-topbar{position:sticky;top:0;z-index:40;display:flex;flex:0 0 auto;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:0;min-height:54px;padding:5px max(16px,env(safe-area-inset-right)) 5px max(16px,env(safe-area-inset-left));box-sizing:border-box;background:#fff8f1;border-bottom:1px solid #d5b47c;box-shadow:0 2px 8px #79552a12;color:#74501e;font-family:Georgia,serif}
      #nalia-home-topbar[hidden],#nalia-global-home[hidden]{display:none!important}
      #nalia-home-topbar .nalia-home-brand{font:500 19px/1 Georgia,serif;letter-spacing:.13em;color:#07543d}
      #nalia-global-home,#nalia-cover-nav .nalia-nav-links button.nalia-gold-home{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;min-height:44px;height:auto;max-width:100%;padding:5px 15px!important;box-sizing:border-box;border:1px solid #ad7d32!important;border-radius:8px!important;background:linear-gradient(115deg,#f9e9bd 0%,#e0b76c 52%,#f3d99b 100%)!important;color:#50340e!important;box-shadow:0 2px 5px #8b612629;font:600 16px/1.2 Georgia,serif!important;text-decoration:none!important;white-space:nowrap;cursor:pointer}
      #nalia-global-home:hover,#nalia-cover-nav .nalia-nav-links button.nalia-gold-home:hover{background:#f5dc9a!important;color:#50340e!important}
      #nalia-global-home:focus-visible,#nalia-cover-nav .nalia-nav-links button.nalia-gold-home:focus-visible{outline:3px solid #79501b;outline-offset:3px}
      #nalia-global-home .nalia-home-emblem,#nalia-cover-nav .nalia-gold-home .nalia-home-emblem{display:block;width:28px;height:23px;max-width:none;flex:none;margin:0}
      .nalia-home-emblem .nalia-home-baby{transition:transform .22s ease}
      #nalia-global-home:hover .nalia-home-baby,#nalia-cover-nav .nalia-gold-home:hover .nalia-home-baby{transform:translateX(2px)}
      body.nalia-home-nav-enhanced #nav #tab-home{display:none!important}
      @media(max-width:600px){#nalia-home-topbar{min-height:52px;padding-left:12px;padding-right:12px}#nalia-home-topbar .nalia-home-brand{font-size:16px}#nalia-global-home,#nalia-cover-nav .nalia-nav-links button.nalia-gold-home{font-size:14px!important;padding:5px 9px!important;gap:4px}#nalia-global-home .nalia-home-emblem,#nalia-cover-nav .nalia-gold-home .nalia-home-emblem{width:24px;height:21px}}
      @media(prefers-reduced-motion:reduce){.nalia-home-emblem .nalia-home-baby{transition:none!important;transform:none!important}}
    `;
    document.head.append(style);
    const bar = document.createElement('nav');
    bar.id = 'nalia-home-topbar';
    const brand = document.createElement('span');
    brand.className = 'nalia-home-brand';
    brand.textContent = 'NALIA';
    const link = document.createElement('a');
    link.id = 'nalia-global-home';
    link.href = destination;
    link.innerHTML = icon + '<span></span>';
    bar.append(brand,link);
    if (coverHome) {
      coverHome.classList.add('nalia-gold-home');
      coverHome.insertAdjacentHTML('afterbegin',icon);
    }
    function sync() {
      const language = (document.documentElement.lang || 'ro').toLowerCase().split('-')[0];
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
    sync();
    document.body.prepend(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
