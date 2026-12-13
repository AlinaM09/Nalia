const burg='#873953',teal='#17695f',ochre='#916221',pct=x=>numb(100*x)+'%'
function pedigree(){
 const code=d=>d===0?1:d===3?0:2
 const gp=k=>[[0,0],[1,0],[0,1],[1,1],[1,2],[2,1]][k]||[2,2]
 const symbol=(x,y,type,c,label,extra='')=>{
 let color=[ '#fffdfa',burg,'#efe5d8'][c],shape=type===0?`<circle cx="${x}" cy="${y}" r="16"/>`:type===1?`<rect x="${x-15}" y="${y-15}" width="30" height="30"/>`:`<path d="M${x} ${y-19}l19 19 -19 19 -19 -19Z"/>`
 return `<g transform="translate(0 0)"><g fill="${color}" stroke="#735061" stroke-width="2">${shape}</g>${c===2?`<text x="${x}" y="${y+6}">?</text>`:''}<text x="${x}" y="${y+39}">${label}</text><text x="${x}" y="${y+59}" fill="${teal}">${extra}</text></g>`
 }
 let a=gp(v[1]),b=gp(v[10])
 const gene=i=>v[i+6]<4&&v[i+7]<7&&v[i+8]===0?common[7][v[i+7]+1]+' · heterozigot':v[i+6]<4&&v[i+8]===1?'Variantă absentă':'Statut neprecizat'
 return `<svg role="img" aria-label="Arbore genealogic pe trei generații. Fiecare ramură include persoana care contribuie cu gameți și părinții biologici ai acesteia." viewBox="0 0 640 329" text-anchor="middle" fill="#48333c" font-size="18"><path d="M90 32H240 M165 32V151 M400 32H550 M475 32V151 M165 151H475 M320 151V268" stroke="#ad8c88" fill="none" stroke-width="2"/>${symbol(90,32,0,a[0],'Mamă')+symbol(240,32,1,a[1],'Tată')+symbol(400,32,0,b[0],'Mamă')+symbol(550,32,1,b[1],'Tată')+symbol(165,151,0,code(v[0]),'Sursa ovocitului',gene(0))+symbol(475,151,1,code(v[9]),'Sursa spermatozoidului',gene(9))+symbol(320,268,2,2,'Descendent ipotetic')}</svg>`
}
function line(data,labels,idx,limit=60,bands=null){
 const mobile=innerWidth<660,w=mobile?410:850,h=mobile?285:295,X=i=>48+(w-85)*(parseFloat(String(labels[i]).replace(',','.'))-Number(String(labels[0]).replace(',','.')))/(Number(labels.at(-1))-Number(String(labels[0]).replace(',','.'))),Y=y=>h-40-y*(h-68)/limit
 const points=d=>d.map((y,i)=>X(i)+','+Y(y)).join(' ')
 let grid=Array.from({length:5},(_,i)=>limit*i/4).map(y=>`<path d="M46 ${Y(y)}H${w-24}" stroke="#e5d9d4"/><text x="39" y="${Y(y)+5}" text-anchor="end">${y}%</text>`).join('')
 const paths=data.map(([c,d])=>`<polyline points="${points(d)}" stroke="${c}" stroke-width="3" fill="none" stroke-linejoin="round"/>${d.map((y,i)=>`<circle cx="${X(i)}" cy="${Y(y)}" r="${i===idx?6:4}" fill="${c}" stroke="white" stroke-width="1.5"/>`).join('')}`).join('')
 return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Evoluția procentelor între reperele afișate" font-size="${mobile?15:18}" fill="#624a52">${grid}${bands?`<polygon points="${points(bands[0])} ${points(bands[1]).split(' ').reverse().join(' ')}" fill="#eac5cd" opacity=".55"/>`:''}${Number.isInteger(idx)&&idx>=0&&idx<labels.length?`<path d="M${X(idx)} 14V${h-35}" stroke="#a57e48" stroke-dasharray="4 4"/>`: ''}${paths}${labels.map((t,i)=>`<text text-anchor="middle" x="${X(i)}" y="${h-12}" font-weight="${i===idx?700:400}">${labels.length>5&&i===idx?'':t}</text>`).join('')}</svg>`
}
function dashboard(m){
 const eligible=v.map((_,i)=>i).filter(i=>skipValue(i,v)===null),known=eligible.filter(i=>v[i]<fields[i].length-1&&(![7,16].includes(i)||v[i]<8)&&(![8,17].includes(i)||v[i]<5))
 const isG=m.gene==='LRRK2'&&v[20]===0&&v[22]<5
 $('dash').innerHTML=`<div class="metric"><div><small>${m.prob===25?'Genotip bialelic':'Transmiterea variantei'}</small><b>${m.prob?m.prob+'%':'Nedeterminată'}</b>${m.gene||'Date insuficiente'}</div><div><small>Informații disponibile</small><b>${known.length} / ${eligible.length}</b>câmpuri aplicabile</div><div><small>Risc clinic individual</small><b>Neestimat</b>Boala Parkinson</div></div>
 <div class="plot"><div class="tag">01 · Genealogie</div><h2>Trei generații biologice</h2>${pedigree()}
 <div class="keys"><span style="--ink:${burg}">Diagnostic declarat</span><span style="--ink:#d7c6b5">? Statut necunoscut</span></div><p class="small">Simbolurile albe indică absența unui diagnostic cunoscut. Romboidul reprezintă un descendent ipotetic. Rudele colaterale sunt rezumate în fișă. Fracția de completitudine exclude câmpurile omise automat și descrie disponibilitatea răspunsurilor, independent de certitudinea clinică.</p></div>
 <div class="plot"><div class="tag">02 · Penetranță și vârstă</div><h2>${isG?'Date de cohortă':'Bibliotecă de referință'}</h2><p>${isG?'Varianta selectată are date publicate la cinci vârste.':'Consultați date de cohortă separat de rezultatul fișei. Valorile se aplică exclusiv variantei și populației descrise în studiu.'}</p>
 <label for="variant">Serie publicată</label><select id="variant"><option>LRRK2 · G2019S</option><option>LRRK2 · R1441G</option><option>GBA1 · cohorte familiale</option></select><div id="series"></div></div>
 <div class="plot"><div class="tag">03 · Procedura FIV</div><h2>Interpretarea testării embrionare</h2><p>${['Calculul mendelian este anterior selecției. La alegerea unui embrion cu PGT-M se interpretează raportul pentru varianta familială.','Pentru embrionul evaluat, raportul PGT-M și limitele tehnice ale testului au prioritate. Un rezultat favorabil pentru varianta vizată lasă deschise celelalte cauze de Parkinson.','Rezultatul PGT-M este în așteptare sau neconcludent. Statutul genetic al embrionului rămâne incert.','PGT-A examinează numărul cromozomilor. Identificarea unei variante monogenice necesită o analiză specifică.','Etapa testării urmează să fie precizată.'][v[21]]||'Statutul testării este necunoscut.'}</p></div>`
 $('variant').selectedIndex=v[20]===5?1:(v[7]===5||v[16]===5)?2:0
 $('variant').onchange=series;series()
 if(v[22]>=5||!m.ref){const block=$('variant').parentElement,d=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Consultați datele publicate pe variante';block.before(d);d.append(summary,block)}
 experiments()
}
function series(){
 const select=$('variant').selectedIndex
 if(select>0){$('series').innerHTML=(select===1?'<p>Într-un studiu familial din Țara Bascilor, penetranța estimată a variantei R1441G a fost de 12,5% până la 65 de ani și 83,4% până la 80 de ani. Cele două puncte oferă informații limitate despre vârstele intermediare.</p>'+link('https://pubmed.ncbi.nlm.nih.gov/20721916/','Ruiz-Martínez și colab., 2010'):'<p>În două cohorte familiale diferite, proporțiile estimate până la 80 de ani au fost de 7,7% și 29,7%. Compoziția genetică și selecția familiilor diferă. Aceste valori provin din studii distincte și nu constituie un interval de încredere individual.</p>'+link('https://pdnexus.org/docs/professionals/practice-tools/PD-Gene-Penetrance-Table.pdf','PD GENEration · Sinteza studiilor GBA1'));return}
 let k=v[22]<5?v[22]:3
 $('series').innerHTML=`<div id="curve"></div><div class="keys"><span style="--ink:${burg}">Purtători</span><span style="--ink:${teal}">Nepurtători</span></div><label for="ageLine">Vârsta urmărită în studiu</label><input id="ageLine" type="range" min="40" max="80" step="10" value="${40+k*10}"><div id="readout" class="notice" aria-live="polite"></div><p class="small">Incidență cumulativă estimată într-o cohortă de adulți, la valorile medii ale factorilor incluși în model. Intervalele descriu incertitudinea estimărilor de grup. Banda roz indică intervalul de încredere de 95% la purtători. Segmentele unesc reperele raportate. ${link('https://doi.org/10.1093/brain/awae073','Brain, 2024 · Tabelul 3')}</p>`
 function paint(){const [a,l,u,b,ll,uu]=cohort[k];$('curve').innerHTML=line([[burg,cohort.map(r=>r[0])],[teal,cohort.map(r=>r[3])]],[40,50,60,70,80],k,60,[cohort.map(r=>r[1]),cohort.map(r=>r[2])]);$('readout').innerHTML=`<b>Până la ${40+10*k} de ani</b><br>Purtători · ${numb(a)}% (IC 95% ${numb(l)}–${numb(u)}%)<br>Nepurtători · ${numb(b)}% (IC 95% ${numb(ll)}–${numb(uu)}%)`}
 $('ageLine').oninput=e=>{k=(+e.target.value-40)/10;paint()}
 $('curve').onclick=e=>{const box=$('curve').querySelector('svg').getBoundingClientRect(),w=innerWidth<660?410:850;k=Math.min(4,Math.max(0,Math.round(((e.clientX-box.left)*w/box.width-48)*4/(w-85))));$('ageLine').value=40+k*10;paint()};paint()
}
function experiments(){
 const controls=(id,label,min,max,value,step=1)=>`<label for="${id}">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`
 const number=(id,label,min,max,step=1)=>`<div><label for="${id}">${label}</label><input id="${id}" type="number" step="${step}" min="${min}" max="${max}" placeholder="${min}–${max}"></div>`
 $('experiments').innerHTML=`<h2>Simulări independente de raport</h2><p>Aceste instrumente facultative folosesc valori fictive, separate de chestionar. Modificările păstrează intact rezultatul genetic al fișei.</p>
 <div class="plot"><details><summary>Naștere după FIV · modelul CDC</summary>
 <p>Exemplu american pentru prima procedură cu ovocite proprii, fără încercări FIV anterioare, când cauza infertilității este necunoscută pacientei. Formula estimează probabilitatea cumulativă a cel puțin unei nașteri cu făt viu după una, două sau trei recoltări și transferurile asociate.</p>
 <p>Model general, independent de PGT-M și de statutul genetic al embrionilor. Aplicați numai în scenarii fictive care îndeplinesc aceste condiții.</p>
 <div class="tiles">${number('yrs','Vârsta la inițierea FIV',20,50)}${number('bmi','IMC (kg/m²)',17,45,.1)}${number('preg','Sarcini anterioare',0,2)}${number('births','Nașteri anterioare cu făt viu',0,2)}</div>
 <p class="small">Pentru ultimele două câmpuri, 2 înseamnă două sau mai multe.</p>${btn('Încărcați un exemplu FIV','example','')}<div id="ivfChart"></div><output id="ivfText"></output>
 <p class="small">${link('https://www.cdc.gov/art/ivf-success-estimator/formulas_new.html','CDC · Coeficienți F4–6')} · ${link('https://www.cdc.gov/art/ivf-success-estimator/','Estimatorul original')} · Implementare NALIA cu IMC introdus direct, limitată la acest subgrup.</p></details></div>
 <div class="plot"><details><summary>Transmitere și actualizare bayesiană</summary><p>Axa orizontală indică LR. Exemplu pentru o variantă autozomală dominantă. Presupunem că un părinte al persoanei evaluate este heterozigot, iar celălalt este nepurtător. Probabilitatea inițială de a fi heterozigot este 50%. Un rezultat de test ipotetic modifică această probabilitate prin raportul de verosimilitate (LR).</p>
 ${controls('prior','Probabilitate inițială de a fi purtător (%)',1,99,50)}${controls('lr','Raport de verosimilitate ipotetic',.1,10,1,.1)}
 <div id="bayesChart"></div><output id="bayesText"></output>
 <p>Probabilitatea actualizată este p × LR / (1 − p + p × LR). În cazul unui partener nepurtător, probabilitatea transmiterii variantei la descendent este jumătate din probabilitatea actualizată. LR = 1 păstrează estimarea inițială.</p>
 <p class="small">Demonstrație a teoremei lui Bayes. Criteriile MDS pentru Parkinson prodromal se adresează evaluării unei persoane și au alt obiectiv decât analiza genetică a embrionului.</p>
 <h2>Analiză de sensibilitate</h2><p>La aceeași vârstă ipotetică, modificați proporția persoanelor afectate în fiecare grup. Calculul include ambele căi de apariție a bolii.</p>
 ${controls('car','Purtători afectați (%)',0,100,30)}${controls('bg','Nepurtători afectați (%)',0,100,3)}
 <output id="sens"></output><p class="small">Rezultatul combină proporțiile prin ponderare. Parametrii sunt sintetici și ilustrează dependența de ipotezele modelului.</p></details></div>
 <div class="plot"><details><summary>Verificare matematică și reproductibilitate</summary>
 <p>100.000 de scenarii sintetice, împărțite în patru serii egale. Tabelul compară proporțiile teoretice și frecvențele simulate.</p>
 <table><tr><th>Model</th><th>Teoretic</th><th>Simulat</th></tr><tr><td>LRRK2</td><td>50%</td><td>50,24%</td></tr><tr><td>PRKN</td><td>25%</td><td>24,89%</td></tr><tr><td>PINK1</td><td>25%</td><td>25,39%</td></tr><tr><td>Bayes</td><td>25,02%</td><td>24,83%</td></tr></table>
 <p>Versiunea pilot raportează recalcularea a 100.000 de seturi de parametri în R 4.5.0 și GNU Octave 9.4.0, cu o abatere numerică maximă față de JavaScript sub 3 × 10⁻¹⁵ pentru formulele testate. Arhiva aferentă nu a fost recuperată la migrare; aceste rezultate nu au fost reverificate independent.</p>
 <p>Într-o cohortă externă de 572 de cicluri, dintre embrionii cu rezultat monogenic interpretabil, 604 din 1.129 (53,50%) în grupul dominant și 167 din 573 (29,14%) în grupul recesiv au fost clasificați cu risc ridicat. Studiul a inclus mai multe afecțiuni și embrioni din aceeași familie. Comparația este descriptivă. Rezultatul urmărit a fost clasificarea genetică embrionară, distinctă de un diagnostic ulterior de Parkinson.</p>
 <p>${link('https://doi.org/10.1007/s10815-025-03416-6','Studiu FIV · Suplimentul 6')} · <span>Arhiva originală de reproducere nu a fost recuperată la migrare.</span></p></details></div>
 <nav>${btn('Tipăriți raportul sau salvați ca PDF','paper','')}</nav>`
 $('paper').onclick=()=>window.print()
 const ids=['yrs','bmi','preg','births']
 function calcIVF(){
 const z=ivf(...ids.map(id=>$(id).validity.valid?$(id).valueAsNumber:NaN))
 $('ivfChart').innerHTML=z?line([[teal,z.map(t=>t*100)]],['1','2','3'],2,100):''
 $('ivfText').textContent=z?z.map((x,i)=>(i+1)+(i?' recoltări':' recoltare')+' · '+pct(x)).join('  /  '):'Completați cele patru câmpuri în limitele indicate. Numărul nașterilor se raportează la numărul sarcinilor.'
 }
 ids.forEach(id=>$(id).oninput=calcIVF);$('example').onclick=()=>{ids.forEach((id,i)=>$(id).value=[32,23,0,0][i]);calcIVF()};calcIVF()
 function bayes(){
 const prior=+$('prior').value/100,lr=+$('lr').value,post=posterior(prior,lr),a=+$('car').value/100,b=+$('bg').value/100
 const x=[.1,2,4,6,8,10,lr].filter((n,i,s)=>s.indexOf(n)===i).sort((a,b)=>a-b)
 $('bayesChart').innerHTML=line([[burg,x.map(k=>posterior(prior,k)*100)],[teal,x.map(k=>posterior(prior,k)*50)]],x.map(n=>String(n).replace('.',',')),x.indexOf(lr),100)
 $('bayesText').innerHTML=`Probabilitate inițială ${pct(prior)} · LR ${numb(lr)}<br><span style="color:${burg}">Purtător după actualizare · ${pct(post)}</span><br><span style="color:${teal}">Transmitere · ${pct(post/2)}</span>`
 $('sens').textContent='Purtători '+pct(a)+' · Nepurtători '+pct(b)+' · Scenariu sintetic ponderat '+pct(mix(post/2,a,b))
 }
 ;['prior','lr','car','bg'].forEach(id=>$(id).oninput=bayes);bayes()
}
