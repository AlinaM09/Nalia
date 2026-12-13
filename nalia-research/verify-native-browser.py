"""Native NALIA browser regression; synthetic fictional cases only."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parent.parent
URL=(ROOT/'nalia-current-pilot.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    for viewport in [{'width':1440,'height':900},{'width':390,'height':844}]:
        page=browser.new_page(viewport=viewport,accept_downloads=True)
        errors=[]; external=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r: external.append(r.url) if r.url.startswith(('http://','https://')) else None)
        # Source images are fixed public Wikimedia assets; intercept them in numerical UI tests.
        allowed_images={
            "https://upload.wikimedia.org/wikipedia/commons/0/09/ICSI.jpg",
            "https://upload.wikimedia.org/wikipedia/commons/e/e7/Metaphase_meiosis_II.png",
            "https://upload.wikimedia.org/wikipedia/commons/7/77/%D0%AD%D0%BC%D0%B1%D1%80%D0%B8%D0%BE%D0%BD_%D1%87%D0%B5%D0%BB%D0%BE%D0%B2%D0%B5%D0%BA%D0%B0_%D0%BF%D0%B5%D1%80%D0%B2%D1%8B%D0%B5_%D1%81%D1%83%D1%82%D0%BA%D0%B8_%D1%80%D0%B0%D0%B7%D0%B2%D0%B8%D1%82%D0%B8%D1%8F.png"
        }
        page.route("https://upload.wikimedia.org/**",lambda route: route.fulfill(status=200,content_type="image/svg+xml",body='<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/>') if route.request.url in allowed_images else route.abort())
        page.goto(URL)
        expect(page.locator('.original-figure img')).to_be_visible()
        expect(page.get_by_role('link',name='Acasă — interfața principală NALIA')).to_have_attribute('href','./index.html')
        assert page.locator('iframe').count()==0
        expect(page.locator('#start')).to_be_visible()
        page.locator('#start').click()
        page.locator('#next').click()
        expect(page.locator('#question-error')).to_contain_text('Selectați un răspuns')
        page.select_option('#q0','3');page.select_option('#q1','0');page.select_option('#q2','0')
        expect(page.locator('#field-3')).to_be_hidden()
        expect(page.locator('#field-4')).to_be_hidden()
        page.select_option('#q1','1')
        expect(page.locator('#field-3')).to_be_visible()
        expect(page.locator('#q3')).to_have_value('')
        expect(page.locator('#field-4')).to_be_visible()
        page.select_option('#q3','4');page.select_option('#q4','0')
        page.locator('#next').click()
        page.select_option('#q5','0');page.select_option('#q6','6')
        expect(page.locator('#field-7')).to_be_hidden()
        expect(page.locator('#field-8')).to_be_hidden()
        page.select_option('#q6','0');expect(page.locator('#field-7')).to_be_visible()
        page.select_option('#q7','0');page.select_option('#q8','0')
        page.locator('#next').click()
        page.select_option('#q9','3');page.select_option('#q10','0');page.select_option('#q11','0')
        expect(page.locator('#field-12')).to_be_hidden()
        expect(page.locator('#field-13')).to_be_hidden()
        page.locator('#next').click()
        page.select_option('#q14','0');page.select_option('#q15','0');page.select_option('#q16','0');page.select_option('#q17','1')
        page.locator('#next').click()
        page.select_option('#q18','0');page.select_option('#q19','3')
        expect(page.locator('#field-20')).to_be_hidden()
        expect(page.locator('#field-22')).to_be_hidden()
        page.select_option('#q19','0')
        expect(page.locator('#field-20')).to_be_visible()
        page.select_option('#q20','0');page.select_option('#q21','0');page.select_option('#q22','3')
        page.locator('#next').click()
        expect(page.locator('#automatic-report')).to_be_visible()
        expect(page.locator('#automatic-report')).to_contain_text('50%')
        expect(page.locator('#automatic-report')).to_contain_text('Monte Carlo')
        expect(page.locator('#report-curve svg')).to_be_visible()
        expect(page.locator('#report-readout')).to_contain_text('70')
        page.locator('#advanced-section summary').click()
        expect(page.locator('#bridge')).to_be_visible()
        page.locator('#apply-answers').click()
        expect(page.locator('#mapping-message')).to_contain_text('Confirmați')
        page.locator('#confirm-mapping').check();page.locator('#apply-answers').click()
        expect(page.locator('#ng-form')).to_be_visible()
        expect(page.locator('#ng-t6')).to_have_value('1')
        expect(page.locator('#ng-partner')).to_have_value('0')
        page.fill('#ng-prior','10')
        page.locator('#ng-form button[type=submit]').click()
        expect(page.locator('#ng-out')).to_contain_text('50.00%')
        expect(page.locator('#ng-out')).to_contain_text('Analiză de sensibilitate cu recalcularea posteriorului')
        with page.expect_download() as d:
            page.get_by_role('button',name='Exportă raport sintetic (JSON)').click()
        data=json.loads(d.value.path().read_text())
        assert data['synthetic'] is True and data['questionnaire']['completed']
        assert len(data['questionnaire']['answers'])==23
        assert data['questionnaire']['metrics']['missingAttempts']>=1
        assert abs(data['offspring'][1]-.5)<1e-10
        assert len(data['sensitivity'])==3
        assert data['monteCarlo']['n']==100000
        # Run all conditional reproductive and phenotype branches.
        page.select_option('#ng-context','pgt');page.fill('#ng-se','99');page.fill('#ng-sp','99')
        page.fill('#ng-live','40');page.fill('#ng-ntrans','2')
        page.select_option('#ng-phen','yes')
        for i,v in enumerate(['0','30','60']):page.fill('#ng-r'+str(i),v)
        page.select_option('#ng-d6','yes');page.fill('#ng-a6','60')
        page.locator('#ng-form button[type=submit]').click()
        expect(page.locator('#ng-out')).to_contain_text('PGT-M – scenariu binar')
        expect(page.locator('#ng-out')).to_contain_text('64.00%')
        expect(page.locator('#ng-out')).to_contain_text('Manifestare la 80 ani')
        with page.expect_download() as d:
            page.get_by_role('button',name='Exportă raport sintetic (JSON)').click()
        data=json.loads(d.value.path().read_text())
        assert len(data['pgt']['sensitivity'])==9
        assert len(data['sensitivity'])==9
        assert abs(data['pgt']['residual']-.01)<1e-10
        page.select_option('#ng-phen','no');expect(page.locator('#ng-risks')).to_be_hidden()
        page.select_option('#ng-context','natural');expect(page.locator('#ng-pgt')).to_be_hidden()
        page.locator('#ng-validate').click();expect(page.locator('#ng-validation')).to_contain_text('6/6 teste deterministe')
        with page.expect_download() as d:
            page.locator('#export-answers').click()
        questionnaire=json.loads(d.value.path().read_text())
        # Exercise the local aggregate tool with duplicate and malformed inputs.
        page.goto((ROOT/'nalia-research/native-pilot-analysis.html').as_uri())
        data1=json.dumps(questionnaire).encode()
        page.locator('#files').set_input_files([{'name':'one.json','mimeType':'application/json','buffer':data1},{'name':'duplicate.json','mimeType':'application/json','buffer':data1},{'name':'bad.json','mimeType':'application/json','buffer':b'{}'}])
        page.locator('#run').click()
        expect(page.locator('#status')).to_contain_text('Dubluri: 1')
        expect(page.locator('#status')).to_contain_text('Invalide: 1')
        expect(page.locator('#summary')).to_contain_text('Sesiuni: 1')
        with page.expect_download() as d:page.locator('#export').click()
        report=json.loads(d.value.path().read_text())
        assert report['complete']==1 and len(report['items'])==23
        page.goto(URL);page.locator('#demo').click();page.locator('#reset-session').click()
        expect(page.locator('#start')).to_be_visible()
        expect(page.locator('#family')).to_be_hidden()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 2')
        assert not errors,errors
        assert set(external).issubset(allowed_images),external
        print('PASS native questionnaire, calculator, local analysis and exports',viewport)
        page.close()
    browser.close()
