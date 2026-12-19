"""Candidate HTTP integration, closed unless an approved private release is supplied.
Never use with the synthetic service. Production rollout requires separate review."""
import hashlib
import html
import json
import re
import threading
import time
from pathlib import Path
from urllib.parse import urlsplit
from collector import BANKS, Receiver, validate_manifest, AMG_WORDING_REVISION, AMF_WORDING_REVISION
from prelaunch import application as closed
ROOT = Path(__file__).resolve().parents[2] if len(Path(__file__).resolve().parents)>2 else Path(__file__).resolve().parent
HERE = Path(__file__).resolve().parent

def git_blob(data):
    return hashlib.sha1(("blob %d\0" % len(data)).encode()+data).hexdigest()

def once(s, old, new):
    if s.count(old)!=1:
        raise ValueError("Frozen page structure mismatch")
    return s.replace(old,new,1)

def research_page(domain, consent, version, path):
    raw=Path(path).read_bytes()
    if git_blob(raw)!=BANKS[domain][2]:
        raise ValueError("Frozen instrument changed")
    s=raw.decode("utf-8")
    # Presentation only: keep the frozen source, bank IDs and storage keys intact.
    titles = {
        "AMG": "Raționament clinic, endocrin și embriologic integrativ",
        "AMF": "Raționament farmacologic integrativ",
        "AML": "Raționament biologic și analitic integrativ",
        "BFKT": "Raționament clinico-funcțional integrativ",
    }
    s,n=re.subn(r"<title>[^<]*</title>",lambda _: "<title>NALIA EM | "+titles[domain]+"</title>",s,count=1)
    if n!=1: raise ValueError("Missing browser title")
    s,n=re.subn(r'(<div class="eyebrow">)NALIA(?: EM)? · CERCETARE EXPERIMENTALĂ · CRS / (?:AMG|AMF|AML|BFKT|FARMACIE)(</div>)',r'\1NALIA EM · CERCETARE EXPERIMENTALĂ\2',s,count=1)
    if n!=1: raise ValueError("Missing research heading")
    if domain in ("AMG","AML"):
        s=once(s,"'ITEM '+(pos+1)+' / '+items.length+' · '+item.id","'Întrebarea '+String(pos+1).padStart(2,'0')+' / '+items.length")
    else:
        s=once(s,'"ITEM "+(pos+1)+" / "+items.length+" · "+id','"Întrebarea "+String(pos+1).padStart(2,"0")+" / "+items.length')
    s=once(s,"<body>",'<body data-research-domain="'+domain+'" data-research-consent-version="'+html.escape(version,quote=True)+'">')
    s,n=re.subn(r'<p class="note">.*?</p>', '<p class="note">Participare voluntară la cercetarea NALIA. Rezultatele se transmit automat numai după acordul informat și finalizarea evaluării.</p>',s,count=1,flags=re.S)
    if n!=1: raise ValueError("Missing version note")
    replacement='<fieldset class="consent-panel"><legend>Informare și consimțământ</legend><div style="white-space:pre-wrap">'+html.escape(consent)+'</div><label class="consent-choice" for="participation-consent"><input type="checkbox" id="participation-consent" required autocomplete="off"><span>Confirm că am citit informarea aprobată și accept voluntar participarea și transmiterea răspunsurilor conform acesteia.</span></label></fieldset>'
    s,n=re.subn(r'<fieldset class="consent-panel".*?</fieldset>',lambda _:replacement,s,count=1,flags=re.S)
    if n!=1: raise ValueError("Missing consent panel")
    s=once(s,"Începe evaluarea demonstrativă","Începe evaluarea")
    quote = '"' if domain in ("AMF","BFKT") else "'"
    s=once(s,"Au fost înregistrate "+quote+"+records.length+"+quote+" răspunsuri demonstrative.","Au fost completate "+quote+"+records.length+"+quote+" răspunsuri. Se așteaptă confirmarea serverului.")
    note = "Exportați răspunsurile demonstrative pentru verificarea fluxului de colectare. Baremul este gestionat separat."
    if domain in ("AMF","BFKT"): note = note[:-1]+" de interfața participantului."
    s=once(s,note,"Nu închideți pagina înaintea confirmării salvării.")
    s=once(s,'<button id="json">Export JSON</button><button id="csv">Export CSV</button>','<button id="json" hidden disabled>Export JSON</button><button id="csv" hidden disabled>Export CSV</button>')
    s=once(s,'<button id="reset" class="secondary">Sesiune nouă</button>','<button id="reset" class="secondary" hidden>Sesiune nouă</button>')
    s=once(s,'const consentVersion="NALIA-DEMO-CONSENT-1.0";','const consentVersion='+json.dumps(version,ensure_ascii=True)+';')
    s=once(s,"mode:"+quote+"demo"+quote,"mode:"+quote+"research"+quote)
    if domain=="AMF":
        s=once(s,'mode:"research",session_id:session','mode:"research",stimulus_set:'+json.dumps(BANKS[domain][1])+',session_id:session')
    s=once(s,'<script src="nalia-prof-client-demo.js" defer></script>','<script src="/research/participant.js" defer></script>')
    s=once(s,'<script src="nalia-home-navigation.js" defer></script>','')
    # AMG wording-only clarification; frozen source, option order and image sources unchanged.
    # Previous open pages retain the original instrument identifier and remain accepted.
    if domain == "AMG":
        s=once(s,"Caracterizarea receptivității endometriale în raport cu faza luteală.","Evaluarea receptivității endometriale în raport cu faza luteală.")
        s=once(s,"Creșterea disponibilității foliculilor pentru obținerea ovocitelor.","Creșterea numărului de foliculi disponibili pentru obținerea ovocitelor.")
        s=once(s,"Estimarea competenței genetice a gameților prin dimensiunea foliculară.","Estimarea competenței genetice a gameților pe baza dimensiunii foliculilor.")
        s=once(s,"Anticiparea calității embrionare prin numărul foliculilor în creștere.","Estimarea calității embrionilor pe baza numărului de foliculi aflați în creștere.")
        s=once(s,"Organizarea histologică ovariană și distribuția foliculilor în cortex.","Organizarea histologică a ovarului (structura țesuturilor la microscop) și distribuția foliculilor în cortex (zona periferică a ovarului).")
        s=once(s,"Structura histologică a foliculului antral: ovocit, zona pellucida, granuloasă, antru și teacă internă.","Structura microscopică a foliculului antral: ovocit (celulă reproductivă feminină), zona pellucida (înveliș glicoproteic al ovocitului), granuloasă (strat de celule foliculare), antru (cavitate cu lichid) și teacă internă (strat celular al peretelui foliculului).")
        s=once(s,'În cadrul unui protocol FIV, gonadotropinele exogene susțin dezvoltarea unei cohorte de foliculi antrali. Într-un scenariu clinic, monitorizarea succesivă evidențiază creșterea mai multor foliculi în cursul stimulării.','Într-un protocol de FIV, se administrează gonadotropine externe (hormoni administrați din exterior, care acționează asupra ovarelor) pentru a stimula dezvoltarea mai multor foliculi antrali (structuri ovariene care conțin un ovocit și o cavitate plină cu lichid, numită antru). La controalele succesive se observă că mai mulți foliculi cresc.')
        s=once(s,'Care este semnificația clinică a acestei evoluții?','Ce importanță are această creștere a mai multor foliculi pentru procedura FIV?')
        s=once(s,'În timpul stimulării ovariene, echipa medicală urmărește ecografic dezvoltarea foliculilor și, în situațiile în care este indicat, determină concentrațiile hormonale. Scenariul prezintă un profil sintetic al estradiolului și un exemplu ecografic de folicul ovarian.','În timpul stimulării ovariene, echipa medicală urmărește prin ecografie dezvoltarea foliculilor și, când este necesar, măsoară concentrațiile hormonilor. Scenariul prezintă un profil sintetic al estradiolului (exemplu de valori ale unui hormon estrogenic) și o imagine ecografică a unui folicul ovarian.')
        s=once(s,'Ce informație furnizează integrarea acestor observații?','Ce informații oferă aceste două observații, analizate împreună?')
        s=once(s,'Într-un protocol de stimulare ovariană, hCG sau, în protocoale selectate, un agonist GnRH poate declanșa maturarea ovocitară finală. Echipa medicală stabilește intervalul dintre declanșare și recoltarea foliculară în funcție de protocolul individual.','În timpul stimulării ovariene, hCG (gonadotropina corionică umană, un hormon) sau, în anumite protocoale, un agonist GnRH (medicament care activează receptorii hormonului eliberator de gonadotropine) poate declanșa maturarea ovocitară finală (ultima etapă de maturare a celulelor reproductive feminine). Echipa medicală stabilește timpul dintre această declanșare și recoltarea foliculară (prelevarea conținutului foliculilor ovarieni), în funcție de protocolul individual.')
        s=once(s,'Care este rațiunea clinică a acestei coordonări?','De ce este important să se stabilească acest interval?')
        s=once(s,'După recoltare, laboratorul de embriologie evaluează gameții. FIV convențional presupune incubarea ovocitelor cu spermatozoizi, iar ICSI presupune introducerea unui spermatozoid în citoplasma unui ovocit matur. Alegerea tehnicii se fundamentează pe indicațiile clinice și biologice.','După recoltare, laboratorul de embriologie evaluează gameții (ovocite și spermatozoizi). FIV convențional presupune incubarea ovocitelor cu spermatozoizi, iar ICSI presupune introducerea unui spermatozoid în citoplasma unui ovocit matur. Alegerea tehnicii se bazează pe indicațiile clinice și biologice.')
        s=once(s,'Ce exprimă această alegere în cadrul parcursului reproductiv?','Ce semnificație are alegerea uneia dintre aceste tehnici de fertilizare?')
        s=once(s,'În laborator, dezvoltarea embrionară este urmărită succesiv de la stadiul pronuclear la clivaj, compactare și formarea blastocistului. Evaluarea utilizează criterii morfologice și cronologice standardizate.','În laborator, dezvoltarea embrionară este urmărită de la stadiul pronuclear (prezența nucleilor proveniți din ovocit și spermatozoid) la clivaj (primele diviziuni celulare), compactare (apropierea strânsă a celulelor embrionului) și formarea blastocistului (stadiu embrionar cu o cavitate internă). Evaluarea utilizează criterii morfologice (aspect și structură) și cronologice (momentul etapelor), standardizate.')
        s=once(s,'Ce semnificație are evaluarea longitudinală a acestor etape?','Ce informații oferă urmărirea acestor etape în timp?')
        s=once(s,'După fertilizare și cultură embrionară, transferul este integrat într-un protocol clinic adaptat tipului de ciclu. Progesteronul contribuie la transformarea secretorie a endometrului și la susținerea condițiilor endocrine favorabile implantării.','După fertilizare și cultură embrionară, transferul este integrat într-un protocol clinic adaptat tipului de ciclu. Progesteronul contribuie la transformarea secretorie a endometrului (mucoasa care căptușește interiorul uterului) și la susținerea condițiilor endocrine favorabile implantării.')
        s=once(s,'Care este relevanța clinică a susținerii luteale în acest context?','Ce rol are susținerea fazei luteale (etapa ciclului ovarian de după ovulație) în acest context?')
        s=once(s,'Dopamina participă la reglarea activității motorii prin circuitele nigrostriatale și la inhibarea secreției de prolactină prin sistemul hipotalamo-hipofizar. Aceste funcții sunt evaluate prin indicatori clinici și biologici specifici.','Dopamina participă la reglarea activității motorii prin circuitele nigrostriatale (căi nervoase între substanța neagră și striat) și la inhibarea secreției de prolactină prin sistemul hipotalamo-hipofizar (hipotalamus și hipofiză). Aceste funcții sunt evaluate prin indicatori clinici și biologici specifici.')
        s=once(s,'Ce concluzie este susținută de această organizare?','Ce concluzie putem formula pe baza acestor informații?')
        s=once(s,'În boala Parkinson, disfuncția circuitelor dopaminergice contribuie la alterarea controlului motor. În hiperprolactinemie, perturbarea reglării endocrine poate afecta funcția ovulatorie. Cele două situații sunt caracterizate prin manifestări clinice și indicatori biologici diferiți.','În boala Parkinson, disfuncția circuitelor dopaminergice (circuite nervoase care utilizează dopamina) contribuie la afectarea controlului motor. În hiperprolactinemie (nivel crescut de prolactină în sânge), perturbarea reglării endocrine poate afecta funcția ovulatorie. Cele două situații au manifestări clinice și indicatori biologici diferiți.')
        s=once(s,'Care este interpretarea adecvată a acestor informații?','Cum trebuie interpretate aceste informații?')
        s=once(s,'Levodopa este un precursor al dopaminei utilizat pentru ameliorarea simptomelor motorii în Parkinson. Cabergolina exercită agonism dopaminergic și poate reduce prolactina în hiperprolactinemie. În medicina reproductivă, gonadotropinele pot fi utilizate pentru stimularea funcției ovariene.','Levodopa este un precursor al dopaminei (substanță din care organismul formează dopamină), utilizat pentru ameliorarea simptomelor motorii în Parkinson. Cabergolina exercită agonism dopaminergic (activează receptorii dopaminei) și poate reduce prolactina în hiperprolactinemie (nivel crescut de prolactină în sânge). În medicina reproductivă, gonadotropinele pot fi utilizate pentru stimularea funcției ovariene.')
        s=once(s,'Ce exprimă compararea acestor intervenții și a rezultatelor urmărite?','Ce concluzie putem formula prin compararea acestor tratamente și a rezultatelor urmărite?')
        s=once(s,'În cercetarea NALIA, informațiile farmacologice, biomarkerii de laborator, manifestările clinico-funcționale și etapele reproducerii asistate sunt analizate complementar. Existența unor sisteme de semnalizare înrudite justifică explorarea relațiilor dintre domenii, iar testarea relațiilor cauzale necesită un design adecvat.','În cercetarea NALIA, informațiile farmacologice, biomarkerii de laborator (indicatori biologici măsurabili), manifestările clinico-funcționale și etapele reproducerii asistate sunt analizate împreună. Existența unor sisteme de semnalizare înrudite justifică explorarea relațiilor dintre domenii, iar testarea relațiilor cauzale (de cauză și efect) necesită un design adecvat (un plan de cercetare potrivit).')
        s=once(s,'Care este concluzia științifică susținută de această abordare?','Ce concluzie științifică susține această abordare?')
        s=once(s,"const version='AMG-0.1.1-demo',", "const version='"+AMG_WORDING_REVISION+"',")
    # AMF language-only release: preserve frozen bank, IDs, image references and option positions.
    if domain == "AMF":
        revisions = {
          "AMF01": [
            "După începerea tratamentului cu levodopa, un pacient prezintă reducerea bradikineziei (încetinirea mișcărilor) și a rigidității musculare (înțepenirea mușchilor).",
            "Ce semnificație are această ameliorare pentru înțelegerea efectului medicamentului?",
            [
              "Încetinirea procesului neurodegenerativ, dedusă din răspunsul motor.",
              "Compensarea funcțională a deficitului dopaminergic, cu ameliorarea simptomelor motorii.",
              "Restabilirea capacității neuronilor afectați de a sintetiza dopamină.",
              "Stabilizarea evoluției bolii, demonstrată prin ameliorarea mobilității."
            ]
          ],
          "AMF02": [
            "Levodopa este frecvent administrată împreună cu carbidopa. Cele două substanțe au roluri farmacologice (legate de acțiunea medicamentelor) complementare.",
            "Care este motivul principal pentru asocierea acestor două substanțe?",
            [
              "Creșterea stimulării directe a receptorilor dopaminergici prin ambele substanțe.",
              "Reducerea degradării dopaminei la nivel cerebral prin inhibarea MAO-B.",
              "Reducerea conversiei periferice a levodopei, favorizând disponibilitatea acesteia pentru sistemul nervos central.",
              "Prelungirea acțiunii levodopei prin inhibarea predominantă a COMT."
            ]
          ],
          "AMF03": [
            "Rasagilina și pramipexolul sunt utilizate în tratamentul manifestărilor motorii (tulburărilor de mișcare) ale bolii Parkinson.",
            "Care variantă arată corect diferența dintre mecanismele lor de acțiune (modul în care acționează)?",
            [
              "Rasagilina inhibă MAO-B, iar pramipexolul stimulează receptorii dopaminergici.",
              "Rasagilina stimulează receptorii dopaminergici, iar pramipexolul inhibă MAO-B.",
              "Rasagilina inhibă decarboxilarea periferică, iar pramipexolul furnizează precursorul dopaminei.",
              "Rasagilina furnizează precursorul dopaminei, iar pramipexolul inhibă COMT."
            ]
          ],
          "AMF04": [
            "Un pacient tratat pentru boala Parkinson spune că își desfășoară activitățile mai ușor în anumite perioade ale zilei, dar dificultățile de mișcare reapar înaintea dozei următoare.",
            "Ce poate indica această observație despre efectul tratamentului?",
            [
              "O modificare a progresiei bolii, măsurabilă prin durata autonomiei zilnice.",
              "O dovadă a pierderii definitive a răspunsului la farmacoterapie.",
              "O ameliorare independentă de variația temporală a efectului medicamentos.",
              "O posibilă fluctuație a efectului simptomatic, relevantă pentru evaluarea clinică a tratamentului."
            ]
          ],
          "AMF05": [
            "O pacientă prezintă hiperprolactinemie (nivel crescut de prolactină în sânge) și tulburări ovulatorii (probleme privind eliberarea ovocitului din ovar). După tratamentul dopaminergic prescris (tratament care acționează asupra sistemului dopaminei), nivelul prolactinei scade.",
            "Ce semnificație poate avea scăderea prolactinei pentru fertilitate?",
            [
              "Demonstrează creșterea rezervei ovariene prin stimulare gonadotropă.",
              "Confirmă ameliorarea calității ovocitelor printr-un efect direct asupra ovarului.",
              "Poate favoriza recuperarea funcției ovulatorii prin reducerea perturbării endocrine asociate hiperprolactinemiei.",
              "Permite estimarea probabilității de implantare, independent de alte date privind reproducerea."
            ]
          ],
          "AMF06": [
            "Pramipexolul este utilizat în neurologie (domeniul bolilor sistemului nervos), iar cabergolina are indicații endocrine (legate de sistemul hormonal) și utilizări specifice în medicina reproductivă.",
            "Ce explică cel mai bine importanța comparării acestor două medicamente?",
            [
              "Agonismul dopaminergic poate fi utilizat în contexte biologice diferite, pentru obiective terapeutice distincte.",
              "Ambele substanțe acționează prin creșterea sintezei endogene a dopaminei.",
              "Apartenența la aceeași clasă permite extrapolarea directă a răspunsului terapeutic dintr-un domeniu în celălalt.",
              "Efectele endocrine ale cabergolinei explică predominant efectul motor al pramipexolului."
            ]
          ],
          "AMF07": [
            "Într-un protocol de reproducere asistată (plan de tratament care ajută la obținerea unei sarcini), echipa medicală identifică un risc crescut de OHSS (sindrom de hiperstimulare ovariană, complicație a stimulării excesive a ovarelor) și include cabergolină pentru prevenție.",
            "Ce obiectiv urmărește echipa medicală prin administrarea cabergolinei în această situație?",
            [
              "Optimizarea maturării finale a ovocitelor prin activarea receptorilor LH.",
              "Reducerea riscului unei complicații asociate stimulării ovariene, prin modularea permeabilității vasculare implicate în OHSS.",
              "Susținerea receptivității endometriale prin activarea receptorilor progesteronici.",
              "Creșterea numărului de foliculi recrutați prin stimularea receptorilor FSH."
            ]
          ],
          "AMF08": [
            "Cabergolina și progesteronul pot avea roluri diferite în tratamentul pentru reproducere asistată, în funcție de indicație (motivul medical al administrării) și protocol (planul de tratament).",
            "Care variantă diferențiază corect scopurile celor două tratamente?",
            [
              "Ambele urmăresc susținerea fazei luteale prin mecanisme hormonale diferite.",
              "Ambele urmăresc prevenirea OHSS prin reducerea secreției de prolactină.",
              "Cabergolina susține faza luteală, iar progesteronul reduce riscul OHSS prin agonism dopaminergic.",
              "Cabergolina poate contribui la prevenirea OHSS în anumite situații, iar progesteronul susține faza luteală."
            ]
          ],
          "AMF09": [
            "O pacientă cu boala Parkinson, aflată sub tratament neurologic, se pregătește pentru o procedură FIV (fertilizare in vitro, în laborator) / ICSI (injectarea unui spermatozoid direct în ovocit). Sunt disponibile prescripțiile și informațiile oficiale ale medicamentelor.",
            "Ce analiză oferă cea mai completă înțelegere a tratamentelor, în limitele competenței asistentului medical de farmacie?",
            [
              "Evaluarea eficacității neurologice și reproductive a fiecărui medicament în mod separat.",
              "Corelarea necesității terapeutice, a interacțiunilor posibile și a datelor de siguranță reproductivă, cu implicarea farmacistului și a echipei medicale.",
              "Compararea reacțiilor adverse comune, ca principal criteriu de evaluare a compatibilității.",
              "Compararea mecanismelor de acțiune, considerând diferențele dintre ținte drept indicator suficient al compatibilității."
            ]
          ],
          "AMF10": [
            "Literatura științifică descrie tratamente care acționează asupra semnalizării dopaminergice (transmiterea semnalelor prin dopamină) în neurologie și endocrinologie, precum și tratamente hormonale specifice reproducerii asistate.",
            "Ce concluzie putem formula prin compararea acestor tratamente?",
            [
              "Răspunsul la terapia dopaminergică în hiperprolactinemie poate servi drept indicator al susceptibilității individuale la Parkinson.",
              "Utilizarea țintelor farmacologice conexe susține extrapolarea efectelor neuroprotectoare la medicația reproductivă.",
              "Există mecanisme farmacologice comune și obiective terapeutice distincte, relevante pentru investigarea interdisciplinară, fără demonstrarea unei relații cauzale între afecțiuni.",
              "Convergența farmacologică susține o etiologie dopaminergică comună pentru infertilitate și boala Parkinson."
            ]
          ]
        }
        match = re.search(r'items=(\[\[.*?\]\]),mol=', s, flags=re.S)
        if not match:
            raise ValueError("AMF item array missing")
        items = json.loads(match.group(1))
        if [x[0] for x in items] != list(revisions) or any(len(x) != 6 or len(x[5]) != 4 for x in items):
            raise ValueError("AMF frozen item layout mismatch")
        updated = [x[:3] + revisions[x[0]] for x in items]
        if any(len(x[5]) != 4 for x in updated):
            raise ValueError("AMF option layout mismatch")
        s = once(s, match.group(1), json.dumps(updated, ensure_ascii=False, separators=(",",":")))
        s = once(s, 'const version="AMF-0.1-demo",', 'const version="'+AMF_WORDING_REVISION+'",')
    # Required confidence in research forms only; preserve the frozen banks and
    # compatibility with participants who opened the previous release.
    s=once(s,'Gradul de încredere în răspuns (opțional)','Gradul de încredere în răspuns (obligatoriu)')
    s=once(s,'<select id="confidence"><option value="">Nespecificat</option>',
           '<select id="confidence" required oninvalid="document.getElementById(\'message\').textContent=\'Selectați gradul de încredere în răspuns.\'" oninput="document.getElementById(\'message\').textContent=\'\'"><option value="">Selectați gradul de încredere</option>')
    if domain in ("AMG","AML"):
        s=once(s,'și, opțional, indicați gradul de încredere în răspuns.','și indicați obligatoriu gradul de încredere în răspuns.')
    else:
        s=once(s,'<p class="note">Participare voluntară',
               '<p>La fiecare întrebare, selectați răspunsul și gradul de încredere în răspuns pentru a putea continua.</p><p class="note">Participare voluntară')
    # Explicit checks complement native required validation and cover revisited items.
    q=quote
    guard=f'if(records[pos].confidence_pct===null){{$( {q}message{q} ).textContent={q}Selectați gradul de încredere în răspuns.{q};$( {q}confidence{q} ).focus();return}}'
    s=once(s,'if(pos<items.length-1){pos++;render();return}',guard+'if(pos<items.length-1){pos++;render();return}')
    s=once(s,'records.findIndex(x=>x.response===null)','records.findIndex(x=>x.response===null||x.confidence_pct===null)')
    return s.encode("utf-8")

