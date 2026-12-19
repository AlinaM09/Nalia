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

    def test_password_totp(self):
        import admin_app as a, pyotp
        from unittest.mock import patch
        from werkzeug.security import generate_password_hash
        secret=pyotp.random_base32();otp=pyotp.TOTP(secret);pw="synthetic-test-password-1234567"
        with patch.multiple(a,ready=True,origin="https://test.example",email="test@example",password_hash=generate_password_hash(pw),totp=otp,last_step=-1),patch.object(a,"db_rows",return_value=[self.row()]):
            c=a.app.test_client();base="https://test.example"
            self.assertEqual(c.get("/statistics.json",base_url=base).status_code,403)
            self.assertEqual(c.get("/",base_url=base).status_code,200)
            self.assertEqual(c.get("/integrity-compliance",base_url=base).headers["Location"],"/login?next=integrity")
            self.assertIn(b'name="next" value="integrity"',c.get("/login?next=integrity",base_url=base).data)
            with c.session_transaction(base_url=base) as s:csrf=s["csrf"]
            headers={"Origin":base}
            self.assertEqual(c.post("/login",base_url=base,headers=headers,data={"password":pw,"code":otp.now(),"csrf":"wrong"}).status_code,403)
            self.assertEqual(c.post("/login",base_url=base,headers=headers,data={"password":"wrong","code":otp.now(),"csrf":csrf}).status_code,403)
            response=c.post("/login",base_url=base,headers=headers,data={"password":pw,"code":otp.now(),"csrf":csrf,"next":"integrity"})
            self.assertEqual(response.status_code,302)
            self.assertEqual(response.headers["Location"],"/integrity-compliance")
            self.assertEqual(c.get("/statistics.json",base_url=base).status_code,200)
            self.assertFalse(a.accept_credentials(pw,otp.now()))
            with c.session_transaction(base_url=base) as s:csrf=s.get("csrf")
            c.get("/",base_url=base)
            with c.session_transaction(base_url=base) as s:csrf=s["csrf"]
            self.assertEqual(c.post("/logout",base_url=base,headers=headers,data={"csrf":csrf}).status_code,302)
            self.assertEqual(c.get("/statistics.json",base_url=base).status_code,403)

    def test_owner_only_integrity(self):
        import admin_app as a
        from unittest.mock import patch, MagicMock
        base="https://test.example"
        with patch.multiple(a,ready=True,email="owner@example"),patch.object(a,"db_connection") as db:
            conn=MagicMock()
            db.return_value.__enter__.return_value=conn
            conn.execute.return_value.fetchall.return_value=[("AMF","SYNTHETIC",1,"2026-01-01",{"test":"example"})]
            c=a.app.test_client()
            self.assertEqual(c.get("/integrity-compliance",base_url=base).status_code,302)
            self.assertEqual(c.get("/integrity-compliance/disclosures.json",base_url=base).status_code,403)
            with c.session_transaction(base_url=base) as session:
                session.update(authenticated=True,email="other@example",sub="local-totp")
            self.assertEqual(c.get("/integrity-compliance",base_url=base).status_code,302)
            self.assertEqual(c.get("/integrity-compliance/disclosures.json",base_url=base).status_code,403)
            db.assert_not_called()
            with c.session_transaction(base_url=base) as session:
                session.update(authenticated=True,email="owner@example",sub="local-totp")
            response=c.get("/integrity-compliance",base_url=base)
            self.assertEqual(response.status_code,200)
            self.assertIn(b"SYNTHETIC",response.data)
            self.assertIn("no-store",response.headers["Cache-Control"])
            response=c.get("/integrity-compliance/disclosures.json",base_url=base)
            self.assertEqual(response.status_code,200)
            self.assertEqual(response.get_json()[0]["code"],"SYNTHETIC")
            self.assertIn("no-store",response.headers["Cache-Control"])
