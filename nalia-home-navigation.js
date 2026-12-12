/* NALIA — shared return-to-home navigation. */
(() => {
  'use strict';
  const destination = new URL('index.html', document.currentScript.src).href;
  const labels = {ro:'Acasă',en:'Home',fr:'Accueil',de:'Startseite',es:'Inicio',tr:'Ana sayfa',ru:'Главная',zh:'首页',ja:'ホーム'};
  function init() {
    if (window.self !== window.top || document.getElementById('nalia-global-home')) return;
    const home = document.getElementById('home');
    const tab = document.getElementById('tab-home');
    const internal = !!(home && tab);
    const style = document.createElement('style');
    style.textContent = '#nalia-global-home{position:fixed;left:16px;bottom:16px;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:40;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;box-sizing:border-box;border:1px solid #b68b95;border-radius:999px;background:#fffaf7;color:#633945;box-shadow:0 3px 14px #482a3426;font:600 16px/1.2 Georgia,serif;text-decoration:none;white-space:nowrap}#nalia-global-home[hidden]{display:none!important}#nalia-global-home:hover{background:#ead3d8;color:#633945}#nalia-global-home:focus-visible{outline:3px solid #a35c70;outline-offset:3px}#nalia-global-home svg{width:19px;height:19px;flex:none}';
    document.head.append(style);
    const link = document.createElement('a');
    link.id = 'nalia-global-home';
    link.href = destination;
    link.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7"/></svg><span></span>';
    function sync() {
      const language = (document.documentElement.lang || 'ro').toLowerCase().split('-')[0];
      const label = labels[language] || labels.en;
      link.querySelector('span').textContent = label;
      link.setAttribute('aria-label', label);
      link.hidden = internal && !home.hidden;
    }
    if (internal) {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        tab.click();
        const heading = home.querySelector('h2, h1');
        if (heading) { heading.setAttribute('tabindex','-1'); heading.focus({preventScroll:true}); }
        window.scrollTo(0,0);
      });
      new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:['hidden']});
    }
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    sync();
    document.body.append(link);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
