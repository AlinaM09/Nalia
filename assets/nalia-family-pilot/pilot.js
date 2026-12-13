const $=id=>document.getElementById(id),app=$('app'),dialog=document.querySelector('dialog')
const link=(url,txt)=>`<a href="${url}" rel="noreferrer noopener" target="_blank">${txt}</a>`
const images=[
 ['assets/embriologie-ro/icsi.jpg','Microinjecția intracitoplasmatică a spermatozoidului (ICSI).','Eugene Ermolovich (CRMI) · CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:ICSI.jpg','https://creativecommons.org/licenses/by-sa/3.0/'],
 ['assets/embriologie-ro/0.png','Ovocit uman în metafaza a II-a, examinat în lumină polarizată.',...credits[0]],
 ['assets/genetic/LRRK2.webp','Structura tridimensională și domeniile proteinei LRRK2.','Smith și colab. · 2022 · Fig. 2','https://doi.org/10.3389/fneur.2022.971252','https://creativecommons.org/licenses/by/4.0/'],
 ['assets/ivf-v3/zygote.png','Zigot uman în stadiul celor doi pronuclei.',...credits[1]],
 ['assets/genetic/PRKN.webp','Mecanisme celulare implicate în eliminarea mitocondriilor deteriorate.','Mouton-Liger și colab. · 2017 · Fig. 1','https://doi.org/10.3389/fnmol.2017.00120','https://creativecommons.org/licenses/by/4.0/']]
