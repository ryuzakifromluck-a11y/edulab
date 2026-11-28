/**
 * Grade 7 Chemistry, chapter V "Vodorod" (hydrogen and acids), textbook pages 111–129.
 * Notes: docs/GRADE7_CHEMISTRY_NOTES.md (including equations printed wrongly in the book).
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 */
import type { Equation } from './chemistry.ts'
import { LESSON_TITLES } from './titles.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })
const same = (v: string): Tri => [v, v, v]
const eq = (left: string[], right: string[], answer: number[]): Equation => ({ left, right, answer })
const ask = (question: Tri, answer: number, unit: Tri, why: Tri) => ({ question, answer, unit, why })

const GRAM: Tri = ['g', 'g', 'г']
const MOL: Tri = ['mol', 'mol', 'моль']

export const CHAPTER5_TITLE: Tri = ['Chapter V. Hydrogen', 'V bob. Vodorod', 'Глава V. Водород']

const LESSONS: Lesson[] = [
  {
    id: 'hydrogen',
    no: 1,
    page: 112,
    ...LESSON_TITLES.hydrogen,
    points: [
      ['Hydrogen is the first element: Ar = 1, one proton and one electron, valency I. The simple substance is H2.', 'Vodorod birinchi element: Ar = 1, bitta proton va bitta elektron, valentligi I. Oddiy moddasi H2.', 'Водород — первый элемент: Ar = 1, один протон и один электрон, валентность I. Простое вещество H2.'],
      ['It is the commonest element of the Universe; on Earth it is mostly bound in water, hydrocarbons and living things.', 'Koinotda eng koʻp element; Yerda asosan suv, uglevodorodlar va tirik organizmlar tarkibida.', 'Самый распространённый элемент Вселенной; на Земле в основном в воде, углеводородах и живых организмах.'],
      ['It has three isotopes: protium, deuterium (1 neutron) and tritium (2 neutrons).', 'Uch izotopi bor: protiy, deyteriy (1 neytron) va tritiy (2 neytron).', 'Три изотопа: протий, дейтерий (1 нейтрон) и тритий (2 нейтрона).'],
      ['Cavendish studied it in 1766; Lavoisier showed it is part of water and named it "water maker".', 'Kavendish 1766-yilda oʻrgangan; Lavuazye uning suv tarkibiga kirishini koʻrsatib, "suv hosil qiluvchi" deb atagan.', 'Кавендиш изучил его в 1766 году; Лавуазье показал, что он входит в состав воды, и назвал «рождающим воду».'],
      ['In the laboratory: a metal such as zinc plus dilute acid. In industry: from natural gas or coal with steam, or by electrolysis.', 'Laboratoriyada: rux kabi metall va suyultirilgan kislota. Sanoatda: tabiiy gaz yoki koʻmirdan suv bugʻi bilan, yoki elektroliz bilan.', 'В лаборатории: металл (цинк) и разбавленная кислота. В промышленности: из природного газа или угля с паром либо электролизом.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Ways of getting hydrogen', 'Vodorod olish usullari', 'Способы получения водорода'],
        equations: [eq(['Zn', 'HCl'], ['ZnCl2', 'H2'], [1, 2, 1, 1]), eq(['Fe', 'H2O'], ['Fe3O4', 'H2'], [3, 4, 1, 4]), eq(['CH4', 'H2O'], ['CO', 'H2'], [1, 1, 1, 3]), eq(['CH4'], ['C', 'H2'], [1, 1, 2]), eq(['H2O'], ['H2', 'O2'], [2, 2, 1])],
      },
    ],
    quiz: [
      q(['How many neutrons does tritium have?', 'Tritiyda nechta neytron bor?', 'Сколько нейтронов у трития?'], [same('0'), same('1'), same('2')], 2, ['One proton and two neutrons.', 'Bitta proton va ikkita neytron.', 'Один протон и два нейтрона.']),
      q(['How is hydrogen usually made in the school laboratory?', 'Maktab laboratoriyasida vodorod odatda qanday olinadi?', 'Как обычно получают водород в школьной лаборатории?'], [['Zinc with dilute acid', 'Rux va suyultirilgan kislota', 'Цинк и разбавленная кислота'], ['Heating chalk', 'Boʻrni qizdirib', 'Нагреванием мела'], ['Cooling air', 'Havoni sovitib', 'Охлаждением воздуха']], 0, ['Zn + 2HCl → ZnCl2 + H2.', 'Zn + 2HCl → ZnCl2 + H2.', 'Zn + 2HCl → ZnCl2 + H2.']),
    ],
  },
  {
    id: 'hydrogen-practical',
    no: 2,
    page: 115,
    practical: true,
    ...LESSON_TITLES['hydrogen-practical'],
    points: [
      ['Hydrogen mixed with air explodes. Always test its purity: pure hydrogen burns quietly, a mixture gives a sharp loud sound.', 'Havo aralashgan vodorod portlaydi. Tozaligini albatta tekshiring: toza vodorod ovozsiz yonadi, aralashma baland ovoz beradi.', 'Водород с воздухом взрывается. Всегда проверяйте чистоту: чистый горит тихо, смесь — с резким хлопком.'],
      ['It is much lighter than air, so a collecting tube is held mouth down.', 'U havodan ancha yengil, shuning uchun yigʻiladigan probirka ogʻzi pastga qaratiladi.', 'Он много легче воздуха, поэтому пробирку держат отверстием вниз.'],
      ['It burns but does not support burning: a lit splint goes out inside a tube full of hydrogen.', 'Oʻzi yonadi, lekin yonishni quvvatlamaydi: vodorodli probirka ichida yonayotgan choʻp oʻchadi.', 'Горит сам, но не поддерживает горение: лучинка внутри пробирки с водородом гаснет.'],
      ['Hot copper(II) oxide is reduced by it to red copper, and water drops appear.', 'Qizdirilgan mis(II) oksidi vodorod bilan qizil misga qaytariladi va suv tomchilari paydo boʻladi.', 'Нагретый оксид меди(II) восстанавливается им до красной меди, появляются капли воды.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-hydrogen',
        title: ['Make hydrogen and reduce copper oxide', 'Vodorod oling va mis oksidini qaytaring', 'Получите водород и восстановите оксид меди'],
        steps: [
          ['Put two or three pieces of zinc into the test tube and add dilute hydrochloric acid.', 'Probirkaga 2–3 dona rux solib, suyultirilgan xlorid kislota quying.', 'Положите в пробирку 2–3 кусочка цинка и добавьте разбавленную соляную кислоту.'],
          ['Fit the delivery tube and collect the gas in a tube held mouth down.', 'Gaz oʻtkazgich naychani oʻrnatib, gazni ogʻzi pastga qaratilgan probirkaga yigʻing.', 'Вставьте газоотводную трубку и соберите газ в перевёрнутую пробирку.'],
          ['Test purity at the flame before anything else.', 'Avvalo gazning tozaligini alangada tekshiring.', 'Прежде всего проверьте чистоту газа у пламени.'],
          ['Pass the hydrogen over heated copper(II) oxide and watch the colour change.', 'Vodorodni qizdirilgan mis(II) oksidi ustidan oʻtkazib, rang oʻzgarishini kuzating.', 'Пропустите водород над нагретым оксидом меди(II) и следите за цветом.'],
        ],
      },
      {
        kind: 'sort',
        title: ['Physical or chemical?', 'Fizikmi yoki kimyoviy?', 'Физическое или химическое?'],
        groups: [['Physical', 'Fizik', 'Физическое'], ['Chemical', 'Kimyoviy', 'Химическое']],
        items: [
          { text: ['Bubbles of hydrogen filling a tube', 'Vodorodning probirkani toʻldirishi', 'Водород заполняет пробирку'], group: 0 },
          { text: ['Zinc dissolving in acid', 'Ruxning kislotada erib ketishi', 'Растворение цинка в кислоте'], group: 1 },
          { text: ['Hydrogen burning', 'Vodorodning yonishi', 'Горение водорода'], group: 1 },
          { text: ['A soap bubble of hydrogen rising', 'Vodorodli sovun pufagining koʻtarilishi', 'Подъём мыльного пузыря с водородом'], group: 0 },
          { text: ['Copper oxide turning into copper', 'Mis oksidining misga aylanishi', 'Превращение оксида меди в медь'], group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Pure hydrogen lit at the mouth of a tube…', 'Probirka ogʻzida yoqilgan toza vodorod…', 'Чистый водород у отверстия пробирки…'], [['burns quietly', 'ovozsiz yonadi', 'горит тихо'], ['gives a loud shriek', 'baland ovoz beradi', 'даёт резкий хлопок'], ['does not burn', 'yonmaydi', 'не горит']], 0, ['The loud sound means air is mixed in.', 'Baland ovoz havo aralashganini bildiradi.', 'Резкий звук значит, что примешан воздух.']),
      q(['Why is the collecting tube held mouth down?', 'Yigʻiladigan probirka nega toʻnkarib ushlanadi?', 'Почему пробирку держат отверстием вниз?'], [['Hydrogen is lighter than air', 'Vodorod havodan yengil', 'Водород легче воздуха'], ['Hydrogen is heavy', 'Vodorod ogʻir', 'Водород тяжёлый'], ['To keep it warm', 'Issiq saqlash uchun', 'Чтобы не остывал']], 0, ['It rises and stays at the top.', 'U yuqoriga koʻtarilib qoladi.', 'Он поднимается и остаётся вверху.']),
    ],
  },
  {
    id: 'hydrogen-properties',
    no: 3,
    page: 117,
    ...LESSON_TITLES['hydrogen-properties'],
    points: [
      ['The lightest gas: colourless, odourless, hardly soluble; it boils at −253 °C. Its tiny atoms pass through rubber and even metals.', 'Eng yengil gaz: rangsiz, hidsiz, deyarli erimaydi; −253 °C da qaynaydi. Mayda atomlari rezina va hatto metallardan oʻtadi.', 'Самый лёгкий газ: без цвета и запаха, почти нерастворим; кипит при −253 °C. Мелкие атомы проходят сквозь резину и даже металлы.'],
      ['Two volumes of hydrogen with one of oxygen form "detonating gas".', 'Ikki hajm vodorod va bir hajm kislorod "qaldiroq gaz" hosil qiladi.', 'Два объёма водорода с одним объёмом кислорода — «гремучий газ».'],
      ['It burns to water, joins halogens, sulfur and nitrogen, takes oxygen from metal oxides and gives hydrides with active metals.', 'Yonib suv hosil qiladi, galogenlar, oltingugurt va azot bilan birikadi, metall oksidlaridan kislorodni tortib oladi va faol metallar bilan gidrid hosil qiladi.', 'Сгорает в воду, соединяется с галогенами, серой и азотом, отнимает кислород у оксидов металлов и образует гидриды с активными металлами.'],
      ['Uses: rocket fuel, ammonia, margarine, getting metals such as tungsten, welding.', 'Ishlatilishi: raketa yoqilgʻisi, ammiak, margarin, volfram kabi metallarni olish, payvandlash.', 'Применение: ракетное топливо, аммиак, маргарин, получение металлов (вольфрама), сварка.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Reactions of hydrogen', 'Vodorodning reaksiyalari', 'Реакции водорода'],
        equations: [eq(['H2', 'O2'], ['H2O'], [2, 1, 2]), eq(['H2', 'Cl2'], ['HCl'], [1, 1, 2]), eq(['H2', 'N2'], ['NH3'], [3, 1, 2]), eq(['CuO', 'H2'], ['Cu', 'H2O'], [1, 1, 1, 1]), eq(['Fe2O3', 'H2'], ['Fe', 'H2O'], [1, 3, 2, 3]), eq(['Na', 'H2'], ['NaH'], [2, 1, 2])],
      },
    ],
    quiz: [
      q(['What is "detonating gas"?', '"Qaldiroq gaz" nima?', 'Что такое «гремучий газ»?'], [['H2 and O2 in 2 : 1 by volume', 'H2 va O2 ning 2 : 1 hajmiy aralashmasi', 'Смесь H2 и O2 2 : 1 по объёму'], ['Pure hydrogen', 'Toza vodorod', 'Чистый водород'], ['Hydrogen and nitrogen', 'Vodorod va azot', 'Водород и азот']], 0, ['It explodes when lit.', 'Yoqilganda portlaydi.', 'При поджигании взрывается.']),
      q(['In CuO + H2 → Cu + H2O hydrogen…', 'CuO + H2 → Cu + H2O da vodorod…', 'В CuO + H2 → Cu + H2O водород…'], [['takes the oxygen (reducing agent)', 'kislorodni tortib oladi (qaytaruvchi)', 'отнимает кислород (восстановитель)'], ['gives oxygen', 'kislorod beradi', 'отдаёт кислород'], ['does not change', 'oʻzgarmaydi', 'не меняется']], 0, ['Metals are obtained this way.', 'Metallar shunday olinadi.', 'Так получают металлы.']),
    ],
  },
  {
    id: 'acids',
    no: 4,
    page: 119,
    ...LESSON_TITLES.acids,
    points: [
      ['An acid consists of hydrogen atoms and an acid residue. The number of hydrogen atoms equals the valency of the residue.', 'Kislota vodorod atomlari va kislota qoldigʻidan iborat. Vodorod atomlari soni qoldiq valentligiga teng.', 'Кислота состоит из атомов водорода и кислотного остатка. Число атомов водорода равно валентности остатка.'],
      ['By the number of hydrogen atoms: monobasic (HCl), dibasic (H2SO4), tribasic (H3PO4). Some contain oxygen, some do not.', 'Vodorod soniga koʻra: bir asosli (HCl), ikki asosli (H2SO4), uch asosli (H3PO4). Kislorodli va kislorodsiz boʻladi.', 'По числу атомов водорода: одноосновные (HCl), двухосновные (H2SO4), трёхосновные (H3PO4). Бывают кислородсодержащие и бескислородные.'],
      ['Natural (organic) acids occur in fruit, vegetables and animals: citric, oxalic, formic, acetic.', 'Tabiiy (organik) kislotalar meva, sabzavot va hayvonlarda uchraydi: limon, oksalat, chumoli, sirka.', 'Природные (органические) кислоты есть в плодах, овощах и животных: лимонная, щавелевая, муравьиная, уксусная.'],
      ['Acids burn skin: handle them only with protection, and never taste them in the laboratory.', 'Kislotalar kuydiradi: faqat himoya vositalari bilan ishlang, laboratoriyada hech qachon tatib koʻrmang.', 'Кислоты вызывают ожоги: работайте в защите и никогда не пробуйте их в лаборатории.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['How many hydrogen atoms can be replaced?', 'Necha asosli?', 'Какая основность?'],
        groups: [['Monobasic', 'Bir asosli', 'Одноосновная'], ['Dibasic', 'Ikki asosli', 'Двухосновная'], ['Tribasic', 'Uch asosli', 'Трёхосновная']],
        items: [
          { text: same('HCl'), group: 0 },
          { text: same('H2SO4'), group: 1 },
          { text: same('H3PO4'), group: 2 },
          { text: same('HNO3'), group: 0 },
          { text: same('H2CO3'), group: 1 },
          { text: same('H2S'), group: 1 },
          { text: same('HF'), group: 0 },
        ],
      },
      {
        kind: 'sort',
        title: ['Name the acid', 'Kislotani nomlang', 'Назовите кислоту'],
        groups: [same('HNO3'), same('H2SO4'), same('H2SO3'), same('H2CO3'), same('H3PO4')],
        items: [
          { text: ['Sulfuric acid', 'Sulfat kislota', 'Серная кислота'], group: 1 },
          { text: ['Carbonic acid', 'Karbonat kislota', 'Угольная кислота'], group: 3 },
          { text: ['Nitric acid', 'Nitrat kislota', 'Азотная кислота'], group: 0 },
          { text: ['Phosphoric acid', 'Fosfat kislota', 'Фосфорная кислота'], group: 4 },
          { text: ['Sulfurous acid', 'Sulfit kislota', 'Сернистая кислота'], group: 2 },
        ],
      },
      { kind: 'mass', title: ['Molecular masses of acids', 'Kislotalarning molekulyar massasi', 'Молекулярные массы кислот'], formulas: ['HCl', 'HNO3', 'H2SO4', 'H3PO4', 'H2CO3'] },
    ],
    quiz: [
      q(['Which acid contains no oxygen?', 'Qaysi kislota kislorodsiz?', 'Какая кислота бескислородная?'], [same('H2S'), same('HNO3'), same('H2CO3')], 0, ['Only hydrogen and sulfur.', 'Faqat vodorod va oltingugurt.', 'Только водород и сера.']),
      q(['What is the valency of the residue SO4?', 'SO4 qoldigʻining valentligi?', 'Валентность остатка SO4?'], [same('I'), same('II'), same('III')], 1, ['It holds two hydrogen atoms.', 'U ikkita vodorod biriktirgan.', 'Он удерживает два атома водорода.']),
    ],
  },
  {
    id: 'acids-practical',
    no: 5,
    page: 122,
    practical: true,
    ...LESSON_TITLES['acids-practical'],
    points: [
      ['Hydrogen chloride can be driven out of table salt with sulfuric acid; dissolved in water it is hydrochloric acid.', 'Osh tuzidan sulfat kislota yordamida vodorod xlorid ajratib olinadi; suvda eritilsa xlorid kislota.', 'Хлороводород получают из поваренной соли серной кислотой; в воде он даёт соляную кислоту.'],
      ['Indicators change colour with the medium.', 'Indikatorlar muhitga qarab rangini oʻzgartiradi.', 'Индикаторы меняют цвет в зависимости от среды.'],
      ['Acids react with metal oxides, with alkalis and with carbonates (giving carbon dioxide).', 'Kislotalar metall oksidlari, ishqorlar va karbonatlar bilan reaksiyaga kirishadi (karbonatdan karbonat angidrid ajraladi).', 'Кислоты реагируют с оксидами металлов, щелочами и карбонатами (выделяется углекислый газ).'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-acids',
        title: ['What acids do', 'Kislotalarning xossalari', 'Свойства кислот'],
        steps: [
          ['Compare water and hydrochloric acid with an indicator.', 'Suv va xlorid kislotani indikator bilan solishtiring.', 'Сравните воду и соляную кислоту с помощью индикатора.'],
          ['Add dilute sulfuric acid to a little copper(II) oxide and warm it. Watch the colour.', 'Ozgina mis(II) oksidiga suyultirilgan sulfat kislota quyib isiting. Rangni kuzating.', 'К небольшому количеству оксида меди(II) добавьте разбавленную серную кислоту и нагрейте. Следите за цветом.'],
          ['Put phenolphthalein into sodium hydroxide, then add acid drop by drop until the colour goes.', 'Natriy gidroksidga fenolftalein tomizib, rang yoʻqolguncha kislota tomizing.', 'Добавьте в щёлочь фенолфталеин, затем по каплям кислоту, пока окраска не исчезнет.'],
          ['Add acid to chalk. Which gas comes off?', 'Boʻrga kislota quying. Qaysi gaz ajraladi?', 'Добавьте кислоту к мелу. Какой газ выделяется?'],
        ],
      },
      { kind: 'balance', title: ['Write the equations', 'Tenglamalarni yozing', 'Составьте уравнения'], equations: [eq(['CuO', 'H2SO4'], ['CuSO4', 'H2O'], [1, 1, 1, 1]), eq(['NaOH', 'HCl'], ['NaCl', 'H2O'], [1, 1, 1, 1]), eq(['CaCO3', 'HCl'], ['CaCl2', 'H2O', 'CO2'], [1, 2, 1, 1, 1])] },
    ],
    quiz: [
      q(['Which gas comes off when acid meets chalk?', 'Boʻrga kislota quyilganda qaysi gaz ajraladi?', 'Какой газ выделяется при действии кислоты на мел?'], [same('CO2'), same('H2'), same('O2')], 0, ['Carbonates give carbon dioxide.', 'Karbonatlar karbonat angidrid beradi.', 'Карбонаты дают углекислый газ.']),
      q(['What colour is litmus in acid?', 'Kislotada lakmus qanday rangda?', 'Какого цвета лакмус в кислоте?'], [['Red', 'Qizil', 'Красный'], ['Blue', 'Koʻk', 'Синий'], ['Yellow', 'Sariq', 'Жёлтый']], 0, ['Red in acids, blue in alkalis.', 'Kislotada qizil, ishqorda koʻk.', 'В кислоте красный, в щёлочи синий.']),
    ],
  },
  {
    id: 'acids-and-metals',
    no: 6,
    page: 124,
    practical: true,
    ...LESSON_TITLES['acids-and-metals'],
    points: [
      ['Metals standing before hydrogen in Beketov’s activity series displace it from acids: metal + acid → salt + hydrogen.', 'Beketov faollik qatorida vodoroddan oldin turgan metallar uni kislotalardan siqib chiqaradi: metall + kislota → tuz + vodorod.', 'Металлы, стоящие в ряду Бекетова до водорода, вытесняют его из кислот: металл + кислота → соль + водород.'],
      ['Copper, mercury, silver and gold do not.', 'Mis, simob, kumush va oltin siqib chiqarmaydi.', 'Медь, ртуть, серебро и золото не вытесняют.'],
      ['Nitric acid and concentrated sulfuric acid react differently and give no hydrogen.', 'Nitrat kislota va konsentrlangan sulfat kislota boshqacha taʼsir qiladi, vodorod ajralmaydi.', 'Азотная и концентрированная серная кислоты действуют иначе и водорода не дают.'],
    ],
    activities: [
      { kind: 'metals', title: ['Which metal gives hydrogen?', 'Qaysi metall vodorod chiqaradi?', 'Какой металл выделяет водород?'] },
      {
        kind: 'lab',
        preset: 'g7-metals',
        title: ['Magnesium, zinc and copper with acid', 'Magniy, rux va misga kislota taʼsiri', 'Магний, цинк и медь с кислотой'],
        steps: [
          ['Put magnesium into one test tube, zinc into the second and copper into the third.', 'Bir probirkaga magniy, ikkinchisiga rux, uchinchisiga mis soling.', 'В первую пробирку положите магний, во вторую цинк, в третью медь.'],
          ['Add dilute hydrochloric acid to all three.', 'Uchalasiga suyultirilgan xlorid kislota quying.', 'Во все три налейте разбавленную соляную кислоту.'],
          ['Put them in order by how fast gas comes off.', 'Gaz ajralish tezligiga qarab tartiblang.', 'Расположите по скорости выделения газа.'],
        ],
      },
    ],
    quiz: [
      q(['Which metal does not react with hydrochloric acid?', 'Qaysi metall xlorid kislota bilan reaksiyaga kirishmaydi?', 'Какой металл не реагирует с соляной кислотой?'], [same('Mg'), same('Cu'), same('Zn')], 1, ['Copper stands after hydrogen.', 'Mis vodoroddan keyin turadi.', 'Медь стоит после водорода.']),
      q(['Mg + H2SO4 gives…', 'Mg + H2SO4 natijasi…', 'Mg + H2SO4 даёт…'], [['MgSO4 and H2', 'MgSO4 va H2', 'MgSO4 и H2'], ['MgO and SO2', 'MgO va SO2', 'MgO и SO2'], ['MgS and H2O', 'MgS va H2O', 'MgS и H2O']], 0, ['A salt and hydrogen.', 'Tuz va vodorod.', 'Соль и водород.']),
    ],
  },
  {
    id: 'acid-rain',
    no: 7,
    page: 126,
    ...LESSON_TITLES['acid-rain'],
    points: [
      ['pH shows how acidic or alkaline a solution is: 7 is neutral, below 7 acidic, above 7 alkaline (Sørensen, 1908).', 'pH eritmaning qanchalik kislotali yoki ishqoriy ekanini koʻrsatadi: 7 – neytral, 7 dan past – kislotali, yuqori – ishqoriy (Syorensen, 1908).', 'pH показывает кислотность раствора: 7 — нейтральный, ниже — кислый, выше — щелочной (Сёренсен, 1908).'],
      ['Clean rain has a pH of about 5.6 because carbon dioxide dissolves in it. Acid rain is usually pH 3–5.', 'Toza yomgʻir pH i taxminan 5,6, chunki unda karbonat angidrid erigan. Kislotali yomgʻirniki odatda 3–5.', 'У чистого дождя pH около 5,6 из-за растворённого CO2. У кислотного обычно 3–5.'],
      ['It comes mainly from sulfur and nitrogen oxides released by volcanoes, lightning, industry, power stations and cars.', 'Uni asosan vulqon, chaqmoq, sanoat, elektr stansiyalar va avtomobillardan chiqqan oltingugurt va azot oksidlari keltirib chiqaradi.', 'Его вызывают главным образом оксиды серы и азота от вулканов, молний, промышленности, электростанций и машин.'],
      ['It harms plants and animals, corrodes metals and wears away limestone buildings.', 'Oʻsimlik va hayvonlarga zarar yetkazadi, metallarni yemiradi, ohaktosh binolarni buzadi.', 'Он вредит растениям и животным, разъедает металлы и разрушает постройки из известняка.'],
    ],
    activities: [
      { kind: 'ph', title: ['pH scale and indicators', 'pH shkalasi va indikatorlar', 'Шкала pH и индикаторы'] },
      { kind: 'balance', title: ['How the acids form in the sky', 'Kislotalar havoda qanday hosil boʻladi', 'Как кислоты образуются в воздухе'], equations: [eq(['CO2', 'H2O'], ['H2CO3'], [1, 1, 1]), eq(['SO3', 'H2O'], ['H2SO4'], [1, 1, 1]), eq(['NO2', 'H2O', 'O2'], ['HNO3'], [4, 2, 1, 4])] },
    ],
    quiz: [
      q(['Which oxides cause acid rain?', 'Qaysi oksidlar kislotali yomgʻir keltirib chiqaradi?', 'Какие оксиды вызывают кислотные дожди?'], [['SO2 and NO2', 'SO2 va NO2', 'SO2 и NO2'], ['CaO and Na2O', 'CaO va Na2O', 'CaO и Na2O'], ['SiO2 and Al2O3', 'SiO2 va Al2O3', 'SiO2 и Al2O3']], 0, ['They give sulfuric and nitric acids.', 'Ular sulfat va nitrat kislota hosil qiladi.', 'Из них образуются серная и азотная кислоты.']),
      q(['A solution has pH 3. It is…', 'Eritma pH i 3. U…', 'pH раствора 3. Он…'], [['acidic', 'kislotali', 'кислый'], ['neutral', 'neytral', 'нейтральный'], ['alkaline', 'ishqoriy', 'щелочной']], 0, ['Below 7 is acidic.', '7 dan past – kislotali.', 'Ниже 7 — кислый.']),
    ],
  },
]

/** Topic 8: exercises and problems on the chapter. */
const REVIEW: Lesson = {
  id: 'chapter-5-review',
  no: 8,
  page: 129,
  ...LESSON_TITLES['chapter-5-review'],
  points: [],
  activities: [
    {
      kind: 'problems',
      title: ['Problems', 'Masalalar', 'Задачи'],
      items: [
        ask(['What mass of zinc dissolved in acid gives enough hydrogen to reduce 16 g of CuO?', '16 g CuO ni qaytarishga yetadigan vodorod olish uchun necha g rux kerak?', 'Сколько граммов цинка нужно растворить в кислоте, чтобы водорода хватило на восстановление 16 г CuO?'], 13, GRAM, ['0.2 mol CuO → 0.2 mol H2 → 0.2 mol Zn = 13 g', '0,2 mol CuO → 0,2 mol H2 → 0,2 mol Zn = 13 g', '0,2 моль CuO → 0,2 моль H2 → 0,2 моль Zn = 13 г']),
        ask(['How many moles of H2 does 0.5 mol of calcium hydride give with water (CaH2 + 2H2O → Ca(OH)2 + 2H2)?', '0,5 mol kalsiy gidriddan suv bilan necha mol H2 olinadi (CaH2 + 2H2O → Ca(OH)2 + 2H2)?', 'Сколько молей H2 даст 0,5 моль гидрида кальция с водой (CaH2 + 2H2O → Ca(OH)2 + 2H2)?'], 1, MOL, ['Twice as much: 1 mol.', 'Ikki baravar: 1 mol.', 'Вдвое больше: 1 моль.']),
        ask(['What volume of H2 (n.s., 22.4 L/mol) can 390 g of zinc give?', '390 g ruxdan necha litr H2 olish mumkin (n.sh., 22,4 L/mol)?', 'Какой объём H2 (н. у., 22,4 л/моль) дадут 390 г цинка?'], 134.4, ['L', 'L', 'л'], ['6 mol · 22.4 = 134.4 L', '6 mol · 22,4 = 134,4 L', '6 моль · 22,4 = 134,4 л']),
        ask(['What mass of P2O5 is needed for 392 g of H3PO4 (P2O5 + 3H2O → 2H3PO4)?', '392 g H3PO4 olish uchun necha g P2O5 kerak (P2O5 + 3H2O → 2H3PO4)?', 'Сколько граммов P2O5 нужно для 392 г H3PO4 (P2O5 + 3H2O → 2H3PO4)?'], 284, GRAM, ['4 mol H3PO4 → 2 mol P2O5 = 284 g', '4 mol H3PO4 → 2 mol P2O5 = 284 g', '4 моль H3PO4 → 2 моль P2O5 = 284 г']),
        ask(['How many times is hydrogen lighter than air (29 g/mol)?', 'Vodorod havodan (29 g/mol) necha marta yengil?', 'Во сколько раз водород легче воздуха (29 г/моль)?'], 14.5, ['×', 'marta', 'раз'], ['29 : 2 = 14.5', '29 : 2 = 14,5', '29 : 2 = 14,5']),
      ],
    },
  ],
  quiz: LESSONS.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER5_LESSONS: Lesson[] = [...LESSONS, REVIEW]
