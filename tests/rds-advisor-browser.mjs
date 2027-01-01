import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
const base=process.env.NALIA_URL||'http://127.0.0.1:8765/';
for(const [name,engine,viewport] of [['Chromium',chromium,{width:1280,height:900}],['WebKit mobile',webkit,{width:390,height:844}]]){
 const browser=await engine.launch({headless:true});
 try {
  const page=await browser.newPage({viewport,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const response=await page.goto(new URL('nalia-research-data.html',base).href,{waitUntil:'domcontentloaded'});
  assert(response?.ok());
  await page.locator('#advisor-heading').waitFor();
  assert.equal(await page.locator('#advisor-apply').isDisabled(),true);
  assert.match(await page.locator('#advisor-structural').innerText(),/Importați/);
  const choice=async(id,value)=>page.locator('#advisor-'+id).selectOption(value);
  await choice('goal','compare');await choice('type','numeric');await choice('units','independent');await choice('design','two');await choice('compareTarget','means');
  assert.match(await page.locator('#advisor-recommendation').innerText(),/Welch/);
  await choice('assumptions','violated');assert.equal(await page.locator('#advisor-apply').isDisabled(),true);
  await choice('assumptions','checked');await page.locator('#advisor-apply').click();assert.equal(await page.locator('#method').inputValue(),'welch');
  await page.locator('#file').setInputFiles({name:'advisor-demo.csv',mimeType:'text/csv',buffer:Buffer.from('score,group,before,after,observed,prob\n1,A,1,2,0,0.2\n3,A,2,4,0,0.3\n4,B,3,5,1,0.8\n7,B,4,9,1,0.7\n')});
  await page.locator('#load').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('4 observații'));
  await page.locator('#a').selectOption('score');await page.locator('#b').selectOption('group');assert.equal(await page.locator('#advisor-structural').getAttribute('data-status'),'ok');
  await page.locator('#run').click();assert.equal(await page.locator('#export').isDisabled(),false);assert.match(await page.locator('#summary').innerText(),/4 observații eligibile/);
  await page.locator('#b').selectOption('score');assert.equal(await page.locator('#advisor-structural').getAttribute('data-status'),'error');
  await choice('goal','evaluate');await choice('type','binary');await choice('predictions','yes');await page.locator('#advisor-apply').click();assert.equal(await page.locator('#method').inputValue(),'binary');
  await page.locator('#a').selectOption('observed');await page.locator('#b').selectOption('prob');assert.equal(await page.locator('#advisor-structural').getAttribute('data-status'),'ok');await page.locator('#run').click();assert.match(await page.locator('#results').innerText(),/AUC/);
  for(const m of ['describe','paired','correlation','regression','welch','paired_t','variance_ratio','paired_effect','anova','ols','binary']){await page.locator('#method').selectOption(m);assert.equal(await page.locator('#advisor-method-guide dt').count(),6);assert(await page.locator('#advisor-method-guide h4').innerText());}
  await choice('goal','compare');await choice('type','numeric');await choice('units','clustered');assert.equal(await page.locator('#advisor-apply').isDisabled(),true);
  await page.locator('#clear').click();assert.match(await page.locator('#advisor-structural').innerText(),/Importați/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow');
  assert.deepEqual(errors,[]);
  console.log(name+': PASS — advisor, independent/paired design logic, unsupported design warnings, import, column validation, analysis integration, eleven method cards and clearing');
 }finally{await browser.close()}
}
