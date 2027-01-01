/* NALIA EM export utilities; no external resources. */
const NaliaReport=(()=>{
"use strict";
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const fmt=v=>v==null?"—":typeof v==="number"?Number.isInteger(v)?String(v):v.toPrecision(7):String(v);
function csv(rows,headerNames={}){if(!rows.length)throw Error("Fără rezultate.");const keys=[...new Set(rows.flatMap(Object.keys))],cell=v=>{let s=v==null?"":String(v);if(typeof v==="string"&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [keys.map(k=>cell(headerNames[k]??k)).join(","),...rows.map(r=>keys.map(k=>cell(r[k])).join(","))].join("\r\n")}
function flatten(o,p="",out=[]){for(const [k,v] of Object.entries(o)){if(v!==null&&typeof v==="object")flatten(v,p+k+" / ",out);else out.push({indicator:p+k,value:v})}return out}

const labels={chi_square:'Statistica χ² Pearson',cramer_v:'V Cramér',minimum_expected:'Frecvența așteptată minimă',percent_expected_below_5:'Celule cu frecvență așteptată sub 5 (%)',cells:'Celule',row:'Rând',column:'Coloană',observed:'Frecvență observată',expected:'Frecvență așteptată',row_percent:'Procent pe rând',column_percent:'Procent pe coloană',variance1:"Varianța grupului 1",variance2:"Varianța grupului 2",mean_difference:"Diferența medie",sd_difference:"Deviația standard a diferențelor",cohen_dz:"Cohen dz",n_control:"Număr probe – control",n_case:"Număr probe – caz",missing:"Valori lipsă",status:"Stadiul testului",ic50_nm:"IC50 țintă (nM)",comparator_ic50_nm:"IC50 comparator (nM)",comparator_pic50:"pIC50 comparator",group1:"Grupul 1",group2:"Grupul 2",n1:"Număr observații – grupul 1",n2:"Număr observații – grupul 2",mean1:"Media grupului 1",mean2:"Media grupului 2",estimate:"Estimarea efectului",standard_error:"Eroarea standard",t:"Statistica t",df:"Grade de libertate",p_two_sided:"Valoarea p bilaterală",ci95_lower:"Limita inferioară IC95%",ci95_upper:"Limita superioară IC95%",n:"Număr observații",mean:"Media",sd:"Deviația standard",median:"Mediana",q1:"Quartila Q1",q3:"Quartila Q3",min:"Minim",max:"Maxim",before:"Înainte",after:"După",difference_after_minus_before:"Diferența după − înainte",positive:"Diferențe pozitive",negative:"Diferențe negative",zero:"Diferențe nule",pearson:"Coeficientul Pearson r",spearman:"Coeficientul Spearman ρ",mae:"Eroarea absolută medie (MAE)",rmse:"Rădăcina erorii pătratice medii (RMSE)",bias_predicted_minus_observed:"Abaterea medie (prezis − observat)",r2:"Coeficientul R²",positives:"Cazuri pozitive",negatives:"Cazuri negative",roc_auc:"Aria de sub curba ROC (AUC)",brier:"Scorul Brier",mean_probability:"Probabilitatea medie prezisă",observed_prevalence:"Prevalența observată",mean_before:"Media înainte",mean_after:"Media după",groups:"Grupuri",label:"Etichetă",f:"Statistica F",df1:"Grade de libertate – numărător",df2:"Grade de libertate – numitor",p:"Valoarea p",eta_squared:"Eta pătrat (η²)",intercept:"Intercept",gene:"Genă",compound:"Compus",log2_difference:"Diferență medie log2",q:"Valoarea q (BH)",pic50:"pIC50",selectivity_comparator_over_target:"Selectivitate (comparator / țintă)"};
const methods={categorical:'Testul de asociere categorială',variance_ratio:"Test F pentru raportul varianțelor",paired_effect:"Cohen dz",describe:"Statistică descriptivă",paired:"Diferențe perechi",correlation:"Corelații Pearson și Spearman",regression:"Evaluarea predicțiilor continue",welch:"Test t Welch – grupuri independente",paired_t:"Test t pentru perechi",anova:"ANOVA unifactorială",ols:"Regresie liniară simplă",binary:"Evaluarea predicțiilor binare",normalized_log2_expression_welch_bh:"Expresie genică log2 – Welch și BH",experimental_ic50_conversion:"Conversie experimentală IC50"};
const assumptions={variance_ratio:"Grupuri independente; observații distribuite normal; test sensibil la abaterea de la normalitate.",paired_effect:"Perechi independente corect aliniate; diferența medie standardizată prin deviația standard a diferențelor.",welch:"Grupuri independente; distribuția de eșantionare a diferenței mediilor aproximativ normală.",paired_t:"Perechi independente; diferențe aproximativ normale.",anova:"Observații independente, reziduuri normale și varianțe egale.",ols:"Observații independente, relație liniară, varianță constantă și reziduuri aproximativ normale pentru inferență."};
function label(k,method){return String(k).split(" / ").map(s=>s==="estimate"?(method==="ols"?"Panta regresiei":method==="paired_t"?"Diferența medie după − înainte":"Diferența mediilor (grup 1 − grup 2)"):/^\d+$/.test(s)?String(+s+1):labels[s]||s).join(" / ")}
const num=v=>typeof v==="number"&&Number.isFinite(v)?(v!==0&&Math.abs(v)<.0001?v.toExponential(4):v.toLocaleString("ro-RO",{maximumSignificantDigits:7,useGrouping:false})):v==null?"neestimabil":v==="not_estimable"?"neestimabil":v==="tested"?"testat":String(v);
function localizedNum(v,l='ro'){if(l!=='en')return num(v);if(typeof v==='number'&&Number.isFinite(v))return v!==0&&Math.abs(v)<.0001?v.toExponential(4):v.toLocaleString("en-GB",{maximumSignificantDigits:7,useGrouping:false});return v==null||v==='not_estimable'?'not estimable':v==='tested'?'tested':String(v);}
const valid=v=>typeof v==="number"&&Number.isFinite(v);
function interpretation(report){
 const m=report.metrics||{}, f=num, sig=p=>!valid(p)?"Semnificația nu este estimabilă.":p<.05?"La pragul nominal α = 0,05, rezultatul este semnificativ statistic.":"La pragul nominal α = 0,05, rezultatul nu este semnificativ statistic; aceasta nu demonstrează echivalența.";
 const ci=()=> "IC95% ["+f(m.ci95_lower)+"; "+f(m.ci95_upper)+"], p = "+f(m.p_two_sided)+". "+sig(m.p_two_sided);
 let s="";
 switch(report.method){
 case "categorical":s="χ² Pearson = {chi}, grade de libertate = {df}, V Cramér = {v}. Frecvența așteptată minimă = {min}; {pct}% dintre celule au frecvență așteptată sub 5. Nu se calculează valoarea p; rezultatele descriu asocierea, nu cauzalitatea.".replace(/\{(\w+)\}/g,(_,k)=>String(({chi:f(m.chi_square),df:f(m.df),v:f(m.cramer_v),min:f(m.minimum_expected),pct:f(m.percent_expected_below_5)})[k]));break;
 case "variance_ratio":s="Raportul varianțelor F = "+f(m.f)+", p bilaterală = "+f(m.p_two_sided)+". "+sig(m.p_two_sided)+" Test sensibil la non-normalitate.";break;
 case "paired_effect":s="Cohen dz = "+f(m.cohen_dz)+". Semnul indică direcția schimbării după minus înainte; magnitudinea se interpretează contextual.";break;
 case "describe":s="Pentru "+report.columns[0]+", n = "+m.n+", media = "+f(m.mean)+", DS = "+f(m.sd)+", mediana = "+f(m.median)+", Q1–Q3 ["+f(m.q1)+"; "+f(m.q3)+"].";break;
 case "welch":s="Media în "+m.group1+" (n = "+m.n1+") este "+f(m.mean1)+", iar în "+m.group2+" (n = "+m.n2+") este "+f(m.mean2)+". Diferența estimată ("+m.group1+" − "+m.group2+") este "+f(m.estimate)+", t("+f(m.df)+") = "+f(m.t)+", "+ci();break;
 case "paired_t":s="Pe "+m.n+" perechi, diferența medie după − înainte este "+f(m.estimate)+", t("+f(m.df)+") = "+f(m.t)+", "+ci();break;
 case "paired":s="Pe "+report.eligible+" perechi, diferența medie după − înainte este "+f(m.difference_after_minus_before.mean)+". Diferențe pozitive: "+m.positive+", negative: "+m.negative+", nule: "+m.zero+". Rezumat descriptiv.";break;
 case "correlation":s="Coeficienții Pearson r = "+f(m.pearson)+" și Spearman ρ = "+f(m.spearman)+" descriu asocierea liniară, respectiv monotonă. Această analiză nu estimează valori p sau intervale de încredere și nu demonstrează cauzalitate.";break;
 case "anova":s="ANOVA: F("+m.df1+", "+m.df2+") = "+f(m.f)+", p = "+f(m.p)+", η² = "+f(m.eta_squared)+". "+sig(m.p)+" Testul global nu identifică perechile de grupuri diferite; sunt necesare comparații post-hoc adecvate.";break;
 case "ols":s="Panta estimată pentru "+report.columns[0]+" este "+f(m.estimate)+" unități ale "+report.columns[1]+" per unitate de predictor; R² = "+f(m.r2)+". "+ci()+" Asocierea nu implică o relație cauzală.";break;
 case "regression":s="MAE = "+f(m.mae)+", RMSE = "+f(m.rmse)+", abatere medie prezis − observat = "+f(m.bias_predicted_minus_observed)+", R² = "+f(m.r2)+". R² poate fi negativ pentru predicții mai slabe decât reperul mediei observate.";break;
 case "binary":s="AUC ROC = "+f(m.roc_auc)+", scor Brier = "+f(m.brier)+", prevalență observată = "+f(m.observed_prevalence)+", probabilitate medie prezisă = "+f(m.mean_probability)+". AUC descrie discriminarea; Brier măsoară eroarea probabilistică. Calibrarea și validarea externă necesită evaluări separate.";break;
 case "normalized_log2_expression_welch_bh":{const n=report.rows.filter(r=>valid(r.q)).length,k=report.rows.filter(r=>valid(r.q)&&r.q<=.05).length;s=k+" din "+n+" gene cu q estimabilă îndeplinesc pragul BH q ≤ 0,05. Diferențele sunt pe scara log2; rezultatele depind de normalizare, design și controlul factorilor de confuzie.";break;}
 case "experimental_ic50_conversion":s="Conversia în pIC50 facilitează compararea potenței pe scară logaritmică. Comparațiile sunt interpretabile în condiții experimentale compatibile; selectivitatea este raportul IC50 comparator / IC50 țintă.";break;
 }
 return s+(["welch","paired_t","anova","ols"].includes(report.method)?" Interpretarea este condiționată de ipotezele metodei și de controlul multiplicității, unde este necesar.":"");
}

// Display translations never change the canonical analysis, export schema or source language report.
const exportEnglish={"Fără rezultate.":"No results.","Varianța grupului 1":"Group 1 variance","Varianța grupului 2":"Group 2 variance","Diferența medie":"Mean difference","Deviația standard a diferențelor":"Standard deviation of differences","Test F pentru raportul varianțelor":"F-test for the variance ratio","Diferențe perechi":"Paired differences","Expresie genică log2 – Welch și BH":"Log2 gene expression – Welch and BH","Conversie experimentală IC50":"Experimental IC50 conversion","Metodă":"Method","Motor numeric":"Numerical engine","Variabile":"Variables","Foaie Excel":"Excel worksheet","Grup de control":"Control group","Grup de caz":"Case group","Gene selectate":"Selected genes","Gene testabile":"Testable genes","Gene cu q ≤ 0,05":"Genes with q ≤ 0.05","Compuși":"Compounds","IC50 estimabile":"Estimable IC50 values","Coloană IC50":"IC50 column","Unitatea de import":"Input unit","Observații totale":"Total observations","Observații eligibile":"Eligible observations","Excluse pentru valori lipsă":"Excluded due to missing values","Ipotezele metodei":"Method assumptions","Raport de cercetare":"Research report","Generat (UTC):":"Generated (UTC):","01 · Metodologie și trasabilitate":"01 · Methodology and traceability","02 · Rezultate numerice":"02 · Numerical results","Indicator statistic":"Statistical indicator","Valoare":"Value","03 · Interpretare statistică":"03 · Statistical interpretation","04 · Reprezentare grafică":"04 · Graphical representation","05 · Metadate pentru reproducibilitate":"05 · Reproducibility metadata","Înregistrare tehnică originală":"Original technical record","Raport de cercetare exploratorie. Verificarea ipotezelor și interpretarea în contextul protocolului revin cercetătorului.":"Exploratory research report. The researcher is responsible for checking assumptions and interpreting the results in the context of the protocol.","Raportul varianțelor F = {f}, p bilaterală = {p}. {sig} Test sensibil la non-normalitate.":"Variance ratio F = {f}, two-sided p = {p}. {sig} This test is sensitive to non-normality.","Cohen dz = {dz}. Semnul indică direcția schimbării după minus înainte; magnitudinea se interpretează contextual.":"Cohen dz = {dz}. The sign indicates the direction of change after minus before; magnitude should be interpreted in context.","neestimabil":"not estimable","testat":"tested"};
Object.assign(exportEnglish,{
  "Fără rezultate.": "No results.",
  "Varianța grupului 1": "Variance of group 1",
  "Varianța grupului 2": "Variance of group 2",
  "Număr probe – control": "Number of control samples",
  "Număr probe – caz": "Number of case samples",
  "Valori lipsă": "Missing values",
  "Stadiul testului": "Test status",
  "IC50 țintă (nM)": "Target IC50 (nM)",
  "IC50 comparator (nM)": "Comparator IC50 (nM)",
  "pIC50 comparator": "Comparator pIC50",
  "Grupul 1": "Group 1",
  "Grupul 2": "Group 2",
  "Număr observații – grupul 1": "Number of observations – group 1",
  "Număr observații – grupul 2": "Number of observations – group 2",
  "Media grupului 1": "Group 1 mean",
  "Media grupului 2": "Group 2 mean",
  "Estimarea efectului": "Effect estimate",
  "Eroarea standard": "Standard error",
  "Statistica t": "t statistic",
  "Grade de libertate": "Degrees of freedom",
  "Valoarea p bilaterală": "Two-sided p value",
  "Limita inferioară IC95%": "Lower 95% CI limit",
  "Limita superioară IC95%": "Upper 95% CI limit",
  "Număr observații": "Number of observations",
  "Media": "Mean",
  "Deviația standard": "Standard deviation",
  "Mediana": "Median",
  "Quartila Q1": "First quartile Q1",
  "Quartila Q3": "Third quartile Q3",
  "Minim": "Minimum",
  "Maxim": "Maximum",
  "Înainte": "Before",
  "După": "After",
  "Diferența după − înainte": "Difference after − before",
  "Diferențe pozitive": "Positive differences",
  "Diferențe negative": "Negative differences",
  "Diferențe nule": "Zero differences",
  "Coeficientul Pearson r": "Pearson r coefficient",
  "Coeficientul Spearman ρ": "Spearman ρ coefficient",
  "Eroarea absolută medie (MAE)": "Mean absolute error (MAE)",
  "Rădăcina erorii pătratice medii (RMSE)": "Root mean squared error (RMSE)",
  "Abaterea medie (prezis − observat)": "Mean bias (predicted − observed)",
  "Coeficientul R²": "R² coefficient",
  "Cazuri pozitive": "Positive cases",
  "Cazuri negative": "Negative cases",
  "Aria de sub curba ROC (AUC)": "Area under the ROC curve (AUC)",
  "Scorul Brier": "Brier score",
  "Probabilitatea medie prezisă": "Mean predicted probability",
  "Prevalența observată": "Observed prevalence",
  "Media înainte": "Mean before",
  "Media după": "Mean after",
  "Grupuri": "Groups",
  "Etichetă": "Label",
  "Statistica F": "F statistic",
  "Grade de libertate – numărător": "Numerator degrees of freedom",
  "Grade de libertate – numitor": "Denominator degrees of freedom",
  "Valoarea p": "p value",
  "Eta pătrat (η²)": "Eta squared (η²)",
  "Genă": "Gene",
  "Compus": "Compound",
  "Diferență medie log2": "Mean log2 difference",
  "Valoarea q (BH)": "q value (BH)",
  "Selectivitate (comparator / țintă)": "Selectivity (comparator / target)",
  "Test F pentru raportul varianțelor": "F-test for the ratio of variances",
  "Statistică descriptivă": "Descriptive statistics",
  "Corelații Pearson și Spearman": "Pearson and Spearman correlations",
  "Evaluarea predicțiilor continue": "Continuous prediction assessment",
  "Test t pentru perechi": "Paired t-test",
  "ANOVA unifactorială": "One-way ANOVA",
  "Regresie liniară simplă": "Simple linear regression",
  "Evaluarea predicțiilor binare": "Binary prediction evaluation",
  "Expresie genică log2 – Welch și BH": "Log2 gene expression – Welch and BH",
  "Conversie experimentală IC50": "Experimental IC50 conversion",
  "Grupuri independente; distribuția de eșantionare a diferenței mediilor aproximativ normală.": "Independent groups; approximately normal sampling distribution of the difference in means.",
  "Perechi independente; diferențe aproximativ normale.": "Independent pairs; approximately normal differences.",
  "Observații independente, reziduuri normale și varianțe egale.": "Independent observations, normal residuals and equal variances.",
  "Observații independente, relație liniară, varianță constantă și reziduuri aproximativ normale pentru inferență.": "Independent observations, a linear relationship, constant variance and approximately normal residuals for inference.",
  "Panta regresiei": "Regression slope",
  "Diferența medie după − înainte": "Mean difference after − before",
  "Diferența mediilor (grup 1 − grup 2)": "Difference in means (group 1 − group 2)",
  "neestimabil": "Not estimable",
  "Semnificația nu este estimabilă.": "Statistical significance is not estimable.",
  "La pragul nominal α = 0,05, rezultatul este semnificativ statistic.": "At the nominal threshold α = 0.05, the result is statistically significant.",
  "La pragul nominal α = 0,05, rezultatul nu este semnificativ statistic; aceasta nu demonstrează echivalența.": "At the nominal threshold α = 0.05, the result is not statistically significant; this does not establish equivalence.",
  "Conversia în pIC50 facilitează compararea potenței pe scară logaritmică. Comparațiile sunt interpretabile în condiții experimentale compatibile; selectivitatea este raportul IC50 comparator / IC50 țintă.": "Conversion to pIC50 facilitates potency comparisons on a logarithmic scale. Comparisons are interpretable under compatible experimental conditions; selectivity is the ratio of comparator IC50 to target IC50.",
  " Interpretarea este condiționată de ipotezele metodei și de controlul multiplicității, unde este necesar.": "Interpretation depends on the method’s assumptions and multiplicity control where required.",
  "Metodă": "Method",
  "Variabile": "Variables",
  "Compuși": "Compounds",
  "Observații totale": "Total observations",
  "Excluse pentru valori lipsă": "Excluded due to missing values",
  "01 · Metodologie și trasabilitate": "01 · Methodology and traceability",
  "Valoare": "Value",
  "03 · Interpretare statistică": "03 · Statistical interpretation",
  "04 · Reprezentare grafică": "04 · Graphical representation",
  "Înregistrare tehnică originală": "Original technical record",
  "Raport de cercetare exploratorie. Verificarea ipotezelor și interpretarea în contextul protocolului revin cercetătorului.": "Exploratory research report. The researcher is responsible for checking assumptions and interpreting findings in the context of the protocol.",
  "Raportul varianțelor F = {f}, p bilaterală = {p}. {sig} Test sensibil la non-normalitate.": "Variance ratio F = {f}, two-sided p = {p}. {sig} The test is sensitive to non-normality.",
  "Cohen dz = {dz}. Semnul indică direcția schimbării după minus înainte; magnitudinea se interpretează contextual.": "Cohen dz = {dz}. The sign indicates the direction of change (after minus before); magnitude should be interpreted in context.",
  "IC95% [{lo}; {hi}], p = {p}. {sig}": "95% CI [{lo}; {hi}], p = {p}. {sig}",
  "Pentru {column}, n = {n}, media = {mean}, DS = {sd}, mediana = {median}, Q1–Q3 [{q1}; {q3}].": "For {column}, n = {n}, mean = {mean}, SD = {sd}, median = {median}, Q1–Q3 [{q1}; {q3}].",
  "Media în {group1} (n = {n1}) este {mean1}, iar în {group2} (n = {n2}) este {mean2}. Diferența estimată ({group1} − {group2}) este {estimate}, t({df}) = {t}, {ci}": "The mean in {group1} (n = {n1}) is {mean1}, and in {group2} (n = {n2}) is {mean2}. The estimated difference ({group1} − {group2}) is {estimate}, t({df}) = {t}, {ci}",
  "Pe {n} perechi, diferența medie după − înainte este {estimate}, t({df}) = {t}, {ci}": "Across {n} pairs, the mean after − before difference is {estimate}, t({df}) = {t}, {ci}",
  "Pe {n} perechi, diferența medie după − înainte este {mean}. Diferențe pozitive: {positive}, negative: {negative}, nule: {zero}. Rezumat descriptiv.": "Across {n} pairs, the mean after − before difference is {mean}. Positive differences: {positive}, negative: {negative}, zero: {zero}. Descriptive summary.",
  "Coeficienții Pearson r = {r} și Spearman ρ = {rho} descriu asocierea liniară, respectiv monotonă. Această analiză nu estimează valori p sau intervale de încredere și nu demonstrează cauzalitate.": "Pearson r = {r} and Spearman ρ = {rho} describe linear and monotonic association, respectively. This analysis does not estimate p values or confidence intervals and does not establish causality.",
  "ANOVA: F({df1}, {df2}) = {f}, p = {p}, η² = {eta}. {sig} Testul global nu identifică perechile de grupuri diferite; sunt necesare comparații post-hoc adecvate.": "ANOVA: F({df1}, {df2}) = {f}, p = {p}, η² = {eta}. {sig} The omnibus test does not identify which groups differ; appropriate post-hoc comparisons are required.",
  "Panta estimată pentru {x} este {estimate} unități ale {y} per unitate de predictor; R² = {r2}. {ci} Asocierea nu implică o relație cauzală.": "The estimated slope for {x} is {estimate} units of {y} per predictor unit; R² = {r2}. {ci} Association does not imply causation.",
  "MAE = {mae}, RMSE = {rmse}, abatere medie prezis − observat = {bias}, R² = {r2}. R² poate fi negativ pentru predicții mai slabe decât reperul mediei observate.": "MAE = {mae}, RMSE = {rmse}, mean predicted − observed bias = {bias}, R² = {r2}. R² may be negative for predictions worse than the observed-mean baseline.",
  "AUC ROC = {auc}, scor Brier = {brier}, prevalență observată = {prev}, probabilitate medie prezisă = {prob}. AUC descrie discriminarea; Brier măsoară eroarea probabilistică. Calibrarea și validarea externă necesită evaluări separate.": "ROC AUC = {auc}, Brier score = {brier}, observed prevalence = {prev}, mean predicted probability = {prob}. AUC describes discrimination; Brier measures probabilistic error. Calibration and external validation require separate assessments.",
  "{k} din {n} gene cu q estimabilă îndeplinesc pragul BH q ≤ 0,05. Diferențele sunt pe scara log2; rezultatele depind de normalizare, design și controlul factorilor de confuzie.": "{k} of {n} genes with estimable q meet the BH threshold q ≤ 0.05. Differences are on the log2 scale; results depend on normalization, design and control of confounding.",
  "Interpretarea este condiționată de ipotezele metodei și de controlul multiplicității, unde este necesar.": "Interpretation depends on the method’s assumptions and multiplicity control where required.",
  "Distribuție – rezumat numeric": "Distribution – numerical summary",
  "Mediană și interval Q1–Q3": "Median and Q1–Q3 interval",
  "Medie": "Mean",
  "Diferența mediilor și IC95%": "Difference in means and 95% CI",
  "Diferența mediilor": "Difference in means",
  "Diferența medie și IC95%": "Mean difference and 95% CI",
  "După − înainte": "After − before",
  "Diferență": "Difference",
  "Panta regresiei și IC95%": "Regression slope and 95% CI",
  "Panta": "Slope",
  "Mediana și intervalul interquartil al diferențelor": "Median and interquartile interval of differences",
  "Mediană și Q1–Q3": "Median and Q1–Q3",
  "Media diferențelor": "Mean of differences",
  "Coeficienți de corelație": "Correlation coefficients",
  "Coeficient": "Coefficient",
  "Mediile grupurilor ± o deviație standard": "Group means ± one standard deviation",
  "Erorile predicțiilor continue": "Continuous prediction errors",
  "Unitățile rezultatului": "Outcome units",
  "Abatere medie": "Mean bias",
  "Discriminare și eroare probabilistică": "Discrimination and probabilistic error",
  "Scară 0–1 (indicatori diferiți)": "Scale 0–1 (different metrics)",
  "Scor Brier": "Brier score",
  "Prevalență": "Prevalence",
  "Probabilitate medie": "Mean probability",
  "Expresie diferențială · q ajustat": "Differential expression · adjusted q",
  "pIC50 experimental": "Experimental pIC50",
  "Diferență medie log2 (caz − control)": "Mean log2 difference (case − control)",
  "Indicele compusului (ordinea importului)": "Compound index (import order)",
  "Începeți cu Diferențe perechi (descriptiv).": "Start with paired differences (descriptive).",
  "Începeți cu Statistica descriptivă.": "Start with descriptive statistics.",
  "Începeți cu Statistica descriptivă. Pentru comparații între grupuri, planificați post-hoc adecvat.": "Start with descriptive statistics. For between-group comparisons, plan appropriate post-hoc tests.",
  "{n} rânduri cu valori numerice invalide. Corectați datele înainte de analiză.": "{n} rows contain invalid numerical values. Correct the data before analysis.",
  "Observații independente și categorii mutual exclusive. Statistica Pearson și V Cramér sunt raportate; valoarea p nu este încă implementată. Verificați frecvențele așteptate.": "Independent observations and mutually exclusive categories. Pearson's statistic and Cramér's V are reported; the p-value is not yet implemented. Check the expected frequencies.",
  "Test t Welch – grupuri independente": "Welch's t-test – independent groups",
  "Testul de asociere categorială": "Categorical association test",
  "Statistica χ² Pearson": "Pearson χ² statistic",
  "V Cramér": "Cramér's V",
  "Frecvența așteptată minimă": "Minimum expected frequency",
  "Celule cu frecvență așteptată sub 5 (%)": "Cells with expected frequency below 5 (%)",
  "Celule": "Cells",
  "Rând": "Row",
  "Coloană": "Column",
  "Frecvență observată": "Observed frequency",
  "Frecvență așteptată": "Expected frequency",
  "Procent pe rând": "Row percentage",
  "Procent pe coloană": "Column percentage",
  "χ² Pearson = {chi}, grade de libertate = {df}, V Cramér = {v}. Frecvența așteptată minimă = {min}; {pct}% dintre celule au frecvență așteptată sub 5. Nu se calculează valoarea p; rezultatele descriu asocierea, nu cauzalitatea.": "Pearson χ² = {chi}, degrees of freedom = {df}, Cramér's V = {v}. Minimum expected frequency = {min}; {pct}% of cells have an expected frequency below 5. No p-value is calculated; the results describe association, not causation.",
  "PASS Online — import declarat de utilizator": "PASS Online — user-declared import",
  "Diferența medie": "Mean difference",
  "Deviația standard a diferențelor": "Standard deviation of differences",
  "Diferențe perechi": "Paired differences",
  "Cohen dz": "Cohen dz",
  "Intercept": "Intercept",
  "pIC50": "pIC50"
});
Object.assign(exportEnglish,{
  "CERCETARE BIOMEDICALĂ INDEPENDENTĂ": "INDEPENDENT BIOMEDICAL RESEARCH",
  "−log10 q BH (valorile zero plafonate la 300)": "−log10 BH q (zero values capped at 300)",
  "testat": "tested",
  "Analiză exploratorie; validarea externă nu este stabilită.": "Exploratory analysis; external validation has not been established.",
  "Analiză pe observațiile complete pentru variabilele selectate.": "Complete-case analysis for the selected variables.",
  "Coloană IC50 comparator": "Comparator IC50 column",
  "Unitatea comparatorului": "Comparator input unit",
  "Probe de control": "Control samples",
  "Probe de caz": "Case samples",
  "Separator zecimal de import": "Input decimal separator",
  "Domeniu de aplicare și limitări": "Scope and limitations",
  "Grupuri independente; observații distribuite normal; test sensibil la abaterea de la normalitate.": "Independent groups; normally distributed observations; test sensitive to non-normality.",
  "Perechi independente corect aliniate; diferența medie standardizată prin deviația standard a diferențelor.": "Aligned independent pairs; standardized mean difference using the standard deviation of differences.",
  "Analiză exploratorie; exclusiv expresie normalizată log2, probe biologice independente, fără ajustare pentru lot sau covariate; nu se analizează numărători brute RNA-seq. Familia BH include toate genele selectate, iar testele neestimabile sunt considerate conservator cu p = 1.": "Exploratory; normalized log2 expression only, independent biological samples, no batch or covariate adjustment; not raw RNA-seq counts. BH family includes all selected genes, unestimable tests conservatively count as p=1.",
  "Exclusiv IC50 experimental exact, strict pozitiv. Raportul de selectivitate comparator/țintă necesită condiții de testare comparabile; nu se deduc eficacitatea, toxicitatea sau recomandări clinice.": "Exact positive experimental IC50 only. Selectivity ratio comparator/target requires comparable assay conditions; no inferred efficacy, toxicity or clinical recommendation.",
  "Metadatele tehnice sunt păstrate în forma originală pentru reproducibilitate. Denumirile variabilelor și grupurilor importate nu sunt traduse.": "Technical metadata are preserved in their original form for reproducibility. Imported variable and group names are not translated."
});
const reportScopeRomanian = Object.freeze({
  "Exploratory; normalized log2 expression only, independent biological samples, no batch or covariate adjustment; not raw RNA-seq counts. BH family includes all selected genes, unestimable tests conservatively count as p=1.": "Analiză exploratorie; exclusiv expresie normalizată log2, probe biologice independente, fără ajustare pentru lot sau covariate; nu se analizează numărători brute RNA-seq. Familia BH include toate genele selectate, iar testele neestimabile sunt considerate conservator cu p = 1.",
  "Exact positive experimental IC50 only. Selectivity ratio comparator/target requires comparable assay conditions; no inferred efficacy, toxicity or clinical recommendation.": "Exclusiv IC50 experimental exact, strict pozitiv. Raportul de selectivitate comparator/țintă necesită condiții de testare comparabile; nu se deduc eficacitatea, toxicitatea sau recomandări clinice."
});
function localizedScope(report,l='ro'){const original=report.scope;if(typeof original!=='string')return original;const source=reportScopeRomanian[original]||original;return local(source,l);}
const local=(s,l)=>l==='ro'?s:(l==='en'&&exportEnglish[s]!==undefined?exportEnglish[s]:(globalThis.NaliaLocale?.lookup(s,l)??s));
const localFormat=(s,values,l)=>String(local(s,l)).replace(/\{(\w+)\}/g,(m,k)=>Object.hasOwn(values,k)?String(values[k]):m);
// Only controlled result status codes are translated; arbitrary imported identifiers are not.
function displayValue(value,field,l='ro'){
 if(typeof value==='string'&&field!=='status')return value;
 return localizedNum(value,l);
}
function displayCsv(report,l='ro'){
 const lang=l==='en'?'en':'ro',rows=report.rows||[];
 const keys=[...new Set(rows.flatMap(Object.keys))],headers=Object.fromEntries(keys.map(k=>[k,localizedLabel(k,report.method,lang)]));
 // Preserve unrounded numeric cells and source identifiers. Only the controlled status is localized.
 return csv(rows.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,k==='status'?displayValue(v,k,lang):v]))),headers);
}
function presentation(report,l='ro'){
 const lang=l==='en'?'en':'ro',L=s=>local(s,lang);
 const keys=report.metrics?flatten(report.metrics).map(r=>r.indicator):[...new Set((report.rows||[]).flatMap(Object.keys))];
 const result={language:lang,method_label:L(methods[report.method]||report.method),
   interpretation:localizedInterpretation(report,lang),
   result_labels:Object.fromEntries(keys.map(k=>[k,localizedLabel(k,report.method,lang)])),
   technical_metadata_note:L("Metadatele tehnice sunt păstrate în forma originală pentru reproducibilitate. Denumirile variabilelor și grupurilor importate nu sunt traduse.")};
 const assumed=localizedAssumptions(report,lang),scope=localizedScope(report,lang);
 if(assumed)result.assumptions=assumed;
 if(scope)result.scope=scope;
 if(report.metrics){result.scope=L("Analiză exploratorie; validarea externă nu este stabilită.");result.missing_policy=L("Analiză pe observațiile complete pentru variabilele selectate.");}
 if(keys.includes('status'))result.status_labels={tested:displayValue('tested','status',lang),not_estimable:displayValue('not_estimable','status',lang)};
 return result;
}
function localizedAssumptions(report,l='ro'){const text=assumptions[report.method]||report.assumptions;return typeof text==='string'?local(text,l):text;}
function localizedLabel(k,method,l='ro'){const source=label(k,method),full=local(source,l);return full!==source?full:source.split(" / ").map(s=>local(s,l)).join(" / ")}
function localizedInterpretation(report,l='ro'){
 if(l==='ro'||(l!=='en'&&!globalThis.NaliaLocale))return interpretation(report);
 const m=report.metrics||{}, f=v=>typeof v==='number'&&Number.isFinite(v)?(v!==0&&Math.abs(v)<.0001?v.toExponential(4):v.toLocaleString(l,{maximumSignificantDigits:7,useGrouping:false})):v==null?local('neestimabil',l):String(v);
 const fmt=(s,v={})=>localFormat(s,v,l);
 const sig=p=>local(!valid(p)?'Semnificația nu este estimabilă.':p<.05?'La pragul nominal α = 0,05, rezultatul este semnificativ statistic.':'La pragul nominal α = 0,05, rezultatul nu este semnificativ statistic; aceasta nu demonstrează echivalența.',l);
 const ci=()=>fmt('IC95% [{lo}; {hi}], p = {p}. {sig}',{lo:f(m.ci95_lower),hi:f(m.ci95_upper),p:f(m.p_two_sided),sig:sig(m.p_two_sided)});
 let s='';
 switch(report.method){
 case 'categorical':s=fmt("χ² Pearson = {chi}, grade de libertate = {df}, V Cramér = {v}. Frecvența așteptată minimă = {min}; {pct}% dintre celule au frecvență așteptată sub 5. Nu se calculează valoarea p; rezultatele descriu asocierea, nu cauzalitatea.",{chi:f(m.chi_square),df:f(m.df),v:f(m.cramer_v),min:f(m.minimum_expected),pct:f(m.percent_expected_below_5)});break;
 case 'variance_ratio':if(l!=='en')return interpretation(report);s=fmt('Raportul varianțelor F = {f}, p bilaterală = {p}. {sig} Test sensibil la non-normalitate.',{f:f(m.f),p:f(m.p_two_sided),sig:sig(m.p_two_sided)});break;
 case 'paired_effect':if(l!=='en')return interpretation(report);s=fmt('Cohen dz = {dz}. Semnul indică direcția schimbării după minus înainte; magnitudinea se interpretează contextual.',{dz:f(m.cohen_dz)});break;
 case 'describe':s=fmt('Pentru {column}, n = {n}, media = {mean}, DS = {sd}, mediana = {median}, Q1–Q3 [{q1}; {q3}].',{column:report.columns[0],n:m.n,mean:f(m.mean),sd:f(m.sd),median:f(m.median),q1:f(m.q1),q3:f(m.q3)});break;
 case 'welch':s=fmt('Media în {group1} (n = {n1}) este {mean1}, iar în {group2} (n = {n2}) este {mean2}. Diferența estimată ({group1} − {group2}) este {estimate}, t({df}) = {t}, {ci}',{group1:m.group1,group2:m.group2,n1:m.n1,n2:m.n2,mean1:f(m.mean1),mean2:f(m.mean2),estimate:f(m.estimate),df:f(m.df),t:f(m.t),ci:ci()});break;
 case 'paired_t':s=fmt('Pe {n} perechi, diferența medie după − înainte este {estimate}, t({df}) = {t}, {ci}',{n:m.n,estimate:f(m.estimate),df:f(m.df),t:f(m.t),ci:ci()});break;
 case 'paired':s=fmt('Pe {n} perechi, diferența medie după − înainte este {mean}. Diferențe pozitive: {positive}, negative: {negative}, nule: {zero}. Rezumat descriptiv.',{n:report.eligible,mean:f(m.difference_after_minus_before.mean),positive:m.positive,negative:m.negative,zero:m.zero});break;
 case 'correlation':s=fmt('Coeficienții Pearson r = {r} și Spearman ρ = {rho} descriu asocierea liniară, respectiv monotonă. Această analiză nu estimează valori p sau intervale de încredere și nu demonstrează cauzalitate.',{r:f(m.pearson),rho:f(m.spearman)});break;
 case 'anova':s=fmt('ANOVA: F({df1}, {df2}) = {f}, p = {p}, η² = {eta}. {sig} Testul global nu identifică perechile de grupuri diferite; sunt necesare comparații post-hoc adecvate.',{df1:m.df1,df2:m.df2,f:f(m.f),p:f(m.p),eta:f(m.eta_squared),sig:sig(m.p)});break;
 case 'ols':s=fmt('Panta estimată pentru {x} este {estimate} unități ale {y} per unitate de predictor; R² = {r2}. {ci} Asocierea nu implică o relație cauzală.',{x:report.columns[0],y:report.columns[1],estimate:f(m.estimate),r2:f(m.r2),ci:ci()});break;
 case 'regression':s=fmt('MAE = {mae}, RMSE = {rmse}, abatere medie prezis − observat = {bias}, R² = {r2}. R² poate fi negativ pentru predicții mai slabe decât reperul mediei observate.',{mae:f(m.mae),rmse:f(m.rmse),bias:f(m.bias_predicted_minus_observed),r2:f(m.r2)});break;
 case 'binary':s=fmt('AUC ROC = {auc}, scor Brier = {brier}, prevalență observată = {prev}, probabilitate medie prezisă = {prob}. AUC descrie discriminarea; Brier măsoară eroarea probabilistică. Calibrarea și validarea externă necesită evaluări separate.',{auc:f(m.roc_auc),brier:f(m.brier),prev:f(m.observed_prevalence),prob:f(m.mean_probability)});break;
 case 'normalized_log2_expression_welch_bh':s=fmt('{k} din {n} gene cu q estimabilă îndeplinesc pragul BH q ≤ 0,05. Diferențele sunt pe scara log2; rezultatele depind de normalizare, design și controlul factorilor de confuzie.',{n:report.rows.filter(r=>valid(r.q)).length,k:report.rows.filter(r=>valid(r.q)&&r.q<=.05).length});break;
 case 'experimental_ic50_conversion':s=local('Conversia în pIC50 facilitează compararea potenței pe scară logaritmică. Comparațiile sunt interpretabile în condiții experimentale compatibile; selectivitatea este raportul IC50 comparator / IC50 țintă.',l);break;
 default:return interpretation(report);
 }
 return s+(['welch','paired_t','anova','ols'].includes(report.method)?' '+local('Interpretarea este condiționată de ipotezele metodei și de controlul multiplicității, unde este necesar.',l):'');
}

