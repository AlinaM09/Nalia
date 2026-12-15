"""Isolated UI/WSGI tests. Fixture text only; no DB or participants."""
import hashlib
import unittest
from pathlib import Path
from unittest.mock import Mock
from collector import BANKS
from research_ui import render_bank, check_manifest
from research_application import build_research_app

ROOT=Path(__file__).resolve().parents[2]
def fixture():
    notice="FIXTURE ONLY — not a research authorization."
    agreement="FIXTURE ONLY — affirmative statement."
    return dict(launch_authorized=True,approval_reference="TEST ONLY",
        consent_version="TEST-UI-1",operator="TEST",retention_policy="TEST",
        withdrawal_policy="TEST",hosting_authorization="TEST",
        shared_cohort_recruitment_authorized=True,bank_blobs={d:v[2] for d,v in BANKS.items()},
        consent_text=notice,consent_agreement=agreement,
        consent_sha256=hashlib.sha256((notice+"\n\n"+agreement).encode()).hexdigest())

class ResearchUITests(unittest.TestCase):
    def test_all_banks(self):
        for d,(instrument,stimulus,_) in BANKS.items():
            with self.subTest(d=d):
                page=render_bank(d,ROOT,fixture())
                self.assertIn('id="participation-consent" required',page)
                self.assertIn('id="nalia-research-config"',page)
                self.assertIn('src="/research/client.js" defer',page)
                self.assertIn('window.NaliaResearchClient?.complete(payload())',page)
                self.assertIn(stimulus,page)
                self.assertIn(instrument,page)
                self.assertNotIn('src="nalia-prof-client-demo.js"',page)
                self.assertNotIn('NALIA-DEMO-CONSENT-1.0',page)
                self.assertIn('TEST-UI-1',page)
    def test_consent_integrity(self):
        m=fixture(); m["consent_text"]+=" altered"
        with self.assertRaises(ValueError):check_manifest(m)
        m=fixture();m["consent_agreement"]+=" altered"
        with self.assertRaises(ValueError):check_manifest(m)
        m=fixture();m["consent_version"]="DRAFT-1"
        with self.assertRaises(ValueError):check_manifest(m)
    def test_routes_without_database(self):
        m=fixture()
        receiver=Mock();receiver.m=m
        app=build_research_app(receiver,"https://example.invalid",ROOT,m)
        for path in ("/amg","/aml","/amf","/bfkt","/research/client.js"):
            result=[]
            body=b"".join(app({"PATH_INFO":path,"REQUEST_METHOD":"GET"},lambda s,h:result.append(s)))
            self.assertTrue(result[0].startswith("200"))
            self.assertTrue(body)
        for path in ("/export/AMG.csv","/admin"):
            result=[]
            app({"PATH_INFO":path,"REQUEST_METHOD":"GET"},lambda s,h:result.append(s))
            self.assertTrue(result[0].startswith("503"))
        receiver.join.assert_not_called()
        receiver.submit.assert_not_called()
if __name__=="__main__":unittest.main()
