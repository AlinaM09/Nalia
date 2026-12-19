import hashlib,json,re,unittest
from pathlib import Path
from collector import BANKS,item_ids,validate_payload,validate_manifest
from research_http import build
from visual_upgrade import activate,expected_stimulus,load_assets,VERSIONS,EXPECTED_COUNTS

HERE=Path(__file__).parent
CONSENT="TEST CONSENT"
class Stub:
    pass

def manifest():
    return dict(launch_authorized=True,approval_reference="TEST",consent_version="TEST-r3",operator="TEST",retention_policy="TEST",withdrawal_policy="TEST",hosting_authorization="TEST",bank_blobs={d:b[2] for d,b in BANKS.items()},consent_sha256=hashlib.sha256(CONSENT.encode()).hexdigest(),shared_cohort_recruitment_authorized=True,stimulus_overrides={d:BANKS[d][1]+"-r1" for d in ("AML","BFKT")})

def request(app,path):
    status=[]; body=b"".join(app({"REQUEST_METHOD":"GET","PATH_INFO":path,"HTTP_HOST":"example.test"},lambda s,h:status.append((s,dict(h)))))
    assert status[0][0]=="200 OK",status
    return status[0][1],body

def bank(data):
    return json.loads(re.search(rb'<script type="application/json" id="bank">(.*?)</script>',data,re.S).group(1))

class VisualUpgrade(unittest.TestCase):
    def test_assets_and_page_equivalence(self):
        rows,replacements=load_assets(HERE)
        orig_manifest=json.loads((HERE/"shared_media_manifest.json").read_text())
        previous={src:(e["id"],b"legacy",e["mime"]) for src,e in orig_manifest.items()}
        visual_revisions=json.loads((HERE/"visual_revisions.json").read_text())
        for domain in ("AMG","AML"):
            base=manifest()
            m,prior=activate(domain,base,{})
            self.assertEqual(validate_manifest(m),m)
            self.assertEqual(prior[base["consent_version"]],base["consent_sha256"])
            self.assertEqual(m["consent_sha256"],base["consent_sha256"])
            args=dict(consent=CONSENT,dsn="not connected",origin="https://example.test",bank_root=HERE,receiver=Stub(),domains=(domain,),visual_revisions=visual_revisions)
            old_app=build(base,shared_media=previous,**args)
            new_app=build(m,shared_media={**previous,**replacements},visual_upgrade_rows=rows,**args)
            _,old_page=request(old_app,"/"+domain.lower()); _,new_page=request(new_app,"/"+domain.lower())
            old=bank(old_page); new=bank(new_page)
            self.assertEqual([{k:v for k,v in i.items() if k!="visuals"} for i in old],[{k:v for k,v in i.items() if k!="visuals"} for i in new])
            old_slots=[(i["id"],k,v) for i in old for k,v in enumerate(i["visuals"])]
            new_slots=[(i["id"],k,v) for i in new for k,v in enumerate(i["visuals"])]
            diffs=[(a,b) for a,b in zip(old_slots,new_slots) if a!=b]
            self.assertEqual(len(old_slots),len(new_slots))
            self.assertEqual(len(diffs),EXPECTED_COUNTS[domain])
            for a,b in diffs:
                self.assertEqual(a[:2],b[:2])
                hdr,data=request(new_app,b[2][0])
                self.assertIn(hdr["Content-Type"],("image/png","image/svg+xml","image/jpeg"))
                e=next(row for row in rows if row["domain"]==domain and (row["item"],row["visual_index"])==b[:2])
                self.assertEqual(hashlib.sha256(data).hexdigest(),e["sha256"])
            self.assertIn(VERSIONS[domain][1].encode(),new_page)
            self.assertIn(VERSIONS[domain][0].encode(),old_page)
            self.assertEqual(json.loads(request(new_app,"/research/api/status")[1])["consent_version"],m["consent_version"])
    def test_bfkt_only_com08_image_changes(self):
        domain="BFKT"
        base=manifest()
        m,prior=activate(domain,base,{})
        rows,replacements=load_assets(HERE)
        orig_manifest=json.loads((HERE/"shared_media_manifest.json").read_text())
        previous={src:(e["id"],b"legacy",e["mime"]) for src,e in orig_manifest.items()}
        visual_revisions=json.loads((HERE/"visual_revisions.json").read_text())
        args=dict(consent=CONSENT,dsn="not connected",origin="https://example.test",bank_root=HERE,receiver=Stub(),domains=(domain,),visual_revisions=visual_revisions)
        old_app=build(base,shared_media=previous,**args)
        new_app=build(m,shared_media={**previous,**replacements},visual_upgrade_rows=rows,**args)
        _,old_page=request(old_app,"/bfkt")
        _,new_page=request(new_app,"/bfkt")
        # No wording, options, or item ordering changes.
        def items(data):
            return re.search(rb'const version="[^"]+",items=(\[.*?\]);',data,re.S).group(1)
        self.assertEqual(items(old_page),items(new_page))
        e=next(row for row in rows if row["domain"]==domain)
        route="/research/media/shared/"+e["route_id"]
        hdr,data=request(new_app,route)
        self.assertEqual(hdr["Content-Type"],"image/jpeg")
        self.assertEqual(hashlib.sha256(data).hexdigest(),e["sha256"])
        self.assertNotIn(route.encode(),old_page)
        self.assertIn(route.encode(),new_page)
        self.assertIn(VERSIONS[domain][1].encode(),new_page)
        self.assertIn(VERSIONS[domain][0].encode(),old_page)
        self.assertEqual(prior[base["consent_version"]],base["consent_sha256"])
        self.assertEqual(m["consent_sha256"],base["consent_sha256"])
    def test_old_new_invitation_versions(self):
        for domain in ("AMG","AML","BFKT"):
            m,prior=activate(domain,manifest(),{})
            old,new=VERSIONS[domain]
            if domain=="AMG":
                legacy="TEST-visual-20261219-r3"
                self.assertEqual(prior[legacy],manifest()["consent_sha256"])
                self.assertEqual(expected_stimulus(domain,m,legacy),"AMG-clinical-endocrine-embryology-0.1.1-visual-r1")
            if domain=="AML":
                legacy="TEST-visual-20261219-r3"
                self.assertEqual(prior[legacy],manifest()["consent_sha256"])
                self.assertEqual(expected_stimulus(domain,m,legacy),"AML-laboratory-convergence-0.2.2-visual-r2")
            for consent,stim,other in (("TEST-r3",old,new),(m["consent_version"],new,old)):
                payload=dict(instrument=BANKS[domain][0],stimulus_set=stim,session_id="a"*32,mode="research",consent_given=True,consent_version=consent,records=[dict(item_id=i,response="A",confidence_pct=50,response_ms=10) for i in item_ids(domain)])
                selected=expected_stimulus(domain,m,consent)
                self.assertEqual(selected,stim)
                self.assertEqual(validate_payload(domain,payload,consent,selected),payload)
                with self.assertRaises(ValueError):validate_payload(domain,{**payload,"stimulus_set":other},consent,selected)
                payload["records"][0]["confidence_pct"]=None
                with self.assertRaises(ValueError):validate_payload(domain,payload,consent,selected)
        for domain in ("AMF",):
            original=manifest(); current,prior=activate(domain,original,{})
            self.assertEqual(current,original)
