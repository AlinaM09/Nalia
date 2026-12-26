import unittest,zipfile,hashlib, tempfile,json
from datetime import datetime,timezone
from pathlib import Path
from questionnaire_exports import *
class ExportTests(unittest.TestCase):
    def test_all_versions(self):
        for d in DOMAINS:
            entries=[e for e in CATALOG if e['domain']==d]
            self.assertTrue(entries)
            for e in entries:
                self.assertEqual(len(e['items']),10)
                self.assertTrue(all(len(i['options'])==4 and i['visual_html'] for i in e['items']))
                self.assertEqual(e['source_blob'],BANKS[d][2])
                for i in e['items']:self.assertNotIn('<script',i['visual_html'].lower())
    def fake(self,d):
        e=current(d);p={'instrument':e['instrument'],'stimulus_set':e['stimulus'],'mode':'research','consent_given':True,'consent_version':'test','session_id':'synthetic-test','records':[{'item_id':i['id'],'response':'B','confidence_pct':72,'response_ms':450} for i in e['items']]}
        return e,p
    def test_archive(self):
        d='AMF';e,p=self.fake(d);when=datetime(2026,12,27,tzinfo=timezone.utc)
        ex={'instrument':e['instrument'],'bank_hash':e['bank_hash'],'rows':[{'id':i['id'],'answer':'C','why':'<script>test</script>','source':'DOI fictiv test','ratings':dict.fromkeys(DIMS,4),'note':'Observație test'} for i in e['items']]}
        row=(d,'test','synthetic-test',e['source_blob'],'test','test',when,p)
        expert=(d,'TEST',when,ex)
        with export_zip([row],[expert],d,{}) as h,zipfile.ZipFile(h) as z:
            self.assertIsNone(z.testzip())
            self.assertIn('date-analiza.xlsx',z.namelist())
            self.assertIn('date-originale.json',z.namelist())
            v=z.read('completate/AMF-001.html').decode()
            self.assertEqual(v.count('Răspuns selectat'),10)
            self.assertEqual(v.count('72%'),10)
            self.assertIn(e['items'][0]['question'],html.unescape(v))
            self.assertIn('neaprobat',v)
            expert_html=z.read('specialisti/AMF-completat-001.html').decode()
            self.assertIn('&lt;script&gt;test&lt;/script&gt;',expert_html)
            self.assertNotIn('<script>test',expert_html)
            self.assertIn('160 / 160',expert_html)
            blank=z.read('specialisti/AMF-necompletat.html').decode()
            self.assertNotIn('Răspuns propus de specialist',blank)
            self.assertIn('Justificare științifică',blank)
            self.assertEqual(json.loads(z.read('inventar.json'))['participants'],1)
            for name in z.namelist():
                if name.startswith('assets/'):
                    self.assertEqual(hashlib.sha256(z.read(name)).hexdigest(),name.split('/')[1].split('.')[0])
            self.assertTrue(any(x.startswith('assets/') for x in z.namelist()))
    def test_unknown_and_mismatch(self):
        e,p=self.fake('AMG')
        self.assertIsNone(participant_bank('AMG',p,'incorrect','2026-12-27')[0])
        self.assertIsNone(expert_bank('AMG',{'instrument':e['instrument'],'bank_hash':'bad'}))
        with tempfile.TemporaryDirectory() as d:
            a=Assets(root=Path(d));path=Path(d)/'fake.png';path.write_bytes(b'wrong')
            with self.assertRaises(ValueError):a.read({'filename':'fake.png','sha256':'bad','mime':'image/png'})
    def test_docker_current_assets_when_present(self):
        if not (ROOT/'shared_media').exists():self.skipTest('Production assets only in Docker image')
        for d in DOMAINS:
            e=current(d);a=Assets()
            for item in e['items']:a.visual(item,e)
            self.assertEqual(a.missing,[],d)
if __name__=='__main__':unittest.main()
