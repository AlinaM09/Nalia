import io
import json
import unittest
from unittest.mock import Mock
from http_candidate import build_application, MAX_BODY

ORIGIN = "https://example.invalid"
class HTTPTests(unittest.TestCase):
    def call(self, app, path, body=None, origin=ORIGIN, auth="", method="POST", ctype="application/json"):
        raw=json.dumps(body).encode()
        out=[]
        env={"PATH_INFO":path,"REQUEST_METHOD":method,"HTTP_ORIGIN":origin,
             "HTTP_AUTHORIZATION":auth,"CONTENT_TYPE":ctype,"CONTENT_LENGTH":str(len(raw)),
             "wsgi.input":io.BytesIO(raw)}
        data=b"".join(app(env,lambda status,headers:out.append(status)))
        return int(out[0].split()[0]),json.loads(data)
    def test_closed(self):
        for endpoint in ("join","submit"):
            status, body=self.call(build_application(),"/research/api/"+endpoint,{})
            self.assertEqual(status,503)
            self.assertFalse(body["accepted"])
    def test_origin_auth_and_validation(self):
        receiver=Mock()
        app=build_application(receiver,ORIGIN)
        self.assertEqual(self.call(app,"/research/api/join",{},origin="https://other.invalid")[0],403)
        self.assertEqual(self.call(app,"/research/api/join",{},method="GET")[0],405)
        self.assertEqual(self.call(app,"/research/api/join",{},ctype="text/plain")[0],415)
        self.assertEqual(self.call(app,"/research/api/join",{"x":"x"*MAX_BODY})[0],413)
        self.assertEqual(self.call(app,"/research/api/join",{"domain":"INVALID"})[0],400)
        self.assertEqual(self.call(app,"/research/api/submit",{"domain":"AMG","payload":{} })[0],401)
        receiver.join.assert_not_called()
        receiver.submit.assert_not_called()
    def test_mock_routing_no_database(self):
        receiver=Mock()
        receiver.join.return_value={"token":"mock"}
        receiver.submit.return_value={"accepted":True,"duplicate":False}
        app=build_application(receiver,ORIGIN)
        for domain in ("AMG","AML","AMF","BFKT"):
            self.assertEqual(self.call(app,"/research/api/join",{"domain":domain,"capability":"mock","consent_version":"mock"})[0],200)
            self.assertEqual(self.call(app,"/research/api/submit",{"domain":domain,"payload":{}},auth="Bearer "+"x"*32)[0],200)
        self.assertEqual(receiver.join.call_count,4)
        self.assertEqual(receiver.submit.call_count,4)
        receiver.submit.side_effect=RuntimeError("private detail")
        status,body=self.call(app,"/research/api/submit",{"domain":"AMG","payload":{}},auth="Bearer "+"x"*32)
        self.assertEqual((status,body),(503,{"accepted":False}))
    def test_insecure_origin(self):
        with self.assertRaises(ValueError):build_application(Mock(),"http://example.invalid")
if __name__=="__main__":unittest.main()
