// Q1–Q9 and Q10–Q18 have the same ordering for the two sources of gametes.
const unknown='Informație necunoscută',omit='Prefer să omit'
const count=['Niciuna','O rudă','Două rude','Trei sau mai multe rude']
const common=[
['Ce diagnostic neurologic a fost stabilit pentru această persoană?','Boală Parkinson confirmată de neurolog','Alt sindrom parkinsonian','Evaluare în curs','Fără diagnostic cunoscut de parkinsonism'],
['Care dintre părinții biologici ai acestei persoane au un diagnostic de boală Parkinson?','Niciunul, ambii cu istoric cunoscut','Mama, tată fără diagnostic cunoscut','Tatăl, mama fără diagnostic cunoscut','Ambii părinți','Mama, istoric patern necunoscut','Tatăl, istoric matern necunoscut'],
['În ce alte categorii de rude biologice sunt cunoscute cazuri de boală Parkinson?','Nicio altă rudă','Frați, surori sau copii','Rude de gradul II (de exemplu bunici, unchi sau mătuși)','Ambele categorii'],
['La ce vârstă au apărut primele manifestări motorii în cazul cu debutul cel mai timpuriu din această ramură, inclusiv persoana evaluată?','Sub 21 de ani','21–39 de ani','40–49 de ani','50–59 de ani','60–69 de ani','70 de ani sau mai mult','Fără caz cunoscut'],
['Ce rezultat al testării genetice pentru boala Parkinson este cunoscut la o rudă biologică afectată?','Variantă patogenă sau probabil patogenă','Variantă cu semnificație incertă','Fără variantă relevantă identificată','Testare în curs','Rudă afectată, fără testare genetică','Fără rudă afectată cunoscută'],
['Care este rezultatul cariotipării acestei persoane?','Cariotip raportat ca normal','Modificare cromozomială raportată','Rezultat în curs','Investigație neefectuată'],
['Ce investigație moleculară a furnizat rezultatul pentru această persoană?','Analiza țintită a unei variante familiale','Analiza unei singure gene','Panel multigenic pentru parkinsonism','Secvențierea exomului sau a genomului','Altă metodă sau test comercial neconfirmat','Testare în curs','Investigație neefectuată'],
['La ce genă se referă rezultatul molecular individual analizat?','LRRK2','PRKN (PARK2)','PINK1','SNCA','VPS35','GBA1','PARK7','Altă genă sau mai multe rezultate','Fără genă precizată'],
['Ce rezultat este consemnat pentru gena indicată în raportul acestei persoane?','O variantă patogenă sau probabil patogenă în stare heterozigotă','Varianta familială căutată este absentă','Două variante sau o variantă în stare homozigotă','Variantă cu semnificație incertă','Rezultat negativ fără referire la varianta familială','Alt rezultat sau raport indisponibil']]
const calc=[
['Ce surse de gameți vor fi utilizate în procedura FIV?','Ovocit și spermatozoid proprii','Ovocit donat','Spermatozoid donat','Ambii gameți donați sau embrion donat','Surse încă nedecise'],
['În ce măsură sunt documentate rezultatele moleculare pentru persoanele de la care provin gameții?','Ambele rapoarte clinice sunt disponibile și comparabile pentru gena analizată','Un singur raport disponibil','Rapoarte necomparabile sau în curs de interpretare','Ambele rapoarte lipsesc'],
['Ce situație moleculară este documentată pentru varianta analizată?','LRRK2 p.Gly2019Ser (G2019S), confirmată la o persoană și exclusă la cealaltă','Altă variantă dominantă LRRK2 confirmată la o persoană și exclusă la cealaltă','Câte o variantă patogenă recesivă în aceeași genă la ambele persoane, cu interpretare clinică de cuplu','Altă configurație sau semnificație incertă','Fără variantă documentată','LRRK2 p.Arg1441Gly (R1441G), confirmată la o persoană și exclusă la cealaltă'],
['Care este situația embrionului în raport cu testarea genetică preimplantațională pentru boli monogenice (PGT-M)?','Înaintea selecției embrionare sau fără PGT-M','Embrion cu rezultat PGT-M disponibil','PGT-M în curs sau neconcludent','Selecție exclusiv prin testare cromozomială (PGT-A)','Situație nedecisă'],
['Până la ce vârstă a descendentului doriți să consultați datele publicate privind manifestarea bolii?','40 de ani','50 de ani','60 de ani','70 de ani','80 de ani','Doar transmiterea genetică']]
const cohort=[[0.54,0.44,0.65,0.06,0.05,0.07],[2.51,2.13,2.98,0.27,0.24,0.30],[8.66,7.42,10.02,0.95,0.88,1.02],[23.30,20.29,26.41,2.74,2.61,2.90],[48.97,43.61,54.32,6.81,6.45,7.24]]
function model(v){
 const [src,docs,variant,pgt,age]=v.slice(18)
 const reasons=[],notes=[],branches=['ovocit','spermatozoid']
 if(v.length!==23||Array.from(v).some((x,i)=>!Number.isInteger(x)||x<0||x>(i<18?common[i%9]:calc[i-18]).length+1))return {reasons:['Formular incomplet.'],notes}
 for(const [j,label] of branches.entries()){
 let [dx,f,s,onset,rel,k,test,gene,r]=v.slice(j*9,j*9+9)
 let tag='Ramura '+label+' · '
 if(dx===0||[1,2,3,4,5].includes(f)||[1,2,3].includes(s)){
 notes.push(tag+'istoric de boală Parkinson declarat'+(onset<3?', cu debut raportat înainte de 50 de ani.':'.'))
 if(onset===6)notes.push(tag+'verificați concordanța dintre diagnosticul declarat și absența unui caz la rubrica de debut.')
 }
 if(rel===0)notes.push(tag+'raportul rudei afectate poate ghida verificarea variantei familiale.')
 if(k===1)notes.push(tag+'modificarea cromozomială necesită interpretare citogenetică separată.')
 if(test>3)reasons.push(tag+'lipsește o testare moleculară clinică eligibilă.')
 else if(r>1)reasons.push(tag+'rezultat molecular incomplet, incert sau în afara modelelor disponibile.')
 }
 if(src>2)reasons.push('Sursele gameților necesită clarificare; donația ambilor gameți sau a embrionului nu poate fi tratată automat ca o pereche biologică documentată.')
 if(docs!==0)reasons.push('Sunt necesare două rapoarte moleculare clinice comparabile.')
 if(pgt!==0)reasons.push('Pentru un embrion selectat, testat sau cu statut incert este necesară interpretarea laboratorului FIV. Calculul disponibil precedă selecția embrionară.')
 if(variant>2&&variant!==5)reasons.push('Configurația variantelor este necunoscută sau în afara modelelor de transmitere disponibile.')
 const dominant=v[7]===0&&v[16]===0&&v[8]+v[17]===1&&(variant<2||variant===5)
 const recessive=[1,2].includes(v[7])&&v[7]===v[16]&&v[8]===0&&v[17]===0&&variant===2
 if(!dominant&&!recessive&&(variant<=2||variant===5))reasons.push('Rezultatele celor două persoane și configurația declarată necesită verificarea genei, a variantei și a numărului de copii modificate.')
 if(src===1||src===3)notes.push('Ramura ovocitului trebuie să descrie donatoarea biologică.')
 if(src===2||src===3)notes.push('Ramura spermatozoidului trebuie să descrie donatorul biologic.')
 if(reasons.length)return {reasons,notes}
 return {reasons,notes,prob:dominant?50:25,gene:common[7][v[7]+1],ref:dominant&&variant===0&&age<5?cohort[age]:null}
}
