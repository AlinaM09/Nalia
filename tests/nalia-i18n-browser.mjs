import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
 await page.locator('#nalia-home-cover button[data-nalia-target="epi"]').click();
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
  console.log('PASS batch 3 IVF and inheritance localization',locale);
  console.log('PASS epigenetics and six newer module dictionaries',locale);
 }
 await page.locator('#rnLanguages [data-locale="ro"]').evaluate(e=>e.click());
 assert.equal(await page.locator('#epipick option[value="3"]').textContent(),'Acetilarea histonelor');
 await page.locator('#rnLanguages [data-locale="en"]').evaluate(e=>e.click());
 assert.equal(await page.locator('#epipick option[value="3"]').textContent(),'Histone acetylation');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
