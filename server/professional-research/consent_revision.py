"""Authorized NALIA contact/consent revision for the four professional questionnaires. The original signed configuration is retained privately.
The displayed revision has its own identifier and SHA-256, independent of the original.
"""
import re
from collector import digest, validate_manifest

WITHDRAWAL = "După confirmarea salvării, păstrați codul aleatoriu al sesiunii. Pentru informații suplimentare sau solicitări privind retragerea datelor după transmitere, utilizați adresa de e-mail dumalina21@gmail.com și comunicați codul sesiunii, fără a transmite date cu caracter personal care nu sunt necesare soluționării solicitării."

def revise_consent(domain, manifest, consent):
    if domain not in ("AMG","AMF","AML","BFKT"):
        raise ValueError("Unknown consent domain")
    original=validate_manifest(manifest)
    if digest(consent)!=original["consent_sha256"]:
        raise ValueError("Original consent document digest mismatch")
    revised,n=re.subn(r"\s*Responsabil de cercetare: [^,\r\n]+, contact: dumalina21@gmail\.com\.", "", consent, count=1)
    if n!=1: raise ValueError("Original contact line not found")
    old=" Refuzul sau întreruperea participării nu influențează notele sau situația școlară. Se poate abandona înainte de finalizare, fără consecințe."
    if domain=="AMF":
        old=" Refuzul sau întreruperea participării nu influențează notele, situația școlară sau relația cu instituția. Puteți abandona înainte de finalizare, fără consecințe."
    if revised.count(old)!=1: raise ValueError("Original participation paragraph not found")
    revised=revised.replace(old,"",1)
    revised,n=re.subn(r"Păstrați codul aleatoriu afișat după confirmarea salvării\. Pentru întrebări sau solicitări de retragere după transmitere, contactați [^\r\n]+? la dumalina21@gmail\.com și comunicați codul sesiunii\. Nu transmiteți informații personale inutile\.", WITHDRAWAL, revised, count=1)
    if n!=1: raise ValueError("Original withdrawal paragraph not found")
    previous_version=original["consent_version"]+"-r2"
    previous_digest=digest(revised)
    # The new completion requirement is disclosed before consent. Keep the
    # exact earlier digest for invitations issued to pages already open.
    if revised.count("gradul de încredere opțional")==1:
        revised=revised.replace("gradul de încredere opțional","gradul de încredere în răspuns (obligatoriu pentru finalizarea chestionarului)",1)
    else:
        revised+="\n\nPentru finalizarea chestionarului, selectarea gradului de încredere la fiecare răspuns este obligatorie."
    version=original["consent_version"]+"-r3"
    if len(version)>128: raise ValueError("Consent version too long")
    updated={**original,"consent_version":version,"consent_sha256":digest(revised)}
    return validate_manifest(updated),revised,{original["consent_version"]:original["consent_sha256"],previous_version:previous_digest}


def revise_amg_consent(manifest, consent):
    return revise_consent("AMG",manifest,consent)