# Presentation-only caption normalization, after versioned asset selection.
# Keep the frozen instrument, stimulus identifiers, asset URLs, and licenses intact.
def concise_visual_captions(page, domain):
    s=page.decode("utf-8")
    titles=json.loads("{\"AMG01\":[\"Cortex ovarian și foliculi ovarieni\",\"Structura foliculului antral\"],\"AMG02\":[\"Ecografie a foliculului ovarian matur\"],\"AMG03\":[\"Regiunea hipotalamo-hipofizară\"],\"AMG04\":[\"Microfotografie ICSI\"],\"AMG05\":[\"Dezvoltarea embrionară preimplantatorie – microscopie time-lapse\"],\"AMG06\":[\"Endometru în faza secretorie\"],\"AMG07\":[\"Căile dopaminergice cerebrale\"],\"AMG08\":[\"Circuitul motor cortico–ganglioni bazali–talamo–cortical\",\"Reglarea neuroendocrină a secreției GnRH\"],\"AMG09\":[\"Structura moleculară a levodopei\",\"Structura moleculară a cabergolinei\"],\"AMG10\":[\"Neuroni dopaminergici în organoizi mezencefalici umani\",\"Complexul cumulus–ovocit și maturarea ovocitară\"],\"AML01\":[\"Recipient pentru recoltare\",\"Materiale pentru examinarea microscopică a spermei\"],\"AML02\":[\"Morfologia spermatozoizilor\",\"Traiectorii simulate ale spermatozoizilor – CASA\",\"Analiza computerizată a motilității seminale\"],\"AML03\":[\"Ecografii ovariene și segmentarea foliculilor\",\"Microplacă ELISA\"],\"AML04\":[\"Dezvoltarea foliculară și reglarea hormonală\"],\"AML05\":[\"Analizor automatizat de laborator\",\"Virusuri incluse în screening\"],\"AML06\":[\"Manipularea materialului biologic sub microscop\",\"Vas de cultură cu micro-picături – embrioni de șoarece\",\"Manipularea probelor în laboratorul de embriologie\"],\"AML07\":[\"Schema moleculară a FSH\",\"Secțiune anatomică a ovarului\"],\"AML08\":[\"Microfotografie histologică a testiculului uman\",\"Celule Leydig – microfotografie histologică\"],\"AML09\":[\"Axa hipotalamo-hipofizo-gonadală\"],\"AML10\":[\"Reglarea neuroendocrină a prolactinei\"]}")
    atlas_titles=json.loads("{\"posture\":[\"Postură parkinsoniană\"],\"pathways\":[\"Căile dopaminergice cerebrale\"],\"molecules\":[\"Complexul receptor D₂–proteină Gi (7JVR)\"],\"systems\":[\"Structura neuronului\",\"Structura ovocitului uman\"]}")
    captions=json.loads("{\"brady\":\"Mișcări voluntare repetitive și amplitudine – date sintetice · Sursă: Nalia em\",\"gait\":\"Parametrii spațio-temporali ai mersului – date sintetice · Sursă: Nalia em\",\"grip\":\"Forța de prehensiune și amplitudinea mișcărilor – date sintetice · Sursă: Nalia em\",\"tremor\":\"Tremor în repaus și în mișcare (5 Hz) – model sintetic · Sursă: Nalia em\",\"posture\":\"\",\"load\":\"Încărcarea bilaterală în ortostatism – date sintetice · Sursă: Nalia em\",\"pathways\":\"\",\"phenotype\":\"Circuite de control motor și dezvoltare foliculară · Sursă: Nalia em\",\"molecules\":\"\",\"systems\":\"\"}")
    def credit(value):
        value=re.sub(r"; (?:redimensionare pentru afișare|imagine integrală la sursă|imagine din PDBe|fotografie de produs extrasă din catalog|sursă online identificată|imagine accesată la sursa editorială)\.?$", "", value, flags=re.I)
        value=re.sub(r" · (?:copie locală redimensionată conform atlasului NALIA|copie JPEG locală)$", "", value, flags=re.I)
        return re.sub(r"\. Imagine accesată la sursa editorială\.$", ".", value, flags=re.I)
    if domain in ("AMG","AML"):
        def bank(match):
            rows=json.loads(match.group(2))
            for item in rows:
                for j,v in enumerate(item["visuals"]):
                    original=v[1]
                    v[1]=titles[item["id"]][j]
                    if domain=="AML" and v[0].endswith("-r3"):
                        if item["id"]=="AML05" and j==1:v[1]="HIV, HBV și HCV – modele conceptuale, fără scară comparativă"
                        elif item["id"]=="AML07" and j==0:v[1]="FSH – model molecular conceptual, subunitățile α și β"
                        elif item["id"]=="AML02" and j==0:v[1]="Morfologia spermatozoizilor – simulare ilustrativă"
                        elif item["id"]=="AML02" and j==1:v[1]="Traiectorii ilustrative ale spermatozoizilor – CASA"
                    if len(v)<3 or not v[2]:
                        v[1]+=" · Sursă: ilustrație AI (Nalia em)" if re.search(r"\bAI\b",original,re.I) else " · Sursă: arhiva NALIA"
                    if len(v)>3 and v[3]: v[3]=credit(v[3])
                extra=item.get("extra",{})
                if extra.get("svgcaption"):
                    extra["svgcaption"]="Permeabilitatea vasculară și semnalizarea VEGF – schemă · Sursă: Nalia em"
            return match.group(1)+json.dumps(rows,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")+match.group(3)
        s=re.sub(r'(<script type="application/json" id="bank">)(.*?)(</script>)',bank,s,count=1,flags=re.S)
        s=s.replace("a.textContent=credit;","a.textContent='Sursă: '+credit;")
    elif domain=="AMF":
        s=s.replace('s.textContent="Structură moleculară 2D · PubChem CID "+mol[name]','s.textContent="Sursă: PubChem CID "+mol[name]')
    elif domain=="BFKT":
        def atlas(match):
            data=json.loads(match.group(1))
            for key,rows in data.items():
                for j,v in enumerate(rows):
                    v[1]=atlas_titles[key][j]
                    v[3]=credit(v[3])
            return "const atlasVisuals="+json.dumps(data,ensure_ascii=False,separators=(",",":"))+";"
        s=re.sub(r"const atlasVisuals=(\{[^\n]*\});",atlas,s,count=1)
        if '/research/media/shared/visual-20261219-bfkt' in s:
            captions["phenotype"]="Secțiuni anatomice cerebrale și cortex ovarian · Sursă: ilustrație AI (Nalia em)"
        # Detect the exact upgraded caption as well, regardless of route naming.
        if "Ilustrație educațională NALIA EM generată cu AI" in s:
            captions["phenotype"]="Secțiuni anatomice cerebrale și cortex ovarian · Sursă: ilustrație AI (Nalia em)"
            s=s.replace("Secțiuni anatomice cerebrale și reprezentare histologică a cortexului ovarian. · Ilustrație educațională NALIA EM generată cu AI; nu reprezintă preparate biologice reale.","Secțiuni anatomice cerebrale și cortex ovarian · Sursă: ilustrație AI (Nalia em)")
        s=re.sub(r"const captions=\{[^\n]*\};",lambda _: "const captions="+json.dumps(captions,ensure_ascii=False,separators=(",",":"))+";",s,count=1)
        s=s.replace('a.textContent=credit;','a.textContent="Sursă: "+credit;')
        s=s.replace('lic.textContent=" · Proveniență și condiții de utilizare"','lic.textContent=" · Licență"')
        s=s.replace('p.textContent=name+" · PubChem CID "+cid','p.textContent=name+" · Sursă: PubChem CID "+cid')
        s=s.replace('f.append(cap);host.append(f)','if(cap.textContent)f.append(cap);host.append(f)')
    return s.encode("utf-8")

def build(manifest, consent, dsn, origin, bank_root=ROOT, receiver=None, domains=None, media=None, shared_media=None, visual_revisions=None, visual_upgrade_rows=None):
    m=validate_manifest(manifest)
    if hashlib.sha256(consent.encode("utf-8")).hexdigest()!=m["consent_sha256"]:
        raise ValueError("Consent document digest mismatch")
    u=urlsplit(origin)
    if u.scheme!="https" or not u.hostname or u.username or u.password or u.path not in ("","/") or u.query or u.fragment:
        raise ValueError("HTTPS origin required")
    origin=origin.rstrip("/")
    domains = tuple(domains or BANKS)
    if not domains or not set(domains) <= set(BANKS):
        raise ValueError("Invalid domain release")
    pages={d:research_page(d,consent,m["consent_version"],Path(bank_root)/("nalia-"+d.lower()+"-demo.html")) for d in domains}
    media=media or {}
    if ("AMF" in pages or "BFKT" in pages) and media:
        old=b"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/"
        for domain in ("AMF","BFKT"):
            if domain in pages and pages[domain].count(old)!=1:
                raise ValueError("Molecular image route mismatch")
        if set(media)!={"6047","34359","3052776","119570","54746","5994"}:
            raise ValueError("AMF media incomplete")
        for domain in ("AMF","BFKT"):
            if domain in pages:pages[domain]=pages[domain].replace(old,b"/research/media/amf/")

    shared_media = shared_media or {}
    shared_routes={}
    for src, entry in shared_media.items():
        key,data,mime=entry
        route="/research/media/shared/"+key
        shared_routes[route]=(data,mime)
        for domain in pages:
            pages[domain]=pages[domain].replace(src.encode(),route.encode())
    for domain,entry in (visual_revisions or {}).items():
        if domain not in pages:continue
        for old,new in entry["text_replacements"].items():
            if pages[domain].count(old.encode())!=1: raise ValueError("Visual credit mismatch")
            pages[domain]=pages[domain].replace(old.encode(),new.encode())
        override=m.get("stimulus_overrides",{}).get(domain)
        if override!=BANKS[domain][1]+"-r1":raise ValueError("Missing visual release version")
        if pages[domain].count(BANKS[domain][1].encode())!=1:raise ValueError("Version mismatch")
        pages[domain]=pages[domain].replace(BANKS[domain][1].encode(),override.encode())
    if m.get("visual_upgrade_domain"):
        from visual_upgrade import render_upgrade
        d=m["visual_upgrade_domain"]
        if d not in pages or visual_upgrade_rows is None:raise ValueError("Missing visual upgrade bank")
        pages[d]=render_upgrade(pages[d],d,m,visual_upgrade_rows,shared_routes)
    pages={d:concise_visual_captions(page,d) for d,page in pages.items()}
    r=receiver or Receiver(dsn,m)
    adapter=(HERE/"participant.js").read_bytes()
    lock=threading.Lock(); hits=[]
    def limited():
        now=time.monotonic()
        with lock:
            hits[:]=[t for t in hits if now-t<60]
            if len(hits)>=240:return True
            hits.append(now)
            return False
    def app(env,start):
        method=env.get("REQUEST_METHOD","GET");path=env.get("PATH_INFO","")
        def respond(status,data,kind="application/json"):
            if not isinstance(data,bytes):data=json.dumps(data,ensure_ascii=False).encode()
            start(status,[("Content-Type",kind),("Content-Length",str(len(data))),("Cache-Control","no-store"),("X-Content-Type-Options","nosniff"),("Referrer-Policy","no-referrer"),("X-Frame-Options","DENY"),("Strict-Transport-Security","max-age=31536000"),("X-Robots-Tag","noindex, nofollow"),("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")])
            return [data]
        if env.get("HTTP_HOST")!=u.netloc:
            return respond("403 Forbidden",{"error":"Invalid host"})
        if method=="GET":
            if path=="/healthz":return respond("200 OK",{"status":"ready"})
            if path=="/research/api/status":return respond("200 OK",{"real_collection":True,"consent_version":m["consent_version"],"domains":list(domains)})
            if path in shared_routes:
                data,mime=shared_routes[path];return respond("200 OK",data,mime)
            if path.startswith("/research/media/amf/") and path.endswith("/PNG"):
                cid=path.split("/")[-2]
                if cid in media:return respond("200 OK",media[cid],"image/png")
                return respond("404 Not Found",{"error":"Not found"})
            if path=="/research/participant.js":return respond("200 OK",adapter,"text/javascript; charset=utf-8")
            if path in tuple("/"+d.lower() for d in domains):return respond("200 OK",pages[path[1:].upper()],"text/html; charset=utf-8")
            return respond("404 Not Found",{"error":"Not found"})
        if method!="POST" or path not in ("/research/api/join","/research/api/submit"):
            return respond("405 Method Not Allowed",{"error":"Unavailable"})
        if env.get("HTTP_ORIGIN")!=origin or env.get("CONTENT_TYPE","").split(";")[0]!="application/json":
            return respond("403 Forbidden",{"error":"Invalid origin or content"})
        if limited():return respond("429 Too Many Requests",{"error":"Retry later"})
        try:
            n=int(env.get("CONTENT_LENGTH","0"))
            if not 0<n<=32768:raise ValueError()
            data=json.loads(env["wsgi.input"].read(n))
            if not isinstance(data,dict) or data.get("domain") not in domains:raise ValueError()
            if path.endswith("/join"):
                if set(data)!={"domain","capability","consent_given","consent_version"} or data["consent_given"] is not True:raise ValueError()
                out=r.join(data["domain"],data["capability"],data["consent_version"])
            else:
                auth=env.get("HTTP_AUTHORIZATION","")
                if set(data)!={"domain","payload"} or not auth.startswith("Bearer "):raise ValueError()
                out=r.submit(data["domain"],auth[7:],data["payload"])
                if out.get("accepted") is True and out.get("duplicate") is False:
                    print("NALIA_COMMITTED_SUBMISSION domain="+data["domain"],flush=True)
            return respond("200 OK",out)
        except (ValueError,TypeError,KeyError,AttributeError):
            return respond("400 Bad Request",{"error":"Request not accepted"})
        except Exception:
            return respond("503 Service Unavailable",{"error":"Save not confirmed"})
    return app

# No automatic launch based on an environment flag. The approved production
# deployment must explicitly construct build() with its private manifest and
# independently verified consent, persistent DSN and approved media service.
application=closed
