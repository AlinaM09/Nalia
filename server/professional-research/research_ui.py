"""Render research UI from immutable instrument banks; never edit item content."""
from html import escape
from pathlib import Path
import hashlib
import json
import re
from collector import BANKS, validate_manifest

def check_manifest(m):
    validate_manifest(m)
    text = m.get("consent_text")
    if not isinstance(text, str) or not text.strip():
        raise ValueError("Approved consent text required")
    agreement = m.get("consent_agreement")
    if not isinstance(agreement, str) or not agreement.strip():
        raise ValueError("Approved affirmative agreement required")
    if hashlib.sha256((text+"\n\n"+agreement).encode("utf-8")).hexdigest() != m["consent_sha256"]:
        raise ValueError("Consent digest mismatch")
    if "DRAFT" in m["consent_version"].upper():
        raise ValueError("Draft consent cannot be used")
    return m

def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError("Unexpected instrument markup: "+old[:60])
    return text.replace(old, new, 1)

def git_blob(data):
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\x00"+data).hexdigest()

def render_bank(domain, root, manifest):
    m = check_manifest(manifest)
    if domain not in BANKS:
        raise ValueError("Invalid domain")
    version, stimulus, blob = BANKS[domain]
    original = (Path(root)/("nalia-"+domain.lower()+"-demo.html")).read_bytes()
    if git_blob(original) != blob:
        raise ValueError("Instrument bank hash mismatch")
    page = original.decode("utf-8")
    config = json.dumps(dict(domain=domain, instrument=version, stimulus_set=stimulus, consent_version=m["consent_version"]),ensure_ascii=True).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026")
    # Keep the item bank, stimuli, response choices and timing logic unmodified.
    consent = (
        '<fieldset class="consent-panel" aria-describedby="consent-info">'
        '<legend>Consimțământ informat pentru participarea la cercetare</legend>'
        '<p id="consent-info" style="white-space:pre-wrap">'+escape(m["consent_text"])+'</p>'
        '<label for="participation-consent"><input type="checkbox" id="participation-consent" required autocomplete="off">'
        ' '+escape(m["consent_agreement"])+'</label></fieldset>'
    )
    page, n = re.subn(r'<fieldset class="consent-panel"[^>]*>.*?</fieldset>',lambda _:consent,page,count=1,flags=re.S)
    if n != 1:
        raise ValueError("Missing consent panel")
    page, n = re.subn(r'<p class="note">.*?</p>',lambda _:'<p class="note">Răspunsurile sunt transmise automat după finalizare. Așteptați confirmarea serverului înainte de a închide pagina.</p>',page,count=1,flags=re.S)
    if n != 1:
        raise ValueError("Missing instrument introduction")
    page = replace_once(page,"Începe evaluarea demonstrativă","Începe chestionarul")
    page = replace_once(page,'const consentVersion="NALIA-DEMO-CONSENT-1.0"', 'const consentVersion='+json.dumps(m["consent_version"],ensure_ascii=True).replace("<","\\u003c"))
    if domain in ("AMG","AML"):
        page = replace_once(page,"mode:'demo',stimulus_set","mode:'research',stimulus_set")
    elif domain == "AMF":
        page = replace_once(page,'mode:"demo",session_id:session','mode:"research",stimulus_set:'+json.dumps(stimulus)+',session_id:session')
    else:
        page = replace_once(page,'mode:"demo",stimulus_set','mode:"research",stimulus_set')
    page = page.replace("window.NaliaProfessionalDemo","window.NaliaResearchClient")
    page = page.replace(" răspunsuri demonstrative."," răspunsuri completate; salvarea va fi confirmată separat.")
    page, n = re.subn(r'<p>Exportați răspunsurile demonstrative.*?</p>',lambda _:'<p>Închideți pagina numai după confirmarea salvării. Baremul este gestionat separat.</p>',page,count=1,flags=re.S)
    if n != 1:
        raise ValueError("Missing finish information")
    page = replace_once(page,'<button id="json">','<button id="json" hidden style="display:none!important">')
    page = replace_once(page,'<button id="csv">','<button id="csv" hidden style="display:none!important">')
    page = replace_once(page,'<script src="nalia-prof-client-demo.js" defer></script>','<script type="application/json" id="nalia-research-config">'+config+'</script><script src="/research/client.js" defer></script>')
    page = replace_once(page,'<script src="nalia-home-navigation.js" defer></script>','')
    page = page.replace('href="nalia-research-studio.html"','href="https://alinam09.github.io/Nalia/nalia-research-studio.html"')
    if domain=="AMG":
        page = page.replace("<title>NALIA — AML | Raționament biologic și analitic integrativ</title>","<title>NALIA — AMG | Raționament clinic, endocrin și embriologic integrativ</title>")
    return page