function fig(i){const [src,cap,by,url,license]=images[i];return `<figure><button id="zoom"><img src="${src}" alt="${cap}">Mărește imaginea ↗</button><figcaption>${cap}<br>${link(url,by)} · ${link(license,'Licență')}</figcaption></figure>`}
$('close').onclick=()=>dialog.close()
let v=[],stage=0,demo=false
const fields=[...common,...common,...calc],steps=[[0,5],[5,9],[9,14],[14,18],[18,23]]
const titles=['Antecedente neurologice','Investigații citogenetice și moleculare','Antecedente neurologice','Investigații citogenetice și moleculare','Contextul genetic al procedurii FIV']
const refs=`<details><summary>Repere metodologice și bibliografie</summary><p>Modelul presupune transmitere mendeliană autozomală simplă, fără mozaicism, variante suplimentare, mutații de novo sau selecție embrionară. Datele declarate necesită verificarea rapoartelor originale în cadrul consilierii genetice.</p><p>${link('https://www.ncbi.nlm.nih.gov/books/NBK1223/','GeneReviews · Forme monogenice de boală Parkinson')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1208/','LRRK2')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK1478/','PRKN')} · ${link('https://www.ncbi.nlm.nih.gov/books/NBK26472/','PINK1')}</p><p>${link('https://www.genome.gov/genetics-glossary/Karyotype','NHGRI · Cariotip')} · ${link('https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/','ASRM · Testarea genetică preimplantațională')} · ${link('https://doi.org/10.1093/brain/awae073','Brain, 2024 · Tabelul 3')}</p></details>`
function page(tag,title,body){
 app.innerHTML=`<div class="tag">${tag}</div><h1 tabindex="-1">${title}</h1>${body}`
 app.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0)
 if($('zoom'))$('zoom').onclick=()=>{dialog.querySelector('img').replaceWith($('zoom').querySelector('img').cloneNode());dialog.showModal()}
}
const btn=(txt,id='next',c='primary')=>`<button id="${id}" class="${c}">${txt}</button>`
const branch=i=>i<9?'Sursa ovocitului':'Sursa spermatozoidului'
const items=i=>[...fields[i].slice(1),unknown,omit]
const numb=x=>x.toFixed(2).replace('.',',')
function field(i){
 return `<label for="q${i}"><b>${String(i+1).padStart(2,'0')}</b> ${fields[i][0]}</label><select autocomplete="off" id="q${i}"><option value="">Selectați răspunsul</option>${items(i).map((t,j)=>`<option value="${j}" ${v[i]===j?'selected':''}>${t}</option>`).join('')}</select>`
}
function clear(){v=[];demo=false;if(dialog.open)dialog.close();show(0)}
$('reset').onclick=clear
function show(n){
 stage=n
 if(!n){
 page('NALIA · Studiu pilot · Previzualizare','Istoricul familial al bolii Parkinson în contextul fertilizării in vitro',`<article><div><p>Chestionarul documentează antecedentele neurologice din cele două ramuri biologice ale familiei și investigațiile genetice disponibile înaintea unei proceduri de fertilizare in vitro (FIV).</p><p>Completați până la nouă întrebări pentru fiecare persoană de la care provin gameții. Calculatorul preia răspunsurile și solicită până la cinci precizări despre procedură și rezultatele genetice.</p><div class="notice"><b>Versiune pentru testare cu date fictive</b><p>Folosiți un caz imaginar. Răspunsurile rămân temporar în memoria paginii și se șterg la reîncărcare. Participarea la o cercetare cu date reale este dezactivată.</p></div><nav>${btn('Începeți chestionarul')}${btn('Deschideți un raport demonstrativ','demo','')}</nav></div>${fig(0)}</article><p>Rezultatul descrie transmiterea unor variante genetice înainte de selecția embrionară. Pentru anumite variante există și estimări publicate privind manifestarea bolii la diferite vârste. Aplicabilitatea lor clinică se evaluează prin consiliere genetică.</p>${refs}`)
 $('next').onclick=()=>{demo=false;show(1)};$('demo').onclick=()=>{demo=true;v=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3];show(6)};return
 }
 if(n===6)return report()
 const [a,b]=steps[n-1],isCalc=n===5,who=a<9?'persoana de la care provine ovocitul':'persoana de la care provine spermatozoidul'
 let lead=isCalc?'Datele celor două ramuri au fost preluate. Întrebările fără obiect sunt omise automat. Verificați concordanța dintre rapoartele ambelor persoane și datele despre procedura FIV.':`Completați această secțiune pentru <b>${who}</b>. În cazul donației, folosiți exclusiv informațiile disponibile despre donator. Pentru datele care lipsesc, selectați „Informație necunoscută”.`
 page(isCalc?'Calculator probabilistic · 5 întrebări':`Studiu pilot · ${n} / 4 · ${branch(a)}`,titles[n-1],`<progress value="${a}" max="23" aria-label="Întrebări parcurse"></progress><p>${lead}</p>${demo?'<div class="notice">Caz demonstrativ precompletat · Ștergeți sesiunea pentru a începe o fișă nouă.</div>':''}<small>Date fictive · Răspunsuri păstrate numai în această pagină</small><article><div>${Array.from({length:b-a},(_,j)=>field(a+j)).join('')}<p role="alert" id="err"></p><nav>${btn('Înapoi','back','')}${btn(isCalc?'Calculați și consultați rezultatul':n===4?'Continuați la calculator':'Continuați')}</nav></div>${isCalc?'<div class="card"><h2>Sinteza fișelor genetice</h2>'+[0,9].map(i=>'<b>'+branch(i)+'</b><p>'+[i+7,i+8].map(j=>items(j)[v[j]]).join(' · ')+'</p>').join('')+'<p>Fiecare fișă poate fi revizuită înainte de calcul.</p><img src="assets/embriologie-ro/icsi.jpg" alt="Microinjecție intracitoplasmatică a spermatozoidului"><small>'+link('https://commons.wikimedia.org/wiki/File:ICSI.jpg','Eugene Ermolovich · CC BY-SA 3.0')+'</small></div>':fig(n)}</article><details><summary>Terminologie</summary><p>Cariotiparea examinează numărul și structura cromozomilor. Testarea moleculară caută modificări la nivelul ADN-ului. Heterozigoția desemnează prezența unei variante pe una dintre cele două copii ale unei gene autozomale.</p></details>`)
 function adapt(){
   for(let j=a;j<b;j++){
     let z=skipValue(j,v),el=$('q'+j)
     if(z!==null){v[j]=z;el.value=z;el.dataset.skip='1'}
     else if(el.dataset.skip){delete el.dataset.skip;v[j]=undefined;el.value=''}
     el.hidden=z!==null;el.previousElementSibling.hidden=z!==null
   }
 }
 adapt()
 function progress(){app.querySelector('progress').value=a+v.slice(a,b).filter(Number.isInteger).length}
 progress()
 for(let i=a;i<b;i++)$('q'+i).onchange=e=>{v[i]=e.target.value===''?undefined:+e.target.value;$('err').textContent='';adapt();progress()}
 $('back').onclick=()=>show(n-1)
 $('next').onclick=()=>{for(let i=a;i<b;i++)if(v[i]===undefined){$('err').textContent='Selectați o opțiune la întrebarea '+(i+1)+'. Puteți alege și „Prefer să omit”.';$('q'+i).focus();return}show(n+1)}
}
function skipValue(j,v){
 const k=j%9,base=j-k
 if(j<18){
  const [dx,f,s,onset,rel,kary,test]=v.slice(base,base+7)
  if(k===3&&dx===3&&f===0&&s===0)return 6
  if(k===4&&f===0&&s===0)return 5
  if((k===7||k===8)&&[5,6].includes(test))return k===7?8:5
 }
 if(j===20&&v[19]===3)return 4
 if(j===22&&v[20]!==undefined&&![0,5].includes(v[20]))return 5
 return null
}
function report(){
 for(let j=0;j<23;j++){const skip=skipValue(j,v);if(skip!==null)v[j]=skip}
 const m=model(v)
 let genetic=m.prob?`<div class="value">${m.prob}%</div>${m.prob===50?'<p>Probabilitatea ca un embrion să moștenească varianta familială <i>LRRK2</i>. În configurația declarată, o persoană este heterozigotă, iar la cealaltă varianta este absentă. Una dintre cele două copii ale genei poartă varianta.</p>':`<p>Probabilitatea ca un embrion să moștenească două copii modificate ale genei <i>${m.gene}</i>, câte una de la fiecare persoană. Transmiterea independentă conduce la ½ × ½ = ¼. În același model, 50% dintre embrioni ar moșteni o singură copie modificată, iar 25% niciuna dintre variantele familiale.</p>`}<p>Calculul se referă la fiecare embrion înaintea selecției. Probabilitatea unei nașteri după un ciclu FIV reprezintă un rezultat distinct.</p>`:'<p><b>Probabilitate nedeterminată pentru această configurație.</b> Datele insuficiente sau neconcordante nu echivalează cu un risc nul.</p><h3>Scenarii mendeliene condiționale (înainte de selecție)</h3><p><b>50%</b> — transmiterea unei variante autozomal dominante dacă un contributor este heterozigot și celălalt nepurtător.</p><p><b>25%</b> — genotip bialelic dacă ambii contributori sunt heterozigoți pentru variante recesive patogene în aceeași genă.</p><p>Aceste procente sunt scenarii teoretice distincte, nu estimări individuale sau limite ale unui interval de încredere. Pentru probabilități condiționale suplimentare, utilizați modulul bayesian din raport.</p><ul>'+m.reasons.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
 page(demo?'Caz fictiv precompletat · Simulare':'Calculator probabilistic · Simulare','Transmitere genetică și manifestare clinică',`<div id="dash"></div><div class="card"><h2>Transmiterea înainte de selecția embrionară</h2>${genetic}</div><div class="notice"><b>Probabilitatea individuală de apariție a bolii Parkinson rămâne nedeterminată.</b> Moștenirea unei variante și apariția bolii sunt evenimente distincte. Un prognostic personal necesită dovezi clinice suplimentare și un model validat pentru populația vizată.</div><div id="experiments"></div>${m.prob?'<h2>Context molecular · '+m.gene+'</h2>'+fig(m.gene==='LRRK2'?2:4):'<h2>Context reproductiv · ICSI</h2>'+fig(0)}<h2>Istoric familial și investigații</h2><p>Antecedentele, vârsta la debut și rezultatele citogenetice orientează evaluarea de specialitate. Ele sunt descrise separat, fără ponderi numerice arbitrare.</p>${m.notes.map(t=>'<p>'+t+'</p>').join('')}<details><summary>Revizuiți răspunsurile și câmpurile omise</summary>${fields.map((f,i)=>`<p><b>${i+1} · ${i<18?branch(i):'FIV'}</b><br>${f[0]}<br><i>${skipValue(i,v)!==null?'Omis automat':items(i)[v[i]]}</i></p>`).join('')}</details>${refs}<nav>${btn('Revizuiți calculatorul','rev','')}${btn('Revizuiți chestionarul','edit','')}${btn('Încheiați și ștergeți sesiunea','end')}</nav>`)
 dashboard(m)
 adaptiveReport()
 $('rev').onclick=()=>show(5);$('edit').onclick=()=>show(1);$('end').onclick=clear
}

