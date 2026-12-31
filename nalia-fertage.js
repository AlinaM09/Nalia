(()=>{
const data=[
['Sub 35 de ani','Cum se constituie rezerva ovariană','În timpul vieții fetale, un singur strat de celule aplatizate se organizează în jurul unui ovocit primar, formând un folicul primordial. Acești foliculi se găsesc în cortexul ovarului și alcătuiesc cea mai mare parte a rezervei ovariene. La femeile tinere, densitatea lor este, în medie, mai mare decât la vârste reproductive mai înaintate.','O parte dintre foliculii aflați în repaus intră treptat în creștere. Dintre cei care își încep dezvoltarea, cei mai mulți regresează printr-un proces numit atrezie foliculară. Doar o mică parte ajung la ovulație, astfel încât atrezia explică cea mai mare parte a pierderii de foliculi.'],
['35–39 de ani','Reducerea rezervei foliculare','Între 35 și 39 de ani, numărul foliculilor primordiali rămași în cortexul ovarian este, în medie, mai mic decât la vârste mai tinere. Procesul este continuu, iar ritmul său variază de la o femeie la alta. Două femei de aceeași vârstă pot avea rezerve ovariene diferite, chiar dacă ambele au cicluri menstruale regulate.','În practica clinică, medicii estimează indirect rezerva ovariană prin dozarea hormonului anti-Müllerian (AMH) și prin numărarea ecografică a foliculilor antrali. Foliculul antral ilustrat aici se recunoaște după cavitatea cu lichid, vizibilă și la ecografie. Cei doi indicatori ajută mai ales la estimarea numărului de ovocite care ar putea fi obținute după stimularea ovariană.'],
['40 de ani și peste','Rezerva ovariană și maturarea ovocitului','După 40 de ani, în perioada reproductivă, rezerva de foliculi primordiali este de obicei mai redusă. În consecință, mai puțini foliculi pot ajunge simultan la stadiul în care răspund la stimularea ovariană. O femeie poate continua să ovuleze chiar și atunci când rezerva sa ovariană este redusă.','Odată cu vârsta crește și probabilitatea ca, în timpul meiozei, cromozomii să se distribuie inegal. Ovocitul poate primi astfel un cromozom în plus sau în minus, situație numită aneuploidie. Această modificare poate afecta dezvoltarea embrionului după fecundație. Numărul foliculilor și distribuția cromozomilor descriu aspecte distincte ale biologiei reproductive.'],
['Vârstă paternă avansată','Spermatogeneza și vârsta paternă','În tubii seminiferi, celulele germinale se diferențiază treptat în spermatozoizi. Acest proces continuă pe parcursul vieții adulte. La nivelul populației, înaintarea în vârstă se asociază cu o scădere medie a volumului ejaculatului și a motilității spermatozoizilor. Motilitatea progresivă descrie capacitatea spermatozoizilor de a avansa, fie în linie aproximativ dreaptă, fie pe o traiectorie larg curbată.','Celulele precursoare ale spermatozoizilor trec prin diviziuni repetate, iar la copierea ADN-ului pot apărea modificări ale secvenței genetice. Odată cu vârsta paternă crește, în medie, numărul variantelor genetice noi (<i>de novo</i>) de origine paternă identificate la descendenți. Semnificația biologică a fiecărei variante depinde de localizarea și de efectul ei asupra funcției genei.']];
const names=['Ovar în secțiune longitudinală','Folicul antral','Cortex ovarian cu foliculi rari','Tub seminifer în secțiune transversală'];
const desc=['În periferia ovarului se disting foliculi în diferite stadii de dezvoltare. Vasele de sânge se ramifică în zona medulară.','Cavitatea albastră conține lichid folicular. În stânga jos, ovocitul este înconjurat de un grup de celule ale granuloasei, numit cumulus oophorus.','Aproape de suprafața ovarului se observă doi foliculi primordiali, separați de o zonă întinsă de stromă.','De la periferie spre lumen se disting generații succesive de celule germinale. Flagelii spermatidelor alungite se proiectează spre centrul tubului.'];
const trends=['În medie, rezerva este mai mare la vârste reproductive tinere.','Pe măsură ce rezerva scade, se poate reduce și numărul foliculilor antrali.','În perioada reproductivă târzie, în cortex rămân de obicei mai puțini foliculi primordiali.'];
const references=`
<a target="_blank" rel="noopener" href="https://www.ncbi.nlm.nih.gov/sites/books/NBK278951/">Endotext · Morphology and Physiology of the Ovary</a>
<a target="_blank" rel="noopener" href="https://www.asrm.org/practice-guidance/practice-committee-documents/testing-and-interpreting-measures-of-ovarian-reserve-a-committee-opinion-2020/">ASRM · Testing and interpreting measures of ovarian reserve (2020)</a>
<a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/18084010/">Human Reproduction Update · Meiosis in oocytes: predisposition to aneuploidy and its increased incidence with age</a>
<a target="_blank" rel="noopener" href="https://www.asrm.org/practice-guidance/ethics-opinions/assisted-reproduction-with-advancing-paternal-and-maternal-age-an-ethics-committee-opinion-2025">ASRM · Assisted reproduction with advancing paternal and maternal age (2025)</a><a target="_blank" rel="noopener" href="https://histologyguide.com/EM-view/EM-320-spermatids/19-photo-1.html">Histology Guide · Spermatids</a>`;
const en=[
 ['Under 35','How the ovarian reserve develops','During fetal development, a single layer of flattened cells surrounds each primary oocyte to form a primordial follicle. These follicles lie in the ovarian cortex and account for most of the ovarian reserve. Their average density is higher in younger women.','Some resting follicles begin to grow. Most of these regress through follicular atresia, while a small fraction reach ovulation. Atresia therefore accounts for most follicle loss.'],
 ['Ages 35–39','Decline in follicle numbers','On average, fewer primordial follicles remain in the ovarian cortex at ages 35–39 than at younger ages. The decline is continuous and its rate varies. Two women of the same age can have different ovarian reserves even when both have regular cycles.','Clinicians estimate ovarian reserve indirectly using serum anti-Müllerian hormone (AMH) and antral follicle count on ultrasound. The fluid-filled cavity shown here makes antral follicles visible on ultrasound. Both measures help estimate how many oocytes may be retrieved after ovarian stimulation.'],
 ['Age 40 and over','Ovarian reserve and oocyte maturation','During the reproductive years after age 40, fewer primordial follicles typically remain. Fewer follicles may therefore respond to ovarian stimulation in a given cycle. Ovulation can continue even with a diminished reserve.','With age, chromosomes are more likely to segregate unevenly during meiosis. An oocyte may receive an extra chromosome or lack one, a condition called aneuploidy. This can affect embryonic development after fertilisation. Follicle number and chromosome segregation describe distinct aspects of reproductive biology.'],
 ['Advanced paternal age','Spermatogenesis and paternal age','Germ cells differentiate into spermatozoa within the seminiferous tubules. This process continues throughout adult life. At the population level, increasing age is associated with lower average semen volume and sperm motility. Progressive motility describes forward movement along a relatively straight path or a broad curve.','Sperm precursor cells divide repeatedly. Changes in the DNA sequence can arise during replication. The average number of new (<i>de novo</i>) paternal variants detected in offspring increases with paternal age. Their biological significance depends on their location and effect on gene function.']
];
const localizations={
  "Under 35": {
    "fr": "Moins de 35 ans",
    "de": "Unter 35 Jahren",
    "es": "Menores de 35 años",
    "tr": "35 yaş altı",
    "ru": "До 35 лет",
    "zh": "35岁以下",
    "ja": "35歳未満"
  },
  "Ages 35–39": {
    "fr": "35–39 ans",
    "de": "35–39 Jahre",
    "es": "35–39 años",
    "tr": "35–39 yaş",
    "ru": "35–39 лет",
    "zh": "35–39岁",
    "ja": "35～39歳"
  },
  "Age 40 and over": {
    "fr": "40 ans et plus",
    "de": "Ab 40 Jahren",
    "es": "40 años o más",
    "tr": "40 yaş ve üzeri",
    "ru": "40 лет и старше",
    "zh": "40岁及以上",
    "ja": "40歳以上"
  },
  "Advanced paternal age": {
    "fr": "Âge paternel avancé",
    "de": "Fortgeschrittenes väterliches Alter",
    "es": "Edad paterna avanzada",
    "tr": "İleri baba yaşı",
    "ru": "Старший отцовский возраст",
    "zh": "高龄父亲",
    "ja": "高年齢の父親"
  },
  "How the ovarian reserve develops": {
    "fr": "Formation de la réserve ovarienne",
    "de": "Entstehung der ovariellen Reserve",
    "es": "Formación de la reserva ovárica",
    "tr": "Over rezervinin oluşumu",
    "ru": "Формирование овариального резерва",
    "zh": "卵巢储备的形成",
    "ja": "卵巣予備能の形成"
  },
  "Decline in follicle numbers": {
    "fr": "Diminution du nombre de follicules",
    "de": "Abnahme der Follikelzahl",
    "es": "Disminución del número de folículos",
    "tr": "Folikül sayısının azalması",
    "ru": "Снижение числа фолликулов",
    "zh": "卵泡数量减少",
    "ja": "卵胞数の減少"
  },
  "Ovarian reserve and oocyte maturation": {
    "fr": "Réserve ovarienne et maturation ovocytaire",
    "de": "Ovarielle Reserve und Oozytenreifung",
    "es": "Reserva ovárica y maduración ovocitaria",
    "tr": "Over rezervi ve oosit olgunlaşması",
    "ru": "Овариальный резерв и созревание ооцита",
    "zh": "卵巢储备与卵母细胞成熟",
    "ja": "卵巣予備能と卵母細胞の成熟"
  },
  "Spermatogenesis and paternal age": {
    "fr": "Spermatogenèse et âge paternel",
    "de": "Spermatogenese und väterliches Alter",
    "es": "Espermatogénesis y edad paterna",
    "tr": "Spermatogenez ve baba yaşı",
    "ru": "Сперматогенез и возраст отца",
    "zh": "精子发生与父亲年龄",
    "ja": "精子形成と父親の年齢"
  },
  "During fetal development, a single layer of flattened cells surrounds each primary oocyte to form a primordial follicle. These follicles lie in the ovarian cortex and account for most of the ovarian reserve. Their average density is higher in younger women.": {
    "fr": "Durant le développement fœtal, une couche unique de cellules aplaties entoure chaque ovocyte primaire pour former un follicule primordial. Ces follicules situés dans le cortex ovarien constituent l’essentiel de la réserve ovarienne. Leur densité moyenne est plus élevée chez les femmes jeunes.",
    "de": "Während der Fetalentwicklung umgibt eine Lage abgeflachter Zellen jede primäre Oozyte und bildet einen Primordialfollikel. Diese Follikel liegen in der Ovarialrinde und bilden den Großteil der ovariellen Reserve. Ihre mittlere Dichte ist bei jüngeren Frauen höher.",
    "es": "Durante el desarrollo fetal, una capa de células aplanadas rodea cada ovocito primario y forma un folículo primordial. Estos folículos se encuentran en la corteza ovárica y constituyen la mayor parte de la reserva ovárica. Su densidad media es mayor en mujeres jóvenes.",
    "tr": "Fetal gelişimde tek katlı yassı hücreler her primer oositi çevreleyerek primordial folikülü oluşturur. Over korteksindeki bu foliküller over rezervinin çoğunu oluşturur. Ortalama yoğunlukları genç kadınlarda daha yüksektir.",
    "ru": "Во время внутриутробного развития один слой уплощённых клеток окружает каждый первичный ооцит, образуя примордиальный фолликул. Эти фолликулы лежат в коре яичника и составляют большую часть овариального резерва. Их средняя плотность выше у молодых женщин.",
    "zh": "胎儿发育期间，单层扁平细胞包围每个初级卵母细胞形成原始卵泡。这些卵泡位于卵巢皮质，构成卵巢储备的大部分。年轻女性的平均卵泡密度较高。",
    "ja": "胎児期に一層の扁平細胞が各一次卵母細胞を囲み原始卵胞を形成する。原始卵胞は卵巣皮質に存在し、卵巣予備能の大半を占める。平均密度は若年女性で高い。"
  },
  "Some resting follicles begin to grow. Most of these regress through follicular atresia, while a small fraction reach ovulation. Atresia therefore accounts for most follicle loss.": {
    "fr": "Certains follicules au repos commencent à croître. La plupart régressent par atrésie folliculaire et une petite fraction atteint l’ovulation. L’atrésie explique donc la majorité des pertes folliculaires.",
    "de": "Einige ruhende Follikel beginnen zu wachsen. Die meisten bilden sich durch Follikelatresie zurück, während nur ein kleiner Teil ovuliert. Atresie erklärt daher den Großteil des Follikelverlusts.",
    "es": "Algunos folículos en reposo empiezan a crecer. La mayoría regresa por atresia folicular y una pequeña fracción llega a ovular. La atresia explica por tanto la mayor parte de la pérdida de folículos.",
    "tr": "Dinlenimdeki bazı foliküller büyümeye başlar. Çoğu foliküler atrezi ile geriler; küçük bir kısmı ovulasyona ulaşır. Dolayısıyla folikül kaybının çoğu atreziye bağlıdır.",
    "ru": "Часть покоящихся фолликулов начинает расти. Большинство регрессирует посредством атрезии, лишь небольшая доля достигает овуляции. Поэтому атрезия объясняет большую часть потери фолликулов.",
    "zh": "部分静止卵泡开始生长。多数经卵泡闭锁退化，少数达到排卵。因此卵泡闭锁解释大部分卵泡损失。",
    "ja": "静止卵胞の一部は発育を開始する。大半は卵胞閉鎖により退縮し、ごく一部が排卵に至る。したがって卵胞喪失の多くは閉鎖による。"
  },
  "On average, fewer primordial follicles remain in the ovarian cortex at ages 35–39 than at younger ages. The decline is continuous and its rate varies. Two women of the same age can have different ovarian reserves even when both have regular cycles.": {
    "fr": "En moyenne, moins de follicules primordiaux persistent dans le cortex ovarien à 35–39 ans qu’à un âge plus jeune. Le déclin est continu et son rythme variable. Deux femmes du même âge peuvent avoir des réserves différentes même si leurs cycles sont réguliers.",
    "de": "Im Alter von 35–39 Jahren verbleiben im Mittel weniger Primordialfollikel in der Ovarialrinde als in jüngeren Jahren. Die Abnahme ist kontinuierlich, ihre Geschwindigkeit individuell verschieden. Gleichaltrige Frauen mit regelmäßigen Zyklen können unterschiedliche ovarielle Reserven haben.",
    "es": "En promedio quedan menos folículos primordiales en la corteza ovárica a los 35–39 años que a edades menores. El descenso es continuo y su velocidad varía. Dos mujeres de la misma edad pueden tener reservas diferentes aunque ambas tengan ciclos regulares.",
    "tr": "35–39 yaşta over korteksinde ortalama olarak daha genç yaşlara kıyasla daha az primordial folikül kalır. Azalma süreklidir ve hızı değişir. Aynı yaştaki iki kadının düzenli döngüleri olsa da over rezervleri farklı olabilir.",
    "ru": "В 35–39 лет в коре яичника в среднем остаётся меньше примордиальных фолликулов, чем в более молодом возрасте. Снижение непрерывно, его скорость варьирует. У ровесниц могут различаться овариальные резервы даже при регулярном цикле.",
    "zh": "35–39岁卵巢皮质中原始卵泡平均少于更年轻年龄段。下降持续发生且速度各异。即使月经周期均规律，同龄女性的卵巢储备也可能不同。",
    "ja": "35～39歳では若年時より卵巣皮質に残る原始卵胞が平均的に少ない。減少は連続的で速度には個人差がある。同年齢で月経周期が規則的でも卵巣予備能は異なり得る。"
  },
  "Clinicians estimate ovarian reserve indirectly using serum anti-Müllerian hormone (AMH) and antral follicle count on ultrasound. The fluid-filled cavity shown here makes antral follicles visible on ultrasound. Both measures help estimate how many oocytes may be retrieved after ovarian stimulation.": {
    "fr": "Les cliniciens estiment indirectement la réserve par l’AMH sérique et le comptage échographique des follicules antraux. La cavité remplie de liquide montrée ici rend ces follicules visibles à l’échographie. Les deux mesures aident à estimer le nombre d’ovocytes recueillables après stimulation.",
    "de": "Die ovarielle Reserve wird indirekt mittels Serum-AMH und sonografischer Antralfollikelzahl geschätzt. Die abgebildete flüssigkeitsgefüllte Höhle macht Antralfollikel sonografisch sichtbar. Beide Maße helfen, die mögliche Zahl nach Stimulation gewonnener Oozyten abzuschätzen.",
    "es": "La reserva se estima indirectamente mediante AMH sérica y recuento ecográfico de folículos antrales. La cavidad llena de líquido los hace visibles por ecografía. Ambas medidas ayudan a estimar cuántos ovocitos podrían obtenerse tras estimulación.",
    "tr": "Klinisyenler over rezervini serum anti-Müllerian hormon (AMH) ve ultrasonda antral folikül sayısı ile dolaylı değerlendirir. Buradaki sıvı dolu boşluk antral folikülleri ultrasonda görünür kılar. İki ölçüm stimülasyondan sonra alınabilecek oosit sayısını tahmine yardımcı olur.",
    "ru": "Врачи косвенно оценивают овариальный резерв по сывороточному АМГ и числу антральных фолликулов при УЗИ. Показанная полость с жидкостью позволяет видеть фолликулы на УЗИ. Оба показателя помогают оценить количество ооцитов, возможных к получению после стимуляции.",
    "zh": "临床通过血清抗缪勒管激素（AMH）和超声窦卵泡计数间接评估卵巢储备。图示充液腔使窦卵泡可经超声识别。两项指标有助于估计刺激后可获取的卵母细胞数量。",
    "ja": "臨床では血清抗ミュラー管ホルモン（AMH）と超音波の胞状卵胞数で卵巣予備能を間接評価する。図示した液体の腔により胞状卵胞を超音波で確認できる。両指標は刺激後に採取可能な卵母細胞数の推定に役立つ。"
  },
  "During the reproductive years after age 40, fewer primordial follicles typically remain. Fewer follicles may therefore respond to ovarian stimulation in a given cycle. Ovulation can continue even with a diminished reserve.": {
    "fr": "Après 40 ans durant la vie reproductive, moins de follicules primordiaux subsistent généralement. Moins de follicules peuvent donc répondre à la stimulation sur un cycle. L’ovulation peut persister malgré une réserve diminuée.",
    "de": "In den reproduktiven Jahren ab 40 verbleiben typischerweise weniger Primordialfollikel. Dadurch können in einem Zyklus weniger Follikel auf die Stimulation reagieren. Ovulation kann trotz verminderter Reserve fortbestehen.",
    "es": "Después de los 40 años en la etapa reproductiva suelen quedar menos folículos primordiales. Por ello, menos folículos pueden responder a la estimulación en un ciclo. La ovulación puede continuar pese a una reserva reducida.",
    "tr": "40 yaş sonrası üreme döneminde genellikle daha az primordial folikül kalır. Bir döngüde over stimülasyonuna daha az folikül yanıt verebilir. Rezerv azalmış olsa da ovulasyon devam edebilir.",
    "ru": "В репродуктивном возрасте после 40 лет обычно остаётся меньше примордиальных фолликулов. Поэтому в данном цикле на стимуляцию может ответить меньше фолликулов. Овуляция может продолжаться при сниженном резерве.",
    "zh": "40岁后的生育期通常剩余原始卵泡较少，因此单周期内刺激响应卵泡可能减少。即使储备下降，排卵也可能继续。",
    "ja": "40歳以降の生殖年齢では原始卵胞が通常少ない。そのため一周期の刺激に反応する卵胞が少なくなり得る。予備能が低下していても排卵は続くことがある。"
  },
  "With age, chromosomes are more likely to segregate unevenly during meiosis. An oocyte may receive an extra chromosome or lack one, a condition called aneuploidy. This can affect embryonic development after fertilisation. Follicle number and chromosome segregation describe distinct aspects of reproductive biology.": {
    "fr": "Avec l’âge, la ségrégation inégale des chromosomes durant la méiose devient plus probable. Un ovocyte peut recevoir un chromosome supplémentaire ou en manquer : c’est l’aneuploïdie. Elle peut affecter le développement embryonnaire après fécondation. Le nombre de follicules et la ségrégation chromosomique décrivent des aspects distincts.",
    "de": "Mit dem Alter steigt die Wahrscheinlichkeit ungleicher Chromosomenverteilung während der Meiose. Eine Oozyte kann ein zusätzliches oder fehlendes Chromosom aufweisen (Aneuploidie). Dies kann die Embryonalentwicklung nach Befruchtung beeinflussen. Follikelzahl und Chromosomensegregation beschreiben verschiedene Aspekte der Reproduktionsbiologie.",
    "es": "Con la edad aumenta la probabilidad de segregación desigual de cromosomas durante la meiosis. Un ovocito puede recibir un cromosoma adicional o carecer de uno: aneuploidía. Puede afectar al desarrollo embrionario tras fecundación. El número de folículos y la segregación cromosómica describen aspectos distintos de la biología reproductiva.",
    "tr": "Yaşla mayozda kromozomların eşitsiz ayrılma olasılığı artar. Oosit bir kromozom fazla veya eksik alabilir; buna anöploidi denir. Bu durum döllenme sonrası embriyo gelişimini etkileyebilir. Folikül sayısı ve kromozom ayrılması üreme biyolojisinin farklı yönleridir.",
    "ru": "С возрастом возрастает вероятность неравномерного расхождения хромосом в мейозе. Ооцит может получить лишнюю хромосому или утратить одну (анеуплоидия). Это может влиять на развитие эмбриона после оплодотворения. Число фолликулов и расхождение хромосом характеризуют разные аспекты репродуктивной биологии.",
    "zh": "随年龄增长，减数分裂中染色体不均等分离的概率增加。卵母细胞可能多出或缺少一条染色体，即非整倍体。这可能影响受精后的胚胎发育。卵泡数和染色体分离描述生殖生物学的不同方面。",
    "ja": "年齢とともに減数分裂で染色体が不均等に分配される可能性が高まる。卵母細胞の染色体が一本過剰または不足する異数性が生じ得る。受精後の胚発育に影響することがある。卵胞数と染色体分配は生殖生物学の別の側面である。"
  },
  "Germ cells differentiate into spermatozoa within the seminiferous tubules. This process continues throughout adult life. At the population level, increasing age is associated with lower average semen volume and sperm motility. Progressive motility describes forward movement along a relatively straight path or a broad curve.": {
    "fr": "Les cellules germinales se différencient en spermatozoïdes dans les tubes séminifères. Le processus se poursuit à l’âge adulte. Au niveau de la population, l’âge croissant est associé à une baisse moyenne du volume séminal et de la motilité. La motilité progressive décrit un mouvement vers l’avant suivant une ligne assez droite ou une large courbe.",
    "de": "Keimzellen differenzieren sich in den Samenkanälchen zu Spermien. Der Prozess setzt sich im Erwachsenenleben fort. Auf Bevölkerungsebene ist zunehmendes Alter mit niedrigerem mittleren Ejakulatvolumen und geringerer Spermienmotilität assoziiert. Progressive Motilität bezeichnet Vorwärtsbewegung auf relativ gerader oder weit gebogener Bahn.",
    "es": "Las células germinales se diferencian en espermatozoides en los túbulos seminíferos. El proceso continúa durante la vida adulta. A nivel poblacional, el aumento de edad se asocia a menor volumen seminal y motilidad media. La motilidad progresiva describe el avance en trayectoria relativamente recta o curva amplia.",
    "tr": "Germ hücreleri seminifer tübüllerde spermatozoaya farklılaşır. Süreç yetişkin yaşam boyunca sürer. Popülasyon düzeyinde yaş artışı daha düşük ortalama semen hacmi ve sperm motilitesiyle ilişkili bulunur. Progresif motilite yaklaşık düz veya geniş kavisli bir yolda ileri hareketi tanımlar.",
    "ru": "Половые клетки дифференцируются в сперматозоиды в семенных канальцах. Процесс продолжается всю взрослую жизнь. На уровне популяции увеличение возраста связано со снижением среднего объёма эякулята и подвижности сперматозоидов. Прогрессивная подвижность — движение вперёд по относительно прямой или широкой дуге.",
    "zh": "生殖细胞在曲细精管内分化为精子，此过程贯穿成年期。群体层面，年龄增长与平均精液量及精子运动能力降低相关。前向运动指沿相对直线或较大弧线向前移动。",
    "ja": "生殖細胞は精細管内で精子に分化する。成人期を通じてこの過程は続く。集団レベルで加齢は精液量と精子運動率の平均低下に関連する。前進運動性は比較的直線的または大きな弧を描く前方移動を指す。"
  },
  "Sperm precursor cells divide repeatedly. Changes in the DNA sequence can arise during replication. The average number of new (<i>de novo</i>) paternal variants detected in offspring increases with paternal age. Their biological significance depends on their location and effect on gene function.": {
    "fr": "Les précurseurs des spermatozoïdes se divisent à répétition. Des modifications de la séquence d’ADN peuvent survenir lors de la réplication. Le nombre moyen de nouveaux variants paternels (<i>de novo</i>) détectés chez les descendants augmente avec l’âge paternel. Leur signification biologique dépend de leur localisation et de leur effet sur la fonction génique.",
    "de": "Spermienvorläufer teilen sich wiederholt. Bei der DNA-Replikation können Sequenzänderungen auftreten. Die mittlere Zahl neuer väterlicher (<i>de novo</i>) Varianten bei Nachkommen steigt mit dem väterlichen Alter. Ihre biologische Bedeutung hängt von Position und Auswirkung auf die Genfunktion ab.",
    "es": "Las células precursoras de espermatozoides se dividen repetidamente. Durante la replicación pueden surgir cambios de secuencia de ADN. El número medio de nuevas variantes paternas (<i>de novo</i>) detectadas en descendientes aumenta con la edad paterna. Su significado biológico depende de su localización y efecto en la función génica.",
    "tr": "Sperm öncül hücreleri tekrar tekrar bölünür. DNA replikasyonu sırasında dizi değişiklikleri oluşabilir. Çocuklarda saptanan yeni (<i>de novo</i>) baba kökenli varyantların ortalama sayısı baba yaşıyla artar. Biyolojik anlamları konumlarına ve gen işlevine etkilerine bağlıdır.",
    "ru": "Клетки-предшественники сперматозоидов многократно делятся. При репликации могут возникать изменения последовательности ДНК. Среднее число новых отцовских вариантов (<i>de novo</i>) у потомков увеличивается с возрастом отца. Их биологическое значение зависит от локализации и влияния на функцию гена.",
    "zh": "精子前体细胞反复分裂，DNA复制时可能出现序列变化。后代中检出的父源新生（<i>de novo</i>）变异平均数随父亲年龄增加。其生物学意义取决于变异位置及对基因功能的影响。",
    "ja": "精子前駆細胞は繰り返し分裂する。DNA複製時に配列変化が生じ得る。子に検出される父由来の新生（<i>de novo</i>）変異の平均数は父親の年齢とともに増加する。生物学的意義は位置と遺伝子機能への影響に依存する。"
  },
  "Longitudinal section of an ovary": {
    "fr": "Coupe longitudinale d’un ovaire",
    "de": "Längsschnitt eines Ovars",
    "es": "Corte longitudinal de un ovario",
    "tr": "Overin boyuna kesiti",
    "ru": "Продольный срез яичника",
    "zh": "卵巢纵切面",
    "ja": "卵巣の縦断面"
  },
  "Antral follicle": {
    "fr": "Follicule antral",
    "de": "Antralfollikel",
    "es": "Folículo antral",
    "tr": "Antral folikül",
    "ru": "Антральный фолликул",
    "zh": "窦卵泡",
    "ja": "胞状卵胞"
  },
  "Ovarian cortex with sparse follicles": {
    "fr": "Cortex ovarien à follicules peu nombreux",
    "de": "Ovarialrinde mit wenigen Follikeln",
    "es": "Corteza ovárica con pocos folículos",
    "tr": "Seyrek foliküllü over korteksi",
    "ru": "Кора яичника с редкими фолликулами",
    "zh": "卵泡稀少的卵巢皮质",
    "ja": "卵胞の少ない卵巣皮質"
  },
  "Cross section of a seminiferous tubule": {
    "fr": "Coupe transversale d’un tube séminifère",
    "de": "Querschnitt eines Samenkanälchens",
    "es": "Corte transversal de un túbulo seminífero",
    "tr": "Seminifer tübülün enine kesiti",
    "ru": "Поперечный срез семенного канальца",
    "zh": "曲细精管横切面",
    "ja": "精細管の横断面"
  },
  "Developing follicles lie near the surface. Blood vessels branch through the medulla.": {
    "fr": "Les follicules en développement se trouvent près de la surface. Les vaisseaux sanguins se ramifient dans la médullaire.",
    "de": "Sich entwickelnde Follikel liegen nahe der Oberfläche. Blutgefäße verzweigen sich im Mark.",
    "es": "Los folículos en desarrollo están cerca de la superficie. Los vasos sanguíneos se ramifican en la médula.",
    "tr": "Gelişen foliküller yüzeye yakındır. Kan damarları medullada dallanır.",
    "ru": "Развивающиеся фолликулы лежат у поверхности. Кровеносные сосуды ветвятся в мозговом веществе.",
    "zh": "发育卵泡靠近表面，血管在髓质中分支。",
    "ja": "発育中の卵胞は表面近くにあり、血管は髄質で分岐する。"
  },
  "The pale blue space contains follicular fluid. At lower left, a group of granulosa cells called the cumulus oophorus surrounds the oocyte.": {
    "fr": "L’espace bleu pâle contient le liquide folliculaire. En bas à gauche, des cellules de la granulosa formant le cumulus oophorus entourent l’ovocyte.",
    "de": "Der hellblaue Raum enthält Follikelflüssigkeit. Links unten umgibt eine Gruppe Granulosazellen, der Cumulus oophorus, die Oozyte.",
    "es": "El espacio azul claro contiene líquido folicular. Abajo a la izquierda, células de la granulosa llamadas cúmulo oóforo rodean el ovocito.",
    "tr": "Açık mavi alan folikül sıvısı içerir. Sol altta kumulus ooforus adı verilen granüloza hücre grubu oositi çevreler.",
    "ru": "Светло-голубая полость содержит фолликулярную жидкость. Внизу слева ооцит окружён клетками гранулёзы, образующими яйценосный бугорок.",
    "zh": "浅蓝色区域含卵泡液。左下方由颗粒细胞组成的卵丘包围卵母细胞。",
    "ja": "淡青色の腔は卵胞液を含む。左下で卵丘と呼ばれる顆粒膜細胞群が卵母細胞を囲む。"
  },
  "Two primordial follicles lie just beneath the surface, separated by a broad area of stroma.": {
    "fr": "Deux follicules primordiaux sont situés juste sous la surface, séparés par une large zone stromale.",
    "de": "Zwei Primordialfollikel liegen direkt unter der Oberfläche, getrennt durch einen breiten Stromabereich.",
    "es": "Dos folículos primordiales están justo bajo la superficie, separados por una zona amplia de estroma.",
    "tr": "Yüzeyin hemen altında geniş stroma alanıyla ayrılan iki primordial folikül bulunur.",
    "ru": "Два примордиальных фолликула лежат под поверхностью, разделённые широкой зоной стромы.",
    "zh": "表面下有两个原始卵泡，中间隔着宽阔的间质。",
    "ja": "表面直下の2個の原始卵胞は広い間質領域で隔てられている。"
  },
  "Successive generations of germ cells extend from the periphery towards the lumen. The flagella of elongated spermatids project towards the centre.": {
    "fr": "Des générations successives de cellules germinales s’étendent de la périphérie vers la lumière. Les flagelles des spermatides allongées se projettent vers le centre.",
    "de": "Aufeinanderfolgende Keimzellgenerationen erstrecken sich von der Peripherie zum Lumen. Die Flagellen länglicher Spermatiden ragen zum Zentrum.",
    "es": "Generaciones sucesivas de células germinales se extienden de la periferia hacia la luz. Los flagelos de las espermátidas alargadas se proyectan hacia el centro.",
    "tr": "Ardışık germ hücresi nesilleri periferden lümene uzanır. Uzamış spermatidlerin flagellaları merkeze yönelir.",
    "ru": "Последовательные поколения половых клеток располагаются от периферии к просвету. Жгутики удлинённых сперматид направлены к центру.",
    "zh": "连续世代的生殖细胞从外周延伸至管腔，伸长精子细胞的鞭毛朝向中央。",
    "ja": "連続する世代の生殖細胞は周辺から管腔へ並ぶ。伸長精子細胞の鞭毛は中心へ突出する。"
  },
  "Average ovarian reserve is higher in younger women.": {
    "fr": "La réserve ovarienne moyenne est plus élevée chez les femmes jeunes.",
    "de": "Die mittlere ovarielle Reserve ist bei jüngeren Frauen höher.",
    "es": "La reserva ovárica media es mayor en mujeres jóvenes.",
    "tr": "Ortalama over rezervi genç kadınlarda daha yüksektir.",
    "ru": "Средний овариальный резерв выше у молодых женщин.",
    "zh": "年轻女性平均卵巢储备较高。",
    "ja": "若い女性の卵巣予備能は平均的に高い。"
  },
  "Antral follicle count may decline as ovarian reserve falls.": {
    "fr": "Le nombre de follicules antraux peut diminuer avec la réserve ovarienne.",
    "de": "Die Antralfollikelzahl kann mit abnehmender ovarieller Reserve sinken.",
    "es": "El recuento de folículos antrales puede disminuir al reducirse la reserva.",
    "tr": "Over rezervi azaldıkça antral folikül sayısı azalabilir.",
    "ru": "Число антральных фолликулов может уменьшаться при снижении резерва.",
    "zh": "卵巢储备下降时窦卵泡计数可能减少。",
    "ja": "卵巣予備能の低下に伴い胞状卵胞数が減少することがある。"
  },
  "Fewer primordial follicles typically remain in the later reproductive years.": {
    "fr": "Moins de follicules primordiaux subsistent généralement en fin de vie reproductive.",
    "de": "In den späten reproduktiven Jahren verbleiben typischerweise weniger Primordialfollikel.",
    "es": "En la etapa reproductiva tardía suelen quedar menos folículos primordiales.",
    "tr": "Geç üreme döneminde genellikle daha az primordial folikül kalır.",
    "ru": "В позднем репродуктивном возрасте обычно остаётся меньше примордиальных фолликулов.",
    "zh": "生育后期通常剩余原始卵泡较少。",
    "ja": "生殖年齢後期には残る原始卵胞が通常少ない。"
  },
  "Compare ovarian reserve": {
    "fr": "Comparer la réserve ovarienne",
    "de": "Ovarielle Reserve vergleichen",
    "es": "Comparar la reserva ovárica",
    "tr": "Over rezervini karşılaştır",
    "ru": "Сравнить овариальный резерв",
    "zh": "比较卵巢储备",
    "ja": "卵巣予備能を比較"
  },
  "The illustrations show different structures at different scales. Select one to read more.": {
    "fr": "Les illustrations montrent différentes structures à différentes échelles. Sélectionnez-en une pour en savoir plus.",
    "de": "Die Abbildungen zeigen verschiedene Strukturen in unterschiedlichen Maßstäben. Wählen Sie eine aus, um mehr zu erfahren.",
    "es": "Las ilustraciones muestran estructuras diferentes a escalas distintas. Seleccione una para saber más.",
    "tr": "Görseller farklı ölçeklerde farklı yapılar gösterir. Daha fazla bilgi için birini seçin.",
    "ru": "Иллюстрации показывают разные структуры в разных масштабах. Выберите одну для подробностей.",
    "zh": "插图展示不同尺度的不同结构。选择一幅查看详情。",
    "ja": "図は異なる尺度の異なる構造を示す。詳しく読む図を選択する。"
  },
  "Enlarge image": {
    "fr": "Agrandir l’image",
    "de": "Bild vergrößern",
    "es": "Ampliar imagen",
    "tr": "Görseli büyüt",
    "ru": "Увеличить изображение",
    "zh": "放大图像",
    "ja": "画像を拡大"
  },
  "AI-generated educational illustrations. ": {
    "fr": "Illustrations pédagogiques générées par IA. ",
    "de": "KI-generierte Lehrillustrationen. ",
    "es": "Ilustraciones didácticas generadas por IA. ",
    "tr": "Yapay zekâ ile üretilen eğitim görselleri. ",
    "ru": "Учебные иллюстрации, созданные ИИ. ",
    "zh": "AI生成的教学插图。",
    "ja": "AI生成の教育用イラスト。"
  },
  "Motility is assessed separately by semen analysis.": {
    "fr": "La motilité est évaluée séparément par spermogramme.",
    "de": "Die Motilität wird separat mittels Spermiogramm beurteilt.",
    "es": "La motilidad se evalúa por separado mediante seminograma.",
    "tr": "Motilite spermiogramla ayrı değerlendirilir.",
    "ru": "Подвижность оценивают отдельно с помощью спермограммы.",
    "zh": "运动能力通过精液分析单独评估。",
    "ja": "運動性は精液検査で別途評価する。"
  },
  "These structures occur across age groups. Ovarian reserve varies between individuals.": {
    "fr": "Ces structures existent dans différents groupes d’âge. La réserve ovarienne varie selon les personnes.",
    "de": "Diese Strukturen kommen in unterschiedlichen Altersgruppen vor. Die ovarielle Reserve variiert individuell.",
    "es": "Estas estructuras aparecen en distintos grupos de edad. La reserva ovárica varía entre personas.",
    "tr": "Bu yapılar farklı yaş gruplarında görülür. Over rezervi kişiden kişiye değişir.",
    "ru": "Эти структуры встречаются в разных возрастных группах. Овариальный резерв индивидуально варьирует.",
    "zh": "这些结构见于不同年龄组。卵巢储备因人而异。",
    "ja": "これらの構造は複数の年齢群に見られる。卵巣予備能には個人差がある。"
  },
  "References": {
    "fr": "Références",
    "de": "Literaturhinweise",
    "es": "Referencias",
    "tr": "Kaynaklar",
    "ru": "Источники",
    "zh": "参考文献",
    "ja": "参考文献"
  },
  "Close": {
    "fr": "Fermer",
    "de": "Schließen",
    "es": "Cerrar",
    "tr": "Kapat",
    "ru": "Закрыть",
    "zh": "关闭",
    "ja": "閉じる"
  }
};
window.naliaFertageTranslations=localizations;
const css=document.createElement('style');
css.textContent=`
#fertageresult.fa-atlas{background:transparent;border:none;padding:0;line-height:1.65}
#fertageresult .fa-card,#fertageresult .fa-grid{display:grid;grid-template-columns: minmax(0,44%) minmax(0,1fr);align-items:center;gap:26px;padding:clamp(14px,2vw,30px);margin:18px 0;background:white;border:1px solid #e8dbd4;border-radius:18px}
#fertageresult .fa-grid{grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:10px}
#fertageresult figure{margin:0;min-width:0}
#fertageresult .fa-image{width:100%;display:block;background:white;padding:6px;border:1px solid transparent;font:inherit;color:#62374a;text-align:center;white-space:normal;height:auto}
#fertageresult .fa-image:hover{border-color:#b78890}
#fertageresult img,#fa-large img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:contain;max-width:100%;margin:auto}
#fertageresult .fa-card h3{font:normal clamp(26px,3vw,36px)/1.15 Georgia;margin:8px 0 16px}
#fertageresult .fa-card p{margin:12px 0;font-size:17px;line-height:1.65}
#fertageresult small,#fertageresult figcaption,#fertageresult .fa-help{display:block;color:#644d54;font-size:14px;line-height:1.55}
#fertageresult strong,#fa-large strong{display:block;color:#79374e;font:normal 21px/1.3 Georgia;margin:7px 0}
#fertageresult summary{cursor:pointer;color:#763548;font-weight:600}
#fertageresult details{margin:16px 0}
#fertageresult a{display:block;overflow-wrap:anywhere;margin:10px 0}
#fa-large{border:0;border-radius:18px;padding:20px;width:min(94vw,800px);background:white;color:#51353e;max-height:92vh}
#fa-large img{max-height:65vh}
#fa-large::backdrop{background:#28151dc4}
@media(max-width:850px){#fertageresult .fa-card,#fertageresult .fa-grid{grid-template-columns:minmax(0,1fr)}#fertageresult img{max-width:430px}}
`;
document.head.append(css);
const modal=document.createElement('dialog');
modal.id='fa-large';
modal.setAttribute('aria-labelledby','fa-caption');
document.body.append(modal);
window.naliaFertage=(out,sel,locale)=>{
 // Legacy caller supplies ro/en; the current platform locale identifies the additional language.
 if(locale!=='ro'&&['fr','de','es','tr','ru','zh','ja'].includes(window.rnCurrentLocale))locale=window.rnCurrentLocale;
 const i=Number(sel.value)||0,ro=locale==='ro',key=i+locale;
 if(out.dataset.profile===key&&out.querySelector('.fa-card'))return;
 const translate=value=>Array.isArray(value)?value.map(translate):(localizations[value]?.[locale]??value);
 const choose=(a,b)=>ro?a:locale==='en'?b:translate(b);
 const entries=choose(data,en);
 const titles=choose(names,['Longitudinal section of an ovary','Antral follicle','Ovarian cortex with sparse follicles','Cross section of a seminiferous tubule']);
 const captions=choose(desc,['Developing follicles lie near the surface. Blood vessels branch through the medulla.','The pale blue space contains follicular fluid. At lower left, a group of granulosa cells called the cumulus oophorus surrounds the oocyte.','Two primordial follicles lie just beneath the surface, separated by a broad area of stroma.','Successive generations of germ cells extend from the periphery towards the lumen. The flagella of elongated spermatids project towards the centre.']);
 const notes=choose(trends,['Average ovarian reserve is higher in younger women.','Antral follicle count may decline as ovarian reserve falls.','Fewer primordial follicles typically remain in the later reproductive years.']);
 const pic=j=>`<img loading="lazy" src="assets/fertage/${['ovary','antrum','cortex','tubule'][j]}.webp" alt="${titles[j]}">`;
 const [tag,title,a,b]=entries[i];
 out.classList.add('fa-atlas');
 out.lang=locale;
 out.innerHTML=`<details><summary>${choose('Compară rezerva ovariană','Compare ovarian reserve')}</summary>
 <div class="fa-grid">${[0,1,2].map(j=>`<button type="button" class="fa-image" data-profile-index="${j}">${pic(j)}<strong>${entries[j][0]}</strong><small>${notes[j]}</small></button>`).join('')}</div>
 <div class="fa-help">${choose('Planșele reprezintă structuri diferite, la scări diferite. Selectează o imagine pentru a citi explicația.','The illustrations show different structures at different scales. Select one to read more.')}</div></details>
 <div class="fa-card"><figure><button class="fa-image" type="button" aria-haspopup="dialog">${pic(i)}<small>＋ ${choose('Mărește imaginea','Enlarge image')}</small></button>
 <figcaption><strong>${titles[i]}</strong>${captions[i]}</figcaption></figure>
 <div><small>${tag}</small><h3>${title}</h3><p>${a}</p><p>${b}</p></div></div>
 <div class="fa-help">${choose('Ilustrații didactice generate cu IA. ','AI-generated educational illustrations. ')}${i===3?choose('Motilitatea se evaluează separat, prin spermogramă.','Motility is assessed separately by semen analysis.'):choose('Structurile ilustrate se întâlnesc la mai multe vârste. Rezerva ovariană variază de la o persoană la alta.','These structures occur across age groups. Ovarian reserve varies between individuals.')}</div>
 <details><summary>${choose('Repere bibliografice','References')}</summary>${references}</details>`;
 out.dataset.profile=key;
 out.querySelectorAll('[data-profile-index]').forEach(btn=>btn.onclick=()=>{
  out.querySelector('details').open=false;
  sel.value=btn.dataset.profileIndex;
  sel.dispatchEvent(new Event('change',{bubbles:true}));
  sel.focus();
 });
 out.querySelector('figure button').onclick=()=>{
  modal.lang=locale;
  modal.innerHTML=`<button type="button">${choose('Închide','Close')} ×</button>${pic(i)}<strong id="fa-caption">${titles[i]}</strong>${captions[i]}`;
  modal.querySelector('button').onclick=()=>modal.close();
  modal.showModal();
  modal.scrollTop=0;
 };
};
rnNewDraw();
})();

