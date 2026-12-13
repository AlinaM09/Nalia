"""Browser regression of the synthetic candidate. Run: python public-educational-pilot-browser-test.py"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect
ROOT = Path(__file__).resolve().parent
URL = (ROOT / "public-educational-pilot-staging.html").as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for viewport in [{"width": 1440, "height": 900}, {"width": 390, "height": 844}]:
        page = browser.new_page(viewport=viewport, accept_downloads=True)
        errors, external = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: external.append(request.url) if request.url.startswith(("http://", "https://")) else None)
        page.goto(URL)
        expect(page.locator("#pilot-items select")).to_have_count(18)
        expect(page.locator("#pilot-q1")).to_be_hidden()
        page.select_option("#pilot-q0", "Da")
        expect(page.locator("#pilot-q1")).to_be_visible()
        page.select_option("#pilot-q1", "Părinte sau frate/soră")
        page.select_option("#pilot-q0", "Nu")
        expect(page.locator("#pilot-q1")).to_be_hidden()
        assert page.locator("#pilot-q1").input_value() == ""
        page.select_option("#pilot-q12", "Da")
        page.select_option("#pilot-q13", "Da")
        expect(page.locator("#pilot-q14")).to_be_visible()
        page.locator("#pilot-reset").click()
        expect(page.locator("#pilot-q14")).to_be_hidden()
        expect(page.locator("#results")).to_be_visible()
        expect(page.locator("#test-params")).to_be_hidden()
        expect(page.locator("#metrics .metric")).to_have_count(5)
        expect(page.locator("#mc-table tr")).to_have_count(4)
        expect(page.locator("#metrics")).to_contain_text("6,00%")
        page.select_option("#evidence", "positive")
        expect(page.locator("#test-params")).to_be_visible()
        expect(page.locator("#results")).to_be_hidden()
        page.get_by_role("button", name="Calculează scenariul").click()
        expect(page.locator("#metrics")).to_contain_text("90,00%")
        expect(page.locator("#metrics")).to_contain_text("10,80%")
        page.fill("#sens", "0")
        page.fill("#spec", "100")
        page.get_by_role("button", name="Calculează scenariul").click()
        expect(page.locator("#calc-error")).to_contain_text("probabilitate zero")
        expect(page.locator("#results")).to_be_hidden()
        page.fill("#sens", "90")
        page.fill("#spec", "90")
        page.select_option("#evidence", "negative")
        page.get_by_role("button", name="Calculează scenariul").click()
        expect(page.locator("#metrics")).to_contain_text("10,00%")
        expect(page.locator("#metrics")).to_contain_text("1,20%")
        with page.expect_download() as downloaded:
            page.locator("#export").click()
        payload = json.loads(downloaded.value.path().read_text())
        assert payload["synthetic"] is True
        assert abs(payload["analytic"]["ivfJoint"] - .012) < 1e-12
        with page.expect_download() as downloaded:
            page.locator("#code").click()
        assert "function kernel" in downloaded.value.path().read_text()
        page.select_option("#model", "prkn")
        page.select_option("#evidence", "none")
        page.get_by_role("button", name="Calculează scenariul").click()
        expect(page.locator("#ped-note")).to_contain_text("Genotip bialelic: 25%")
        page.fill("#pen", "101")
        page.get_by_role("button", name="Calculează scenariul").click()
        assert not page.locator("#pen").evaluate("(el) => el.validity.valid")
        expect(page.locator("#results")).to_be_hidden()
        page.get_by_role("button", name="Resetează").click()
        expect(page.locator("#results")).to_be_visible()
        expect(page.locator("#metrics")).to_contain_text("6,00%")
        expect(page.locator("#test-params")).to_be_hidden()
        assert page.locator("#chart line").count() > 0
        # Print rendering is inspected as a PDF, not a physical printer.
        assert page.pdf(format="A4", print_background=True).startswith(b"%PDF")
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), "Horizontal overflow"
        assert not errors, errors
        assert not external, external
        page.close()
        print("PASS", viewport)
    browser.close()