function bounds(a,b){const pairs=a.flatMap(x=>b.map(y=>[(1-x)*(1-y),x*(1-y)+(1-x)*y,x*y,1-(1-x)*(1-y)]));return [0,1,2,3].map(i=>[Math.min(...pairs.map(r=>r[i])),Math.max(...pairs.map(r=>r[i]))])}
function familyBounds(v){
 const genes=['LRRK2','PRKN','PINK1','SNCA','VPS35','GBA1','PARK7'];
 return genes.map((gene,g)=>{
 const branch=i=>{
 if(v[i+7]!==g||v[i+6]>3)return {p:[0,1],label:'Statut necunoscut pentru gena analizată'};
 if(v[i+8]===0)return {p:[.5],label:'Heterozigoție declarată'};
 if(v[i+8]===1)return {p:[0],label:'Varianta familială căutată absentă (doar pentru aceasta)'};
 return {p:[0,1],label:'Genotip neclar; necesită clarificare'};
 };
 const a=branch(0),b=branch(9);
 if(a.p.length===2&&b.p.length===2)return null;
 return {gene,mode:[1,2,6].includes(g)?'recesiv':g===5?'susceptibilitate':'dominant',a,b,ranges:bounds(a.p,b.p)};
 }).filter(Boolean)
}
function adaptiveReport(){
 const rows=familyBounds(v),fmt=n=>(100*n).toLocaleString('ro-RO',{maximumFractionDigits:2})+'%',range=r=>r[0]===r[1]?fmt(r[0]):fmt(r[0])+' – '+fmt(r[1]);
 const box=document.createElement('section');box.className='plot';
 box.innerHTML='<div class="tag">Calcul adaptiv · v2</div><h2>Distribuția genetică condițională înainte de selecție</h2><p>Rezultatele descriu variantele declarate, nu probabilitatea totală de Parkinson. Se presupun segregare mendeliană, gameți independenți și, când se compară două rapoarte, aceeași variantă țintă sau variante recesive compatibile clinic. Limitele sunt matematice, nu intervale de încredere.</p>'+
 (rows.length?rows.map(r=>'<div class="card"><h3>'+r.gene+' · '+r.mode+'</h3><p>Ovocit: '+r.a.label+'; spermatozoid: '+r.b.label+'.</p><table><thead><tr><th>Copii ale variantei / alele vizate</th><th>Probabilitate condițională</th></tr></thead><tbody>'+['0 copii','1 copie','2 copii','Cel puțin o copie'].map((l,i)=>'<tr><td>'+l+'</td><td><b>'+range(r.ranges[i])+'</b></td></tr>').join('')+'</tbody></table><p>Categoria genetică de interes: <b>'+range(r.ranges[r.mode==='recesiv'?2:3])+'</b>. '+(r.mode==='susceptibilitate'?'GBA1: transmiterea unei alele de susceptibilitate este distinctă de manifestarea Parkinson.':'')+'</p></div>').join(''):'<p>Nu există o variantă individuală suficient caracterizată pentru un calcul specific genei. Selectați mai jos ipoteze explicite pentru a obține un rezultat numeric exploratoriu.</p>')+
 '<h3>Simulare cu genotip necunoscut</h3><p>Alegeți probabilitatea ipotetică de transmitere prin fiecare gamet (0% pentru nepurtător, 50% pentru heterozigot, 100% pentru două copii transmisibile). Valorile sunt ipoteze, nu estimări deduse din istoricul familial.</p><label for="adaptive-a">Ovocit (%)</label><input id="adaptive-a" type="number" min="0" max="100" step="any"><label for="adaptive-b">Spermatozoid (%)</label><input id="adaptive-b" type="number" min="0" max="100" step="any"><output id="adaptive-out" aria-live="polite"></output>';
 $('dash').after(box);
 const a=$('adaptive-a'),b=$('adaptive-b'),out=$('adaptive-out');
 if(rows.length===1){if(rows[0].a.p.length===1)a.value=100*rows[0].a.p[0];if(rows[0].b.p.length===1)b.value=100*rows[0].b.p[0]}
 function paint(){if(a.value===''||b.value===''||!a.checkValidity()||!b.checkValidity()){out.textContent='Introduceți ambele ipoteze între 0 și 100%.';return}const r=bounds([+a.value/100],[+b.value/100]);out.innerHTML='<p><b>0 copii: '+range(r[0])+' · 1 copie: '+range(r[1])+' · 2 copii: '+range(r[2])+' · cel puțin o copie: '+range(r[3])+'</b></p>'}
 a.oninput=b.oninput=paint;paint();
}

addEventListener('pagehide',clear)
show(0)
