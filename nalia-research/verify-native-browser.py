"""Browser regression of the canonical NALIA calculator; fictional cases only."""
from pathlib import Path
import re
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
        page.wait_for_url(re.compile(r'/nalia-family-pilot\.html(?:\?.*)?
        home=page.get_by_role('link',name='Acasă – interfața principală NALIA')
        expect(home).to_be_visible()
        expect(page.locator('figure img').first).to_be_visible()
        page.wait_for_function("document.querySelector('figure img').naturalWidth > 0")
        assert page.locator('iframe').count()==0
        page.locator('#next').click()
        page.locator('#next').click()
        expect(page.locator('#err')).to_contain_text('Selectați')
        for a,b in [(0,5),(5,9),(9,14),(14,18),(18,23)]:
            for i in range(a,b):
                el=page.locator('#q'+str(i))
                if el.is_visible(): el.select_option(str(answers[i]))
            if a==9:
                expect(page.locator('#q12')).to_be_hidden()
                expect(page.locator('#q13')).to_be_hidden()
                page.select_option('#q10','1')
                expect(page.locator('#q12')).to_be_visible()
                expect(page.locator('#q12')).to_have_value('')
                page.select_option('#q10','0')
                expect(page.locator('#q12')).to_be_hidden()
            page.locator('#next').click()
        expect(page.locator('h1')).to_contain_text('Transmitere genetică')
        expect(page.locator('#app')).to_contain_text('50%')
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
        page.locator('#reset').click()
        expect(page.locator('#demo')).to_be_visible()
        page.locator('#demo').click()
        expect(page.locator('#mc-n')).to_be_visible()
        home.click()
        expect(page).to_have_url(BASE+'index.html')
        page.locator('[data-nalia-category="analysis"]').click()
        page.locator('#nalia-dialog-options').get_by_role('button',name='Calculator integrativ FIV–Parkinson',exact=True).click()
        expect(page).to_have_url(lambda url: urlparse(url).path.endswith('/nalia-family-pilot.html'))
        expect(page.locator('#next')).to_be_visible()
        print('PASS canonical questionnaire, conditional fields, report, Monte Carlo, calibration, reset, and Acasă',viewport)
        page.close()
    browser.close()
finally:
 server.shutdown()
))
        home=page.get_by_role('link',name='Acasă – interfața principală NALIA')
        expect(home).to_be_visible()
        expect(page.locator('figure img').first).to_be_visible()
        page.wait_for_function("document.querySelector('figure img').naturalWidth > 0")
        assert page.locator('iframe').count()==0
        page.locator('#next').click()
        page.locator('#next').click()
        expect(page.locator('#err')).to_contain_text('Selectați')
        for a,b in [(0,5),(5,9),(9,14),(14,18),(18,23)]:
            for i in range(a,b):
                el=page.locator('#q'+str(i))
                if el.is_visible(): el.select_option(str(answers[i]))
            if a==9:
                expect(page.locator('#q12')).to_be_hidden()
                expect(page.locator('#q13')).to_be_hidden()
                page.select_option('#q10','1')
                expect(page.locator('#q12')).to_be_visible()
                expect(page.locator('#q12')).to_have_value('')
                page.select_option('#q10','0')
                expect(page.locator('#q12')).to_be_hidden()
            page.locator('#next').click()
        expect(page.locator('h1')).to_contain_text('Transmitere genetică')
        expect(page.locator('#app')).to_contain_text('50%')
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
        page.locator('#reset').click()
        expect(page.locator('#demo')).to_be_visible()
        page.locator('#demo').click()
        expect(page.locator('#mc-n')).to_be_visible()
        home.click()
        expect(page).to_have_url(BASE+'index.html')
        page.locator('[data-nalia-category="analysis"]').click()
        page.locator('#nalia-dialog-options').get_by_role('button',name='Calculator integrativ FIV–Parkinson',exact=True).click()
        page.wait_for_url(re.compile(r'/nalia-family-pilot\.html(?:\?.*)?
        expect(page.locator('#next')).to_be_visible()
        print('PASS canonical questionnaire, conditional fields, report, Monte Carlo, calibration, reset, and Acasă',viewport)
        page.close()
    browser.close()
finally:
 server.shutdown()
))
        expect(page.locator('#next')).to_be_visible()
        print('PASS canonical questionnaire, conditional fields, report, Monte Carlo, calibration, reset, and Acasă',viewport)
        page.close()
    browser.close()
finally:
 server.shutdown()
