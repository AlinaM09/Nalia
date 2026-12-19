import unittest,datetime
from analytics import analyze,approved_keys
from collector import BANKS,item_ids
class Test(unittest.TestCase):
    def row(self,d='AMG',v=None):
        return d,datetime.datetime(2026,1,1,tzinfo=datetime.timezone.utc),dict(mode='research',consent_given=True,instrument=v or BANKS[d][0],stimulus_set=BANKS[d][1],records=[dict(item_id=i,response='A',confidence_pct=70,response_ms=1000) for i in item_ids(d)])
    def test_no_key(self):
        a=analyze([self.row(),self.row(v='revision')])
        self.assertEqual(len(a),2);self.assertEqual(a[0]['items'][0]['options']['A']['n'],1);self.assertEqual(a[0]['sessions'][0]['duration_s'],10)
        self.assertIsNone(a[0]['sessions'][0]['score']);self.assertFalse(a[0]['scoring_enabled'])
    def test_scoring(self):
        k=approved_keys(dict(status='approved',reviewer='test',domains={'AMG':dict(source_blob=BANKS['AMG'][2],answers={i:'A' for i in item_ids('AMG')})}))
        a=analyze([self.row()],k)[0];self.assertEqual(a['sessions'][0]['score'],10);self.assertIsNone(a['kr20']);self.assertAlmostEqual(a['brier'],.09)
    def test_gate(self):
        with self.assertRaises(ValueError):approved_keys({'status':'candidate','reviewer':'test','domains':{}})
    def test_unauthenticated(self):
        from admin_app import app
        c=app.test_client()
        for p in ['/export.csv','/statistics.json']:self.assertEqual(c.get(p).status_code,403)
        self.assertEqual(c.get('/healthz').status_code,200)
