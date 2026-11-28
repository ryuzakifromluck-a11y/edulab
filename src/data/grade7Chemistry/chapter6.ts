/**
 * Grade 7 Chemistry, chapter VI "Suv" (water), textbook pages 130–149.
 * Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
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
const KG: Tri = ['kg', 'kg', 'кг']
const MOL: Tri = ['mol', 'mol', 'моль']
const PERCENT: Tri = ['%', '%', '%']

export const CHAPTER6_TITLE: Tri = ['Chapter VI. Water', 'VI bob. Suv', 'Глава VI. Вода']

const LESSONS: Lesson[] = [
  {
    id: 'water-composition',
    no: 1,
    page: 131,
    ...LESSON_TITLES['water-composition'],
    points: [
      ['Water is a compound of hydrogen and oxygen, H2O; Mr = 18, M = 18 g/mol.', 'Suv vodorod va kisloroddan iborat birikma, H2O; Mr = 18, M = 18 g/mol.', 'Вода — соединение водорода и кислорода, H2O; Mr = 18, M = 18 г/моль.'],
      ['By mass it is 11.1 % hydrogen and 88.9 % oxygen.', 'Massa boʻyicha 11,1 % vodorod va 88,9 % kisloroddan iborat.', 'По массе 11,1 % водорода и 88,9 % кислорода.'],
      ['Cavendish and Lavoisier showed at the end of the 18th century that water is not an element.', 'XVIII asr oxirida Kavendish va Lavuazye suv element emasligini isbotlagan.', 'В конце XVIII века Кавендиш и Лавуазье доказали, что вода — не элемент.'],
      ['Electric current splits it into two volumes of hydrogen and one of oxygen: this is analysis. Making water from them is synthesis.', 'Elektr toki uni ikki hajm vodorod va bir hajm kislorodga ajratadi: bu analiz. Ulardan suv olish – sintez.', 'Электрический ток разлагает её на два объёма водорода и один кислорода — это анализ. Получение воды из них — синтез.'],
    ],
    activities: [
      { kind: 'mass', title: ['What water is made of, by mass', 'Suvning massa tarkibi', 'Массовый состав воды'], formulas: ['H2O'] },
      {
        kind: 'lab',
        preset: 'g7-electrolysis',
        title: ['Splitting water by electric current', 'Suvni elektr toki bilan parchalash', 'Разложение воды электрическим током'],
        steps: [
          ['Fill the Hofmann apparatus with water to which a little dilute sulfuric acid has been added, so that it conducts.', 'Gofman asbobiga tok oʻtkazishi uchun ozgina suyultirilgan sulfat kislota qoʻshilgan suv quying.', 'Заполните прибор Гофмана водой с небольшой добавкой разбавленной серной кислоты, чтобы она проводила ток.'],
          ['Switch the current on and watch the gas collect in both tubes.', 'Tokni ulang va ikkala naychada gaz toʻplanishini kuzating.', 'Включите ток и наблюдайте, как газ собирается в обеих трубках.'],
          ['Compare the two volumes. Which tube holds hydrogen?', 'Ikki hajmni solishtiring. Qaysi naychada vodorod?', 'Сравните объёмы. В какой трубке водород?'],
        ],
      },
      { kind: 'link', title: ['More on electrolysis', 'Elektroliz haqida batafsil', 'Подробнее об электролизе'], to: '/chemistry/electrolysis-water' },
    ],
    quiz: [
      q(['What volumes of H2 and O2 does electrolysis of water give?', 'Suv elektrolizida H2 va O2 qanday hajm nisbatida ajraladi?', 'В каком объёмном отношении выделяются H2 и O2?'], [same('1 : 1'), same('2 : 1'), same('1 : 8')], 1, ['Two of hydrogen to one of oxygen; 1 : 8 is the mass ratio.', 'Ikki hajm vodorod, bir hajm kislorod; 1 : 8 – massa nisbati.', 'Два объёма водорода на один кислорода; 1 : 8 — отношение масс.']),
      q(['Splitting a compound into simpler substances is called…', 'Murakkab moddani parchalash nima deyiladi?', 'Разложение сложного вещества называется…'], [['analysis', 'analiz', 'анализом'], ['synthesis', 'sintez', 'синтезом'], ['neutralisation', 'neytrallanish', 'нейтрализацией']], 0, ['Synthesis is the opposite.', 'Sintez – teskari jarayon.', 'Синтез — обратный процесс.']),
    ],
  },
  {
    id: 'water-states',
    no: 2,
    page: 133,
    ...LESSON_TITLES['water-states'],
    points: [
      ['Water occurs as ice, liquid and vapour. Clouds are not vapour but tiny drops (or ice crystals) formed from it.', 'Suv muz, suyuqlik va bugʻ holatida uchraydi. Bulut bugʻ emas, undan hosil boʻlgan mayda tomchilar (yoki muz kristallari).', 'Вода бывает льдом, жидкостью и паром. Облако — не пар, а капельки (или кристаллы льда) из него.'],
      ['Melting and freezing, evaporation and condensation, sublimation (ice straight to vapour) and deposition (vapour straight to ice, as in hoarfrost).', 'Erish va qotish, bugʻlanish va kondensatsiya, sublimatsiya (muzdan toʻgʻridan toʻgʻri bugʻ) va desublimatsiya (bugʻdan toʻgʻri muz, masalan qirov).', 'Плавление и замерзание, испарение и конденсация, возгонка (лёд сразу в пар) и десублимация (пар сразу в лёд, как иней).'],
      ['High in the mountains, where pressure is lower, water boils below 100 °C. Ice takes up more room than the water it came from.', 'Baland togʻlarda bosim past boʻlgani uchun suv 100 °C dan pastda qaynaydi. Muz oʻzi hosil boʻlgan suvdan koʻproq joy egallaydi.', 'Высоко в горах давление ниже и вода кипит ниже 100 °C. Лёд занимает больше места, чем вода, из которой получился.'],
    ],
    activities: [
      { kind: 'cycle', title: ['The water cycle', 'Suvning tabiatda aylanishi', 'Круговорот воды'] },
      {
        kind: 'sort',
        title: ['Which change is it?', 'Qaysi oʻtish?', 'Какой это переход?'],
        groups: [['Melting', 'Erish', 'Плавление'], ['Evaporation', 'Bugʻlanish', 'Испарение'], ['Condensation', 'Kondensatsiya', 'Конденсация'], ['Freezing', 'Qotish', 'Замерзание']],
        items: [
          { text: ['A puddle drying up', 'Koʻlmakning qurishi', 'Высыхание лужи'], group: 1 },
          { text: ['Dew on grass', 'Oʻtdagi shudring', 'Роса на траве'], group: 2 },
          { text: ['Snow turning to water', 'Qorning suvga aylanishi', 'Снег превращается в воду'], group: 0 },
          { text: ['A pond icing over', 'Hovuzning muzlashi', 'Пруд покрывается льдом'], group: 3 },
          { text: ['Mist on a cold window', 'Sovuq oynadagi namlik', 'Запотевшее холодное стекло'], group: 2 },
        ],
      },
    ],
    quiz: [
      q(['Hoarfrost forms by…', 'Qirov qanday hosil boʻladi?', 'Иней образуется путём…'], [['deposition', 'desublimatsiya', 'десублимации'], ['melting', 'erish', 'плавления'], ['evaporation', 'bugʻlanish', 'испарения']], 0, ['Vapour turns straight into ice.', 'Bugʻ toʻgʻridan toʻgʻri muzga aylanadi.', 'Пар сразу превращается в лёд.']),
      q(['What drives the water cycle?', 'Suv aylanishining energiya manbai nima?', 'Что движет круговоротом воды?'], [['The Sun', 'Quyosh', 'Солнце'], ['The Moon', 'Oy', 'Луна'], ['The wind alone', 'Faqat shamol', 'Только ветер']], 0, ['Its heat evaporates the water.', 'Uning issiqligi suvni bugʻlatadi.', 'Его тепло испаряет воду.']),
    ],
  },
  {
    id: 'water-physical',
    no: 3,
    page: 135,
    ...LESSON_TITLES['water-physical'],
    points: [
      ['Pure water is clear, colourless, odourless and tasteless, with no shape of its own.', 'Toza suv shaffof, rangsiz, hidsiz va taʼmsiz, oʻz shakliga ega emas.', 'Чистая вода прозрачна, без цвета, запаха и вкуса, не имеет своей формы.'],
      ['It is an excellent solvent, so natural water always carries dissolved substances; some substances barely dissolve in it.', 'U ajoyib erituvchi, shuning uchun tabiiy suvda doim erigan moddalar bor; baʼzi moddalar deyarli erimaydi.', 'Отличный растворитель, поэтому в природной воде всегда есть растворённые вещества; некоторые вещества почти не растворяются.'],
      ['Most solids dissolve better when warmer; gases dissolve better when colder and under more pressure.', 'Koʻpchilik qattiq moddalar issiqda yaxshiroq, gazlar esa sovuqda va yuqori bosimda yaxshiroq eriydi.', 'Твёрдые вещества обычно лучше растворяются в тепле, а газы — на холоде и под давлением.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Does it dissolve in water?', 'Suvda eriydimi?', 'Растворяется ли в воде?'],
        groups: [['Dissolves', 'Eriydi', 'Растворяется'], ['Hardly dissolves', 'Deyarli erimaydi', 'Почти не растворяется']],
        items: [
          { text: ['Table salt', 'Osh tuzi', 'Поваренная соль'], group: 0 },
          { text: ['Sand', 'Qum', 'Песок'], group: 1 },
          { text: ['Sugar', 'Shakar', 'Сахар'], group: 0 },
          { text: ['Chalk', 'Boʻr', 'Мел'], group: 1 },
          { text: ['Baking soda', 'Osh sodasi', 'Пищевая сода'], group: 0 },
          { text: ['Vegetable oil', 'Oʻsimlik yogʻi', 'Растительное масло'], group: 1 },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-dissolving',
        title: ['Water as a solvent', 'Suv – erituvchi', 'Вода — растворитель'],
        steps: [
          ['Pour water into three beakers.', 'Uchta stakanga suv quying.', 'Налейте воду в три стакана.'],
          ['Put sugar into the first, salt into the second and sand into the third, and stir each.', 'Birinchisiga shakar, ikkinchisiga tuz, uchinchisiga qum solib aralashtiring.', 'В первый положите сахар, во второй соль, в третий песок и перемешайте.'],
          ['Which of the three can no longer be seen? Which settles at the bottom?', 'Qaysi biri koʻrinmay qoldi? Qaysi biri tubga choʻkdi?', 'Что перестало быть видно? Что осело на дно?'],
        ],
      },
      { kind: 'link', title: ['How much can dissolve?', 'Qancha modda erishi mumkin?', 'Сколько может раствориться?'], to: '/chemistry/solubility' },
    ],
    quiz: [
      q(['Where does more oxygen dissolve?', 'Kislorod qaysi suvda koʻproq eriydi?', 'Где растворяется больше кислорода?'], [['In cold water', 'Sovuq suvda', 'В холодной воде'], ['In hot water', 'Issiq suvda', 'В горячей воде'], ['The same in both', 'Bir xil', 'Одинаково']], 0, ['Gases dissolve better in the cold.', 'Gazlar sovuqda yaxshiroq eriydi.', 'Газы лучше растворяются на холоде.']),
    ],
  },
  {
    id: 'water-chemical',
    no: 4,
    page: 138,
    ...LESSON_TITLES['water-chemical'],
    points: [
      ['Active metals react with water giving an alkali and hydrogen; magnesium needs hot water, red-hot iron gives Fe3O4.', 'Faol metallar suv bilan ishqor va vodorod beradi; magniyga issiq suv kerak, choʻgʻlangan temir Fe3O4 hosil qiladi.', 'Активные металлы дают с водой щёлочь и водород; магнию нужна горячая вода, раскалённое железо даёт Fe3O4.'],
      ['Oxides of active metals give bases (hydroxides); most non-metal oxides give acids. Copper, zinc and iron oxides do not react.', 'Faol metall oksidlari asos (gidroksid), koʻpchilik metallmas oksidlari kislota hosil qiladi. Mis, rux va temir oksidlari reaksiyaga kirishmaydi.', 'Оксиды активных металлов дают основания, большинство оксидов неметаллов — кислоты. Оксиды меди, цинка и железа не реагируют.'],
      ['Some substances take water into their crystals: white copper sulfate becomes blue CuSO4 · 5H2O.', 'Baʼzi moddalar suvni kristalliga biriktiradi: oq mis sulfat koʻk CuSO4 · 5H2O ga aylanadi.', 'Некоторые вещества включают воду в кристаллы: белый сульфат меди становится синим CuSO4 · 5H2O.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Reactions of water', 'Suvning reaksiyalari', 'Реакции воды'],
        equations: [eq(['Na', 'H2O'], ['NaOH', 'H2'], [2, 2, 2, 1]), eq(['Mg', 'H2O'], ['Mg(OH)2', 'H2'], [1, 2, 1, 1]), eq(['Fe', 'H2O'], ['Fe3O4', 'H2'], [3, 4, 1, 4]), eq(['CH4', 'H2O'], ['H2', 'CO2'], [1, 2, 4, 1]), eq(['Na2O', 'H2O'], ['NaOH'], [1, 1, 2])],
      },
      {
        kind: 'sort',
        title: ['What forms with water?', 'Suv bilan nima hosil boʻladi?', 'Что образуется с водой?'],
        groups: [['A base', 'Asos', 'Основание'], ['An acid', 'Kislota', 'Кислота'], ['No reaction', 'Reaksiya bormaydi', 'Не реагирует']],
        items: [
          { text: same('CaO'), group: 0 },
          { text: same('SO3'), group: 1 },
          { text: same('CuO'), group: 2 },
          { text: same('K2O'), group: 0 },
          { text: same('CO2'), group: 1 },
          { text: same('ZnO'), group: 2 },
          { text: same('N2O5'), group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Sodium with water gives…', 'Natriy suv bilan nima beradi?', 'Натрий с водой даёт…'], [['NaOH and H2', 'NaOH va H2', 'NaOH и H2'], ['Na2O and H2', 'Na2O va H2', 'Na2O и H2'], ['NaH and O2', 'NaH va O2', 'NaH и O2']], 0, ['An alkali and hydrogen.', 'Ishqor va vodorod.', 'Щёлочь и водород.']),
    ],
  },
  {
    id: 'water-oxides',
    no: 5,
    page: 140,
    practical: true,
    ...LESSON_TITLES['water-oxides'],
    points: [
      ['Calcium oxide (quicklime) with water gives slaked lime and much heat: CaO + H2O → Ca(OH)2.', 'Kalsiy oksidi (soʻndirilmagan ohak) suv bilan soʻndirilgan ohak va koʻp issiqlik beradi: CaO + H2O → Ca(OH)2.', 'Оксид кальция (негашёная известь) с водой даёт гашёную известь и много тепла: CaO + H2O → Ca(OH)2.'],
      ['Indicators tell whether an acid or a base has formed. Litmus: red in acid, blue in base. Phenolphthalein: pink in base. Methyl orange: red in acid, yellow in base.', 'Indikatorlar kislota yoki asos hosil boʻlganini koʻrsatadi. Lakmus: kislotada qizil, asosda koʻk. Fenolftalein: asosda pushti. Metiloranj: kislotada qizil, asosda sariq.', 'Индикаторы показывают, образовалась кислота или основание. Лакмус: красный в кислоте, синий в основании. Фенолфталеин: малиновый в основании. Метилоранж: красный в кислоте, жёлтый в основании.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-water-oxides',
        title: ['A metal oxide and a non-metal oxide', 'Metall oksidi va metallmas oksidi', 'Оксид металла и оксид неметалла'],
        steps: [
          ['Put a little calcium oxide into a test tube and add water slowly.', 'Probirkaga ozgina kalsiy oksidi solib, asta suv quying.', 'Насыпьте в пробирку немного оксида кальция и медленно добавьте воду.'],
          ['Put a little phosphorus(V) oxide into another tube and add water.', 'Boshqa probirkaga ozgina fosfor(V) oksidi solib, suv quying.', 'В другую пробирку насыпьте немного оксида фосфора(V) и добавьте воду.'],
          ['Keep a third tube with plain water. Add indicator to all three and compare.', 'Uchinchisida toza suv qoldiring. Uchalasiga indikator qoʻshib solishtiring.', 'В третьей оставьте чистую воду. Добавьте во все три индикатор и сравните.'],
        ],
      },
      { kind: 'ph', title: ['Indicator colours', 'Indikator ranglari', 'Цвета индикаторов'] },
    ],
    quiz: [
      q(['What colour is phenolphthalein in limewater?', 'Ohakli suvda fenolftalein qanday rangda?', 'Какого цвета фенолфталеин в известковой воде?'], [['Pink', 'Pushti', 'Малиновый'], ['Colourless', 'Rangsiz', 'Бесцветный'], ['Yellow', 'Sariq', 'Жёлтый']], 0, ['Limewater is a base.', 'Ohakli suv – asos.', 'Известковая вода — основание.']),
    ],
  },
  {
    id: 'neutralisation',
    no: 6,
    page: 142,
    ...LESSON_TITLES.neutralisation,
    points: [
      ['Neutralisation: an acid and a base give a salt and water.', 'Neytrallanish: kislota va asos tuz hamda suv hosil qiladi.', 'Нейтрализация: кислота и основание дают соль и воду.'],
      ['It is an exchange reaction: two compounds swap their parts.', 'Bu almashinish reaksiyasi: ikki murakkab modda tarkibiy qismlarini almashadi.', 'Это реакция обмена: два сложных вещества меняются частями.'],
      ['Used in medicine against excess stomach acid, and as first aid after washing a burn well with water.', 'Tibbiyotda meʼda kislotasi koʻpayganda, kuyishda esa joyni suv bilan yaxshilab yuvgandan keyin birinchi yordam sifatida qoʻllanadi.', 'Применяют в медицине при повышенной кислотности и как первую помощь после тщательного промывания ожога водой.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Acid + base → salt + water', 'Kislota + asos → tuz + suv', 'Кислота + основание → соль + вода'],
        equations: [eq(['H2SO4', 'KOH'], ['K2SO4', 'H2O'], [1, 2, 1, 2]), eq(['NaOH', 'H2SO3'], ['Na2SO3', 'H2O'], [2, 1, 1, 2]), eq(['Al(OH)3', 'HNO3'], ['Al(NO3)3', 'H2O'], [1, 3, 1, 3]), eq(['Ba(OH)2', 'H2SO4'], ['BaSO4', 'H2O'], [1, 1, 1, 2]), eq(['Cr(OH)3', 'HCl'], ['CrCl3', 'H2O'], [1, 3, 1, 3])],
      },
      {
        kind: 'lab',
        preset: 'g7-neutralisation',
        title: ['Neutralise an alkali', 'Ishqorni neytrallang', 'Нейтрализуйте щёлочь'],
        steps: [
          ['Pour a little sodium hydroxide solution into the flask and add phenolphthalein.', 'Kolbaga ozgina natriy gidroksid eritmasi quyib, fenolftalein tomizing.', 'Налейте в колбу немного раствора гидроксида натрия и добавьте фенолфталеин.'],
          ['Add hydrochloric acid a little at a time, watching the colour.', 'Xlorid kislotani oz-ozdan quyib, rangni kuzating.', 'Понемногу добавляйте соляную кислоту, следя за цветом.'],
          ['Stop as soon as the pink colour disappears. What is in the flask now?', 'Pushti rang yoʻqolishi bilan toʻxtang. Endi kolbada nima bor?', 'Остановитесь, как только исчезнет окраска. Что теперь в колбе?'],
        ],
      },
      { kind: 'link', title: ['Measure it precisely: titration', 'Aniq oʻlchash: titrlash', 'Точное измерение: титрование'], to: '/chemistry/titration' },
    ],
    quiz: [
      q(['What forms in neutralisation?', 'Neytrallanishda nima hosil boʻladi?', 'Что образуется при нейтрализации?'], [['A salt and water', 'Tuz va suv', 'Соль и вода'], ['A gas only', 'Faqat gaz', 'Только газ'], ['Two oxides', 'Ikki oksid', 'Два оксида']], 0, ['HCl + NaOH → NaCl + H2O.', 'HCl + NaOH → NaCl + H2O.', 'HCl + NaOH → NaCl + H2O.']),
    ],
  },
  {
    id: 'water-purification',
    no: 7,
    page: 144,
    ...LESSON_TITLES['water-purification'],
    points: [
      ['Water is polluted by farming (fertilisers and pesticides), sewage, industry, rubbish, dirty air and warm water from power stations.', 'Suvni qishloq xoʻjaligi (oʻgʻit va pestitsidlar), oqava suvlar, sanoat, chiqindilar, iflos havo va elektr stansiyalarining iliq suvi ifloslantiradi.', 'Воду загрязняют сельское хозяйство (удобрения и пестициды), стоки, промышленность, мусор, грязный воздух и тёплая вода электростанций.'],
      ['Dirty water spreads disease and kills life in lakes and rivers.', 'Iflos suv kasallik tarqatadi, koʻl va daryolardagi hayotni nobud qiladi.', 'Грязная вода разносит болезни и губит жизнь в водоёмах.'],
      ['Town water is cleaned by coagulation, filtering through sand and disinfection (chlorination or ozone).', 'Shahar suvi koagulyatsiya, qum orqali filtrlash va zararsizlantirish (xlorlash yoki ozonlash) bilan tozalanadi.', 'Городскую воду очищают коагуляцией, фильтрованием через песок и обеззараживанием (хлором или озоном).'],
    ],
    activities: [
      {
        kind: 'order',
        title: ['From river to tap', 'Daryodan jumrakkacha', 'От реки до крана'],
        items: [
          { text: ['Take water from the river', 'Daryodan suv olish', 'Забор воды из реки'], note: ['screens hold back large rubbish', 'panjaralar yirik chiqindini tutadi', 'решётки задерживают крупный мусор'] },
          { text: ['Coagulation', 'Koagulyatsiya', 'Коагуляция'], note: ['fine mud sticks into flakes', 'mayda loyqa parchalarga birikadi', 'мелкая муть слипается в хлопья'] },
          { text: ['Settling', 'Tindirish', 'Отстаивание'], note: ['flakes sink', 'parchalar choʻkadi', 'хлопья оседают'] },
          { text: ['Sand filter', 'Qum filtri', 'Песчаный фильтр'], note: ['removes what is left', 'qolganini ushlaydi', 'задерживает остатки'] },
          { text: ['Disinfection', 'Zararsizlantirish', 'Обеззараживание'], note: ['chlorine or ozone kills microbes', 'xlor yoki ozon mikroblarni oʻldiradi', 'хлор или озон убивают микробы'] },
          { text: ['To homes', 'Aholiga tarqatish', 'Подача в дома'], note: ['through pipes', 'quvurlar orqali', 'по трубам'] },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-purify',
        title: ['Filter muddy water', 'Loyqa suvni filtrlang', 'Отфильтруйте мутную воду'],
        steps: [
          ['Mix a little soil into water in the beaker.', 'Stakandagi suvga ozgina tuproq aralashtiring.', 'Размешайте в стакане воды немного земли.'],
          ['Click the filter paper to fold it and put it into the funnel. Set the funnel on the ring above the other beaker.', 'Filtr qogʻozini buklash uchun ustiga bosing va voronkaga soling. Voronkani ikkinchi stakan ustidagi halqaga oʻrnating.', 'Нажмите на фильтр, чтобы сложить его, и вложите в воронку. Поставьте воронку на кольцо над вторым стаканом.'],
          ['Pour the muddy water through. Is the filtrate safe to drink? Why not?', 'Loyqa suvni oʻtkazing. Filtratni ichsa boʻladimi? Nega yoʻq?', 'Пропустите мутную воду. Можно ли пить фильтрат? Почему нет?'],
        ],
      },
    ],
    quiz: [
      q(['Why is filtering not enough for drinking water?', 'Ichimlik suvi uchun filtrlash nega yetarli emas?', 'Почему одного фильтрования мало для питьевой воды?'], [['Microbes and dissolved substances pass through', 'Mikroblar va erigan moddalar oʻtib ketadi', 'Микробы и растворённые вещества проходят'], ['Filters add mud', 'Filtr loy qoʻshadi', 'Фильтр добавляет грязь'], ['Water cannot be filtered', 'Suvni filtrlab boʻlmaydi', 'Воду нельзя фильтровать']], 0, ['Disinfection is still needed.', 'Zararsizlantirish kerak.', 'Нужно обеззараживание.']),
    ],
  },
  {
    id: 'water-problems',
    no: 8,
    page: 147,
    ...LESSON_TITLES['water-problems'],
    points: [
      ['Relative humidity compares the vapour in the air with the most it could hold at that temperature.', 'Nisbiy namlik havodagi bugʻ miqdorini shu haroratdagi eng koʻp miqdor bilan solishtiradi.', 'Относительная влажность сравнивает пар в воздухе с наибольшим возможным при этой температуре.'],
      ['In equations, work through moles: mass → moles → ratio from the coefficients → mass.', 'Tenglama boʻyicha masalada mol orqali hisoblang: massa → mol → koeffitsiyentlar nisbati → massa.', 'В задачах по уравнению идите через моли: масса → моли → отношение коэффициентов → масса.'],
    ],
    activities: [
      {
        kind: 'problems',
        title: ['Solve', 'Yeching', 'Решите'],
        items: [
          ask(['What mass of hydrogen is in 4.5 g of water?', '4,5 g suvda necha g vodorod bor?', 'Сколько граммов водорода в 4,5 г воды?'], 0.5, GRAM, ['4.5 · 2 : 18 = 0.5 g', '4,5 · 2 : 18 = 0,5 g', '4,5 · 2 : 18 = 0,5 г']),
          ask(['What mass of hydrogen makes 9 kg of water?', '9 kg suv hosil qilish uchun necha kg vodorod kerak?', 'Сколько килограммов водорода нужно для 9 кг воды?'], 1, KG, ['500 mol H2 = 1 kg', '500 mol H2 = 1 kg', '500 моль H2 = 1 кг']),
          ask(['Air at 30 °C can hold 30 g of vapour in a given volume and holds 17 g. Relative humidity?', '30 °C da havo maʼlum hajmda 30 g bugʻ tuta oladi, hozir 17 g bor. Nisbiy namlik?', 'При 30 °C воздух может содержать 30 г пара, а содержит 17 г. Относительная влажность?'], 56.7, PERCENT, ['17 : 30 = 56.7 %', '17 : 30 = 56,7 %', '17 : 30 = 56,7 %']),
          ask(['What mass of Ca(OH)2 forms from 28 g of CaO and water?', '28 g CaO suv bilan necha g Ca(OH)2 beradi?', 'Сколько граммов Ca(OH)2 получится из 28 г CaO и воды?'], 37, GRAM, ['0.5 mol · 74 = 37 g', '0,5 mol · 74 = 37 g', '0,5 моль · 74 = 37 г']),
          ask(['Mass fraction of water in CuSO4 · 5H2O, per cent', 'CuSO4 · 5H2O dagi suvning massa ulushi, foizda', 'Массовая доля воды в CuSO4 · 5H2O, в процентах'], 36, PERCENT, ['90 : 250 = 36 %', '90 : 250 = 36 %', '90 : 250 = 36 %']),
        ],
      },
    ],
    quiz: [
      q(['1 mol of water has a mass of…', '1 mol suvning massasi…', 'Масса 1 моль воды…'], [same('1 g'), same('18 g'), same('36 g')], 1, ['M(H2O) = 18 g/mol.', 'M(H2O) = 18 g/mol.', 'M(H2O) = 18 г/моль.']),
    ],
  },
]

/** Topic 9: more problems on the chapter. */
const REVIEW: Lesson = {
  id: 'chapter-6-review',
  no: 9,
  page: 149,
  ...LESSON_TITLES['chapter-6-review'],
  points: [],
  activities: [
    {
      kind: 'problems',
      title: ['Problems', 'Masalalar', 'Задачи'],
      items: [
        ask(['64 g of sulfur is all turned into SO3. What mass of water changes that SO3 into sulfuric acid?', '64 g oltingugurtdan olingan SO3 ni sulfat kislotaga aylantirish uchun necha g suv kerak?', 'Сколько граммов воды нужно, чтобы превратить в кислоту SO3, полученный из 64 г серы?'], 36, GRAM, ['2 mol SO3 needs 2 mol H2O = 36 g', '2 mol SO3 ga 2 mol H2O = 36 g', '2 моль SO3 требуют 2 моль H2O = 36 г']),
        ask(['How many moles of H2 does 3.9 g of potassium give with water?', '3,9 g kaliy suv bilan necha mol H2 beradi?', 'Сколько молей H2 даёт 3,9 г калия с водой?'], 0.05, MOL, ['0.1 mol K → 0.05 mol H2', '0,1 mol K → 0,05 mol H2', '0,1 моль K → 0,05 моль H2']),
        ask(['What mass of CaO is needed for 14.8 kg of Ca(OH)2?', '14,8 kg Ca(OH)2 olish uchun necha kg CaO kerak?', 'Сколько килограммов CaO нужно для 14,8 кг Ca(OH)2?'], 11.2, KG, ['200 mol · 56 = 11.2 kg', '200 mol · 56 = 11,2 kg', '200 моль · 56 = 11,2 кг']),
        ask(['What mass of CuO forms when 49 g of Cu(OH)2 decomposes?', '49 g Cu(OH)2 parchalanganda necha g CuO hosil boʻladi?', 'Сколько граммов CuO получится при разложении 49 г Cu(OH)2?'], 40, GRAM, ['0.5 mol · 80 = 40 g', '0,5 mol · 80 = 40 g', '0,5 моль · 80 = 40 г']),
      ],
    },
    {
      kind: 'balance',
      title: ['Finish the chains', 'Zanjirlarni davom ettiring', 'Продолжите цепочки'],
      equations: [eq(['Li', 'O2'], ['Li2O'], [4, 1, 2]), eq(['Li2O', 'H2O'], ['LiOH'], [1, 1, 2]), eq(['K', 'O2'], ['K2O'], [4, 1, 2]), eq(['K2O', 'HCl'], ['KCl', 'H2O'], [1, 2, 2, 1])],
    },
  ],
  quiz: LESSONS.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER6_LESSONS: Lesson[] = [...LESSONS, REVIEW]
