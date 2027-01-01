/* Human-language presentation only. Canonical field names, codes, data and model outputs remain unchanged. */
import {localizeNDRecord} from './nalia-neurodynamics-i18n.mjs?v=20270101-1';
const roMessages = {
 'Invalid numeric field: ':'Câmp numeric invalid: ',
 'Negative value: ':'Valoare negativă: ',
 'Missing/invalid label: ':'Etichetă absentă sau invalidă: ',
 'Invalid phase: ':'Fază invalidă: ',
 'Duplicate observation: ':'Observație duplicată: ',
 'Missing required fields: ':'Câmpuri obligatorii lipsă: ',
 'Insufficient paired baseline/followup observations':'Observații pereche insuficiente la referință și la urmărire.',
 'No current variation':'Curentul nu prezintă variație.',
 'Overlapping or unordered phases':'Faze suprapuse sau neordonate.',
 'EPSC magnitude must be positive':'Amplitudinea EPSC trebuie să fie pozitivă.',
 'At least three matching current steps per phase required':'Sunt necesare minimum trei trepte identice de curent în fiecare fază.',
 'Need baseline >=2, perturbation >=1, followup >=2':'Sunt necesare minimum două observații de referință, una în perturbare și două la urmărire.',
 'Unsupported structural metric':'Indicator de plasticitate structurală nesuportat.',
 'Branch count must be an integer':'Numărul de ramificații trebuie să fie întreg.',
 'Singular fit':'Ajustare singulară a modelului.',
 'split must be train, calibration or test':'Câmpul split trebuie să fie train, calibration sau test.',
 'Group leakage across splits':'Același grup biologic apare în partiții diferite.',
 'Invalid temporal ordering / feature leakage':'Ordine temporală invalidă sau utilizarea unor predictori ulteriori limitei temporale.',
 'Zero baseline-to-injury deficit':'Deficitul dintre referință și leziune este nul.',
 'Restoration outside numerical limit':'Recuperare în afara limitei numerice acceptate.',
 'Need >=3 training groups, >=6 training neurons, and >=1 test group':'Sunt necesare minimum trei grupuri de antrenare, șase neuroni de antrenare și un grup de testare.',
 'Invalid or empty input; maximum 20,000 rows':'Date de intrare invalide sau goale; maximum 20.000 de rânduri.',
 'Nonfinite numerical result':'Rezultat numeric nefinit.',
 'Non-finite measurement':'Măsurătoare nefinită.',
 'Invalid minimum deficit':'Deficit minim invalid.',
 'Numeric overflow':'Depășirea domeniului numeric.',
 'Invalid temporal order':'Ordine temporală invalidă.',
 'Missing or invalid identity':'Identificator absent sau invalid.',
 'Duplicate time':'Moment temporal duplicat.',
 'At least three independent animals required':'Sunt necesare minimum trei animale independente.',
 'Invalid regularization':'Regularizare invalidă.',
 'Invalid training data':'Date de antrenare invalide.',
 'At least three independent animals with complete predictors required':'Sunt necesare minimum trei animale independente cu predictori compleți.',
 'Invalid uncertainty settings':'Parametri de incertitudine invalizi.',
 'At least five independent animals required; more are needed for finite high-coverage intervals':'Sunt necesare minimum cinci animale independente; pentru intervale finite cu acoperire ridicată sunt necesare mai multe.',
 'Invalid bootstrap count':'Număr invalid de replicări bootstrap.',
 'At least ten independent animals required for exploratory four-way calibration':'Sunt necesare minimum zece animale independente pentru calibrarea exploratorie în patru partiții.',
 'At least 13 complete independent animals required':'Sunt necesare minimum 13 animale independente cu date complete.',
 'At least five animals required':'Sunt necesare minimum cinci animale.',
 'Invalid numeric value':'Valoare numerică invalidă.',
 'Invalid intervention record':'Înregistrare de intervenție invalidă.',
 'Missing protein or animal':'Lipsește identificatorul proteinei sau al animalului.',
 'Positive normalized abundance required':'Abundența normalizată trebuie să fie pozitivă.',
 'Duplicate protein time':'Moment duplicat pentru aceeași proteină.',
 'Missing factor or animal':'Lipsește identificatorul factorului sau al animalului.',
 'Invalid direction':'Direcție invalidă.',
 'Inconsistent factor series':'Serie temporală inconsistentă pentru factor.',
 'Invalid JSON array':'Fișierul JSON trebuie să conțină o listă nevidă.',
 'Missing time':'Momentul limită și momentul final sunt obligatorii.',
 'PNG failed':'Generarea imaginii PNG a eșuat.',
 'Paired observations only; groups summarized with equal group weight. No inferential or causal claim.':'Numai observații pereche; grupurile sunt sintetizate cu ponderi egale. Nu se formulează concluzii inferențiale sau cauzale.',
 'No biological mechanism inferred from endpoint change alone.':'Mecanismul biologic nu se deduce doar din modificarea indicatorului.',
 'Fixed ridge, train/calibration/test group split declared by user before analysis; no individual or group overlap.':'Regresie ridge cu regularizare fixă; separarea grupurilor de antrenare, calibrare și testare este declarată înaintea analizei, fără suprapuneri individuale sau de grup.',
 'Split-conformal scores are group maxima; exchangeable independent biological groups required. Intervals withheld when finite-sample quantile cannot be estimated.':'Scorurile conformale cu partiționare sunt maximele la nivel de grup; sunt necesare grupuri biologice independente și interschimbabile. Intervalele nu sunt furnizate dacă cuantila pentru eșantion finit nu poate fi estimată.',
 'Functional restoration is not equivalent to survival, neurogenesis, causal effect or a plasticity mechanism.':'Recuperarea funcțională nu este echivalentă cu supraviețuirea, neurogeneza, un efect cauzal sau un mecanism de plasticitate.',
 'Empirical residual probabilities are not guaranteed calibrated':'Calibrarea probabilităților empirice derivate din reziduuri nu este garantată.',
 'Conformal coverage requires exchangeable independent animals':'Acoperirea conformală necesită animale independente și interschimbabile.',
 'Null interval bounds mean insufficient calibration animals; not zero uncertainty':'Limitele nule ale intervalului indică un număr insuficient de animale pentru calibrare, nu incertitudine zero.',
 'Outer folds overlap; metrics are exploratory':'Partițiile externe se suprapun; indicatorii au caracter exploratoriu.',
 'Matched comparison excludes folds without both calibration classes or distinct scores':'Comparația pe partiții comune exclude partițiile fără ambele clase de calibrare sau fără scoruri distincte.',
 'Small calibration samples can overfit':'Eșantioanele mici de calibrare pot conduce la supraajustare.',
 'Overlapping outer folds are not independent external validation':'Partițiile externe suprapuse nu constituie validare externă independentă.',
 'Inner selection uses disjoint animals, not repeated inner cross-validation':'Selecția internă utilizează animale distincte, nu validare încrucișată internă repetată.',
 'No external validation':'Fără validare externă.',
 'M1 probability uses residual distribution around persistence baseline':'Probabilitatea M1 utilizează distribuția reziduurilor în jurul modelului de referință prin persistență.',
 'Conditional on fitted out-of-fold predictions; does not include model refitting uncertainty.':'Condiționat de predicțiile obținute în afara partițiilor de antrenare; nu include incertitudinea reestimării modelului.',
 'adenylate energy charge = (ATP + 0.5 ADP)/(ATP + ADP + AMP); ATP/ADP ratio':'Încărcare energetică adenilică = (ATP + 0.5 ADP)/(ATP + ADP + AMP); raport ATP/ADP',
 'marker-specific fold change and log2 fold change vs supplied matched control mean':'Raportul modificării și log₂ al raportului modificării pentru fiecare marker, față de media controlului comparabil furnizată',
 'observed viable and apoptotic percentages; separate Wilson 95% binomial intervals':'Procente observate de celule viabile și apoptotice; intervale binomiale Wilson 95% separate',
 'ipsilateral/contralateral ratio and percentage reduction relative to contralateral hemisphere':'Raport ipsilateral/contralateral și reducere procentuală față de emisfera contralaterală',
 'fraction of baseline-to-injury deficit restored at follow-up; 100*(followup-injury)/(baseline-injury)':'Procentul deficitului dintre referință și leziune recuperat la urmărire; 100*(followup-injury)/(baseline-injury)',
 'distance/duration (mean speed); immobility fraction; active duration':'Distanță/durată (viteză medie); fracție de imobilitate; durată activă',
 'log2(condition_mean/control_mean); BH adjustment of supplied p-values':'log₂(condition_mean/control_mean); ajustarea BH a valorilor p furnizate',
 'descriptive summary per endpoint, unit and group; sample SD (n-1)':'Sinteză descriptivă per indicator, unitate și grup; abatere standard eșantională (n-1)',
 'Predictive pharmacology / molecular engine output':'Farmacologie predictivă / rezultate ale motorului molecular',
 'ADMET-AI / predicted properties (not clinical diagnosis)':'ADMET-AI / proprietăți prezise (nu constituie diagnostic clinic)',
 'Module-specific results':'Rezultate specifice modulului',
 'paired percentile bootstrap of fixed held-out predictions':'Bootstrap percentilic pereche al predicțiilor fixe din partițiile excluse'
};
const enMessages = Object.fromEntries(Object.entries(roMessages).map(([en,ro])=>[ro,en]));
const modes={predict:['Predicție ridge','Ridge prediction'],nested:['Calibrare M1–M7 cu selecție internă','M1–M7 calibration with inner selection'],components:['Componente ale incertitudinii','Uncertainty components'],recalibration:['Calibrare comparativă și bootstrap','Comparative calibration and bootstrap'],uncertainty:['Incertitudine și calibrare','Uncertainty and calibration'],compare:['Comparație M1–M7','M1–M7 comparison'],window:['Momente de intervenție','Intervention times'],protein:['Dinamică proteomică','Proteomic dynamics'],order:['Ordine temporală','Temporal ordering'],synaptic:['Plasticitate sinaptică','Synaptic plasticity'],intrinsic:['Plasticitate intrinsecă','Intrinsic plasticity'],homeostatic:['Plasticitate homeostatică','Homeostatic plasticity'],structural:['Plasticitate structurală','Structural plasticity'],molecular:['Plasticitate moleculară','Molecular plasticity'],prediction:['Predicția recuperabilității','Recoverability prediction']};
const names={neurodynamics:['Dinamică neuronală','NeuroDynamics'],transcriptome:['Dinamica transcriptomului','Transcriptome Dynamics'],mitochondria:['Neurobiochimie și dinamică mitocondrială','NeuroBiochemistry / MitoDynamics'],inflammation:['Neuroinflamație','NeuroInflammation'],fate:['Destin neuronal','Neuronal Fate'],nigrostriatal:['Profilare nigrostriatală','Nigrostriatal Profiler'],recovery:['Analiza neuroplasticității','Neuroplasticity Analytics'],behavior:['Dinamică neurocomportamentală','NeuroBehavioral Dynamics'],pharmacology:['Neurofarmacologie','NeuroPharmacology'],atlas:['Atlas integrativ al neurodegenerării','Integrative Neurodegeneration Atlas'],integrative_atlas:['Atlas integrativ','Integrative atlas']};
const pick=(pair,lang)=>pair?.[lang==='ro'?0:1];
export function moduleLabel(key,lang='en'){return pick(names[key]??modes[String(key).replace(/^plasticity-/,'').replace(/^neuroplasticity_/,'')],lang)??key;}
export function messageLabel(message,lang='en'){
 if(typeof message!=='string')return message;
 const table=lang==='ro'?roMessages:enMessages;
 if(Object.hasOwn(table,message))return table[message];
 for(const [a,b] of Object.entries(table))if(a.endsWith(': ')&&message.startsWith(a))return b+message.slice(a.length);
 if(lang==='ro'){
  let m=message.match(/^Mixed (.+) within biological unit$/);if(m)return 'Valori neomogene pentru '+m[1]+' în aceeași unitate biologică.';
  m=message.match(/^Neuroplasticity Analytics (\w+)$/);if(m&&modes[m[1]])return 'Analiza neuroplasticității — '+pick(modes[m[1]],lang);
  m=message.match(/^NeuroDynamics (.+) \/ (signal|spikes|panel) \(engine output; no recalculation\)$/);if(m)return 'NeuroDynamics '+m[1]+' / '+({signal:'semnal electric',spikes:'trenuri de impulsuri',panel:'electrobiochimie'}[m[2]])+' (rezultat al motorului; fără recalculare)';
  if(/^(Unexpected token|Unexpected end of JSON|Expected |Unterminated string|Bad control character|No number after|JSON\.parse)/.test(message))return 'Sintaxă JSON invalidă.';
 }else {const m=message.match(/^Valori neomogene pentru (.+) în aceeași unitate biologică\.$/);if(m)return 'Mixed '+m[1]+' within biological unit';}
 return message;
}
// Exact known engine messages only; do not translate user-entered labels, source descriptions, or identifiers.
export function localizeResearch(result,lang='en'){
 if(Array.isArray(result))return result.map(v=>localizeResearch(v,lang));
 if(!result||typeof result!=='object')return result;
 return Object.fromEntries(Object.entries(result).map(([key,v])=>[key,
  ['limitations','warnings'].includes(key)&&Array.isArray(v)?v.map(x=>typeof x==='string'?messageLabel(x,lang):x):
  ['limitation','method'].includes(key)&&typeof v==='string'?messageLabel(v,lang):
  ['research_result','bootstrap','modules'].includes(key)?localizeResearch(v,lang):v]));
}
export function localizeNeuroRecord(record,lang='en'){
 if(!record||typeof record!=='object')return record;
 const r=localizeNDRecord(record,lang);
 if(Array.isArray(r.modules))return {...r,report_language:lang,modules:r.modules.map(m=>localizeNeuroRecord(m,lang))};
 return {...localizeResearch(r,lang),report_language:lang};
}
const fields={
 endpoint:['Indicator','Endpoint'],unit:['Unitate','Unit'],group:['Grup','Group'],n:['n','n'],mean:['Medie','Mean'],sd:['Abatere standard','Standard deviation'],min:['Minim','Minimum'],max:['Maxim','Maximum'],gene:['Genă','Gene'],control_mean:['Media controlului','Control mean'],condition_mean:['Media condiției','Condition mean'],log2fc:['log₂ FC','log₂ FC'],p_value:['Valoare p','p-value'],q_value:['Valoare q (BH)','q-value (BH)'],
 sample:['Probă','Sample'],atp:['ATP','ATP'],adp:['ADP','ADP'],amp:['AMP','AMP'],energy_charge:['Încărcare energetică adenilică','Adenylate energy charge'],atp_adp_ratio:['Raport ATP/ADP','ATP/ADP ratio'],marker:['Marker','Marker'],fold_change:['Raportul modificării','Fold change'],change_pct:['Modificare (%)','Change (%)'],
 total_cells:['Celule totale','Total cells'],viable_cells:['Celule viabile','Viable cells'],apoptotic_cells:['Celule apoptotice','Apoptotic cells'],viable_pct:['Viabilitate (%)','Viability (%)'],viable_ci_low:['Limita inferioară IC viabilitate','Lower viability CI'],viable_ci_high:['Limita superioară IC viabilitate','Upper viability CI'],apoptotic_pct:['Apoptoză (%)','Apoptosis (%)'],apoptotic_ci_low:['Limita inferioară IC apoptoză','Lower apoptosis CI'],apoptotic_ci_high:['Limita superioară IC apoptoză','Upper apoptosis CI'],
 ipsilateral:['Ipsilateral','Ipsilateral'],contralateral:['Contralateral','Contralateral'],ratio:['Raport','Ratio'],reduction_pct:['Reducere (%)','Reduction (%)'],baseline:['Referință','Baseline'],injury:['Leziune','Injury'],followup:['Urmărire','Follow-up'],followup_days:['Urmărire (zile)','Follow-up (days)'],recovered_pct:['Deficit recuperat (%)','Deficit restored (%)'],distance:['Distanță','Distance'],distance_unit:['Unitate de distanță','Distance unit'],duration_s:['Durată (s)','Duration (s)'],immobile_s:['Imobilitate (s)','Immobility (s)'],mean_speed:['Viteză medie','Mean speed'],speed_unit:['Unitate de viteză','Speed unit'],immobility_pct:['Imobilitate (%)','Immobility (%)'],active_s:['Durată activă (s)','Active duration (s)'],
 group_id:['Identificator grup','Group ID'],unit_id:['Identificator unitate','Unit ID'],condition:['Condiție','Condition'],metric:['Indicator','Metric'],value:['Valoare','Value'],change:['Modificare','Change'],log2_fold_change:['log₂ al raportului modificării','Log₂ fold change'],baseline_mean:['Media de referință','Baseline mean'],late_mean:['Media fazei tardive','Late-phase mean'],n_baseline:['n referință','Baseline n'],n_late:['n fază tardivă','Late-phase n'],late_change_pct:['Modificare tardivă (%)','Late change (%)'],late_percent_baseline:['Fază tardivă (% din referință)','Late phase (% of baseline)'],direction:['Direcție','Direction'],
 current_steps:['Trepte de curent','Current steps'],baseline_slope_hz_per_pa:['Pantă F–I de referință (Hz/pA)','Baseline F–I slope (Hz/pA)'],post_slope_hz_per_pa:['Pantă F–I ulterioară (Hz/pA)','Post F–I slope (Hz/pA)'],slope_change_hz_per_pa:['Modificarea pantei (Hz/pA)','Slope change (Hz/pA)'],baseline_firing_mean_hz:['Frecvență medie de referință (Hz)','Mean baseline firing (Hz)'],post_firing_mean_hz:['Frecvență medie ulterioară (Hz)','Mean post firing (Hz)'],first_active_current_baseline_pa:['Primul curent activ observat la referință (pA)','First observed active baseline current (pA)'],first_active_current_post_pa:['Primul curent activ observat ulterior (pA)','First observed active post current (pA)'],first_active_current_change_pa:['Modificarea primului curent activ (pA)','First active current change (pA)'],
 baseline_mean_hz:['Frecvență medie de referință (Hz)','Baseline mean firing (Hz)'],perturbed_hz:['Frecvență în perturbare (Hz)','Perturbed firing (Hz)'],final_hz:['Frecvență finală (Hz)','Final firing (Hz)'],final_time_h:['Moment final (h)','Final time (h)'],distance_restored_pct:['Distanță recuperată (%)','Distance restored (%)'],first_observed_sustained_return_h:['Primul retur susținut observat (h)','First observed sustained return (h)'],within_10pct_at_last_two:['Ultimele două observații în intervalul ±10%','Last two observations within ±10%'],baseline_zero:['Referință nulă','Zero baseline'],
 n_units:['Număr de unități','Number of units'],n_groups:['Număr de grupuri','Number of groups'],group_mean:['Media grupurilor','Group mean'],group_sd:['Abaterea standard între grupuri','Between-group SD'],observed_restoration_pct:['Recuperare observată (%)','Observed restoration (%)'],predicted_restoration_pct:['Recuperare estimată (%)','Predicted restoration (%)'],lower_90_group_pct:['Limita inferioară de grup, 90% (%)','Lower group bound, 90% (%)'],upper_90_group_pct:['Limita superioară de grup, 90% (%)','Upper group bound, 90% (%)'],absolute_error:['Eroare absolută','Absolute error'],training_mean_prediction_pct:['Predicția medie de antrenare (%)','Training mean prediction (%)'],train_groups:['Grupuri de antrenare','Training groups'],calibration_groups:['Grupuri de calibrare','Calibration groups'],test_groups:['Grupuri de testare','Test groups'],train_neurons:['Neuroni de antrenare','Training neurons'],test_neurons:['Neuroni de testare','Test neurons'],mae_group_weighted:['MAE ponderată pe grup','Group-weighted MAE'],baseline_mae_group_weighted:['MAE a modelului de referință, ponderată pe grup','Group-weighted baseline MAE'],group_coverage:['Acoperire la nivel de grup','Group coverage'],halfwidth:['Semilățime interval','Interval half-width'],nominal_group_coverage:['Acoperire nominală de grup','Nominal group coverage'],
 lambda:['Lambda','Lambda'],features:['Predictori','Features'],training_means:['Medii de antrenare','Training means'],training_sd:['Abateri standard de antrenare','Training SD'],coefficients:['Coeficienți','Coefficients'],intercept:['Termen liber','Intercept'],endpoint_unit:['Unitatea indicatorului','Endpoint unit'],summary:['Sinteză','Summary'],model:['Model','Model'],limitations:['Limitări','Limitations'],limitation:['Limitare','Limitation'],warnings:['Avertismente','Warnings'],manifest:['Metadate de proveniență','Provenance metadata'],provenance:['Proveniență','Provenance'],module:['Modul','Module'],version:['Versiune','Version'],schema_version:['Versiunea schemei','Schema version'],generated_at:['Data generării','Generated at'],date:['Dată','Date'],method:['Metodă','Method'],input_count:['Număr de observații importate','Imported observation count'],rows:['Rânduri','Rows'],results:['Rezultate','Results'],result:['Rezultat','Result'],research_result:['Rezultat științific','Research result'],report_language:['Limba raportului','Report language'],analysis_type:['Tip de analiză','Analysis type'],analysis:['Analiză','Analysis'],status:['Stadiu','Status'],origin:['Origine','Origin'],source:['Sursă','Source'],sha256:['Amprentă SHA-256','SHA-256 checksum'],sha256_csv:['Amprentă CSV SHA-256','CSV SHA-256 checksum'],observations:['Observații','Observations'],external_source:['Sursă externă','External source'],source_payload:['Rezultat original al motorului','Original engine output'],modules:['Module','Modules'],species:['Specie','Species'],protocol:['Protocol','Protocol'],notes:['Note','Notes'],engine_version:['Versiunea motorului','Engine version'],engine:['Motor','Engine'],kind:['Origine declarată','Declared origin'],type:['Tip','Type'],
 animal:['Animal','Animal'],animals:['Animale','Animals'],neuron:['Neuron','Neuron'],neurons:['Neuroni','Neurons'],observed:['Observat','Observed'],predicted:['Estimat','Predicted'],point:['Estimare punctuală','Point estimate'],lower:['Limită inferioară','Lower bound'],upper:['Limită superioară','Upper bound'],persistence:['Persistență','Persistence'],trainingMean:['Media de antrenare','Training mean'],ridge:['Regresie ridge','Ridge regression'],metrics:['Indicatori statistici','Statistical metrics'],predictions:['Predicții','Predictions'],mae:['Eroare absolută medie (MAE)','Mean absolute error (MAE)'],rmse:['Rădăcina erorii pătratice medii (RMSE)','Root mean squared error (RMSE)'],r2:['Coeficient de determinare (R²)','Coefficient of determination (R²)'],mse:['Eroare pătratică medie (MSE)','Mean squared error (MSE)'],alpha:['Alfa','Alpha'],threshold:['Prag','Threshold'],cutoff:['Moment limită','Cutoff time'],horizon:['Moment final','Target time'],folds:['Partiții','Folds'],calibration:['Calibrare','Calibration'],brier:['Scor Brier','Brier score'],logLoss:['Pierdere logaritmică','Log loss'],meanProbability:['Probabilitate medie','Mean probability'],observedFrequency:['Frecvență observată','Observed frequency'],ece:['Eroare de calibrare așteptată (ECE)','Expected calibration error (ECE)'],bins:['Clase de calibrare','Calibration bins'],weight:['Pondere','Weight'],intervals:['Intervale','Intervals'],targetCoverage:['Acoperire țintă','Target coverage'],finiteAnimals:['Animale cu interval finit','Animals with finite intervals'],simultaneousAnimalCoverage:['Acoperire simultană la nivel de animal','Simultaneous animal-level coverage'],meanWidth:['Lățime medie','Mean width'],probability:['Probabilitate','Probability'],event:['Eveniment','Event'],raw:['Necalibrat','Uncalibrated'],calibrated:['Calibrat','Calibrated'],platt:['Calibrare Platt','Platt calibration'],beta:['Calibrare beta','Beta calibration'],bootstrap:['Bootstrap','Bootstrap'],replicates:['Replicări','Replicates'],seed:['Sămânță aleatoare','Random seed'],brier95:['Interval Brier 95%','95% Brier interval'],evaluatedAnimals:['Animale evaluate','Evaluated animals'],excluded:['Excluse','Excluded'],modelSensitivityVariance:['Varianța sensibilității modelului','Model sensitivity variance'],heldOutResidualMSE:['MSE a reziduurilor din partiția exclusă','Held-out residual MSE'],arm:['Braț experimental','Experimental arm'],time:['Moment','Time'],observedThresholdMet:['Prag observat atins','Observed threshold met'],protein:['Proteină','Protein'],log2FoldChange:['log₂ al raportului modificării','Log₂ fold change'],factor:['Factor','Factor'],firstObservedCrossing:['Prima depășire observată','First observed crossing'],previousObservation:['Observația precedentă','Previous observation'],
 smiles:['SMILES','SMILES'],id:['Identificator','Identifier'],error:['Eroare','Error'],endpoints_json:['Indicatori (JSON)','Endpoints (JSON)'],samples:['Eșantioane','Samples'],event_count:['Număr de evenimente','Event count'],event_rate_hz:['Frecvența evenimentelor (Hz)','Event rate (Hz)'],sampling_hz:['Frecvența de eșantionare (Hz)','Sampling frequency (Hz)'],sampling_rate_hz:['Frecvența de eșantionare (Hz)','Sampling rate (Hz)'],mean_isi_ms:['ISI mediu (ms)','Mean ISI (ms)'],isi_cv:['CV ISI','ISI CV'],records:['Înregistrări','Records'],units:['Unități','Units'],
 synaptic_change:['Modificare sinaptică','Synaptic change'],intrinsic_change:['Modificare intrinsecă','Intrinsic change'],homeostatic_index:['Indice homeostatic','Homeostatic index'],structural_change:['Modificare structurală','Structural change'],molecular_change:['Modificare moleculară','Molecular change']
};
export function fieldLabel(key,lang='en'){return pick(fields[key],lang)??key;}
Object.assign(fields,{weighting:['Ponderare','Weighting'],fields:['Câmpuri','Fields'],bias:['Bias','Bias'],incremental:['Contribuții incrementale','Incremental gains'],previous:['Model precedent','Previous model'],current:['Model curent','Current model'],delta_mae:['Diferență MAE','MAE difference'],delta_rmse:['Diferență RMSE','RMSE difference'],delta_r2:['Diferență R²','R² difference'],added_predictors:['Predictori adăugați','Added predictors'],delta_mae_ci95:['IC 95% al diferenței MAE','95% CI for MAE difference'],delta_rmse_ci95:['IC 95% al diferenței RMSE','95% CI for RMSE difference'],held:['Animal exclus','Held-out animal'],trainingAnimals:['Animale de antrenare','Training animals'],calibrationAnimals:['Animale de calibrare','Calibration animals'],finiteInterval:['Interval finit','Finite interval'],training:['Antrenare','Training'],residual:['Reziduuri','Residuals'],recalibrated:['Recalibrat','Recalibrated'],selectedBrier:['Scor Brier selectat','Selected Brier score'],chosen:['Model ales','Chosen model'],candidates:['Modele candidate','Candidates'],isotonic:['Calibrare izotonică','Isotonic calibration'],selectionBrier:['Scor Brier de selecție','Selection Brier score'],mitochondrial:['Mitocondrial','Mitochondrial'],inflammation:['Inflamație','Inflammation'],transcriptomic:['Transcriptomic','Transcriptomic'],proteomic:['Proteomic','Proteomic'],intervention_time:['Momentul intervenției','Intervention time'],pharmacologic:['Farmacologic','Pharmacologic'],sample_rate_hz:['Frecvență de eșantionare (Hz)','Sampling rate (Hz)'],cv_isi:['CV ISI','ISI CV'],burst_count:['Număr de salve','Burst count'],burst_event_pct:['Evenimente în salve (%)','Events in bursts (%)'],mean_rate_hz:['Frecvență medie (Hz)','Mean rate (Hz)'],event_times_s:['Momentele evenimentelor (s)','Event times (s)'],voltage_mV:['Tensiune (mV)','Voltage (mV)'],time_s:['Timp (s)','Time (s)'],parameters:['Parametri','Parameters'],threshold_mV:['Prag (mV)','Threshold (mV)'],refractory_ms:['Perioadă refractară (ms)','Refractory period (ms)'],weighting_method:['Metodă de ponderare','Weighting method']});
const enums={equal_animal:['Ponderi egale per animal','Equal animal weights'],domain:['Analiză biologică dedicată','Domain-specific analysis'],summary:['Sinteză descriptivă','Descriptive summary'],longitudinal:['Analiză longitudinală','Longitudinal analysis'],transcriptome:['Analiză transcriptomică','Transcriptome analysis'],increase:['Creștere','Increase'],decrease:['Scădere','Decrease'],unchanged:['Neschimbat','Unchanged'],experimental:['Experimental (declarat)','Experimental (declared)'],synthetic:['Sintetic','Synthetic'],digitized:['Digitizat (estimare)','Digitized (estimate)'],exploratory:['Exploratoriu','Exploratory'],exploratory_four_way:['Calibrare exploratorie în patru partiții','Exploratory four-way calibration'],exploratory_nested_holdout:['Selecție exploratorie imbricată','Exploratory nested holdout'],baseline_only:['Numai referința','Baseline only'],not_observed:['Neobservat','Not observed'],left_censored:['Cenzurat la stânga','Left censored'],interval_censored:['Cenzurat pe interval','Interval censored'],neurite_length:['Lungime neurite','Neurite length'],branch_count:['Număr de ramificații','Branch count'],spine_density:['Densitate spini dendritici','Spine density'],signal:['Semnal electric','Electrical signal'],spikes:['Trenuri de impulsuri','Spike trains'],panel:['Electrobiochimie','Electrobiochemistry'],animal_then_neuron_resampling_fixed_predictions:['Reeșantionare animal, apoi neuron, cu predicții fixe','Animal-then-neuron resampling, fixed predictions']};
export function displayValue(key,value,lang='en'){
 if(typeof value==='boolean')return lang==='ro'?(value?'Da':'Nu'):(value?'Yes':'No');
 if(typeof value!=='string')return value;
 if(key==='module')return moduleLabel(value,lang);
 if(key==='analysis')return pick(modes[value],lang)??value;
 if(key==='analysis_type')return pick(enums[value]??modes[value.replace(/^plasticity-/,'')],lang)??value;
 if(key==='chosen')return fieldLabel(value,lang);
 if(['origin','status','direction','kind','type','metric'].includes(key))return pick(enums[value],lang)??(key==='metric'?fieldLabel(value,lang):value);
 if(key==='method'||key==='weighting')return pick(enums[value],lang)??messageLabel(value,lang);
 if(key==='limitation')return messageLabel(value,lang);
 return value;
}
// Human-readable reports show localized labels alongside original machine identifiers.
export function reportView(value,lang='en',parent=''){
 if(Array.isArray(value))return value.map(v=>
  ['limitations','warnings'].includes(parent)&&typeof v==='string'?messageLabel(v,lang):
  ['features','fields','added_predictors'].includes(parent)&&typeof v==='string'?fieldLabel(v,lang):reportView(v,lang,parent));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,v])=>{
  const label=fieldLabel(key,lang), name=label===key?key:label+' ['+key+']';
  return [name,reportView(v,lang,key)];
 }));
 return displayValue(parent,value,lang);
}
export function reportText(value,lang='en'){return JSON.stringify(reportView(value,lang),null,2);}
