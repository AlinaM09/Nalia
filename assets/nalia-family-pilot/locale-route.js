(()=>{'use strict';
const u=new URL(location.href),key='nalia.locale.v1',english=/nalia-family-pilot-en\.html$/.test(u.pathname),explicit=u.searchParams.get('lang');
let saved=null;try{saved=localStorage.getItem(key)}catch{}
const lang=explicit|| (english?'en':saved);
if((lang==='en'&&!english)||(english&&explicit==='ro')){
 u.pathname=u.pathname.replace(/nalia-family-pilot(?:-en)?\.html$/,lang==='en'?'nalia-family-pilot-en.html':'nalia-family-pilot.html');u.searchParams.set('lang',lang);location.replace(u.href);return;
}
if(explicit==='ro'||explicit==='en'||english)try{localStorage.setItem(key,english?'en':explicit)}catch{}
document.addEventListener('DOMContentLoaded',()=>{for(const a of document.querySelectorAll('[data-family-language]')){
 const next=new URL(location.href),code=a.dataset.familyLanguage;next.pathname=next.pathname.replace(/nalia-family-pilot(?:-en)?\.html$/,code==='en'?'nalia-family-pilot-en.html':'nalia-family-pilot.html');next.searchParams.set('lang',code); next.hash='';a.href=next.href;
}});
})();