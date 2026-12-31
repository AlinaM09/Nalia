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
            manifest=dict(line.split('  ',1)[::-1] for line in z.read('SHA256SUMS').decode().splitlines())
            self.assertEqual(set(manifest),set(z.namelist())-{'SHA256SUMS'})
            for name,digest in manifest.items():self.assertEqual(hashlib.sha256(z.read(name)).hexdigest(),digest)
            from openpyxl import load_workbook
            w=load_workbook(io.BytesIO(z.read('date-analiza.xlsx')),read_only=True)
            self.assertEqual(w['Punctaje']['D3'].value,160)
            self.assertEqual(w['Participanți']['M2'].value,'B')
            self.assertEqual(json.loads(z.read('date-originale.json')),json.loads(dump(raw_dataset([row],[expert]))))
    def test_unknown_and_mismatch(self):
        e,p=self.fake('AMG')
        self.assertIsNone(participant_bank('AMG',p,'incorrect','2026-12-27')[0])
        self.assertIsNone(expert_bank('AMG',{'instrument':e['instrument'],'bank_hash':'bad'}))
        with tempfile.TemporaryDirectory() as d:
            a=Assets(root=Path(d));path=Path(d)/'fake.png';path.write_bytes(b'wrong')
            with self.assertRaises(ValueError):a.read({'filename':'fake.png','sha256':'bad','mime':'image/png'})
    def test_private_export_routes(self):
        from unittest.mock import patch
        import admin_app as appmod
        e,p=self.fake('AMF');when=datetime(2026,12,27,tzinfo=timezone.utc)
        ex={'instrument':e['instrument'],'bank_hash':e['bank_hash'],'rows':[{'id':i['id'],'answer':'C','why':'Test sintetic','source':'Test','ratings':dict.fromkeys(DIMS,4),'note':'Test'} for i in e['items']]}
        row=('AMF','test','synthetic-test',e['source_blob'],'test','test',when,p)
        expert=('AMF','TEST',when,ex)
        token=hashlib.sha256(('AMF|TEST|'+str(when)).encode()).hexdigest()
        paths=['/questionnaires/pdf/blank/'+entry_id(e),'/questionnaires/pdf/expert_blank/AMF','/questionnaires/pdf/participant/synthetic-test','/questionnaires/pdf/expert/'+token]
        client=appmod.app.test_client()
        with patch.object(appmod,'auth',return_value=False),patch.object(appmod,'questionnaire_data',side_effect=AssertionError('Unauthorized data read')):
            for path in paths+['/questionnaires/export/ALL.zip','/questionnaires/export/ALL.json','/questionnaires/export/ALL.xlsx']:
                self.assertEqual(client.get(path).status_code,403)
        with patch.object(appmod,'auth',return_value=True),patch.object(appmod,'questionnaire_data',return_value=([row],[expert])):
            html_response=client.get('/questionnaires').get_data(as_text=True)
            for path in paths:
                self.assertIn(path,html_response)
                with client.get(path) as r:
                    self.assertEqual(r.status_code,200,path)
                    self.assertTrue(r.data.startswith(b'%PDF-'))
                    self.assertIn('attachment',r.headers['Content-Disposition'])
                    self.assertIn('no-store',r.headers['Cache-Control'])
            r=client.get('/questionnaires/export/AMF.json')
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.get_json(),json.loads(dump(raw_dataset([row],[expert]))))
            r=client.get('/questionnaires/export/AMF.xlsx')
            self.assertEqual(r.status_code,200)
            self.assertTrue(r.data.startswith(b'PK'))
            self.assertEqual(client.get('/questionnaires/export/AMF.exe').status_code,404)
            self.assertEqual(client.get('/questionnaires/pdf/unknown/foo').status_code,404)
    def test_docker_current_assets_when_present(self):
        if not (ROOT/'shared_media').exists():self.skipTest('Production assets only in Docker image')
        for d in DOMAINS:
            e=current(d);a=Assets()
            for item in e['items']:a.visual(item,e)
            self.assertEqual(a.missing,[],d)
            self.assertTrue(render_pdf(render(e,'blank',Assets())).startswith(b'%PDF-'),d)
    def test_english_catalog_and_archive(self):
        from questionnaire_exports_en import (TEXT,VISUAL,text_item,translate_visual,EnglishAssets,render_en,export_zip_en,dataset_en)
        from openpyxl import load_workbook
        for e in CATALOG:
            for i in e['items']:
                v=text_item(i)
                self.assertEqual(len(v['options']),4)
                translate_visual(i['visual_html'],strict=True)
            for x in e['intro']:self.assertTrue(TEXT[x])
        self.assertEqual(len(TEXT),385)
        self.assertEqual(len(VISUAL),266)
        rows=[]
        for d in DOMAINS:
            e,p=self.fake(d)
            row=(d,'test','synthetic-'+d,e['source_blob'],'test','test',datetime(2026,12,27,tzinfo=timezone.utc),p)
            rows.extend([row]*30)
        keys_test={d:dict.fromkeys([i['id'] for i in current(d)['items']],'B') for d in DOMAINS}
        translated=dataset_en(rows,keys_test)
        self.assertEqual(len(translated),120)
        self.assertEqual(sum(len(x['items']) for x in translated),1200)
        self.assertTrue(all(x['score']==10 for x in translated))
        self.assertEqual(translated[0]['original_payload'],rows[0][-1])
        for d in DOMAINS:
            e,p=self.fake(d)
            content=render_en(e,'participant',EnglishAssets(),payload=p,metadata={'domain':d},keys=keys_test)
            self.assertIn('lang="en"',content)
            self.assertEqual(content.count('Selected answer'),10)
            self.assertEqual(content.count('72%'),10)
            self.assertEqual(content.count('450 ms'),10)
            self.assertEqual(content.count('<li class="option'),40)
            self.assertTrue(render_pdf(content,lang='en').startswith(b'%PDF-'))
        with export_zip_en(rows,'ALL',keys_test) as h,zipfile.ZipFile(h) as z:
            self.assertIsNone(z.testzip())
            self.assertEqual(len([x for x in z.namelist() if x.startswith('completed/')]),120)
            self.assertEqual(json.loads(z.read('data-en.json')),json.loads(dump(translated)))
            self.assertEqual(json.loads(z.read('data-original.json')),json.loads(dump(raw_dataset(rows,[]))))
            manifest=dict(line.split('  ',1)[::-1] for line in z.read('SHA256SUMS').decode().splitlines())
            self.assertEqual(set(manifest),set(z.namelist())-{'SHA256SUMS'})
            for name,digest in manifest.items():self.assertEqual(hashlib.sha256(z.read(name)).hexdigest(),digest)
            w=load_workbook(io.BytesIO(z.read('data-en.xlsx')),read_only=True)
            self.assertEqual(w['Participants'].max_row,1201)
            self.assertEqual(w['Scores'].max_row,121)
    def test_english_private_routes(self):
        from unittest.mock import patch
        import admin_app as appmod
        e,p=self.fake('AMF');row=('AMF','test','synthetic-test',e['source_blob'],'test','test',datetime(2026,12,27,tzinfo=timezone.utc),p)
        client=appmod.app.test_client()
        paths=['/questionnaires/en/export/ALL.'+ext for ext in ('zip','json','xlsx')]+['/questionnaires/view/participant/synthetic-test?lang=en','/questionnaires/pdf/participant/synthetic-test?lang=en']
        with patch.object(appmod,'auth',return_value=False),patch.object(appmod,'questionnaire_data',side_effect=AssertionError('Unauthorized data read')):
            for path in paths:self.assertEqual(client.get(path).status_code,403)
        with patch.object(appmod,'auth',return_value=True),patch.object(appmod,'questionnaire_data',return_value=([row],[])):
            self.assertIn('Completed and blank questionnaires + specialist evaluations — English ZIP',client.get('/questionnaires').get_data(as_text=True))
            for path in paths:
                with client.get(path) as r:
                    self.assertEqual(r.status_code,200,path)
                    self.assertIn('no-store',r.headers['Cache-Control'])
            self.assertEqual(client.get('/questionnaires/en/export/ALL.json').get_json()[0]['original_payload'],p)
            self.assertEqual(client.get('/questionnaires/view/expert_blank/AMF?lang=en').status_code,200)

    def test_admin_export_language_preferences(self):
        from unittest.mock import patch
        import admin_app as appmod
        client=appmod.app.test_client()
        e,p=self.fake('AMF')
        row=('AMF','test','synthetic-test',e['source_blob'],'test','test',datetime(2026,12,27,tzinfo=timezone.utc),p)
        with patch.object(appmod,'auth',return_value=True),patch.object(appmod,'questionnaire_data',return_value=([row],[])):
            page=client.get('/questionnaires?lang=en')
            self.assertIn('lang="en"',page.get_data(as_text=True))
            self.assertIn('/questionnaires/pdf/participant/synthetic-test?lang=en',page.get_data(as_text=True))
            self.assertIn('PDF RO',page.get_data(as_text=True))
            self.assertIn('Full original archive ZIP (RO)',page.get_data(as_text=True))
            self.assertIn('lang="en"',client.get('/questionnaires/view/participant/synthetic-test').get_data(as_text=True))
            self.assertIn('lang="ro"',client.get('/questionnaires/view/participant/synthetic-test?lang=ro').get_data(as_text=True))
            self.assertTrue(client.get('/questionnaires/pdf/participant/synthetic-test?lang=en').data.startswith(b'%PDF-'))
            appmod.pdf_lock.acquire()
            try:
                for lang,message in [('en','Another PDF download is in progress'),('ro','O altă descărcare PDF este în curs')]:
                    response=client.get('/questionnaires/pdf/participant/synthetic-test?lang='+lang)
                    self.assertEqual(response.status_code,429)
                    self.assertIn(message,response.get_data(as_text=True))
            finally:
                appmod.pdf_lock.release()
        with patch.object(appmod,'auth',return_value=False),patch.object(appmod,'questionnaire_data',side_effect=AssertionError('Unauthorized data read')):
            self.assertEqual(client.get('/questionnaires/pdf/participant/synthetic-test?lang=en').status_code,403)

    def test_english_specialist_archive(self):
        from unittest.mock import patch
        from questionnaire_exports_en import expert_data,expert_translations,EnglishAssets,render_en,export_zip_en
        from openpyxl import load_workbook
        e=current('AMG')
        raw='Text sintetic <script>alert(1)</script>'
        mapping={sha(raw.encode()):'Synthetic scientific justification',sha(b'Test citation'):'Test citation',sha(b'Note'):'Comment'}
        compressed=base64.b64encode(gzip.compress(json.dumps(mapping).encode())).decode()
        p={'instrument':e['instrument'],'bank_hash':e['bank_hash'],'rows':[{'id':i['id'],'answer':'B','why':raw,'source':'Test citation','ratings':dict.fromkeys(DIMS,4),'note':'Note'} for i in e['items']]}
        row=('AMG','TEST',datetime(2026,12,27,tzinfo=timezone.utc),p)
        with patch.dict(__import__('os').environ,{'NALIA_EXPERT_EN_AMG':compressed}):
            expert_translations.cache_clear()
            a=expert_data(row)
            self.assertEqual(a['score'],160);self.assertEqual(a['maximum'],160);self.assertEqual(a['rating_count'],40)
            self.assertEqual(a['pending_text_fields'],0);self.assertEqual(a['original_payload'],p)
            self.assertEqual(a['items'][0]['justification']['english'],'Synthetic scientific justification')
            h=render_en(e,'expert',EnglishAssets(),payload=p,metadata={'domain':'AMG'})
            self.assertEqual(h.count('Synthetic scientific justification'),10)
            self.assertEqual(h.count('Answer proposed by specialist'),10)
            self.assertIn('160 / 160',h);self.assertNotIn('<script>alert(1)</script>',h)
            self.assertIn('&lt;script&gt;',h)
            self.assertIn('Synthetic scientific justification',h)
            self.assertTrue(render_pdf(h,lang='en').startswith(b'%PDF-'))
            blank=render_en(e,'expert_blank',EnglishAssets())
            self.assertIn('Blank independent specialist evaluation',blank);self.assertNotIn('Synthetic scientific justification',blank)
            with export_zip_en([],'AMG',{},experts=[row]) as f,zipfile.ZipFile(f) as z:
                self.assertIsNone(z.testzip())
                self.assertIn('specialists/AMG-blank.html',z.namelist());self.assertIn('specialists/AMG-completed-001.html',z.namelist())
                self.assertEqual(json.loads(z.read('inventory.json'))['specialist_pending_text_fields'],0)
                data=json.loads(z.read('data-en.json'))
                self.assertEqual(data[0]['items'][0]['justification']['original'],raw)
                w=load_workbook(io.BytesIO(z.read('data-en.xlsx')),read_only=True)
                self.assertEqual(w['Specialists'].max_row,11)
                self.assertEqual(w['Specialist scores'].max_row,2)
            p2={**p,'rows':[dict(p['rows'][0],why='Changed actual text')],'bank_hash':'mismatch'}
            a2=expert_data(('AMG','TEST',row[2],p2))
            self.assertIsNone(a2['bank']);self.assertIsNone(a2['maximum']);self.assertEqual(a2['pending_text_fields'],1)
            h2=render_en(None,'expert',EnglishAssets(),metadata={'domain':'AMG'},payload=p2)
            self.assertIn('English translation pending',h2);self.assertIn('Changed actual text',h2)
        expert_translations.cache_clear()
        import admin_app as appmod
        client=appmod.app.test_client();token=hashlib.sha256(('AMG|TEST|'+str(row[2])).encode()).hexdigest()
        paths=['/questionnaires/view/expert/'+token+'?lang=en','/questionnaires/pdf/expert/'+token+'?lang=en','/questionnaires/view/expert_blank/AMG?lang=en']
        with patch.object(appmod,'auth',return_value=False),patch.object(appmod,'questionnaire_data',side_effect=AssertionError('Unauthorized data read')):
            for path in paths:self.assertEqual(client.get(path).status_code,403)
        with patch.dict(__import__('os').environ,{'NALIA_EXPERT_EN_AMG':compressed}),patch.object(appmod,'auth',return_value=True),patch.object(appmod,'questionnaire_data',return_value=([],[row])):
            expert_translations.cache_clear()
            for path in paths:
                with client.get(path) as r:self.assertEqual(r.status_code,200,path);self.assertIn('no-store',r.headers['Cache-Control'])
            r=client.get('/questionnaires/en/export/AMG.json')
            self.assertEqual(r.get_json()[0]['pending_text_fields'],0)
        expert_translations.cache_clear()

if __name__=='__main__':unittest.main()

