"""Browser regression of the canonical NALIA calculator; fictional cases only."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parent.parent
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
BASE=f"http://127.0.0.1:{server.server_port}/"
answers=[3,1,0,4,0,0,0,0,0,3,0,0,6,5,0,0,0,1,0,0,0,0,3]
try:
 with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    for viewport in [{'width':1440,'height':900},{'width':390,'height':844}]:
        page=browser.new_page(viewport=viewport)
        errors=[]; foreign=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: foreign.append(r.url) if not r.url.startswith(BASE) and urlparse(r.url).scheme in ('http','https') else None)
        page.goto(BASE+'nalia-current-pilot.html')
        page.wait_for_url(lambda url: urlparse(url).path.endswith('/nalia-family-pilot.html'))
        home=page.get_by_role('link',name='Acasă – interfața principală NALIA')
        expect(home).to_be_visible()
        expect(page.locator('figure img').first).to_be_visible()
        page.wait_for_function("document.querySelector('figure img').naturalWidth > 0")
        assert page.locator('iframe').count()==0
        page.locator('#next').click()
        page.locator('#next').click()
        expect(page.locator('#err')).to_contain_text('Selectați')
        # Reproductive context, then one adaptive screen per biological source.
        for stage,ids in [(1,[18,21]),(2,[0,1,2,3,6,7,8,4,5]),(3,[9,10,11,12,15,16,17,13,14]),(4,[19,20,22])]:
            for i in ids:
                el=page.locator('#q'+str(i))
                if i in (4,5,13,14,22) and page.locator('#optional-info').is_visible():
                    if page.locator('#optional-info').get_attribute('open') is None:
                        page.locator('#optional-info summary').click()
                if el.is_visible(): el.select_option(str(answers[i]))
            if stage==3:
                expect(page.locator('#q12')).to_be_hidden()
                expect(page.locator('#q13')).to_be_hidden()
                page.select_option('#q10','1')
                expect(page.locator('#q12')).to_be_visible()
                expect(page.locator('#q12')).to_have_value('')
                page.select_option('#q10','0')
                expect(page.locator('#q12')).to_be_hidden()
            page.locator('#next').click()
        expect(page.locator('h1')).to_contain_text('Simulare genetică și repere de cohortă')
        expect(page.locator('#app')).to_contain_text('Raport demonstrativ pentru un caz fictiv.')
        expect(page.locator('#app')).to_contain_text('50%')
        expect(page.locator('#dash')).to_contain_text('27,89%')
        expect(page.locator('#dash')).to_contain_text('Estimarea clinică individuală a descendentului nu este disponibilă')
        expect(page.locator('#public-curve svg polyline')).to_have_count(3)
        assert page.locator('#app input, #app select, #app textarea').count()==0
        assert page.locator('#specialist,#scenario-a,#scenario-b,#nalia-advanced').count()==0
        # The research laboratory is accessible only through a separate explicit synthetic route.
        page.goto(BASE+'nalia-family-pilot.html?mode=research')
        page.locator('#demo').click()
        page.get_by_text('Laborator științific — exclusiv cercetare',exact=True).click()
        page.locator('#specialist').click()
        page.locator('#nalia-advanced > summary').click()
        expect(page.locator('#mc-n')).to_have_value('100000')
        page.locator('#mc-run').click()
        expect(page.locator('#mc-out')).not_to_be_empty()
        page.locator('#cal-example').click()
        expect(page.locator('#cal-out')).to_contain_text('N=500')
        expect(page.locator('#cal-out')).to_contain_text('Brier Score')
        page.locator('#cal-data').fill('p,y\n1.2,0')
        page.locator('#cal-run').click()
        expect(page.locator('#cal-out')).to_contain_text('Date invalide')
        expect(page.get_by_role('link',name='Evaluare independentă (specialiști)')).to_be_visible()
        assert not errors,errors
        assert not foreign,foreign
        page.goto(BASE+'nalia-family-pilot.html')
        expect(page.locator('#demo')).to_be_visible()
        # No reports: three screens, ten core responses, no genotype or test-performance inputs.
        page.locator('#next').click()
        page.select_option('#q18','4')
        page.select_option('#q21','4')
        page.locator('#next').click()
        for base in (0,9):
            for i,answer in [(0,'4'),(1,'6'),(2,'4'),(6,'7')]:
                page.select_option('#q'+str(base+i),answer)
            expect(page.locator('#q'+str(base+3))).to_be_hidden()
            expect(page.locator('#q'+str(base+7))).to_be_hidden()
            expect(page.locator('#q'+str(base+8))).to_be_hidden()
            page.locator('#next').click()
        expect(page.locator('h1')).to_contain_text('Simulare genetică și repere de cohortă')
        expect(page.locator('#app')).to_contain_text('Raport demonstrativ pentru un caz fictiv.')
        expect(page.locator('#dash')).to_contain_text('Estimare individuală indisponibilă')
        assert page.locator('#population-benchmark b').all_text_contents()==['2%','1%']
        expect(page.locator('#epidemiology-curve svg polyline')).to_have_count(2)
        expect(page.locator('#epidemiology-curve svg circle')).to_have_count(4)
        assert page.locator('#app input, #app select, #app textarea').count()==0
        assert not errors,errors
        page.locator('#reset').click()
        page.locator('#demo').click()
        expect(page.locator('#dash')).to_contain_text('27,89%')
        expect(page.locator('#dash')).to_contain_text('Estimarea clinică individuală a descendentului nu este disponibilă')
        expect(page.locator('#public-curve svg polyline')).to_have_count(3)
        assert page.locator('#app input, #app select, #app textarea').count()==0
        for img in page.locator('#app img').all():
            expect(img).to_be_visible()
        page.wait_for_function("Array.from(document.querySelectorAll('#app img')).every(i=>i.complete&&i.naturalWidth>0)")
        home.click()
        expect(page).to_have_url(BASE+'index.html')
        # The large homepage initializes its navigation asynchronously after parsing.
        # Wait for the actual dialog created by the navigation script before clicking.
        expect(page.locator('#nalia-cover-dialog')).to_be_attached(timeout=30000)
        expect(page.locator('#nalia-home-cover')).to_be_visible(timeout=30000)
        page.locator('[data-nalia-category="analysis"]').click()
        expect(page.locator('#nalia-cover-dialog')).to_be_visible()
        options=page.locator('#nalia-dialog-options button')
        expect(options).to_have_count(1)
        assert options.first.inner_text().strip() in ('Calculator integrativ FIV–Parkinson','Integrated IVF–Parkinson calculator'), options.all_inner_texts()
        options.first.click()
        page.wait_for_url(lambda url: urlparse(url).path.endswith('/nalia-family-pilot.html'))
        assert urlparse(page.url).path.endswith('/nalia-family-pilot.html'), page.url
        expect(page.locator('#next')).to_be_visible()
        print('PASS canonical questionnaire, conditional fields, report, Monte Carlo, calibration, reset, and Acasă',viewport)
        page.close()
    browser.close()
finally:
 server.shutdown()
