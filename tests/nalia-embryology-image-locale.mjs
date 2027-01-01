import {chromium} from "playwright";
import assert from "node:assert/strict";
import {resolve} from "node:path";
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1280,height:850}});
const page=await context.newPage();
const expected=new Map([...Array.from({length:17},(_,i)=>[`ox-${i+14}.png`,`Fetal brain ultrasound atlas · ${i+14} obstetric weeks`]),
 ["oms-31.png","WHO median 1707 g"],["oms-32.png","WHO median 61 mm"],["oms-37.png","WHO median 90 mm"],["oms-38.png","WHO median 338 mm"],["oms-40.png","WHO median 3617 g"]]);
const visited=new Set(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
async function validate(src){
 const plate=page.locator('#zoom .localized-plate');
 assert.equal(await plate.getAttribute("data-plate-source"),src);
 await page.waitForFunction(()=>{const i=document.querySelector("#nalia-embriologie").shadowRoot.querySelector("#photo");return i.complete&&i.naturalWidth>0;});
 const labels=plate.locator(".plate-label");
 const content=(await labels.allTextContents()).join(" ").replace(/\s+/g," ");
 for(const label of await labels.all())assert.ok(await label.isVisible(),src+" overlay label not visible");
 assert.ok(content.includes(expected.get(src)),src+" missing English label; expected="+JSON.stringify(expected.get(src))+" actual="+JSON.stringify(content)+" labels="+await labels.count());
 assert.doesNotMatch(content,/săptăm|Mediana|Greutatea|Vârsta|Sagital/);
 const geometries=await plate.evaluate(e=>{
  const r=e.getBoundingClientRect(),i=e.querySelector('img').getBoundingClientRect();
  return {imageAligned:Math.abs(r.width-i.width)<1&&Math.abs(r.height-i.height)<1,
   fit:[...e.querySelectorAll('.plate-label')].every(n=>{const b=n.getBoundingClientRect();return b.left>=r.left-.5&&b.top>=r.top-.5&&b.right<=r.right+.5&&b.bottom<=r.bottom+.5&&n.scrollWidth<=n.clientWidth+2&&n.scrollHeight<=n.clientHeight+2})};
 });
 assert.ok(geometries.imageAligned,src+" original and localized display geometry differ");
 assert.ok(geometries.fit,src+" translated overlay text clips or overflows");
 assert.match(await page.locator("#photo").getAttribute("src"),new RegExp("assets/embriologie-ro/"+src.replace(".","\\.")+"$"));
 if(src==="ox-14.png"||src==="oms-31.png"){
  await page.locator("#zoom").click();
  assert.equal(await page.locator("#big .localized-plate").getAttribute("data-plate-source"),src);
  assert.match((await page.locator("#big .localized-plate .plate-label").allTextContents()).join(" ").replace(/\s+/g," "),new RegExp(expected.get(src)));
  await page.locator("#big .localized-plate img").click();
  assert.ok((await page.locator("#big").getAttribute("class")).includes("big"));
  await page.locator("#big button").click();
 }
 visited.add(src);
}
try{
 await context.route("**/*",route=>{
  const u=new URL(route.request().url());
  if(u.origin!=="http://127.0.0.1:8765")return route.abort();
  if(u.pathname==="/")return route.fulfill({contentType:"text/html; charset=utf-8",body:"<!doctype html><html lang='en'><head><meta charset='utf-8'><script>window.stopEmb=()=>{};</script></head><body><section id='motion'></section><script src='/nalia-embriologie.js'></script></body></html>"});
  if(u.pathname==="/nalia-embriologie.js")return route.fulfill({path:resolve("."+u.pathname),contentType:"application/javascript; charset=utf-8"});
  if(u.pathname.startsWith("/assets/"))return route.fulfill({path:resolve("."+u.pathname)});
  return route.abort();
 });
 await page.goto("http://127.0.0.1:8765/");
 const pick=page.locator("#pick");
 await pick.waitFor();
 for(let stage=0;stage<43;stage++){
  await pick.selectOption(String(stage));
  for(const button of await page.locator("#gallery button").all()){
   const src=await button.locator("img").getAttribute("data-plate-source");
   if(!expected.has(src)||visited.has(src))continue;
   if(await button.isVisible())await button.click();
   assert.equal(await page.locator("#photo").getAttribute("data-plate-source"),src);
   await validate(src);
  }
 }
 assert.deepEqual([...visited].sort(),[...expected.keys()].sort());
 // A language switch must restore the original Romanian raster, not modify the source.
 await pick.selectOption("15");
 await page.evaluate(()=>document.documentElement.lang="ro");
 await page.waitForFunction(()=>document.querySelector("#nalia-embriologie").lang==="ro");
 assert.equal(await page.locator("#zoom .localized-plate").count(),0);
 await page.evaluate(()=>document.documentElement.lang="en");
 await page.waitForFunction(()=>document.querySelector("#nalia-embriologie").lang==="en");
 await page.setViewportSize({width:390,height:844});
 for(const stage of [16,38]){
  await pick.selectOption(String(stage));
  const buttons=await page.locator("#gallery button").all();
  for(const b of buttons){const src=await b.locator("img").getAttribute("data-plate-source");if(expected.has(src)){if(await b.isVisible())await b.click();await validate(src);break;}}
 }
 assert.deepEqual(errors,[]);
 console.log("PASS: all 22 embedded Romanian labels translated, original images aligned and unmodified, gallery / zoom / RO switch verified.");
}finally{await browser.close()}
