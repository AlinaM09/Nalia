export const RELEASE = '1.0.0';
export const ENGINE = 'M1.0';
export const REVIEW_DATE = '2026-12-09';
export const SOURCES = [
 {id:'S1',title:'Monogenic Parkinson Disease Overview',org:'GeneReviews · NCBI Bookshelf',url:'https://www.ncbi.nlm.nih.gov/sites/books/NBK1223/?report=reader',scope:'Moduri de moștenire; distincția dintre genotip și manifestarea bolii.'},
 {id:'S2',title:'SNCA gene',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/gene/snca/',scope:'Funcția alfa-sinucleinei și asocierea SNCA cu boala Parkinson.'},
 {id:'S3',title:'LRRK2 gene',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/gene/lrrk2/',scope:'Funcția kinazică și rolul variantelor LRRK2.'},
 {id:'S4',title:'PRKN gene',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/gene/prkn/',scope:'Parkina, marcarea proteinelor și funcția mitocondrială.'},
 {id:'S5',title:'PINK1 gene',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/gene/pink1/',scope:'Funcția PINK1 și afectarea mitocondrială.'},
 {id:'S6',title:'GBA1 gene',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/gene/gba1/',scope:'Funcția lizozomală; susceptibilitatea pentru Parkinson și distincția față de boala Gaucher.'},
 {id:'S7',title:'Indications and management of preimplantation genetic testing for monogenic conditions (2023)',org:'ASRM · Practice Committee',url:'https://www.asrm.org/practice-guidance/practice-committee-documents/indications-and-management-of-preimplantation-genetic-testing-for-monogenic-conditions-a-committee-opinion-2023/',scope:'PGT-M, confirmarea variantei, consilierea și incertitudinea.'},
 {id:'S8',title:'What are the different ways a genetic condition can be inherited?',org:'MedlinePlus Genetics · NIH/NLM',url:'https://medlineplus.gov/genetics/understanding/inheritance/inheritancepatterns/',scope:'Principiile moștenirii autozomal dominante și recesive.'}
];
export const GENES = {
 SNCA:{name:'alfa-sinucleină, proteină implicată în comunicarea dintre neuroni',mode:'Asociere monogenică autozomal dominantă',source:'S2',text:'SNCA codifică alfa-sinucleina, prezentă la terminațiile neuronale. Anumite variante patogene și unele modificări ale numărului de copii sunt asociate cu forme de Parkinson. Variantele structurale nu sunt modelate în acest calculator.'},
 LRRK2:{name:'kinaza 2 bogată în leucină, enzimă de semnalizare celulară',mode:'Asociere autozomal dominantă; penetranță redusă',source:'S3',text:'LRRK2 codifică o proteină cu activitate de kinază și GTPază, implicată în procese celulare. Semnificația diferă între variante. Prezența unei variante patogene nu implică apariția inevitabilă a bolii.'},
 PRKN:{name:'parkină, proteină implicată în controlul calității celulare',mode:'Forme monogenice autozomal recesive',source:'S4',text:'PRKN codifică parkina, implicată în marcarea proteinelor pentru degradare și în menținerea mitocondriilor. Formele recesive presupun variante relevante în ambele copii ale genei; o singură copie nu stabilește diagnosticul.'},
 PINK1:{name:'kinază implicată în protecția și controlul mitocondriilor',mode:'Forme monogenice autozomal recesive',source:'S5',text:'PINK1 codifică o kinază implicată în funcția mitocondriilor, structurile care furnizează energie celulelor. Anumite variante care afectează funcția proteinei sunt asociate cu forme recesive de Parkinson.'},
 GBA1:{name:'glucocerebrozidază, enzimă a reciclării lizozomale',mode:'Susceptibilitate pentru Parkinson; context distinct pentru Gaucher',source:'S6',text:'GBA1 codifică o enzimă lizozomală care descompune glucocerebrozidul. Anumite variante cresc susceptibilitatea pentru Parkinson. Variantele relevante în ambele copii pot avea implicații pentru boala Gaucher, care necesită o interpretare separată.'}
};
export const OPTIONS={
 origin:[['personal','Situație personală declarată'],['hypothesis','Scenariu ipotetic, introdus de utilizator']],
 family:[['unknown','Nu știu / informație incompletă'],['none','Fără antecedente cunoscute'],['a','Antecedente în familia partenerului A'],['b','Antecedente în familia partenerului B'],['both','Antecedente în ambele familii']],
 degree:[['unknown','Necunoscut / neprecizat'],['first','Gradul I (părinte, frate/soră, copil)'],['second','Gradul II (bunic, unchi/mătușă etc.)'],['multiple','Mai multe grade de rudenie']],
 onset:[['unknown','Nu se cunoaște'],['under50','Sub 50 de ani'],['over50','50 de ani sau mai mult'],['mixed','Vârste diferite în familie']],
 familyStatus:[['reported','Relatare personală, neconfirmată'],['documented','Diagnostic declarat ca documentat'],['uncertain','Diagnostic familial incert']],
 variantType:[['unknown','Tip neprecizat'],['snv','Variantă de secvență (SNV / inserție-deleție mică)'],['cnv','Deleție / duplicație / triplicație de segment sau genă'],['complex','Variantă complexă / mai multe variante']],
 classification:[['unknown','Clasificare necunoscută'],['p','Patogenă (declarată din raport)'],['lp','Probabil patogenă (declarată din raport)'],['vus','VUS (variantă cu semnificație incertă)'],['risk','Variantă de susceptibilitate / factor de risc'],['benign','Benignă / probabil benignă'],['conflict','Clasificări discordante']],
 genotype:[['unknown','Necunoscut / netestat'],['0','0 copii ale variantei analizate'],['1','1 copie — heterozigot'],['2','2 copii — homozigot pentru aceeași variantă']],
 inputSource:[['unknown','Sursa datelor nu este precizată'],['report','Raport de laborator, transcris de utilizator'],['oral','Informație relatată verbal'],['hypothesis','Ipoteză de lucru, fără raport']],
 germline:[['unknown','Necunoscut / neclar'],['constitutional','Constituțională, fără mozaicism cunoscut (declarat)'],['mosaic','Mozaicism cunoscut sau suspectat'],['somatic','Doar somatică, fără confirmare germinală']],
 reviewStatus:[['unverified','Neconfirmat'],['pending','În curs de verificare'],['reviewed','Revizuit documentar de utilizator']],
 confidence:[['unknown','Neevaluat'],['low','Scăzut — informații incomplete'],['moderate','Moderat — documentare parțială'],['documented','Documentat — conform declarației utilizatorului']]
};
export const DEFAULT_INPUT={origin:'personal',family:'unknown',degree:'unknown',onset:'unknown',familyStatus:'reported',gene:'',variant:'',variantType:'unknown',classification:'unknown',a:'unknown',b:'unknown',germline:'unknown',inputSource:'unknown',sourceRef:'',reportDate:'',reviewStatus:'unverified',confidence:'unknown',sameVariant:false,assumptions:false,uncertainty:'',reviewNote:''};
export const ASSUMPTIONS=[
 'Este urmărită o singură variantă de secvență, precis identificată, într-o singură genă autozomală.',
 'Partenerii A și B reprezintă sursele genetice ale gameților; istoricul familial nu înlocuiește genotiparea.',
 'Numărul de copii 0, 1 sau 2 se referă la aceeași variantă, nu la numărul de copii ale genei.',
 'Segregarea mendeliană este simplă: fiecare copie are aceeași șansă de transmitere; fără mozaicism sau selecție modelată.',
 'Calculul descrie transmiterea la o concepție, înainte de selecția embrionară; nu estimează succesul FIV sau probabilitatea unei nașteri.',
 'Variantele de novo, rezultatele fals negative, alte variante și interacțiunile dintre gene nu sunt incluse.'
];
export function label(group,value){return OPTIONS[group]?.find(x=>x[0]===value)?.[1]??value??'Nespecificat';}
export function percent(n){return n==null?'Neestimabil':new Intl.NumberFormat('ro-RO',{style:'percent',maximumFractionDigits:2}).format(n);}
export function calculate(input){
 const reasons=[];
 if(!GENES[input.gene])reasons.push('Selectați gena pentru care există informații.');
 if(!String(input.variant||'').trim())reasons.push('Lipsește identificatorul exact al variantei; nu este dedus din istoricul familial.');
 if(input.variantType!=='snv')reasons.push('Motorul M1.0 acoperă doar o variantă de secvență; variantele structurale sau complexe nu sunt modelate.');
 if(input.germline!=='constitutional')reasons.push('Originea constituțională și absența mozaicismului nu sunt declarate clar.');
 if(!input.assumptions)reasons.push('Ipotezele de segregare trebuie citite și asumate pentru acest calcul condițional.');
 const known=x=>['0','1','2'].includes(x);
 if(!known(input.a)&&!known(input.b))reasons.push('Genotipurile ambelor surse de gameți sunt necunoscute. Antecedentele familiale nu justifică un procent.');
 if(known(input.a)&&known(input.b)&&!input.sameVariant)reasons.push('Nu este confirmat că genotipurile se referă la aceeași variantă exactă.');
 const warnings=[
 'Probabilități condiționate de datele declarate. Niciun raport nu este verificat automat.',
 'Riscul individual de boală Parkinson și penetranța nu sunt estimate. Absența variantei urmărite nu înseamnă absența riscului de boală.'
 ];
 if(input.origin==='hypothesis'||input.inputSource==='hypothesis')warnings.push('Scenariu ipotetic: valorile nu descriu un rezultat genetic observat.');
 if(['vus','unknown','conflict'].includes(input.classification))warnings.push('Semnificația clinică este incertă sau neconfirmată. Segregarea unei variante nu dovedește patogenitatea ei.');
 if(input.classification==='benign')warnings.push('Clasificarea declarată este benignă/probabil benignă. Nu atribuiți acestei variante un risc de Parkinson pe baza calculului.');
 if(['PRKN','PINK1'].includes(input.gene))warnings.push('Motorul nu combină două variante diferite și nu stabilește fazarea cis/trans. Numărul de copii nu este un diagnostic.');
 if(input.gene==='GBA1')warnings.push('Susceptibilitatea pentru Parkinson este distinctă de boala Gaucher. Implicațiile unui genotip cu două variante relevante necesită interpretare clinică separată.');
 if(reasons.length)return {kind:'blocked',reasons,warnings,engine:ENGINE,diseaseRisk:null};
 const a=known(input.a)?Number(input.a)/2:null,b=known(input.b)?Number(input.b)/2:null;
 if(a===null||b===null)return {kind:'partial',a,b,p0:null,p1:null,p2:null,atLeastOne:null,reasons:['Genotipul unui partener este necunoscut. Se afișează numai contribuția părintelui cu genotip declarat.'],warnings,engine:ENGINE,diseaseRisk:null};
 const p0=(1-a)*(1-b),p1=a*(1-b)+(1-a)*b,p2=a*b;
 return {kind:'complete',a,b,p0,p1,p2,atLeastOne:1-p0,reasons:[],warnings,engine:ENGINE,diseaseRisk:null};
}
const skip='Prefer să nu răspund';
const q=(id,group,title,choices,explanation,multi=false)=>({id,group,title,choices:[...choices,skip],explanation,multi});
export const QUESTIONS=[
 q('Q01','Situația voastră','În ce etapă vă aflați în raport cu FIV?',['Ne informăm pentru prima dată','Luăm în considerare FIV','Am discutat cu o echipă medicală','Suntem deja într-un parcurs FIV','Nu luăm în considerare FIV în prezent'],'Etapa declarată descrie contextul personal; nu stabilește eligibilitatea pentru FIV.'),
 q('Q02','Situația voastră','Cât de mult contează antecedentele de Parkinson în reflecția voastră reproductivă?',['Nu influențează alegerea','Au o influență redusă','Au o influență importantă','Nu avem antecedente cunoscute','Nu știm încă'],'Influența percepută a istoricului familial se consemnează separat de informația genetică documentată.'),
 q('Q03','Situația voastră','Cum vă amintiți intenția de a lua în considerare FIV înainte de a folosi calculatorul?',['Nu luam în considerare FIV','Eram indeciși','Luam în considerare FIV','Aveam deja o decizie','Nu pot aprecia retrospectiv'],'Acesta este un răspuns retrospectiv, nu o măsurare înainte de expunere. Nu demonstrează efectul calculatorului.'),
 q('Q04','Înțelegere și incertitudine','Ce reprezintă procentul de transmitere, dacă a putut fi calculat?',['Șansa de moștenire a variantei urmărite, în ipotezele modelului','Șansa certă de a dezvolta Parkinson','Probabilitatea de succes a FIV','Nu sunt sigur(ă) / nu s-a putut calcula'],'Procentul se referă numai la moștenirea variantei urmărite. Nu măsoară boala viitoare sau succesul FIV.'),
 q('Q05','Înțelegere și incertitudine','Cât de clară vă este diferența dintre moștenirea variantei și apariția bolii?',['Clarificată','Parțial clarificată','Încă neclară'],'Claritatea este autoevaluată. Nu este un scor validat de cunoștințe genetice.'),
 q('Q06','Înțelegere și incertitudine','Ce informație genetică aveți la dispoziție pentru propria situație?',['Doar istoricul familial','O variantă menționată verbal','Un raport genetic pentru un partener','Rapoarte genetice pentru ambii parteneri','Nu știm / nu avem informații'],'Existența unui raport este declarată de utilizator. Aplicația nu verifică documentul sau clasificarea variantei.'),
 q('Q07','Înțelegere și incertitudine','Cum influențează incertitudinea genetică momentul deciziei voastre?',['Dorim mai întâi clarificări','Putem continua reflecția acceptând incertitudinea','Incertitudinea nu schimbă momentul deciziei','Nu putem aprecia încă'],'Nu există un răspuns recomandat. Se descrie felul în care cuplul se raportează la incertitudine.'),
 q('Q08','Opțiuni și priorități','Care este poziția voastră actuală față de informarea despre PGT-M (testare genetică preimplantațională pentru afecțiuni monogenice)?',['Dorim să înțelegem opțiunea','Am lua-o în considerare dacă este relevantă pentru varianta noastră','Nu dorim să o luăm în considerare','Suntem indeciși'],'PGT-M este distinct de FIV și de testarea numărului de cromozomi. Acest răspuns nu confirmă indicația sau fezabilitatea PGT-M.'),
 q('Q09','Opțiuni și priorități','Ce informații v-ar ajuta înaintea unei decizii?',['Semnificația variantei','Limitele și incertitudinea testării','Etapele și implicațiile FIV / PGT-M','Costurile și accesul','Alternativele reproductive','Aspectele etice și personale'],'Opțiunile selectate formează o listă de teme pentru discuție, fără ierarhizare automată.',true),
 q('Q10','Opțiuni și priorități','Faptul că o variantă poate fi moștenită fără apariția inevitabilă a bolii vă schimbă reflecția?',['Da, are un rol important','Da, dar limitat','Nu schimbă poziția noastră','Avem nevoie de explicații suplimentare'],'Penetranța descrie proporția purtătorilor care manifestă o afecțiune. Nu este introdusă aici o valoare numerică individuală.'),
 q('Q11','Opțiuni și priorități','Ce priorități personale doriți să păstrați în discuție?',['Limitarea transmiterii unei variante relevante','Șansa de a avea un copil','Efortul fizic și emoțional','Costurile și timpul','Valorile personale și etice','Confidențialitatea informațiilor genetice'],'Prioritățile nu sunt transformate într-un scor de recomandare și nu determină o alegere medicală.',true),
 q('Q12','Decizia în cuplu','Cum descrieți acordul dintre voi în acest moment?',['Avem o perspectivă comună','Discutăm și explorăm diferențele','Avem perspective diferite','Nu se aplică / răspund individual'],'Răspunsul descrie perspectiva persoanei care completează; nu dovedește acordul sau consimțământul ambilor parteneri.'),
 q('Q13','Decizia în cuplu','Ați discutat implicațiile genetice reproductive cu un profesionist?',['Da','Avem o discuție planificată','Nu încă','Nu dorim să precizăm'],'Se consemnează doar stadiul declarat al discuției, fără a evalua calitatea consilierii.'),
 q('Q14','Decizia în cuplu','Care este poziția voastră actuală privind continuarea unui parcurs FIV?',['Dorim să explorăm în continuare FIV','Dorim mai întâi informații suplimentare','Preferăm momentan alte opțiuni','Avem deja o decizie în cadrul îngrijirii medicale','Rămânem indeciși'],'Aceasta este o preferință declarată, nu o recomandare a aplicației și nici o decizie clinică.'),
 q('Q15','Decizia în cuplu','Față de intenția anterioară pe care v-o amintiți, cum descrieți poziția actuală?',['Mai deschiși către FIV','Aproximativ aceeași poziție','Mai puțin deschiși către FIV','Nu putem compara'],'Diferența percepută nu demonstrează că aplicația a produs o schimbare. Chestionarul este exploratoriu, fără validare psihometrică.')
];
export function progress(answers,questions=QUESTIONS){return questions.filter(q=>Array.isArray(answers[q.id])?answers[q.id].length>0:!!answers[q.id]).length;}
export function questionSet(){return {id:'Q1.0',name:'Reflecție reproductivă NALIA',status:'Instrument exploratoriu, nevalidat',questions:structuredClone(QUESTIONS),created:'2026-12-09',note:'Prima versiune implementată. Nu există rezultate de cercetare sau validări clinice încorporate.'};}
export function modelSet(){return {id:ENGINE,engine:ENGINE,name:'Segregare mendeliană condițională',date:'2026-12-09',note:'Prima implementare. Nicio estimare de penetranță sau diagnostic.',assumptions:ASSUMPTIONS.join('\n'),evidence:'Surse documentare consultate; clasificarea variantelor individuale nu este verificată.',sourceIds:SOURCES.map(s=>s.id),status:'Nerevizuit independent'};}
export function newState(){return {schema:1,input:{...DEFAULT_INPUT},result:null,resultInput:null,answers:{},completed:false,scenarios:[],models:[modelSet()],activeModel:ENGINE,questionSets:[questionSet()],activeQuestions:'Q1.0',checks:{},sourceReviews:{},journal:[],pathChoice:'',persist:false};}
