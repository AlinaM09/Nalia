(()=>{
const data=[
['Sub 35 de ani','Cum se constituie rezerva ovariană','În timpul vieții fetale, un singur strat de celule aplatizate se organizează în jurul unui ovocit primar, formând un folicul primordial. Acești foliculi se găsesc în cortexul ovarului și alcătuiesc cea mai mare parte a rezervei ovariene. La femeile tinere, densitatea lor este, în medie, mai mare decât la vârste reproductive mai înaintate.','O parte dintre foliculii aflați în repaus intră treptat în creștere. Dintre cei care își încep dezvoltarea, cei mai mulți regresează printr-un proces numit atrezie foliculară. Doar o mică parte ajung la ovulație, astfel încât atrezia explică cea mai mare parte a pierderii de foliculi.'],
['35–39 de ani','Reducerea rezervei foliculare','Între 35 și 39 de ani, numărul foliculilor primordiali rămași în cortexul ovarian este, în medie, mai mic decât la vârste mai tinere. Procesul este continuu, iar ritmul său variază de la o femeie la alta. Două femei de aceeași vârstă pot avea rezerve ovariene diferite, chiar dacă ambele au cicluri menstruale regulate.','În practica clinică, medicii estimează indirect rezerva ovariană prin dozarea hormonului anti-Müllerian (AMH) și prin numărarea ecografică a foliculilor antrali. Foliculul antral ilustrat aici se recunoaște după cavitatea cu lichid, vizibilă și la ecografie. Cei doi indicatori ajută mai ales la estimarea numărului de ovocite care ar putea fi obținute după stimularea ovariană.'],
['40 de ani și peste','Rezerva ovariană și maturarea ovocitului','După 40 de ani, în perioada reproductivă, rezerva de foliculi primordiali este de obicei mai redusă. În consecință, mai puțini foliculi pot ajunge simultan la stadiul în care răspund la stimularea ovariană. O femeie poate continua să ovuleze chiar și atunci când rezerva sa ovariană este redusă.','Odată cu vârsta crește și probabilitatea ca, în timpul meiozei, cromozomii să se distribuie inegal. Ovocitul poate primi astfel un cromozom în plus sau în minus, situație numită aneuploidie. Această modificare poate afecta dezvoltarea embrionului după fecundație. Numărul foliculilor și distribuția cromozomilor descriu aspecte distincte ale biologiei reproductive.'],
['Vârstă paternă avansată','Spermatogeneza și vârsta paternă','În tubii seminiferi, celulele germinale se diferențiază treptat în spermatozoizi. Acest proces continuă pe parcursul vieții adulte. La nivelul populației, înaintarea în vârstă se asociază cu o scădere medie a volumului ejaculatului și a motilității spermatozoizilor. Motilitatea progresivă descrie capacitatea spermatozoizilor de a avansa, fie în linie aproximativ dreaptă, fie pe o traiectorie larg curbată.','Celulele precursoare ale spermatozoizilor trec prin diviziuni repetate, iar la copierea ADN-ului pot apărea modificări ale secvenței genetice. Odată cu vârsta paternă crește, în medie, numărul variantelor genetice noi (<i>de novo</i>) de origine paternă identificate la descendenți. Semnificația biologică a fiecărei variante depinde de localizarea și de efectul ei asupra funcției genei.']];
const names=['Ovar în secțiune longitudinală','Folicul antral','Cortex ovarian cu foliculi rari','Tub seminifer în secțiune transversală'];
const desc=['În periferia ovarului se disting foliculi în diferite stadii de dezvoltare. Vasele de sânge se ramifică în zona medulară.','Cavitatea albastră conține lichid folicular. În stânga jos, ovocitul este înconjurat de un grup de celule ale granuloasei, numit cumulus oophorus.','Aproape de suprafața ovarului se observă doi foliculi primordiali, separați de o zonă întinsă de stromă.','De la periferie spre lumen se disting generații succesive de celule germinale. Flagelii spermatidelor alungite se proiectează spre centrul tubului.'];
const trends=['În medie, rezerva este mai mare la vârste reproductive tinere.','Pe măsură ce rezerva scade, se poate reduce și numărul foliculilor antrali.','În perioada reproductivă târzie, în cortex rămân de obicei mai puțini foliculi primordiali.'];
const references=`
<a target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/sites/books/NBK278951/">Endotext · Morphology and Physiology of the Ovary</a>
<a target="_blank" rel="noopener" href="https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/">ASRM · Testing and interpreting measures of ovarian reserve (2020)</a>
<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/18084010/">Human Reproduction Update · Meiosis in oocytes: predisposition to aneuploidy and its increased incidence with age</a>
<a target="_blank" rel="noopener" href="https://www.asrm.org/practice-guidance/ethics-opinions/assisted-reproduction-with-advancing-paternal-and-maternal-age-an-ethics-committee-opinion-2025">ASRM · Assisted reproduction with advancing paternal and maternal age (2025)</a><a target="_blank" rel="noopener" href="https://histologyguide.com/EM-view/EM-320-spermatids/19-photo-1.html">Histology Guide · Spermatids</a>`;
const en=[
 ['Under 35','How the ovarian reserve develops','During fetal development, a single layer of flattened cells surrounds each primary oocyte to form a primordial follicle. These follicles lie in the ovarian cortex and account for most of the ovarian reserve. Their average density is higher in younger women.','Some resting follicles begin to grow. Most of these regress through follicular atresia, while a small fraction reach ovulation. Atresia therefore accounts for most follicle loss.'],
 ['Ages 35–39','Decline in follicle numbers','On average, fewer primordial follicles remain in the ovarian cortex at ages 35–39 than at younger ages. The decline is continuous and its rate varies. Two women of the same age can have different ovarian reserves even when both have regular cycles.','Clinicians estimate ovarian reserve indirectly using serum anti-Müllerian hormone (AMH) and antral follicle count on ultrasound. The fluid-filled cavity shown here makes antral follicles visible on ultrasound. Both measures help estimate how many oocytes may be retrieved after ovarian stimulation.'],
 ['Age 40 and over','Ovarian reserve and oocyte maturation','During the reproductive years after age 40, fewer primordial follicles typically remain. Fewer follicles may therefore respond to ovarian stimulation in a given cycle. Ovulation can continue even with a diminished reserve.','With age, chromosomes are more likely to segregate unevenly during meiosis. An oocyte may receive an extra chromosome or lack one, a condition called aneuploidy. This can affect embryonic development after fertilisation. Follicle number and chromosome segregation describe distinct aspects of reproductive biology.'],
 ['Advanced paternal age','Spermatogenesis and paternal age','Germ cells differentiate into spermatozoa within the seminiferous tubules. This process continues throughout adult life. At the population level, increasing age is associated with lower average semen volume and sperm motility. Progressive motility describes forward movement along a relatively straight path or a broad curve.','Sperm precursor cells divide repeatedly. Changes in the DNA sequence can arise during replication. The average number of new (<i>de novo</i>) paternal variants detected in offspring increases with paternal age. Their biological significance depends on their location and effect on gene function.']
];
const css=document.createElement('style');
css.textContent=`
#fertageresult.fa-atlas{background:transparent;border:none;padding:0;line-height:1.65}
#fertageresult .fa-card,#fertageresult .fa-grid{display:grid;grid-template-columns: minmax(0,44%) minmax(0,1fr);align-items:center;gap:26px;padding:clamp(14px,2vw,30px);margin:18px 0;background:white;border:1px solid #e8dbd4;border-radius:18px}
#fertageresult .fa-grid{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:10px}
#fertageresult figure{margin:0;min-width:0}
#fertageresult .fa-image{width:100%;display:block;background:white;padding:6px;border:1px solid transparent;font:inherit;color:#62374a;text-align:center;white-space:normal;height:auto}
#fertageresult .fa-image:hover{border-color:#b78890}
#fertageresult img,#fa-large img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;max-width:100%;margin:auto}
#fertageresult .fa-card h3{font:normal clamp(26px,3vw,36px)/1.15 Georgia;margin:8px 0 16px}
#fertageresult .fa-card p{margin:12px 0;font-size:17px;line-height:1.65}
#fertageresult small,#fertageresult figcaption,#fertageresult .fa-help{display:block;color:#644d54;font-size:14px;line-height:1.55}
#fertageresult strong,#fa-large strong{display:block;color:#79374e;font:normal 21px/1.3 Georgia;margin:7px 0}
#fertageresult summary{cursor:pointer;color:#763548;font-weight:600}
#fertageresult details{margin:16px 0}
#fertageresult a{display:block;overflow-wrap:anywhere;margin:10px 0}
#fa-large{border:0;border-radius:18px;padding:20px;width:min(94vw,800px);background:white;color:#51353e;max-height:92vh}
#fa-large img{max-height:65vh}
#fa-large::backdrop{background:#28151dc4}
@media(max-width:850px){#fertageresult .fa-card,#fertageresult .fa-grid{grid-template-columns:minmax(0,1fr)}#fertageresult img{max-width:430px}}
`;
document.head.append(css);
const modal=document.createElement('dialog');
modal.id='fa-large';
modal.setAttribute('aria-labelledby','fa-caption');
document.body.append(modal);
window.naliaFertage=(out,sel,locale)=>{
 const i=Number(sel.value)||0,ro=locale==='ro',key=i+locale;
 if(out.dataset.profile===key&&out.querySelector('.fa-card'))return;
 const choose=(a,b)=>ro?a:b;
 const entries=choose(data,en);
 const titles=choose(names,['Longitudinal section of an ovary','Antral follicle','Ovarian cortex with sparse follicles','Cross section of a seminiferous tubule']);
 const captions=choose(desc,['Developing follicles lie near the surface. Blood vessels branch through the medulla.','The pale blue space contains follicular fluid. At lower left, a group of granulosa cells called the cumulus oophorus surrounds the oocyte.','Two primordial follicles lie just beneath the surface, separated by a broad area of stroma.','Successive generations of germ cells extend from the periphery towards the lumen. The flagella of elongated spermatids project towards the centre.']);
 const notes=choose(trends,['Average ovarian reserve is higher in younger women.','Antral follicle count may decline as ovarian reserve falls.','Fewer primordial follicles typically remain in the later reproductive years.']);
 const pic=j=>`<img loading="lazy" src="assets/fertage/${['ovary','antrum','cortex','tubule'][j]}.webp" alt="${titles[j]}">`;
 const [tag,title,a,b]=entries[i];
 out.classList.add('fa-atlas');
 out.lang=locale;
 out.innerHTML=`<details><summary>${choose('Compară rezerva ovariană','Compare ovarian reserve')}</summary>
 <div class="fa-grid">${[0,1,2].map(j=>`<button type="button" class="fa-image" data-profile-index="${j}">${pic(j)}<strong>${entries[j][0]}</strong><small>${notes[j]}</small></button>`).join('')}</div>
 <div class="fa-help">${choose('Planșele reprezintă structuri diferite, la scări diferite. Selectează o imagine pentru a citi explicația.','The illustrations show different structures at different scales. Select one to read more.')}</div></details>
 <div class="fa-card"><figure><button class="fa-image" type="button" aria-haspopup="dialog">${pic(i)}<small>＋ ${choose('Mărește imaginea','Enlarge image')}</small></button>
 <figcaption><strong>${titles[i]}</strong>${captions[i]}</figcaption></figure>
 <div><small>${tag}</small><h3>${title}</h3><p>${a}</p><p>${b}</p></div></div>
 <div class="fa-help">${choose('Ilustrații didactice generate cu IA. ','AI-generated educational illustrations. ')}${i===3?choose('Motilitatea se evaluează separat, prin spermogramă.','Motility is assessed separately by semen analysis.'):choose('Structurile ilustrate se întâlnesc la mai multe vârste. Rezerva ovariană variază de la o persoană la alta.','These structures occur across age groups. Ovarian reserve varies between individuals.')}</div>
 <details><summary>${choose('Repere bibliografice','References')}</summary>${references}</details>`;
 out.dataset.profile=key;
 out.querySelectorAll('[data-profile-index]').forEach(btn=>btn.onclick=()=>{
  out.querySelector('details').open=false;
  sel.value=btn.dataset.profileIndex;
  sel.dispatchEvent(new Event('change',{bubbles:true}));
  sel.focus();
 });
 out.querySelector('figure button').onclick=()=>{
  modal.lang=locale;
  modal.innerHTML=`<button type="button">${choose('Închide','Close')} ×</button>${pic(i)}<strong id="fa-caption">${titles[i]}</strong>${captions[i]}`;
  modal.querySelector('button').onclick=()=>modal.close();
  modal.showModal();
  modal.scrollTop=0;
 };
};
rnNewDraw();
})();