// Standalone quantitative SVG: all marks derive from the actual analyzed metrics.
function statFigure(report,lcode='ro'){
 const L=s=>local(s,lcode);
 const m=report.metrics;if(!m)return null;
 let title="",axis="",rows=[],bounds=null;
 const point=(name,v,lo=v,hi=v)=>{if(valid(v)&&valid(lo)&&valid(hi))rows.push({name,v,lo,hi})};
 switch(report.method){
 case "describe":title=L("Distribuție – rezumat numeric");axis=report.columns[0];point(L("Mediană și interval Q1–Q3") ,m.median,m.q1,m.q3);point(L("Medie") ,m.mean);point(L("Minim") ,m.min);point(L("Maxim") ,m.max);break;
 case "welch":title=L("Diferența mediilor și IC95%");axis=report.columns[0]+" · "+m.group1+" − "+m.group2;point(L("Diferența mediilor"),m.estimate,m.ci95_lower,m.ci95_upper);bounds=[0,0];break;
 case "paired_t":title=L("Diferența medie și IC95%");axis=L("După − înainte");point(L("Diferență"),m.estimate,m.ci95_lower,m.ci95_upper);bounds=[0,0];break;
 case "ols":title=L("Panta regresiei și IC95%");axis=report.columns[1]+" / "+report.columns[0];point(L("Panta"),m.estimate,m.ci95_lower,m.ci95_upper);bounds=[0,0];break;
 case "paired":title=L("Mediana și intervalul interquartil al diferențelor");axis=L("După − înainte");{const d=m.difference_after_minus_before;point(L("Mediană și Q1–Q3"),d.median,d.q1,d.q3);point(L("Media diferențelor"),d.mean);bounds=[0,0]}break;
 case "correlation":title=L("Coeficienți de corelație");axis=L("Coeficient");point("Pearson r",m.pearson);point("Spearman ρ",m.spearman);bounds=[-1,1];break;
 case "anova":title=L("Mediile grupurilor ± o deviație standard");axis=report.columns[0];for(const g of m.groups)point(g.label,g.mean,g.mean-g.sd,g.mean+g.sd);break;
 case "regression":title=L("Erorile predicțiilor continue");axis=L("Unitățile rezultatului");point("MAE",m.mae);point("RMSE",m.rmse);point(L("Abatere medie"),m.bias_predicted_minus_observed);bounds=[0,0];break;
 case "binary":title=L("Discriminare și eroare probabilistică");axis=L("Scară 0–1 (indicatori diferiți)");point("AUC ROC",m.roc_auc);point(L("Scor Brier"),m.brier);point(L("Prevalență"),m.observed_prevalence);point(L("Probabilitate medie"),m.mean_probability);bounds=[0,1];break;
 }
 if(!rows.length)return null;
 const w=820,l=230,r=95,t=68,h=t+rows.length*46+80,end=w-r;
 let lo=Math.min(...rows.map(z=>z.lo),...(bounds||[])),hi=Math.max(...rows.map(z=>z.hi),...(bounds||[]));if(lo===hi){const d=Math.abs(lo)*.1||1;lo-=d;hi+=d}const pad=(hi-lo)*.07;if(report.method==="correlation"||report.method==="binary"){lo=bounds[0];hi=bounds[1]}else{lo-=pad;hi+=pad;}
 const X=v=>l+(v-lo)/(hi-lo)*(end-l);
 const tick=v=>Number(v.toPrecision(4)).toLocaleString(lcode==="en"?"en-GB":"ro-RO",{maximumSignificantDigits:4,useGrouping:false});
 let s='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(title)+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/><g fill="#682d43" font-family="Georgia, serif" font-size="13"><text x="410" y="28" text-anchor="middle" font-size="18">'+esc(title)+'</text>';
 for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4,x=X(v);s+='<path d="M'+x+' 48 V'+(h-68)+'" stroke="#ead7d0"/><text x="'+x+'" y="'+(h-47)+'" text-anchor="middle">'+esc(tick(v))+'</text>'}
 if(lo<0&&hi>0)s+='<path d="M'+X(0)+' 48 V'+(h-68)+'" stroke="#a57c43" stroke-dasharray="4 4"/>';
 rows.forEach((z,i)=>{const y=t+i*46;s+='<text x="'+(l-12)+'" y="'+(y+4)+'" text-anchor="end">'+esc(String(z.name).slice(0,27))+'<title>'+esc(z.name)+'</title></text><path d="M'+X(z.lo)+' '+y+' H'+X(z.hi)+' M'+X(z.lo)+' '+(y-5)+' v10 M'+X(z.hi)+' '+(y-5)+' v10" stroke="#ad8350" stroke-width="2"/><circle cx="'+X(z.v)+'" cy="'+y+'" r="5" fill="#a34f68"><title>'+esc(z.name+": "+localizedNum(z.v,lcode))+'</title></circle><text x="'+(end+9)+'" y="'+(y+4)+'">'+esc(tick(z.v))+'</text>'});
 return s+'<text x="410" y="'+(h-16)+'" text-anchor="middle">'+esc(String(axis).slice(0,100))+'</text></g></svg>';
}

