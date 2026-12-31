import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
 await page.locator('#nalia-home-cover [data-nalia-category="modules"]').click();
 const epiEntry=page.locator('#nalia-category-panel .nalia-page-entry').filter({has:page.getByText('Simulare epigenetică',{exact:true})});
 await epiEntry.waitFor({state:'visible'});
 assert.equal(await epiEntry.count(),1);
 await epiEntry.click();
 await page.locator('#epi').waitFor({state:'visible'});
 const locales=['fr','tr','es','ru','zh','ja','de'];
 for(const locale of locales){
  await page.locator('#rnLanguages [data-locale="'+locale+'"]').evaluate(e=>e.click());
  assert.equal(await page.locator('html').getAttribute('lang'),locale);
  const missing=await page.locator('#epi [data-en]').evaluateAll(es=>es.filter(e=>!window.rnTranslationBatch[e.dataset.en]?.[document.documentElement.lang]).map(e=>e.dataset.en));
  assert.deepEqual(missing,[],locale+' epigenetics static translation coverage');
  for(const [i,id] of ['1KX5','5L06','1ZBB','8HAL'].entries()){
   await page.locator('#epipick').selectOption(String(i));
   const fig=page.locator('[data-nalia-epi-model="'+id+'"]');
   await fig.waitFor();
   assert.equal(await fig.locator('img').getAttribute('src'),'assets/epigenetics/'+id.toLowerCase()+'.png');
   const expected=await page.evaluate(()=>window.rnTranslationBatch['Explanatory teaching diagram'][document.documentElement.lang]);
   assert.equal(await fig.locator('details > summary').textContent(),expected);
   await fig.locator('details > summary').click();
   assert.ok(await fig.locator('details').evaluate(e=>e.open));
  }
  assert.equal(await page.locator('#epipick option[value="3"]').textContent(),await page.evaluate(()=>window.rnTranslationBatch['Histone acetylation'][document.documentElement.lang]));
  assert.equal(await page.locator('#tab-epi').textContent(),await page.evaluate(()=>window.rnTranslationBatch.Epigenetics[document.documentElement.lang]));
  assert.notEqual(await page.locator('#tab-home').textContent(),await page.locator('#tab-epi').textContent());
  const missingNew=await page.evaluate(()=>rnNewModules.flatMap(([id,ro,en,d,de,opts])=>[en,de,...opts.flatMap(o=>[o[1],o[3]])]).filter(key=>!window.rnTranslationBatch[key]?.[document.documentElement.lang]));assert.deepEqual(missingNew,[],locale+' six newer module dynamic dictionaries');
  const batch3Keys=["Home","Resources","In vitro fertilization (IVF)","Parkinson genetics","Embryonic development","Stages of in vitro fertilization","Ovarian stimulation","Gonadotropins support antral follicle growth.","Monitoring and trigger","Ultrasound monitors response; final maturation is triggered individually.","Oocyte retrieval","Ultrasound-guided follicular aspiration.","Fertilization","Conventional IVF or ICSI; the image illustrates ICSI.","Embryo culture","Successive divisions produce blastomeres, followed by morula and blastocyst.","Blastocyst assessment","Embryo development assessment supports decisions about subsequent management.","Embryo transfer","The embryo is placed in the uterine cavity using a catheter.","Pregnancy follow-up","β-hCG provides biochemical information; ultrasound assesses pregnancy location and development.","All NALIA modules","IVF and genetic probability in offspring","All parental genotype combinations","At least one a allele","Two a alleles","Genetic transmission and disease manifestation (penetrance)","Physiological model","Illustrative ovarian cycle (28 days)","Male circadian rhythm (24 hours)"];
  const missingBatch3=await page.evaluate(keys=>keys.filter(key=>!window.rnTranslationBatch[key]?.[document.documentElement.lang]),batch3Keys);
  assert.deepEqual(missingBatch3,[],locale+' IVF and inheritance dictionary coverage');
  const mismatches=await page.evaluate(keys=>[...document.querySelectorAll('[data-en]')].filter(e=>keys.includes(e.dataset.en)&&!e.children.length&&e.textContent.trim()!==window.rnTranslationBatch[e.dataset.en][document.documentElement.lang]).map(e=>e.dataset.en),batch3Keys);
  assert.deepEqual(mismatches,[],locale+' IVF and inheritance rendered leaf text');
  const faqAudit=await page.evaluate(()=>{
    rnFaqRender();
    return rnFAQ.map((row,i)=>{
      const card=document.querySelectorAll('#rnFaq > details')[i], dict=window.rnTranslationBatch, lang=document.documentElement.lang;
      return {translated:!!dict[row[1]]?.[lang]&&!!dict[row[3]]?.[lang], rendered:card?.querySelector('summary')?.textContent===dict[row[1]]?.[lang]&&card?.querySelector('p')?.textContent===dict[row[3]]?.[lang]};
    });
  });
  assert.equal(faqAudit.length,23);
  assert.ok(faqAudit.every(x=>x.translated&&x.rendered),locale+' all 23 FAQ questions and answers');
  const query={fr:'blastocyste',tr:'blastosist',es:'blastocisto',ru:'бластоциста',zh:'囊胚',ja:'胚盤胞',de:'Blastozyste'}[locale];
  const result=await page.evaluate(q=>{
    document.getElementById('rnAsk').value=q;
    document.getElementById('rnSearch').click();
    return Array.from(document.querySelectorAll('#rnAnswer summary'),e=>e.textContent);
  },query);
  const expectedFaq=await page.evaluate(()=>window.rnTranslationBatch['What is a blastocyst?'][document.documentElement.lang]);
  assert.ok(result.includes(expectedFaq),locale+' localized FAQ search: '+query);
  const alertQuery={fr:'hyperstimulation',tr:'hiperstimülasyon',es:'hiperestimulación',ru:'гиперстимуляции',zh:'过度刺激',ja:'過剰刺激',de:'Hyperstimulationssyndrom'}[locale];
  const alertResult=await page.evaluate(q=>{
    document.getElementById('rnAsk').value=q;
    document.getElementById('rnSearch').click();
    return Array.from(document.querySelectorAll('#rnAnswer summary'),e=>e.textContent);
  },alertQuery);
  const expectedAlert=await page.evaluate(()=>window.rnTranslationBatch['What risks and warning signs follow retrieval or transfer?'][document.documentElement.lang]);
  assert.ok(alertResult.includes(expectedAlert),locale+' safety FAQ search: '+alertQuery);
  console.log('PASS all 23 IVF FAQ entries and multilingual search',locale);
  const endoAudit=await page.evaluate(()=>{
    const dict=window.rnTranslationBatch, locale=document.documentElement.lang;
    const missing=new Set(), mismatches=[];
    const lookup=k=>{const v=dict[k]?.[locale];if(!v)missing.add(k);return v;};
    const check=(id,k)=>{const expected=lookup(k);if(expected&&document.getElementById(id).textContent!==expected)mismatches.push(id+': '+k);};
    document.querySelectorAll('#endo [data-en]').forEach(e=>{
      const expected=lookup(e.dataset.en);if(expected&&!e.children.length&&e.textContent!==expected)mismatches.push(e.dataset.en);
    });
    const mode=document.getElementById('endoMode'), day=document.getElementById('endoSlider');
    mode.value='f';mode.dispatchEvent(new Event('change'));
    for(let i=1;i<=28;i++){
      day.value=String(i);day.dispatchEvent(new Event('input'));
      const k=rnDailyEffects[i-1][1],expected=lookup(k);
      if(expected&&document.querySelector('#endoDaily > p').textContent!==expected)mismatches.push('day '+i);
      for(const [j,row] of rnRoles.entries()){
        const v=lookup(row[1]);if(v&&document.querySelectorAll('#endoDaily .rn-endo-hormone span')[j]?.textContent!==v)mismatches.push('role '+j);
      }
    }
    mode.value='m';mode.dispatchEvent(new Event('change'));
    // The circadian module now uses eight physiological bands instead of the legacy fixed explanation.
    // Keep an independent expected-key fixture for the actual published notes and clock details.
    const bands=[
  [
    "Night-time sleep",
    "The curve rises during the second part of the night. Testosterone secretion is influenced by sleep onset and continuity.",
    "At the same clock time, a person working nights may have a different profile."
  ],
  [
    "Around awakening",
    "The rise slows as the curve approaches the morning maximum.",
    "The relatively high levels during this period also reflect endocrine processes associated with sleep in the preceding hours."
  ],
  [
    "Illustrative morning maximum",
    "At 08:00, the curve reaches the maximum selected for this model. The timing of the physiological maximum varies across individuals.",
    "Around the maximum, the slope of the curve approaches zero. Pulsatile LH secretion continues during this interval."
  ],
  [
    "After awakening",
    "The curve declines after the morning maximum. In the body, LH pulses may produce brief increases in testosterone against this declining trend.",
    "Wake time contributes to differences between measurements taken at the same clock time on different days."
  ],
  [
    "Daytime interval",
    "The curve decreases towards evening levels. Leydig cells continue to synthesize testosterone in response to LH.",
    "The curve represents relative change. An afternoon measurement is interpreted in the context of its sampling time."
  ],
  [
    "Afternoon and early evening",
    "As the profile approaches its minimum, the decline slows.",
    "Lower circulating concentrations in the evening may be part of normal daily physiological variation."
  ],
  [
    "Illustrative evening minimum",
    "At 20:00, the profile reaches the conventional minimum of the simulation. Testicular endocrine activity continues.",
    "A relative minimum on this curve does not establish a hormonal deficiency."
  ],
  [
    "Transition to night",
    "The curve begins a new rising interval. The physiological rise depends on the timing of sleep onset.",
    "The model is periodic. After 23:00, the animation returns to 00:00 on the following day."
  ]
];
    for(let hour=0;hour<24;hour++){
      day.value=String(hour);day.dispatchEvent(new Event('input'));
      const band=hour<5?0:hour<8?1:hour===8?2:hour<12?3:hour<16?4:hour<20?5:hour===20?6:7;
      const [title,note,detail]=bands[band];
      check('endoPhase',title);check('endoExplain',note);
      const expected=lookup(detail);
      if(expected&&document.getElementById('clockRead').textContent!==String(hour).padStart(2,'0')+':00 · '+expected)mismatches.push('clock '+hour);
    }
    const slider=document.getElementById('ivfEndoStep');
    const initial=['1 / 5 — Follicular selection and response to FSH','The diagram traces follicular development and the periods during which granulosa cells secrete AMH and inhibin B. The complete sequence takes place over several months. In a natural ovulatory cycle, usually only one follicle reaches ovulation.','In panel A, groups with higher serum FSH levels had, on average, larger follicles after five days of stimulation. Panels B and C show variability in response to recombinant FSH. Points represent study observations, and distributions overlap.'];
    for(let i=0;i<ivfEndoStages.length;i++){
      slider.value=String(i);slider.dispatchEvent(new Event('input'));
      if(i===0){
        check('ivfEndoTitle',initial[0]);check('naturalText',initial[1]);check('stimText',initial[2]);
        for(const [id,key] of [['naturalFol','Folliculogenesis, AMH and inhibin B'],['stimFol','Relationship between FSH and follicular growth after stimulation']]){
          const expected=lookup(key);if(expected&&document.getElementById(id).alt!==expected)mismatches.push(id+' alt');
        }
      }else{
        const title=lookup(ivfEndoStages[i][1]);if(title&&!document.getElementById('ivfEndoTitle').textContent.includes(title))mismatches.push('stage '+i);
        for(const [j,key] of ['natural','stim'].entries()){
          const [imageTitle,description]=newEndoAtlasEN[(i-1)*2+j];
          check(key+'Text',description);
          const expected=lookup(imageTitle);if(expected&&document.getElementById(key+'Fol').alt!==expected)mismatches.push(key+'Fol alt '+i);
        }
      }
    }
    mode.value='f';mode.dispatchEvent(new Event('change'));slider.value='0';slider.dispatchEvent(new Event('input'));
    return {missing:[...missing],mismatches};
  });
  assert.deepEqual(endoAudit.missing,[],locale+' endocrinology missing dictionary keys');
  assert.deepEqual(endoAudit.mismatches,[],locale+' endocrinology rendered daily and stage content');
  console.log('PASS endocrine static text, 28 days, 24 hours and five IVF comparison stages',locale);

  console.log('PASS batch 3 IVF and inheritance localization',locale);
  console.log('PASS epigenetics and six newer module dictionaries',locale);

  // Dictionary presence alone is insufficient: exercise every selector and slider.
  const renderedDynamic=await page.evaluate(()=>{
    const lang=document.documentElement.lang,dict=window.rnTranslationBatch, failures=[];
    const lookup=k=>dict[k]?.[lang];
    for(const [id,,en,,de,opts] of rnNewModules){
      const select=document.getElementById(id+'pick'),out=document.getElementById(id+'result');
      if(!opts.length||!select||!out)continue;
      for(let i=0;i<opts.length;i++){
        select.value=String(i);select.dispatchEvent(new Event('change'));
        if(id==='fertage'){
          // The current atlas replaced the legacy one-line profile result.
          const enProfiles=[["Under 35", "How the ovarian reserve develops", "During fetal development, a single layer of flattened cells surrounds each primary oocyte to form a primordial follicle. These follicles lie in the ovarian cortex and account for most of the ovarian reserve. Their average density is higher in younger women.", "Some resting follicles begin to grow. Most of these regress through follicular atresia, while a small fraction reach ovulation. Atresia therefore accounts for most follicle loss."], ["Ages 35–39", "Decline in follicle numbers", "On average, fewer primordial follicles remain in the ovarian cortex at ages 35–39 than at younger ages. The decline is continuous and its rate varies. Two women of the same age can have different ovarian reserves even when both have regular cycles.", "Clinicians estimate ovarian reserve indirectly using serum anti-Müllerian hormone (AMH) and antral follicle count on ultrasound. The fluid-filled cavity shown here makes antral follicles visible on ultrasound. Both measures help estimate how many oocytes may be retrieved after ovarian stimulation."], ["Age 40 and over", "Ovarian reserve and oocyte maturation", "During the reproductive years after age 40, fewer primordial follicles typically remain. Fewer follicles may therefore respond to ovarian stimulation in a given cycle. Ovulation can continue even with a diminished reserve.", "With age, chromosomes are more likely to segregate unevenly during meiosis. An oocyte may receive an extra chromosome or lack one, a condition called aneuploidy. This can affect embryonic development after fertilisation. Follicle number and chromosome segregation describe distinct aspects of reproductive biology."], ["Advanced paternal age", "Spermatogenesis and paternal age", "Germ cells differentiate into spermatozoa within the seminiferous tubules. This process continues throughout adult life. At the population level, increasing age is associated with lower average semen volume and sperm motility. Progressive motility describes forward movement along a relatively straight path or a broad curve.", "Sperm precursor cells divide repeatedly. Changes in the DNA sequence can arise during replication. The average number of new (<i>de novo</i>) paternal variants detected in offspring increases with paternal age. Their biological significance depends on their location and effect on gene function."]];
          const dict=window.naliaFertageTranslations;
          const plain=s=>s?.replace(/<\/?i>/g,'');
          const expected=enProfiles[i].map(k=>plain(dict?.[k]?.[lang]));
          const card=out.querySelector('.fa-card');
          const actual=[card?.querySelector('div>small')?.textContent,card?.querySelector('h3')?.textContent,...[...(card?.querySelectorAll('div>p')||[])].map(e=>e.textContent)];
          if(expected.some(x=>!x)||JSON.stringify(actual)!==JSON.stringify(expected))failures.push({id,index:i,expected,actual});
          const titles=['Longitudinal section of an ovary','Antral follicle','Ovarian cortex with sparse follicles','Cross section of a seminiferous tubule'];
          const imageTitle=dict?.[titles[i]]?.[lang];
          if(!imageTitle||card?.querySelector('img')?.alt!==imageTitle)failures.push({id,index:i,imageTitle,actual:card?.querySelector('img')?.alt});
          const compare=dict?.['Compare ovarian reserve']?.[lang];
          if(!compare||out.querySelector('summary')?.textContent!==compare)failures.push({id,index:i,compare,actual:out.querySelector('summary')?.textContent});
        }else{
          const expected=lookup(opts[i][3]);
          if(!expected||!out.textContent.startsWith(expected))failures.push({id,index:i,expected,actual:out.textContent.slice(0,200)});
        }
      }
      select.value='0';select.dispatchEvent(new Event('change'));
    }
    const slider=document.getElementById('igp'),out=document.getElementById('igout');
    const before=slider.value;
    for(const value of [slider.min,slider.max,String((Number(slider.min)+Number(slider.max))/2)]){
      slider.value=value;slider.dispatchEvent(new Event('input'));
      const p=Number(slider.value),texts=[...out.querySelectorAll('strong,p')].map(e=>e.textContent);
      const expected=[lookup('Hypothetical penetrance')+': '+p+'%',lookup('Transmission per pregnancy')+': 50%',lookup('Transmission and manifestation by the specified age')+': '+p/2+'%',lookup('Not the total risk of Parkinson disease.')];
      if(JSON.stringify(texts)!==JSON.stringify(expected))failures.push({id:'igp',value:p,expected,texts});
    }
    slider.value=before;slider.dispatchEvent(new Event('input'));
    return failures;
  });
  assert.deepEqual(renderedDynamic,[],locale+' rendered selector results and penetrance slider');
  console.log('PASS rendered results for six newer modules and penetrance slider',locale);

 }

 // Atlas chronology and titles must remain localized after every stage navigation.
 const atlas=page.locator('#nalia-neuro-atlas');
 assert.equal(await atlas.count(),1,'neurodevelopment atlas mounted');
 const readAtlas=async locale=>{
   await page.locator('#rnLanguages [data-locale="'+locale+'"]').evaluate(e=>e.click());
   await page.waitForFunction(l=>document.documentElement.lang===l,locale);
   await atlas.locator('.zNav select').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('change',{bubbles:true}));});
   const result=[];
   for(let i=0;i<14;i++){
     result.push({
       title:await atlas.locator('article h3').textContent(),
       scientific:await atlas.locator('article').evaluate(a=>[a.querySelector('h3+p')?.textContent,...[...a.querySelectorAll('.nd-card p')].map(e=>e.textContent)]),
       age:(await atlas.locator('article .nd-eyebrow').textContent()).split(' · ').slice(1).join(' · ')
     });
     if(i<13)await atlas.locator('.zNav button[data-nd-jump="'+(i+1)+'"]').evaluate(e=>e.click());
   }
   assert.ok(result.every(x=>x.title.trim()&&x.age.trim()),locale+' atlas chronology populated');
   assert.equal(new Set(result.map(x=>x.title)).size,14,locale+' 14 distinct stage titles');
   return result;
 };
 const atlasEnglish=await readAtlas('en');
 for(const locale of ['ro',...locales]){
   const localized=await readAtlas(locale);
   assert.ok(localized.every((x,i)=>x.age!==atlasEnglish[i].age),locale+' all 14 chronology entries localized');
   // Some valid biomedical cognates are identical to the English spelling.
   const identicalTitles={fr:[1,8],de:[1]}[locale]||[];
   assert.ok(localized.every((x,i)=>identicalTitles.includes(i)?x.title===atlasEnglish[i].title:x.title!==atlasEnglish[i].title),locale+' all 14 titles localized');
   for(let i=10;i<14;i++){
     assert.equal(localized[i].scientific.length,3,locale+' stage '+(i+1)+' scientific fields');
     assert.ok(localized[i].scientific.every((v,j)=>v&&v!==atlasEnglish[i].scientific[j]),locale+' stage '+(i+1)+' scientific text localized');
   }
   console.log('PASS full scientific text of aging and Parkinson stages 11–14',locale);
   console.log('PASS neurodevelopment 14 stage titles and age ranges',locale);
 }
 await page.locator('#rnLanguages [data-locale="ro"]').evaluate(e=>e.click());
 assert.equal(await page.locator('#epipick option[value="3"]').textContent(),'Acetilarea histonelor');
 await page.locator('#rnLanguages [data-locale="en"]').evaluate(e=>e.click());
 assert.equal(await page.locator('#epipick option[value="3"]').textContent(),'Histone acetylation');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
