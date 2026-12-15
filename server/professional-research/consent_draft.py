"""Draft common consent for all four research instruments. Not approved yet."""
from html import escape

DRAFT_VERSION = "NALIA-RESEARCH-CONSENT-DRAFT-1.0"
INTRO = (
    "Sunteți invitat(ă) să participați la o cercetare științifică privind raționamentul biomedical "
    "integrativ în contextul bolii Parkinson și al reproducerii umane asistate. "
    "Participarea este voluntară. Refuzul sau întreruperea participării nu afectează notele, "
    "evaluarea școlară, relația cu cadrele didactice sau accesul la activitățile educaționale."
)
DATA = (
    "Chestionarul nu solicită numele, prenumele, CNP-ul, datele de contact sau informații medicale personale. "
    "Se vor înregistra răspunsurile, codul aleatoriu de sesiune, timpul de răspuns și, dacă alegeți, "
    "gradul de încredere în răspuns. Datele vor fi stocate într-o bază de date cu acces restricționat, "
    "în scopul analizelor statistice și al raportării științifice agregate. "
    "Furnizorul de găzduire poate prelucra date tehnice de acces, inclusiv adresa IP."
)
WITHDRAWAL = (
    "Puteți renunța înainte de transmiterea răspunsurilor, fără consecințe. "
    "Condițiile retragerii după transmitere, durata stocării, identitatea și datele de contact ale "
    "operatorului de date și ale echipei de cercetare vor fi precizate în informarea aprobată înainte de lansare."
)
AGREEMENT = (
    "Confirm că am citit și am înțeles informațiile despre cercetare, participarea voluntară și "
    "confidențialitatea răspunsurilor. Îmi exprim liber și explicit acordul de a participa "
    "și de a permite utilizarea răspunsurilor mele în scopul cercetării științifice descrise."
)

def draft_panel():
    return (
        '<fieldset class="consent-panel" aria-describedby="consent-info consent-data consent-withdrawal">'
        '<legend>Consimțământ informat pentru participarea la cercetare</legend>'
        '<p><strong>Proiect de informare — colectarea este închisă.</strong></p>'
        '<p id="consent-info">'+escape(INTRO)+'</p>'
        '<p id="consent-data">'+escape(DATA)+'</p>'
        '<p id="consent-withdrawal">'+escape(WITHDRAWAL)+'</p>'
        '<label for="participation-consent"><input type="checkbox" id="participation-consent" '
        'required disabled autocomplete="off"> '+escape(AGREEMENT)+'</label>'
        '</fieldset><button type="button" disabled>Începe chestionarul</button>'
    )