function svg(report,lcode='ro'){
 const L=s=>local(s,lcode);
 if(report.metrics)return statFigure(report,lcode);
 const genomic=report.method==="normalized_log2_expression_welch_bh";let points;
 if(genomic)points=report.rows.filter(r=>r.q!==null&&Number.isFinite(r.log2_difference)).map(r=>({x:r.log2_difference,y:-Math.log10(Math.max(r.q,1e-300)),label:r.gene,hit:r.q<=.05}));
 else if(report.method==="experimental_ic50_conversion"){points=report.rows.map((r,i)=>({x:i+1,y:r.pic50,label:r.compound,hit:false})).filter(p=>p.y!==null)}
 else return null;
 if(!points.length)return null;
 const w=780,h=450,l=92,r=26,t=56,b=76,pw=w-l-r,ph=h-t-b;
 let xmin=genomic?Math.min(0,...points.map(p=>p.x)):0,xmax=Math.max(...points.map(p=>p.x)),ymin=genomic?0:Math.min(...points.map(p=>p.y)),ymax=Math.max(genomic?1.30103:ymin,...points.map(p=>p.y));
 if(xmax===xmin){xmin-=1;xmax+=1}if(ymax===ymin){ymin-=1;ymax+=1}const dx=(xmax-xmin)*.05,dy=(ymax-ymin)*.05;xmin-=dx;xmax+=dx;if(!genomic)ymin-=dy;ymax+=dy;
 const X=x=>l+(x-xmin)/(xmax-xmin)*pw,Y=y=>t+ph-(y-ymin)/(ymax-ymin)*ph;
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="white"/><g font-family="Georgia, serif" fill="#682d43" font-size="12"><text x="390" y="29" text-anchor="middle" font-size="20">'+esc(L(genomic?"Expresie diferențială · q ajustat":"pIC50 experimental"))+'</text>';
 for(let i=0;i<=5;i++){const x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;s+='<path d="M'+l+' '+Y(y)+' H'+(w-r)+'" stroke="#ead7d0"/><text x="'+(l-9)+'" y="'+(Y(y)+4)+'" text-anchor="end">'+esc(fmt(y))+'</text><text x="'+X(x)+'" y="'+(h-b+21)+'" text-anchor="middle">'+esc(fmt(x))+'</text>'}
 s+='<path d="M'+l+' '+t+' V'+(h-b)+' H'+(w-r)+'" stroke="#40574e" fill="none"/>';
 if(genomic)s+='<path d="M'+l+' '+Y(1.30103)+' H'+(w-r)+'" stroke="#99744b" stroke-dasharray="5 4"/>';
 for(const p of points)s+='<circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="3.6" fill="'+(p.hit?"#a34f68":"#bc9b7c")+'" opacity=".8"><title>'+esc(p.label)+'</title></circle>';
 return s+'<text x="390" y="427" text-anchor="middle">'+esc(L(genomic?"Diferență medie log2 (caz − control)":"Indicele compusului (ordinea importului)"))+'</text><text transform="translate(21 220) rotate(-90)" text-anchor="middle">'+esc(L(genomic?"−log10 q BH (valorile zero plafonate la 300)":"pIC50"))+'</text></g></svg>';
}
function html(report,rows,figure=null,lcode="ro"){
 const lang=lcode==="en"?"en":"ro",L=t=>local(t,lang);
 const keys=[...new Set(rows.flatMap(Object.keys))],meta=Object.fromEntries(Object.entries(report).filter(([k])=>k!=="rows"&&k!=="metrics")),description=localizedInterpretation(report,lang);
 const summary=[["Metodă",L(methods[report.method]||report.method)],["Motor numeric",report.engine],["Variabile",(report.columns||[]).join(" · ")],["Foaie Excel",report.worksheet],["Grup de control",report.control],["Grup de caz",report.case],["Probe de control",report.n_control],["Probe de caz",report.n_case],["Gene selectate",report.family_size],["Gene testabile",report.tested],["Gene cu q ≤ 0,05",report.significant_q05],["Compuși",report.n],["IC50 estimabile",report.complete],["Coloană IC50",report.target_column],["Unitatea de import",report.unit],["Coloană IC50 comparator",report.comparator_column],["Unitatea comparatorului",report.comparator_unit],["Separator zecimal de import",report.decimal],["Observații totale",report.total],["Observații eligibile",report.eligible],["Excluse pentru valori lipsă",report.excluded_missing],["Ipotezele metodei",localizedAssumptions(report,lang)],["Domeniu de aplicare și limitări",localizedScope(report,lang)]].filter(z=>z[1]!==undefined&&z[1]!==null&&z[1]!=="");
 return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>NALIA EM — '+esc(L("Raport de cercetare"))+'</title><style>body{font:15px/1.55 Georgia,serif;color:#682d43;margin:32px;max-width:1000px}h1{font-size:34px;font-weight:normal;border-bottom:2px solid #bc9561;padding-bottom:12px}h2{font-weight:normal;margin-top:24px}small{letter-spacing:.12em}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border-bottom:1px solid #e6d3c7;padding:8px;text-align:left;overflow-wrap:anywhere}thead{background:#f1dde1;display:table-header-group}svg{max-width:100%;height:auto}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px}.interpret{background:#fbf0ef;border-left:3px solid #b98d52;padding:14px}figure{margin:16px 0;break-inside:avoid}summary{cursor:pointer}@media print{body{margin:0}tr{break-inside:avoid}.interpret{background:white}}</style><small>NALIA EM · '+esc(L("CERCETARE BIOMEDICALĂ INDEPENDENTĂ"))+'</small><h1>'+esc(L("Raport de cercetare"))+'</h1><p>'+esc(L("Generat (UTC):"))+' '+esc(new Date().toISOString())+'</p><h2>'+esc(L("01 · Metodologie și trasabilitate"))+'</h2><table>'+summary.map(([k,v])=>'<tr><th>'+esc(L(k))+'</th><td>'+esc(v)+'</td></tr>').join("")+'</table><h2>'+esc(L("02 · Rezultate numerice"))+'</h2><table><thead><tr>'+keys.map(k=>'<th>'+esc(k==="indicator"?L("Indicator statistic"):k==="value"?L("Valoare"):localizedLabel(k,report.method,lang))+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+keys.map(k=>'<td>'+esc(k==="indicator"?localizedLabel(r[k],report.method,lang):displayValue(r[k],k,lang))+'</td>').join("")+'</tr>').join("")+'</tbody></table>'+(description?'<h2>'+esc(L("03 · Interpretare statistică"))+'</h2><p class="interpret">'+esc(description)+'</p>':'')+((figure||svg(report,lang))?'<h2>'+esc(L("04 · Reprezentare grafică"))+'</h2><figure>'+(figure||svg(report,lang))+'</figure>':'')+'<h2>'+esc(L("05 · Metadate pentru reproducibilitate"))+'</h2><p>'+esc(L("Metadatele tehnice sunt păstrate în forma originală pentru reproducibilitate. Denumirile variabilelor și grupurilor importate nu sunt traduse."))+'</p><details><summary>'+esc(L("Înregistrare tehnică originală"))+'</summary><pre>'+esc(JSON.stringify(meta,null,2))+'</pre></details><p>'+esc(L("Raport de cercetare exploratorie. Verificarea ipotezelor și interpretarea în contextul protocolului revin cercetătorului."))+'</p></html>';
}
function save(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
return {csv,flatten,svg,html,save,label,num,interpretation,localizedLabel,localizedInterpretation,localizedNum,localizedAssumptions,localizedScope,displayValue,displayCsv,presentation,assumptions,methods};
})();if(typeof module!=="undefined")module.exports=NaliaReport;
