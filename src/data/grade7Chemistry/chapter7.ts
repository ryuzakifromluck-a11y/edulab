/**
 * Grade 7 Chemistry, chapter VII "Inson organizmidagi kimyoviy elementlar va birikmalar"
 * (elements and compounds in the human body), textbook pages 150–162.
 * Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 * Health statements are limited to well-established ones; the book's disease table is not repeated.
 */
import { LESSON_TITLES } from './titles.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })
const same = (v: string): Tri => [v, v, v]
const ask = (question: Tri, answer: number, unit: Tri, why: Tri) => ({ question, answer, unit, why })

export const CHAPTER7_TITLE: Tri = ['Chapter VII. Elements and compounds in the human body', 'VII bob. Inson organizmidagi kimyoviy elementlar va birikmalar', 'Глава VII. Элементы и соединения в организме человека']

const LESSONS: Lesson[] = [
  {
    id: 'elements-in-life',
    no: 1,
    page: 151,
    ...LESSON_TITLES['elements-in-life'],
    points: [
      ['Elements that do biological work in living things are called biogenic elements.', 'Tirik organizmlarda biologik vazifa bajaradigan elementlar biogen elementlar deyiladi.', 'Элементы, выполняющие биологические функции в организмах, называют биогенными.'],
      ['Oxygen, carbon, hydrogen and nitrogen make up about 96 % of the mass of any organism.', 'Kislorod, uglerod, vodorod va azot har qanday organizm massasining taxminan 96 % ini tashkil qiladi.', 'Кислород, углерод, водород и азот составляют около 96 % массы любого организма.'],
      ['Inorganic substances of the cell are water (about 70 %) and mineral salts.', 'Hujayraning noorganik moddalari — suv (taxminan 70 %) va mineral tuzlar.', 'Неорганические вещества клетки — вода (около 70 %) и минеральные соли.'],
      ['Organic substances are carbohydrates, fats (lipids), proteins and nucleic acids.', 'Organik moddalar — uglevodlar, yogʻlar (lipidlar), oqsillar va nuklein kislotalar.', 'Органические вещества — углеводы, жиры (липиды), белки и нуклеиновые кислоты.'],
    ],
    activities: [
      { kind: 'body', title: ['What is a person made of?', 'Inson nimadan tuzilgan?', 'Из чего состоит человек?'] },
      {
        kind: 'sort',
        title: ['Inorganic or organic?', 'Noorganikmi yoki organik?', 'Неорганическое или органическое?'],
        groups: [['Inorganic', 'Noorganik', 'Неорганическое'], ['Organic', 'Organik', 'Органическое']],
        items: [
          { text: ['Water', 'Suv', 'Вода'], group: 0 },
          { text: ['Protein', 'Oqsil', 'Белок'], group: 1 },
          { text: ['Table salt', 'Osh tuzi', 'Поваренная соль'], group: 0 },
          { text: ['Glucose', 'Glyukoza', 'Глюкоза'], group: 1 },
          { text: ['Fat', 'Yogʻ', 'Жир'], group: 1 },
          { text: ['Calcium phosphate of bones', 'Suyakdagi kalsiy fosfat', 'Фосфат кальция в костях'], group: 0 },
        ],
      },
      {
        kind: 'problems',
        title: ['Calcium in food', 'Ovqatdagi kalsiy', 'Кальций в пище'],
        items: [
          ask(['How many grams of calcium are in 1 g of calcium carbonate (M = 100 g/mol)?', '1 g kalsiy karbonatda (M = 100 g/mol) necha g kalsiy bor?', 'Сколько граммов кальция в 1 г карбоната кальция (M = 100 г/моль)?'], 0.4, ['g', 'g', 'г'], ['40 : 100 = 0.4 g', '40 : 100 = 0,4 g', '40 : 100 = 0,4 г']),
        ],
      },
    ],
    quiz: [
      q(['Which four elements dominate in living things?', 'Tirik organizmlarda qaysi toʻrt element ustun?', 'Какие четыре элемента преобладают в живом?'], [same('O, C, H, N'), same('Si, Al, Fe, O'), same('Na, Cl, K, Ca')], 0, ['Silicon and aluminium dominate the Earth’s crust, not organisms.', 'Kremniy va alyuminiy organizmda emas, Yer qobigʻida koʻp.', 'Кремний и алюминий преобладают в земной коре, а не в организмах.']),
      q(['What is there most of in a cell?', 'Hujayrada eng koʻp nima bor?', 'Чего в клетке больше всего?'], [['Water', 'Suv', 'Воды'], ['Fat', 'Yogʻ', 'Жира'], ['Salt', 'Tuz', 'Соли']], 0, ['About 70 %.', 'Taxminan 70 %.', 'Около 70 %.']),
    ],
  },
  {
    id: 'nutrients',
    no: 2,
    page: 153,
    ...LESSON_TITLES.nutrients,
    points: [
      ['Proteins build muscles and skin, carry substances (haemoglobin carries oxygen), defend the body and speed up reactions as enzymes. They contain C, H, O, N, often S and P.', 'Oqsillar muskul va terini quradi, moddalarni tashiydi (gemoglobin kislorodni), himoya qiladi va ferment sifatida reaksiyalarni tezlashtiradi. Tarkibida C, H, O, N, koʻpincha S va P bor.', 'Белки строят мышцы и кожу, переносят вещества (гемоглобин — кислород), защищают и ускоряют реакции как ферменты. Содержат C, H, O, N, часто S и P.'],
      ['Fats are made from glycerol and fatty acids. They store energy, keep warmth, protect organs and help absorb vitamins A, D, E, K.', 'Yogʻlar glitserin va yogʻ kislotalaridan tuzilgan. Energiya zaxirasi, issiqlik saqlaydi, aʼzolarni himoyalaydi va A, D, E, K vitaminlari soʻrilishiga yordam beradi.', 'Жиры состоят из глицерина и жирных кислот. Запасают энергию, сохраняют тепло, защищают органы и помогают усвоить витамины A, D, E, K.'],
      ['Carbohydrates are the main quick source of energy: simple sugars (glucose, fructose), double sugars (sucrose, lactose) and long chains (starch, cellulose).', 'Uglevodlar asosiy tez energiya manbai: monosaxaridlar (glyukoza, fruktoza), disaxaridlar (saxaroza, laktoza) va polisaxaridlar (kraxmal, sellyuloza).', 'Углеводы — главный быстрый источник энергии: моносахариды (глюкоза, фруктоза), дисахариды (сахароза, лактоза) и полисахариды (крахмал, целлюлоза).'],
      ['Plants make carbohydrates by photosynthesis.', 'Uglevodlarni oʻsimliklar fotosintez jarayonida hosil qiladi.', 'Углеводы растения создают при фотосинтезе.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['What is this food rich in?', 'Bu mahsulot nimaga boy?', 'Чем богат этот продукт?'],
        groups: [['Protein', 'Oqsil', 'Белок'], ['Fat', 'Yogʻ', 'Жир'], ['Carbohydrate', 'Uglevod', 'Углеводы']],
        items: [
          { text: ['Egg white', 'Tuxum oqi', 'Яичный белок'], group: 0 },
          { text: ['Butter', 'Sariyogʻ', 'Сливочное масло'], group: 1 },
          { text: ['Rice', 'Guruch', 'Рис'], group: 2 },
          { text: ['Beans', 'Loviya', 'Фасоль'], group: 0 },
          { text: ['Vegetable oil', 'Oʻsimlik yogʻi', 'Растительное масло'], group: 1 },
          { text: ['Sugar', 'Shakar', 'Сахар'], group: 2 },
          { text: ['Bread', 'Non', 'Хлеб'], group: 2 },
          { text: ['Fish', 'Baliq', 'Рыба'], group: 0 },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-food',
        title: ['Find starch and protein', 'Kraxmal va oqsilni aniqlang', 'Обнаружьте крахмал и белок'],
        steps: [
          ['Pour starch solution into one test tube and add a few crystals of iodine. Note the colour.', 'Bir probirkaga kraxmal eritmasini quyib, bir nechta yod kristali soling. Rangini yozib oling.', 'Налейте в пробирку раствор крахмала и бросьте несколько кристаллов йода. Запишите цвет.'],
          ['Pour egg white into another tube and add sodium hydroxide solution.', 'Boshqa probirkaga tuxum oqi quyib, natriy gidroksid eritmasi qoʻshing.', 'В другую налейте яичный белок и добавьте раствор гидроксида натрия.'],
          ['Add a little copper sulfate solution. In a real test tube a violet colour shows protein; this virtual lab shows only the blue of the copper compounds.', 'Ozgina mis sulfat eritmasi qoʻshing. Haqiqiy probirkada binafsha rang oqsil borligini koʻrsatadi; bu virtual laboratoriyada faqat mis birikmalarining koʻk rangi koʻrinadi.', 'Добавьте немного раствора сульфата меди. В настоящей пробирке фиолетовый цвет показывает белок; в этой виртуальной лаборатории виден только голубой цвет соединений меди.'],
        ],
      },
      {
        kind: 'problems',
        title: ['Count carbohydrates', 'Uglevodlarni hisoblang', 'Посчитайте углеводы'],
        items: [
          ask(['100 g of potatoes hold about 20 g of carbohydrate. How much is in 250 g?', '100 g kartoshkada taxminan 20 g uglevod bor. 250 g da qancha?', 'В 100 г картофеля около 20 г углеводов. Сколько в 250 г?'], 50, ['g', 'g', 'г'], ['20 · 2.5 = 50 g', '20 · 2,5 = 50 g', '20 · 2,5 = 50 г']),
        ],
      },
    ],
    quiz: [
      q(['Which substance carries oxygen in blood?', 'Qonda kislorodni qaysi modda tashiydi?', 'Какое вещество переносит кислород в крови?'], [['A protein', 'Oqsil', 'Белок'], ['A fat', 'Yogʻ', 'Жир'], ['Starch', 'Kraxmal', 'Крахмал']], 0, ['Haemoglobin is a protein.', 'Gemoglobin – oqsil.', 'Гемоглобин — белок.']),
      q(['Which is a polysaccharide?', 'Qaysi biri polisaxarid?', 'Что является полисахаридом?'], [['Glucose', 'Glyukoza', 'Глюкоза'], ['Starch', 'Kraxmal', 'Крахмал'], ['Sucrose', 'Saxaroza', 'Сахароза']], 1, ['A long chain of sugar units.', 'Qand boʻgʻinlarining uzun zanjiri.', 'Длинная цепь сахарных звеньев.']),
    ],
  },
  {
    id: 'vitamins',
    no: 3,
    page: 157,
    ...LESSON_TITLES.vitamins,
    points: [
      ['Vitamins are organic substances needed in very small amounts; they help enzymes work.', 'Vitaminlar juda oz miqdorda kerak boʻladigan organik moddalar; fermentlar ishlashiga yordam beradi.', 'Витамины — органические вещества, нужные в очень малых количествах; помогают работе ферментов.'],
      ['Lunin showed in the 1880s that food needs something besides proteins, fats, carbohydrates and salts; Funk gave the name "vitamin" (1912).', 'Lunin 1880-yillarda ovqatda oqsil, yogʻ, uglevod va tuzdan tashqari yana nimadir kerakligini koʻrsatgan; "vitamin" nomini Funk bergan (1912).', 'Лунин в 1880-х показал, что в пище нужно что-то кроме белков, жиров, углеводов и солей; слово «витамин» ввёл Функ (1912).'],
      ['Lack of vitamin A causes night blindness, lack of C scurvy, lack of D rickets.', 'A vitamini yetishmasa shabkoʻrlik, C yetishmasa singa, D yetishmasa raxit kelib chiqadi.', 'Нехватка витамина A вызывает куриную слепоту, C — цингу, D — рахит.'],
      ['Vitamins B and C dissolve in water and are easily destroyed by long boiling: cut vegetables go into water that is already boiling, with the lid on.', 'B va C vitaminlari suvda eriydi va uzoq qaynatishda parchalanadi: sabzavot qaynab turgan suvga solinadi va qopqoq yopiladi.', 'Витамины B и C растворяются в воде и разрушаются при долгой варке: овощи кладут в уже кипящую воду и закрывают крышкой.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which vitamin is missing?', 'Qaysi vitamin yetishmaydi?', 'Какого витамина не хватает?'],
        groups: [same('A'), same('C'), same('D')],
        items: [
          { text: ['Seeing badly at dusk', 'Qosh qorayganda yaxshi koʻrmaslik', 'Плохое зрение в сумерках'], group: 0 },
          { text: ['Bleeding gums (scurvy)', 'Milk qonashi (singa)', 'Кровоточивость дёсен (цинга)'], group: 1 },
          { text: ['Soft bones in a child (rickets)', 'Bolada suyakning yumshashi (raxit)', 'Мягкие кости у ребёнка (рахит)'], group: 2 },
        ],
      },
      {
        kind: 'sort',
        title: ['A good source of which vitamin?', 'Qaysi vitamin manbai?', 'Источник какого витамина?'],
        groups: [same('A'), same('C'), same('D')],
        items: [
          { text: ['Carrot', 'Sabzi', 'Морковь'], group: 0 },
          { text: ['Orange', 'Apelsin', 'Апельсин'], group: 1 },
          { text: ['Oily fish and cod-liver oil', 'Yogʻli baliq va baliq yogʻi', 'Жирная рыба и рыбий жир'], group: 2 },
          { text: ['Blackcurrant', 'Qora smorodina', 'Чёрная смородина'], group: 1 },
          { text: ['Pumpkin', 'Qovoq', 'Тыква'], group: 0 },
        ],
      },
    ],
    quiz: [
      q(['Which vitamin does the skin make in sunlight?', 'Teri quyosh nurida qaysi vitaminni hosil qiladi?', 'Какой витамин кожа образует на солнце?'], [same('A'), same('C'), same('D')], 2, ['That is why sunlight helps against rickets.', 'Shuning uchun quyosh raxitga qarshi yordam beradi.', 'Поэтому солнце помогает против рахита.']),
      q(['Which saves more vitamin C when cooking?', 'Pishirishda C vitaminini qaysi usul koʻproq saqlaydi?', 'Что лучше сохраняет витамин C при варке?'], [['Boiling water, lid on, not too long', 'Qaynoq suv, qopqoq yopiq, qisqa vaqt', 'Кипяток, под крышкой, недолго'], ['Long boiling without a lid', 'Qopqoqsiz uzoq qaynatish', 'Долгая варка без крышки'], ['Soaking all day', 'Kun boʻyi ivitish', 'Замачивание на весь день']], 0, ['Less heat, air and time.', 'Issiqlik, havo va vaqt kam.', 'Меньше нагрева, воздуха и времени.']),
    ],
  },
  {
    id: 'minerals',
    no: 4,
    page: 159,
    ...LESSON_TITLES.minerals,
    points: [
      ['Macroelements (more than 0.01 % of body mass): O, C, H, N, Ca, P, K, Na, S, Cl, Mg.', 'Makroelementlar (tana massasining 0,01 % idan koʻpi): O, C, H, N, Ca, P, K, Na, S, Cl, Mg.', 'Макроэлементы (более 0,01 % массы тела): O, C, H, N, Ca, P, K, Na, S, Cl, Mg.'],
      ['Microelements are needed in far smaller amounts: Fe, Zn, F, Cu, I, Mn and others.', 'Mikroelementlar ancha oz miqdorda kerak: Fe, Zn, F, Cu, I, Mn va boshqalar.', 'Микроэлементы нужны в гораздо меньших количествах: Fe, Zn, F, Cu, I, Mn и другие.'],
      ['Calcium and phosphorus build bones and teeth; iron is part of haemoglobin; iodine is needed by the thyroid gland; fluorine protects tooth enamel.', 'Kalsiy va fosfor suyak va tishlarni quradi; temir gemoglobin tarkibida; yod qalqonsimon bezga kerak; ftor tish emalini himoyalaydi.', 'Кальций и фосфор строят кости и зубы; железо входит в гемоглобин; йод нужен щитовидной железе; фтор защищает эмаль.'],
      ['Lack of iron leads to anaemia, lack of iodine to goitre. A varied diet is the way to get minerals; supplements are for a doctor to decide.', 'Temir yetishmasa kamqonlik, yod yetishmasa buqoq paydo boʻladi. Minerallar xilma-xil ovqatdan olinadi; qoʻshimchalarni shifokor belgilaydi.', 'Нехватка железа ведёт к анемии, йода — к зобу. Минералы получают из разнообразной пищи; добавки назначает врач.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Macro or micro?', 'Makromi yoki mikro?', 'Макро или микро?'],
        groups: [['Macroelement', 'Makroelement', 'Макроэлемент'], ['Microelement', 'Mikroelement', 'Микроэлемент']],
        items: [
          { text: same('Ca'), group: 0 },
          { text: same('Fe'), group: 1 },
          { text: same('P'), group: 0 },
          { text: same('I'), group: 1 },
          { text: same('Na'), group: 0 },
          { text: same('Zn'), group: 1 },
          { text: same('Mg'), group: 0 },
          { text: same('F'), group: 1 },
        ],
      },
      {
        kind: 'sort',
        title: ['Which element?', 'Qaysi element?', 'Какой элемент?'],
        groups: [same('Ca'), same('Fe'), same('I'), same('F')],
        items: [
          { text: ['Bones and teeth, in milk and cheese', 'Suyak va tish; sut va pishloqda', 'Кости и зубы; в молоке и сыре'], group: 0 },
          { text: ['Haemoglobin; its lack causes anaemia', 'Gemoglobin; yetishmasa kamqonlik', 'Гемоглобин; нехватка — анемия'], group: 1 },
          { text: ['Thyroid gland; in seaweed and sea fish', 'Qalqonsimon bez; dengiz karami va baligʻida', 'Щитовидная железа; в морской капусте и рыбе'], group: 2 },
          { text: ['Tooth enamel; comes mostly with drinking water', 'Tish emali; asosan ichimlik suvidan', 'Эмаль зубов; в основном из питьевой воды'], group: 3 },
        ],
      },
      {
        kind: 'problems',
        title: ['Solve', 'Yeching', 'Решите'],
        items: [
          ask(['A glass of milk has 288 mg of calcium. How many glasses give 864 mg?', 'Bir stakan sutda 288 mg kalsiy bor. 864 mg olish uchun necha stakan kerak?', 'В стакане молока 288 мг кальция. Сколько стаканов дадут 864 мг?'], 3, ['glasses', 'stakan', 'стакана'], ['864 : 288 = 3', '864 : 288 = 3', '864 : 288 = 3']),
        ],
      },
    ],
    quiz: [
      q(['Goitre is linked with a lack of…', 'Buqoq nima yetishmasligi bilan bogʻliq?', 'Зоб связан с нехваткой…'], [['iodine', 'yod', 'йода'], ['calcium', 'kalsiy', 'кальция'], ['sodium', 'natriy', 'натрия']], 0, ['Iodised salt helps prevent it.', 'Yodlangan tuz oldini oladi.', 'Йодированная соль помогает предотвратить.']),
    ],
  },
  {
    id: 'apple-practical',
    no: 5,
    page: 162,
    practical: true,
    ...LESSON_TITLES['apple-practical'],
    points: [
      ['Apples contain water, sugars, organic acids, vitamins and small amounts of minerals.', 'Olmada suv, qandlar, organik kislotalar, vitaminlar va oz miqdorda minerallar bor.', 'В яблоках есть вода, сахара, органические кислоты, витамины и немного минералов.'],
      ['An indicator shows that the juice is acidic.', 'Indikator sharbatning kislotali ekanini koʻrsatadi.', 'Индикатор показывает, что сок кислый.'],
      ['The book also tests for iron with sodium hydroxide and for vitamin E with nitric acid. Juice also changes colour for other reasons, so a colour change alone does not prove either.', 'Darslikda temir natriy gidroksid, E vitamini nitrat kislota bilan sinaladi. Sharbat boshqa sabablarga koʻra ham rangini oʻzgartiradi, shuning uchun rang oʻzgarishining oʻzi bularni isbotlamaydi.', 'В учебнике железо проверяют щёлочью, а витамин E — азотной кислотой. Сок меняет цвет и по другим причинам, так что одно изменение цвета ничего из этого не доказывает.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-apple',
        title: ['Testing apple juice', 'Olma sharbatini tekshirish', 'Исследуем яблочный сок'],
        steps: [
          ['Pour a little apple juice into two test tubes. The lab has no juice: the bottle labelled ApplePigment stands in for it, so its colours may differ from real juice.', 'Ikkita probirkaga ozgina olma sharbati quying. Laboratoriyada sharbat yoʻq: uning oʻrnida ApplePigment yozuvli idish turibdi, shuning uchun ranglari haqiqiy sharbatnikidan farq qilishi mumkin.', 'Налейте в две пробирки немного яблочного сока. Сока в лаборатории нет: его заменяет склянка с надписью ApplePigment, поэтому цвета могут отличаться от настоящих.'],
          ['Test the first with universal indicator paper. What is the pH?', 'Birinchisini universal indikator qogʻozi bilan tekshiring. pH qancha?', 'Первую проверьте универсальной индикаторной бумагой. Каков pH?'],
          ['Add sodium hydroxide solution to the second and note the colour.', 'Ikkinchisiga natriy gidroksid eritmasi quyib, rangni yozing.', 'Во вторую добавьте раствор щёлочи и отметьте цвет.'],
        ],
      },
      { kind: 'ph', title: ['What pH means', 'pH nimani bildiradi', 'Что значит pH'] },
    ],
    quiz: [
      q(['Universal indicator in apple juice shows…', 'Olma sharbatida universal indikator nimani koʻrsatadi?', 'Универсальный индикатор в яблочном соке показывает…'], [['an acidic medium', 'kislotali muhit', 'кислую среду'], ['an alkaline medium', 'ishqoriy muhit', 'щелочную среду'], ['pure water', 'toza suv', 'чистую воду']], 0, ['Because of fruit acids such as malic acid.', 'Meva kislotalari, masalan olma kislotasi tufayli.', 'Из-за фруктовых кислот, например яблочной.']),
    ],
  },
]

export const CHAPTER7_LESSONS: Lesson[] = LESSONS
