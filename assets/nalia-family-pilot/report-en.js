const burg='#873953',teal='#17695f',ochre='#916221',pct=x=>numb(100*x)+'%'
function pedigree(){
 const code=d=>d===0?1:d===3?0:2
 const gp=k=>[[0,0],[1,0],[0,1],[1,1],[1,2],[2,1]][k]||[2,2]
 const symbol=(x,y,type,c,label,extra='')=>{
 let color=[ '#fffdfa',burg,'#efe5d8'][c],shape=type===0?`<circle cx="${x}" cy="${y}" r="16"/>`:type===1?`<rect x="${x-15}" y="${y-15}" width="30" height="30"/>`:`<path d="M${x} ${y-19}l19 19 -19 19 -19 -19Z"/>`
 return `<g transform="translate(0 0)"><g fill="${color}" stroke="#735061" stroke-width="2">${shape}</g>${c===2?`<text x="${x}" y="${y+6}">?</text>`:''}<text x="${x}" y="${y+39}">${label}</text><text x="${x}" y="${y+59}" fill="${teal}">${extra}</text></g>`
 }
 let a=gp(v[1]),b=gp(v[10])
 const gene=i=>v[i+6]<4&&v[i+7]<7&&v[i+8]===0?common[7][v[i+7]+1]+" · heterozygous":v[i+6]<4&&v[i+8]===1?"Variant absent":"Status unspecified"
 return `<svg role="img" aria-label="Three-generation pedigree. Each branch includes the gamete contributor and their biological parents." viewBox="0 0 640 329" text-anchor="middle" fill="#48333c" font-size="18"><path d="M90 32H240 M165 32V151 M400 32H550 M475 32V151 M165 151H475 M320 151V268" stroke="#ad8c88" fill="none" stroke-width="2"/>${symbol(90,32,0,a[0],"Mother")+symbol(240,32,1,a[1],"Father")+symbol(400,32,0,b[0],"Mother")+symbol(550,32,1,b[1],"Father")+symbol(165,151,0,code(v[0]),"Oocyte source",gene(0))+symbol(475,151,1,code(v[9]),"Sperm source",gene(9))+symbol(320,268,2,2,"Hypothetical offspring")}</svg>`
}
function line(data,labels,idx,limit=60,bands=null){
 const mobile=innerWidth<660,w=mobile?410:850,h=mobile?285:295,X=i=>48+(w-85)*(parseFloat(String(labels[i]).replace(',','.'))-Number(String(labels[0]).replace(',','.')))/(Number(labels.at(-1))-Number(String(labels[0]).replace(',','.'))),Y=y=>h-40-y*(h-68)/limit
 const points=d=>d.map((y,i)=>X(i)+','+Y(y)).join(' ')
 let grid=Array.from({length:5},(_,i)=>limit*i/4).map(y=>`<path d="M46 ${Y(y)}H${w-24}" stroke="#e5d9d4"/><text x="39" y="${Y(y)+5}" text-anchor="end">${y}%</text>`).join('')
 const paths=data.map(([c,d])=>`<polyline points="${points(d)}" stroke="${c}" stroke-width="3" fill="none" stroke-linejoin="round"/>${d.map((y,i)=>`<circle cx="${X(i)}" cy="${Y(y)}" r="${i===idx?6:4}" fill="${c}" stroke="white" stroke-width="1.5"/>`).join('')}`).join('')
 return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Percentage trends between the displayed reference points" font-size="${mobile?15:18}" fill="#624a52">${grid}${bands?`<polygon points="${points(bands[0])} ${points(bands[1]).split(' ').reverse().join(' ')}" fill="#eac5cd" opacity=".55"/>`:''}${Number.isInteger(idx)&&idx>=0&&idx<labels.length?`<path d="M${X(idx)} 14V${h-35}" stroke="#a57e48" stroke-dasharray="4 4"/>`: ''}${paths}${labels.map((t,i)=>`<text text-anchor="middle" x="${X(i)}" y="${h-12}" font-weight="${i===idx?700:400}">${labels.length>5&&i===idx?'':t}</text>`).join('')}</svg>`
}
function dashboard(m){
 const eligible=v.map((_,i)=>i).filter(i=>skipValue(i,v)===null),known=eligible.filter(i=>v[i]<fields[i].length-1&&(![7,16].includes(i)||v[i]<8)&&(![8,17].includes(i)||v[i]<5))
 const isG=m.gene==='LRRK2'&&v[20]===0&&v[22]<5
 $('dash').innerHTML=`<div class="metric"><div><small>${m.prob===25?"Biallelic genotype":"Variant transmission"}</small><b>${m.prob?m.prob+'%':"Undetermined"}</b>${m.gene||"Insufficient data"}</div><div><small>Available information</small><b>${known.length} / ${eligible.length}</b>applicable fields</div><div><small>Individual clinical risk</small><b>Not estimated</b>Parkinson disease</div></div>
 <div class="plot"><div class="tag">01 · Pedigree</div><h2>Three biological generations</h2>${pedigree()}
 <div class="keys"><span style="--ink:${burg}">Reported diagnosis</span><span style="--ink:#d7c6b5">? Unknown status</span></div><p class="small">White symbols indicate absence of a known diagnosis. The diamond represents hypothetical offspring. Collateral relatives are summarised in the questionnaire. The completeness fraction excludes automatically omitted fields and describes availability of responses independently of clinical certainty.</p></div>
 <div class="plot"><div class="tag">02 · Penetrance and age</div><h2>${isG?"Cohort data":"Reference library"}</h2><p>${isG?"The selected variant has published data at five ages.":"Consult cohort data separately from the questionnaire result. Values apply exclusively to the variant and population described in the study."}</p>
 <label for="variant">Published series</label><select id="variant"><option>LRRK2 · G2019S</option><option>LRRK2 · R1441G</option><option>GBA1 · family cohorts</option></select><div id="series"></div></div>
 <div class="plot"><div class="tag">03 · IVF procedure</div><h2>Interpretation of embryo testing</h2><p>${["The Mendelian calculation precedes selection. When selecting an embryo using PGT-M, the report for the familial variant is interpreted.","For an assessed embryo, the PGT-M report and technical limitations of the test take precedence. A favourable result for the targeted variant leaves other causes of Parkinson disease possible.","The PGT-M result is pending or inconclusive. The embryo's genetic status remains uncertain.","PGT-A examines chromosome number. Identification of a monogenic variant requires a specific assay.","The testing stage remains to be clarified."][v[21]]||"Testing status is unknown."}</p></div>`
 $('variant').selectedIndex=v[20]===5?1:(v[7]===5||v[16]===5)?2:0
 $('variant').onchange=series;series()
 if(v[22]>=5||!m.ref){const block=$('variant').parentElement,d=document.createElement('details'),summary=document.createElement('summary');summary.textContent="Consult published data by variant";block.before(d);d.append(summary,block)}
 experiments()
}
function series(){
 const select=$('variant').selectedIndex
 if(select>0){$('series').innerHTML=(select===1?"<p>In a family study in the Basque Country, estimated penetrance of the R1441G variant was 12.5% by age 65 and 83.4% by age 80. The two points provide limited information about intermediate ages.</p>"+link('https://pubmed.ncbi.nlm.nih.gov/20721916/',"Ruiz-Martínez et al., 2010"):"<p>In two distinct family cohorts, estimated proportions by age 80 were 7.7% and 29.7%. Genetic composition and family selection differ. These values come from separate studies and do not constitute an individual confidence interval.</p>"+link('https://pdnexus.org/docs/professionals/practice-tools/PD-Gene-Penetrance-Table.pdf',"PD GENEration · Summary of GBA1 studies"));return}
 let k=v[22]<5?v[22]:3
 $('series').innerHTML=`<div id="curve"></div><div class="keys"><span style="--ink:${burg}">Carriers</span><span style="--ink:${teal}">Non-carriers</span></div><label for="ageLine">Age studied</label><input id="ageLine" type="range" min="40" max="80" step="10" value="${40+k*10}"><div id="readout" class="notice" aria-live="polite"></div><p class="small">Estimated cumulative incidence in an adult cohort, at the mean values of factors included in the model. Intervals describe uncertainty in group estimates. The pink band indicates the 95% confidence interval for carriers. Segments connect reported reference points. ${link('https://doi.org/10.1093/brain/awae073',"Brain, 2024 · Table 3")}</p>`
 function paint(){const [a,l,u,b,ll,uu]=cohort[k];$('curve').innerHTML=line([[burg,cohort.map(r=>r[0])],[teal,cohort.map(r=>r[3])]],[40,50,60,70,80],k,60,[cohort.map(r=>r[1]),cohort.map(r=>r[2])]);$('readout').innerHTML=`<b>By age ${40+10*k} years</b><br>Carriers · ${numb(a)}% (95% CI ${numb(l)}–${numb(u)}%)<br>Non-carriers · ${numb(b)}% (95% CI ${numb(ll)}–${numb(uu)}%)`}
 $('ageLine').oninput=e=>{k=(+e.target.value-40)/10;paint()}
 $('curve').onclick=e=>{const box=$('curve').querySelector('svg').getBoundingClientRect(),w=innerWidth<660?410:850;k=Math.min(4,Math.max(0,Math.round(((e.clientX-box.left)*w/box.width-48)*4/(w-85))));$('ageLine').value=40+k*10;paint()};paint()
}
function experiments(){
 const controls=(id,label,min,max,value,step=1)=>`<label for="${id}">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">`
 const number=(id,label,min,max,step=1)=>`<div><label for="${id}">${label}</label><input id="${id}" type="number" step="${step}" min="${min}" max="${max}" placeholder="${min}–${max}"></div>`
 $('experiments').innerHTML=`<h2>Simulations independent of the report</h2><p>These optional tools use fictional values, separate from the questionnaire. Changes preserve the questionnaire's genetic result.</p>
 <div class="plot"><details><summary>Live birth after IVF · CDC model</summary>
 <p>US example for a first procedure using own oocytes, with no previous IVF attempts, where the cause of infertility is unknown to the patient. The formula estimates the cumulative probability of at least one live birth after one, two or three retrievals and associated transfers.</p>
 <p>General model, independent of PGT-M and embryo genetic status. Apply only to fictional scenarios meeting these conditions.</p>
 <div class="tiles">${number('yrs',"Age at IVF initiation",20,50)}${number('bmi',"BMI (kg/m²)",17,45,.1)}${number('preg',"Previous pregnancies",0,2)}${number('births',"Previous live births",0,2)}</div>
 <p class="small">For the last two fields, 2 means two or more.</p>${btn("Load an IVF example",'example','')}<div id="ivfChart"></div><output id="ivfText"></output>
 <p class="small">${link('https://www.cdc.gov/art/ivf-success-estimator/formulas_new.html',"CDC · Coefficients F4–6")} · ${link('https://www.cdc.gov/art/ivf-success-estimator/',"Original estimator")} · NALIA implementation with directly entered BMI, restricted to this subgroup.</p></details></div>
 <div class="plot"><details><summary>Transmission and Bayesian updating</summary><p>The horizontal axis indicates LR. Example of an autosomal dominant variant. Assume that one parent of the person being assessed is heterozygous and the other is a non-carrier. The initial probability of heterozygosity is 50%. A hypothetical test result changes this probability through the likelihood ratio (LR).</p>
 ${controls('prior',"Initial probability of being a carrier (%)",1,99,50)}${controls('lr',"Hypothetical likelihood ratio",.1,10,1,.1)}
 <div id="bayesChart"></div><output id="bayesText"></output>
 <p>The updated probability is p × LR / (1 − p + p × LR). With a non-carrier partner, the probability of transmission to offspring is half the updated probability. LR = 1 preserves the initial estimate.</p>
 <p class="small">Demonstration of Bayes' theorem. The MDS criteria for prodromal Parkinson disease concern individual assessment and have a different objective from embryo genetic analysis.</p>
 <h2>Sensitivity analysis</h2><p>At the same hypothetical age, vary the proportion of affected individuals in each group. The calculation includes both pathways to disease.</p>
 ${controls('car',"Affected carriers (%)",0,100,30)}${controls('bg',"Affected non-carriers (%)",0,100,3)}
 <output id="sens"></output><p class="small">The result combines the proportions by weighting. Parameters are synthetic and illustrate dependence on model assumptions.</p></details></div>
 <div class="plot"><details><summary>Mathematical verification and reproducibility</summary>
 <p>100,000 synthetic scenarios divided into four equal series. The table compares theoretical proportions with simulated frequencies.</p>
 <table><tr><th>Model</th><th>Theoretical</th><th>Simulated</th></tr><tr><td>LRRK2</td><td>50%</td><td>50.24%</td></tr><tr><td>PRKN</td><td>25%</td><td>24.89%</td></tr><tr><td>PINK1</td><td>25%</td><td>25.39%</td></tr><tr><td>Bayes</td><td>25.02%</td><td>24.83%</td></tr></table>
 <p>The pilot version reports recalculation of 100,000 parameter sets in R 4.5.0 and GNU Octave 9.4.0, with maximum numerical deviation from JavaScript below 3 × 10⁻¹⁵ for the tested formulae. The corresponding archive was not recovered during migration; these results have not been independently reverified.</p>
 <p>In an external cohort of 572 cycles, among embryos with interpretable monogenic results, 604 of 1,129 (53.50%) in the dominant group and 167 of 573 (29.14%) in the recessive group were classified as high risk. The study included several conditions and embryos from the same family. The comparison is descriptive. The outcome was embryonic genetic classification, distinct from a later diagnosis of Parkinson disease.</p>
 <p>${link('https://doi.org/10.1007/s10815-025-03416-6',"IVF study · Supplement 6")} · <span>The original reproducibility archive was not recovered during migration.</span></p></details></div>
 <nav>${btn("Print report or save as PDF",'paper','')}</nav>`
 $('paper').onclick=()=>window.print()
 const ids=['yrs','bmi','preg','births']
 function calcIVF(){
 const z=ivf(...ids.map(id=>$(id).validity.valid?$(id).valueAsNumber:NaN))
 $('ivfChart').innerHTML=z?line([[teal,z.map(t=>t*100)]],['1','2','3'],2,100):''
 $('ivfText').textContent=z?z.map((x,i)=>(i+1)+(i?" retrievals":" retrieval")+' · '+pct(x)).join('  /  '):"Complete all four fields within the indicated limits. Birth counts are relative to pregnancy counts."
 }
 ids.forEach(id=>$(id).oninput=calcIVF);$('example').onclick=()=>{ids.forEach((id,i)=>$(id).value=[32,23,0,0][i]);calcIVF()};calcIVF()
 function bayes(){
 const prior=+$('prior').value/100,lr=+$('lr').value,post=posterior(prior,lr),a=+$('car').value/100,b=+$('bg').value/100
 const x=[.1,2,4,6,8,10,lr].filter((n,i,s)=>s.indexOf(n)===i).sort((a,b)=>a-b)
 $('bayesChart').innerHTML=line([[burg,x.map(k=>posterior(prior,k)*100)],[teal,x.map(k=>posterior(prior,k)*50)]],x.map(n=>String(n).replace('.',',')),x.indexOf(lr),100)
 $('bayesText').innerHTML=`Initial probability ${pct(prior)} · LR ${numb(lr)}<br><span style="color:${burg}">Carrier after updating · ${pct(post)}</span><br><span style="color:${teal}">Transmission · ${pct(post/2)}</span>`
 $('sens').textContent="Carriers "+pct(a)+" · Non-carriers "+pct(b)+" · Weighted synthetic scenario "+pct(mix(post/2,a,b))
 }
 ;['prior','lr','car','bg'].forEach(id=>$(id).oninput=bayes);bayes()
}
