// Q1–Q9 and Q10–Q18 have the same ordering for the two sources of gametes.
const unknown="Information unknown",omit="Prefer not to answer"
const count=["None","One relative","Two relatives","Three or more relatives"]
const common=[
["What neurological diagnosis has been established for this person?","Parkinson disease confirmed by a neurologist","Other parkinsonian syndrome","Assessment ongoing","No known diagnosis of parkinsonism"],
["Which of this person's biological parents have a diagnosis of Parkinson disease?","Neither, both histories known","Mother; father has no known diagnosis","Father; mother has no known diagnosis","Both parents","Mother, paternal history unknown","Father; maternal history unknown"],
["In which other categories of biological relatives are cases of Parkinson disease known?","No other relative","Brothers, sisters or children","Second-degree relatives (e.g. grandparents, uncles or aunts)","Both categories"],
["At what age did the earliest motor manifestations occur in this branch, including the person being assessed?","Under age 21","Age 21–39","Age 40–49","Age 50–59","Age 60–69","Age 70 or older","No known case"],
["What genetic test result for Parkinson disease is known in an affected biological relative?","Pathogenic or likely pathogenic variant","Variant of uncertain significance","No relevant variant identified","Testing ongoing","Affected relative, without genetic testing","No known affected relative"],
["What is the result of this person's karyotype analysis?","Karyotype reported as normal","Reported chromosomal alteration","Result pending","Investigation not performed"],
["Which molecular investigation provided this person's result?","Targeted testing of a familial variant","Single-gene analysis","Multigene panel for parkinsonism","Exome or genome sequencing","Other method or unconfirmed commercial test","Testing ongoing","Investigation not performed"],
["Which gene does the individual molecular result concern?",'LRRK2','PRKN (PARK2)','PINK1','SNCA','VPS35','GBA1','PARK7',"Another gene or multiple results","No gene specified"],
["What result is recorded for the indicated gene in this person's report?","One pathogenic or likely pathogenic variant in the heterozygous state","The tested familial variant is absent","Two variants or one variant in the homozygous state","Variant of uncertain significance","Negative result without reference to the familial variant","Other result or report unavailable"]]
const calc=[
["Which sources of gametes will be used in the IVF procedure?","Own oocyte and spermatozoon","Donated oocyte","Donated spermatozoon","Both gametes donated or donated embryo","Sources not yet decided"],
["To what extent are molecular results documented for the gamete contributors?","Both clinical reports are available and comparable for the gene analysed","Only one report available","Reports not comparable or under interpretation","Both reports missing"],
["What molecular configuration is documented for the variant analysed?","LRRK2 p.Gly2019Ser (G2019S), confirmed in one person and excluded in the other","Other dominant LRRK2 variant confirmed in one person and excluded in the other","One pathogenic recessive variant in the same gene in each person, with clinical interpretation for the couple","Other configuration or uncertain significance","No documented variant","LRRK2 p.Arg1441Gly (R1441G), confirmed in one person and excluded in the other"],
["What is the embryo's status regarding preimplantation genetic testing for monogenic conditions (PGT-M)?","Before embryo selection or without PGT-M","Embryo with PGT-M result available","PGT-M ongoing or inconclusive","Selection exclusively through chromosomal testing (PGT-A)","Status undecided"],
["To what age of the offspring would you like to consult published data on disease manifestation?","Age 40","Age 50","Age 60","Age 70","Age 80","Genetic transmission only"]]
const cohort=[[0.54,0.44,0.65,0.06,0.05,0.07],[2.51,2.13,2.98,0.27,0.24,0.30],[8.66,7.42,10.02,0.95,0.88,1.02],[23.30,20.29,26.41,2.74,2.61,2.90],[48.97,43.61,54.32,6.81,6.45,7.24]]
function model(v){
 const [src,docs,variant,pgt,age]=v.slice(18)
 const reasons=[],notes=[],branches=["oocyte","sperm"]
 if(v.length!==23||Array.from(v).some((x,i)=>!Number.isInteger(x)||x<0||x>(i<18?common[i%9]:calc[i-18]).length))return {reasons:["Incomplete questionnaire."],notes}
 for(const [j,label] of branches.entries()){
 let [dx,f,s,onset,rel,k,test,gene,r]=v.slice(j*9,j*9+9)
 let tag="Branch "+label+' · '
 if(dx===0||[1,2,3,4,5].includes(f)||[1,2,3].includes(s)){
 notes.push(tag+"reported history of Parkinson disease"+(onset<3?", with reported onset before age 50.":'.'))
 if(onset===6)notes.push(tag+"check consistency between the reported diagnosis and the absence of a case in the onset field.")
 }
 if(rel===0)notes.push(tag+"the affected relative's report may guide verification of the familial variant.")
 if(k===1)notes.push(tag+"the chromosomal alteration requires separate cytogenetic interpretation.")
 if(test>3)reasons.push(tag+"eligible clinical molecular testing is missing.")
 else if(r>1)reasons.push(tag+"incomplete or uncertain molecular result, or outside available models.")
 }
 if(src>2)reasons.push("Gamete sources require clarification; donation of both gametes or an embryo cannot automatically be treated as a documented biological pair.")
 if(docs!==0)reasons.push("Two comparable clinical molecular reports are required.")
 if(pgt!==0)reasons.push("For a selected or tested embryo, or one with uncertain status, interpretation by the IVF laboratory is required. The available calculation precedes embryo selection.")
 if(variant>2&&variant!==5)reasons.push("The variant configuration is unknown or outside the available transmission models.")
 const dominant=v[7]===0&&v[16]===0&&v[8]+v[17]===1&&(variant<2||variant===5)
 const recessive=[1,2].includes(v[7])&&v[7]===v[16]&&v[8]===0&&v[17]===0&&variant===2
 if(!dominant&&!recessive&&(variant<=2||variant===5))reasons.push("The two individuals' results and the reported configuration require verification of the gene, variant and number of altered copies.")
 if(src===1||src===3)notes.push("The oocyte branch should describe the biological donor.")
 if(src===2||src===3)notes.push("The sperm branch should describe the biological donor.")
 if(reasons.length)return {reasons,notes}
 return {reasons,notes,prob:dominant?50:25,gene:common[7][v[7]+1],ref:dominant&&variant===0&&age<5?cohort[age]:null}
}
