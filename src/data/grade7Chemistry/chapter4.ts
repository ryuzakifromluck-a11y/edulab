/**
 * Grade 7 Chemistry, chapter IV "Havo. Yonish reaksiyasi" (air and combustion), textbook pages 84–110.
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
const NO_UNIT: Tri = ['(no unit)', '(birliksiz)', '(без единиц)']

export const CHAPTER4_TITLE: Tri = ['Chapter IV. Air and combustion', 'IV bob. Havo. Yonish', 'Глава IV. Воздух. Горение']

const LESSONS: Lesson[] = [
  {
    id: 'air-composition',
    no: 1,
    page: 85,
    ...LESSON_TITLES['air-composition'],
    points: [
      ['Air is not one substance but a mixture of gases: about 78 % nitrogen and 21 % oxygen by volume.', 'Havo oddiy modda emas, gazlar aralashmasi: hajm boʻyicha taxminan 78 % azot va 21 % kislorod.', 'Воздух — не одно вещество, а смесь газов: по объёму около 78 % азота и 21 % кислорода.'],
      ['Joseph Black showed that air is a mixture (1754); Lavoisier measured its two main parts.', 'Jozef Blek havo aralashma ekanini isbotlagan (1754); Lavuazye ikki asosiy qismini aniqlagan.', 'Джозеф Блэк показал, что воздух — смесь (1754); Лавуазье определил две его главные части.'],
      ['Air is colourless, tasteless and odourless, can be compressed, expands on heating and conducts heat poorly.', 'Havo rangsiz, taʼmsiz, hidsiz; siqiladi, qizdirilganda kengayadi, issiqlikni yomon oʻtkazadi.', 'Воздух бесцветен, без вкуса и запаха, сжимается, расширяется при нагревании и плохо проводит тепло.'],
      ['Its average molar mass is 29 g/mol. A gas with a smaller molar mass is lighter than air.', 'Oʻrtacha molyar massasi 29 g/mol. Molyar massasi kichikroq gaz havodan yengil.', 'Средняя молярная масса — 29 г/моль. Газ с меньшей молярной массой легче воздуха.'],
    ],
    activities: [
      { kind: 'air', title: ['What is in the air?', 'Havoda nima bor?', 'Что в воздухе?'] },
      {
        kind: 'sort',
        title: ['Lighter or heavier than air (29 g/mol)?', 'Havodan (29 g/mol) yengilmi yoki ogʻirmi?', 'Легче или тяжелее воздуха (29 г/моль)?'],
        groups: [['Lighter', 'Yengil', 'Легче'], ['Heavier', 'Ogʻir', 'Тяжелее']],
        items: [
          { text: same('H2 (2)'), group: 0 },
          { text: same('CO2 (44)'), group: 1 },
          { text: same('CH4 (16)'), group: 0 },
          { text: same('O2 (32)'), group: 1 },
          { text: same('NH3 (17)'), group: 0 },
          { text: same('O3 (48)'), group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Which gas is there most of in air?', 'Havoda qaysi gaz eng koʻp?', 'Какого газа в воздухе больше всего?'], [['Oxygen', 'Kislorod', 'Кислорода'], ['Nitrogen', 'Azot', 'Азота'], ['Carbon dioxide', 'Karbonat angidrid', 'Углекислого газа']], 1, ['About 78 %.', 'Taxminan 78 %.', 'Около 78 %.']),
      q(['Why do double windows keep a room warm?', 'Qoʻsh oynali derazalar nega issiqlikni saqlaydi?', 'Почему двойные рамы сохраняют тепло?'], [['Air between them conducts heat poorly', 'Oraliqdagi havo issiqlikni yomon oʻtkazadi', 'Воздух между ними плохо проводит тепло'], ['Glass makes heat', 'Shisha issiqlik chiqaradi', 'Стекло выделяет тепло'], ['Air burns slowly', 'Havo asta yonadi', 'Воздух медленно горит']], 0, ['The trapped air is a poor conductor.', 'Qamalgan havo yomon oʻtkazgich.', 'Запертый воздух — плохой проводник.']),
    ],
  },
  {
    id: 'air-pollution',
    no: 2,
    page: 87,
    ...LESSON_TITLES['air-pollution'],
    points: [
      ['Nature pollutes the air too: volcanoes, forest and peat fires, dust from eroding soil.', 'Tabiat ham havoni ifloslantiradi: vulqonlar, oʻrmon va torf yongʻinlari, tuproq changi.', 'Природа тоже загрязняет воздух: вулканы, лесные и торфяные пожары, пыль от эрозии почвы.'],
      ['Most of the harmful substances come from people: industry, transport, burning fuel, chemicals in farming.', 'Zararli moddalarning koʻpi inson faoliyatidan: sanoat, transport, yoqilgʻi yoqish, qishloq xoʻjaligi kimyoviy vositalari.', 'Большая часть вредных веществ — от человека: промышленность, транспорт, сжигание топлива, сельхозхимия.'],
      ['It can be reduced with other energy sources, cleaner industry and transport, recycling and more greenery.', 'Muqobil energiya, toza sanoat va transport, chiqindilarni qayta ishlash va koʻkalamzorlashtirish bilan kamaytiriladi.', 'Уменьшить помогают альтернативная энергия, чистые производство и транспорт, переработка отходов и озеленение.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Natural or human source?', 'Tabiiy manbami yoki inson?', 'Природный источник или человек?'],
        groups: [['Natural', 'Tabiiy', 'Природный'], ['Human', 'Inson faoliyati', 'Деятельность человека']],
        items: [
          { text: ['Volcanic eruption', 'Vulqon otilishi', 'Извержение вулкана'], group: 0 },
          { text: ['Car exhaust', 'Avtomobil gazlari', 'Выхлоп автомобилей'], group: 1 },
          { text: ['Factory chimney', 'Zavod moʻrisi', 'Заводская труба'], group: 1 },
          { text: ['Dust storm over bare land', 'Yalang yerdagi chang boʻroni', 'Пыльная буря'], group: 0 },
          { text: ['Burning rubbish', 'Axlat yoqish', 'Сжигание мусора'], group: 1 },
          { text: ['Plant pollen and spores', 'Oʻsimlik changi va sporalar', 'Пыльца и споры'], group: 0 },
        ],
      },
    ],
    quiz: [
      q(['Which action reduces air pollution?', 'Qaysi ish havo ifloslanishini kamaytiradi?', 'Что уменьшает загрязнение воздуха?'], [['Planting trees', 'Daraxt ekish', 'Посадка деревьев'], ['Burning leaves', 'Barglarni yoqish', 'Сжигание листьев'], ['Leaving engines running', 'Motorni oʻchirmaslik', 'Не глушить мотор']], 0, ['Greenery removes dust and gives oxygen.', 'Yashil oʻsimliklar changni tutadi va kislorod beradi.', 'Зелень задерживает пыль и даёт кислород.']),
    ],
  },
  {
    id: 'oxygen',
    no: 3,
    page: 90,
    ...LESSON_TITLES.oxygen,
    points: [
      ['Symbol O, atomic number 8, Ar = 16. The simple substance is O2, Mr = 32; valency II.', 'Belgisi O, tartib raqami 8, Ar = 16. Oddiy moddasi O2, Mr = 32; valentligi II.', 'Символ O, номер 8, Ar = 16. Простое вещество O2, Mr = 32; валентность II.'],
      ['Oxygen is the commonest element of the Earth’s crust (about 47 % of its mass) and 21 % of the air.', 'Kislorod Yer qobigʻida eng koʻp element (massaning taxminan 47 %) va havoning 21 %.', 'Кислород — самый распространённый элемент земной коры (около 47 % массы) и 21 % воздуха.'],
      ['Scheele and Priestley obtained it in the 1770s; Lavoisier explained burning and breathing with it.', 'Uni Sheele va Pristli 1770-yillarda olgan; Lavuazye yonish va nafas olishni tushuntirgan.', 'Его получили Шееле и Пристли в 1770-х; Лавуазье объяснил им горение и дыхание.'],
      ['Green plants make it by photosynthesis; breathing, burning and decay use it up.', 'Yashil oʻsimliklar uni fotosintezda hosil qiladi; nafas olish, yonish va chirish uni sarflaydi.', 'Зелёные растения выделяют его при фотосинтезе; дыхание, горение и гниение расходуют.'],
    ],
    activities: [
      { kind: 'mass', title: ['Share of oxygen in minerals', 'Minerallardagi kislorod ulushi', 'Доля кислорода в минералах'], formulas: ['SiO2', 'CaCO3', 'CaO', 'Fe3O4'] },
      { kind: 'balance', title: ['Photosynthesis', 'Fotosintez', 'Фотосинтез'], equations: [eq(['CO2', 'H2O'], ['C6H12O6', 'O2'], [6, 6, 1, 6])] },
    ],
    quiz: [
      q(['What is the molecular formula of oxygen gas?', 'Kislorod gazining formulasi?', 'Формула газа кислорода?'], [same('O'), same('O2'), same('O3')], 1, ['Two atoms in a molecule; O3 is ozone.', 'Molekulada ikki atom; O3 — ozon.', 'Два атома в молекуле; O3 — озон.']),
      q(['Which process gives oxygen back to the air?', 'Qaysi jarayon havoga kislorod qaytaradi?', 'Какой процесс возвращает кислород в воздух?'], [['Photosynthesis', 'Fotosintez', 'Фотосинтез'], ['Breathing', 'Nafas olish', 'Дыхание'], ['Rusting', 'Zanglash', 'Ржавление']], 0, ['Plants release it in light.', 'Oʻsimliklar yorugʻlikda ajratadi.', 'Растения выделяют его на свету.']),
    ],
  },
  {
    id: 'oxygen-preparation',
    no: 4,
    page: 92,
    ...LESSON_TITLES['oxygen-preparation'],
    points: [
      ['Colourless, tasteless, odourless gas, little soluble in water; boils at −183 °C, freezes at −219 °C.', 'Rangsiz, taʼmsiz, hidsiz gaz, suvda oz eriydi; −183 °C da qaynaydi, −219 °C da qotadi.', 'Газ без цвета, вкуса и запаха, мало растворим в воде; кипит при −183 °C, замерзает при −219 °C.'],
      ['Industry takes it from liquefied air or by electrolysis of water.', 'Sanoatda suyultirilgan havodan yoki suvni elektroliz qilib olinadi.', 'В промышленности получают из сжиженного воздуха или электролизом воды.'],
      ['In the laboratory: heating potassium permanganate, or decomposing hydrogen peroxide with manganese(IV) oxide.', 'Laboratoriyada: kaliy permanganatni qizdirib yoki vodorod peroksidni marganes(IV) oksidi bilan parchalab.', 'В лаборатории: нагреванием перманганата калия или разложением пероксида водорода с оксидом марганца(IV).'],
      ['A catalyst changes the speed of a reaction without being used up.', 'Katalizator reaksiya tezligini oʻzgartiradi, oʻzi sarflanmaydi.', 'Катализатор изменяет скорость реакции и сам не расходуется.'],
      ['A glowing splint that bursts into flame shows oxygen.', 'Choʻgʻlangan choʻpning alanga olishi kislorodni koʻrsatadi.', 'Вспышка тлеющей лучинки показывает кислород.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-catalyst',
        title: ['Oxygen with a catalyst', 'Katalizator bilan kislorod olish', 'Кислород с катализатором'],
        steps: [
          ['Put a little potassium chlorate into one large test tube. Into the other put potassium chlorate and a pinch of manganese(IV) oxide.', 'Bitta katta probirkaga ozgina kaliy xlorat soling. Ikkinchisiga kaliy xlorat va bir chimdim marganes(IV) oksidi soling.', 'В одну большую пробирку насыпьте немного хлората калия. В другую — хлорат калия и щепотку оксида марганца(IV).'],
          ['Light the spirit lamp and heat each tube for the same time. Where does the change go faster?', 'Spirt lampasini yoqib, ikkala probirkani bir xil vaqt qizdiring. Oʻzgarish qaysi birida tezroq boradi?', 'Зажгите спиртовку и нагревайте обе пробирки одинаковое время. Где превращение идёт быстрее?'],
          ['Light the splint, blow it out so it only glows, and hold it at the mouth of the tube. Only a teacher does this experiment for real.', 'Choʻpni yoqib, choʻgʻ qolguncha oʻchiring va probirka ogʻziga tuting. Bu tajribani haqiqatda faqat oʻqituvchi bajaradi.', 'Зажгите лучинку, погасите до тления и поднесите к горлу пробирки. По-настоящему этот опыт делает только учитель.'],
        ],
      },
      {
        kind: 'balance',
        title: ['Ways of getting oxygen', 'Kislorod olish usullari', 'Способы получения кислорода'],
        equations: [eq(['H2O2'], ['H2O', 'O2'], [2, 2, 1]), eq(['KMnO4'], ['K2MnO4', 'MnO2', 'O2'], [2, 1, 1, 1]), eq(['KClO3'], ['KCl', 'O2'], [2, 2, 3]), eq(['H2O'], ['H2', 'O2'], [2, 2, 1])],
      },
    ],
    quiz: [
      q(['What does a catalyst do?', 'Katalizator nima qiladi?', 'Что делает катализатор?'], [['Changes the speed and is not used up', 'Tezlikni oʻzgartiradi, sarflanmaydi', 'Меняет скорость и не расходуется'], ['Is the product', 'Mahsulot boʻladi', 'Является продуктом'], ['Stops all reactions', 'Reaksiyani toʻxtatadi', 'Останавливает реакции']], 0, ['It is still there afterwards.', 'Reaksiyadan keyin ham qoladi.', 'После реакции он остаётся.']),
      q(['Why can oxygen be collected over water?', 'Kislorodni nega suvni siqib chiqarib yigʻish mumkin?', 'Почему кислород можно собирать над водой?'], [['It dissolves very little', 'Suvda juda oz eriydi', 'Он мало растворим'], ['It is lighter than water vapour', 'Suv bugʻidan yengil', 'Он легче пара'], ['It reacts with water', 'Suv bilan reaksiyaga kirishadi', 'Реагирует с водой']], 0, ['Little of it is lost in the water.', 'Suvda deyarli yoʻqolmaydi.', 'В воде почти не теряется.']),
    ],
  },
  {
    id: 'oxygen-chemistry',
    no: 5,
    page: 95,
    ...LESSON_TITLES['oxygen-chemistry'],
    points: [
      ['Oxygen reacts with most metals and non-metals, usually when heated, giving oxides (some active metals give peroxides).', 'Kislorod koʻpchilik metall va metallmaslar bilan, odatda qizdirilganda, oksid hosil qiladi (baʼzi faol metallar peroksid beradi).', 'Кислород реагирует с большинством металлов и неметаллов, обычно при нагревании, образуя оксиды (некоторые активные металлы — пероксиды).'],
      ['A reaction with oxygen that gives heat and light is called burning.', 'Kislorod bilan issiqlik va yorugʻlik ajratib boradigan reaksiya yonish deyiladi.', 'Реакция с кислородом с выделением тепла и света называется горением.'],
      ['Organic substances burn in plenty of oxygen to carbon dioxide and water.', 'Organik moddalar moʻl kislorodda karbonat angidrid va suv hosil qilib yonadi.', 'Органические вещества в избытке кислорода сгорают до углекислого газа и воды.'],
      ['With nitrogen it reacts only above about 1200 °C or in an electric spark.', 'Azot bilan faqat taxminan 1200 °C dan yuqorida yoki elektr razryadda reaksiyaga kirishadi.', 'С азотом реагирует лишь выше примерно 1200 °C или в электрическом разряде.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Burning in oxygen', 'Kislorodda yonish', 'Горение в кислороде'],
        equations: [eq(['Mg', 'O2'], ['MgO'], [2, 1, 2]), eq(['S', 'O2'], ['SO2'], [1, 1, 1]), eq(['P', 'O2'], ['P2O5'], [4, 5, 2]), eq(['Fe', 'O2'], ['Fe3O4'], [3, 2, 1]), eq(['CH4', 'O2'], ['CO2', 'H2O'], [1, 2, 1, 2])],
      },
      {
        kind: 'problems',
        title: ['Solve', 'Yeching', 'Решите'],
        items: [
          ask(['What mass of MgO forms from 1.2 g of magnesium (2Mg + O2 → 2MgO)?', '1,2 g magniydan necha g MgO hosil boʻladi (2Mg + O2 → 2MgO)?', 'Сколько граммов MgO получится из 1,2 г магния (2Mg + O2 → 2MgO)?'], 2, GRAM, ['0.05 mol · 40 g/mol = 2 g', '0,05 mol · 40 g/mol = 2 g', '0,05 моль · 40 г/моль = 2 г']),
          ask(['What mass of O2 oxidises 2 mol of glucose (C6H12O6 + 6O2 → 6CO2 + 6H2O)?', '2 mol glyukozani oksidlash uchun necha g O2 kerak (C6H12O6 + 6O2 → 6CO2 + 6H2O)?', 'Сколько граммов O2 нужно для окисления 2 моль глюкозы (C6H12O6 + 6O2 → 6CO2 + 6H2O)?'], 384, GRAM, ['12 mol · 32 g/mol = 384 g', '12 mol · 32 g/mol = 384 g', '12 моль · 32 г/моль = 384 г']),
        ],
      },
    ],
    quiz: [
      q(['What forms when sulfur burns?', 'Oltingugurt yonganda nima hosil boʻladi?', 'Что образуется при горении серы?'], [same('SO2'), same('H2S'), same('SO')], 0, ['S + O2 → SO2.', 'S + O2 → SO2.', 'S + O2 → SO2.']),
      q(['What is an oxide?', 'Oksid nima?', 'Что такое оксид?'], [['A compound of two elements, one being oxygen', 'Biri kislorod boʻlgan ikki elementli birikma', 'Соединение двух элементов, один из которых кислород'], ['Any substance with oxygen', 'Kislorodli har qanday modda', 'Любое вещество с кислородом'], ['Pure oxygen', 'Toza kislorod', 'Чистый кислород']], 0, ['H2SO4 contains oxygen but is not an oxide.', 'H2SO4 da kislorod bor, lekin u oksid emas.', 'В H2SO4 есть кислород, но это не оксид.']),
    ],
  },
  {
    id: 'combustion',
    no: 6,
    page: 97,
    ...LESSON_TITLES.combustion,
    points: [
      ['Burning needs three things: a fuel, oxygen and the ignition temperature. Take any one away and the fire goes out.', 'Yonish uchun uch narsa kerak: yonuvchi modda, kislorod va yonish harorati. Birortasi olinsa, olov oʻchadi.', 'Для горения нужны три условия: горючее, кислород и температура воспламенения. Уберите любое — огонь погаснет.'],
      ['Slow oxidation gives no flame: rusting, hay warming up.', 'Sekin oksidlanishda alanga boʻlmaydi: zanglash, pichanning qizishi.', 'Медленное окисление идёт без пламени: ржавление, разогрев сена.'],
      ['Water must not be used on burning petrol or kerosene (they float and spread), on electrical equipment, or on sodium and potassium.', 'Yonayotgan benzin va kerosinni (suzib yoyiladi), elektr jihozlarini, natriy va kaliyni suv bilan oʻchirib boʻlmaydi.', 'Водой нельзя тушить бензин и керосин (всплывают и растекаются), электроприборы, натрий и калий.'],
      ['White phosphorus catches fire by itself, so it is kept under water.', 'Oq fosfor oʻz-oʻzidan yonadi, shuning uchun suv ostida saqlanadi.', 'Белый фосфор самовозгорается, поэтому его хранят под водой.'],
    ],
    activities: [
      { kind: 'fire', title: ['What does a fire need?', 'Olovga nima kerak?', 'Что нужно огню?'] },
      {
        kind: 'lab',
        preset: 'g7-candle',
        title: ['A candle under a beaker', 'Stakan ostidagi sham', 'Свеча под стаканом'],
        steps: [
          ['Light the candle with a match.', 'Shamni gugurt bilan yoqing.', 'Зажгите свечу спичкой.'],
          ['Click the large beaker, turn it upside down with the round arrow button and cover the candle.', 'Katta stakanni bosing, dumaloq strelkali tugma bilan toʻnkaring va shamni yoping.', 'Нажмите на большой стакан, переверните его круглой кнопкой со стрелкой и накройте свечу.'],
          ['Wait up to a minute. Why does the flame go out?', 'Bir daqiqagacha kuting. Alanga nega oʻchadi?', 'Подождите до минуты. Почему пламя гаснет?'],
        ],
      },
      {
        kind: 'sort',
        title: ['May water be used?', 'Suv bilan oʻchirsa boʻladimi?', 'Можно ли тушить водой?'],
        groups: [['Water is fine', 'Suv mumkin', 'Водой можно'], ['Never water', 'Suv mumkin emas', 'Водой нельзя']],
        items: [
          { text: ['Burning wood', 'Yonayotgan oʻtin', 'Горящие дрова'], group: 0 },
          { text: ['Burning petrol', 'Yonayotgan benzin', 'Горящий бензин'], group: 1 },
          { text: ['A live electric appliance', 'Tokka ulangan asbob', 'Электроприбор под напряжением'], group: 1 },
          { text: ['Burning paper', 'Yonayotgan qogʻoz', 'Горящая бумага'], group: 0 },
          { text: ['Burning sodium', 'Yonayotgan natriy', 'Горящий натрий'], group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Why does a thick blanket put out a fire?', 'Qalin adyol nega olovni oʻchiradi?', 'Почему плотное одеяло тушит огонь?'], [['It cuts off the air', 'Havoni toʻsadi', 'Перекрывает доступ воздуха'], ['It is wet', 'Hoʻl boʻlgani uchun', 'Оно мокрое'], ['It is heavy', 'Ogʻir boʻlgani uchun', 'Оно тяжёлое']], 0, ['Without oxygen burning stops.', 'Kislorodsiz yonish toʻxtaydi.', 'Без кислорода горение прекращается.']),
      q(['Which is slow oxidation?', 'Qaysi biri sekin oksidlanish?', 'Что является медленным окислением?'], [['Rusting', 'Zanglash', 'Ржавление'], ['A bonfire', 'Gulxan', 'Костёр'], ['A gas burner', 'Gaz gorelkasi', 'Газовая горелка']], 0, ['It goes without flame.', 'Alangasiz boradi.', 'Идёт без пламени.']),
    ],
  },
  {
    id: 'flame-and-burning',
    no: 7,
    page: 100,
    practical: true,
    ...LESSON_TITLES['flame-and-burning'],
    points: [
      ['A flame is burning gas or vapour and has three zones of different temperature.', 'Alanga – yonayotgan gaz yoki bugʻ; uning harorati har xil uch qismi bor.', 'Пламя — горящий газ или пар; в нём три зоны разной температуры.'],
      ['Substances burn much faster and brighter in pure oxygen than in air.', 'Moddalar toza kislorodda havodagidan ancha tez va yorqin yonadi.', 'В чистом кислороде вещества горят гораздо быстрее и ярче, чем на воздухе.'],
    ],
    activities: [
      { kind: 'flame', title: ['Parts of a flame', 'Alanganing qismlari', 'Строение пламени'] },
      {
        kind: 'lab',
        preset: 'g7-oxygen',
        title: ['Make oxygen and collect it', 'Kislorod olish va yigʻish', 'Получите и соберите кислород'],
        steps: [
          ['Put potassium permanganate into the test tube, about a third of it at most, and fix the tube in the clamp.', 'Probirkaning koʻpi bilan uchdan bir qismigacha kaliy permanganat solib, qisqichga mahkamlang.', 'Насыпьте в пробирку перманганат калия не более чем на треть и закрепите в лапке.'],
          ['Close it with the stopper and delivery tube, leading under water into the gas bottle.', 'Gaz oʻtkazgichli tiqin bilan yoping, naychani suv ostidagi gaz yigʻish shishasiga yoʻnaltiring.', 'Закройте пробкой с газоотводной трубкой и подведите её под водой в склянку.'],
          ['Heat with the spirit lamp and watch bubbles push the water out of the bottle.', 'Spirt lampasida qizdiring; pufakchalar shishadagi suvni siqib chiqarishini kuzating.', 'Нагрейте спиртовкой и наблюдайте, как пузырьки вытесняют воду из склянки.'],
          ['Test the gas with a glowing splint.', 'Gazni choʻgʻlangan choʻp bilan sinang.', 'Проверьте газ тлеющей лучинкой.'],
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-burn-oxygen',
        title: ['Charcoal, sulfur and iron in oxygen', 'Koʻmir, oltingugurt va temirning kislorodda yonishi', 'Уголь, сера и железо в кислороде'],
        steps: [
          ['Heat charcoal in the spoon until it glows and lower it into a bottle of oxygen.', 'Qoshiqchadagi koʻmirni choʻgʻlanguncha qizdirib, kislorodli shishaga tushiring.', 'Раскалите уголь в ложечке и опустите в склянку с кислородом.'],
          ['Do the same with sulfur and compare the flame with the one in air.', 'Oltingugurt bilan ham shunday qiling va alangani havodagisi bilan solishtiring.', 'То же с серой: сравните пламя с пламенем на воздухе.'],
          ['Heat the iron wire strongly and put it into the third bottle.', 'Temir simni kuchli qizdirib, uchinchi shishaga tushiring.', 'Сильно нагрейте железную проволоку и внесите в третью склянку.'],
          ['Write the equation for each.', 'Har biri uchun reaksiya tenglamasini yozing.', 'Запишите уравнение каждой реакции.'],
        ],
      },
    ],
    quiz: [
      q(['In which part of the flame should a tube be heated?', 'Probirka alanganing qaysi qismida qizdiriladi?', 'В какой части пламени нагревают пробирку?'], [['Upper', 'Yuqori', 'В верхней'], ['Middle', 'Oʻrta', 'В средней'], ['Lower', 'Pastki', 'В нижней']], 0, ['It is the hottest.', 'U eng issiq.', 'Она самая горячая.']),
      q(['What does sulfur dioxide come from here?', 'Bu tajribada oltingugurt(IV) oksidi nimadan hosil boʻladi?', 'Из чего здесь получается оксид серы(IV)?'], [['Sulfur and oxygen', 'Oltingugurt va kislorod', 'Из серы и кислорода'], ['Iron and water', 'Temir va suv', 'Из железа и воды'], ['Charcoal and air', 'Koʻmir va havo', 'Из угля и воздуха']], 0, ['S + O2 → SO2.', 'S + O2 → SO2.', 'S + O2 → SO2.']),
    ],
  },
  {
    id: 'ozone',
    no: 8,
    page: 102,
    ...LESSON_TITLES.ozone,
    points: [
      ['Ozone O3 is another simple substance of oxygen, with a sharp smell; its name comes from the Greek for "smelling".', 'Ozon O3 – kislorodning boshqa oddiy moddasi, oʻtkir hidli; nomi yunoncha "hidli" degani.', 'Озон O3 — другое простое вещество кислорода с резким запахом; название от греческого «пахнущий».'],
      ['It forms from oxygen in an electric discharge: 3O2 → 2O3.', 'Elektr razryadida kisloroddan hosil boʻladi: 3O2 → 2O3.', 'Образуется из кислорода в электрическом разряде: 3O2 → 2O3.'],
      ['It is a stronger oxidiser than oxygen and is used to disinfect water and air and to bleach.', 'Kislorodga qaraganda kuchli oksidlovchi; suv va havoni zararsizlantirish, oqartirishda ishlatiladi.', 'Более сильный окислитель, чем кислород; им обеззараживают воду и воздух и отбеливают.'],
      ['The ozone layer, about 20–25 km up, stops harmful ultraviolet light.', 'Taxminan 20–25 km balandlikdagi ozon qatlami zararli ultrabinafsha nurlarni tutadi.', 'Озоновый слой на высоте около 20–25 км задерживает вредный ультрафиолет.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Oxygen or ozone?', 'Kislorodmi yoki ozon?', 'Кислород или озон?'],
        groups: [same('O2'), same('O3')],
        items: [
          { text: ['Has no smell', 'Hidsiz', 'Без запаха'], group: 0 },
          { text: ['Has a sharp smell', 'Oʻtkir hidli', 'Резко пахнет'], group: 1 },
          { text: ['Mr = 32', 'Mr = 32', 'Mr = 32'], group: 0 },
          { text: ['Mr = 48', 'Mr = 48', 'Mr = 48'], group: 1 },
          { text: ['Bluish gas', 'Koʻkish gaz', 'Голубоватый газ'], group: 1 },
          { text: ['21 % of the air', 'Havoning 21 %', '21 % воздуха'], group: 0 },
        ],
      },
      { kind: 'balance', title: ['Making ozone', 'Ozon hosil boʻlishi', 'Образование озона'], equations: [eq(['O2'], ['O3'], [3, 2])] },
    ],
    quiz: [
      q(['What does the ozone layer protect us from?', 'Ozon qatlami nimadan himoya qiladi?', 'От чего защищает озоновый слой?'], [['Ultraviolet light', 'Ultrabinafsha nurlar', 'От ультрафиолета'], ['Rain', 'Yomgʻir', 'От дождя'], ['Noise', 'Shovqin', 'От шума']], 0, ['It absorbs the harmful rays.', 'Zararli nurlarni yutadi.', 'Поглощает вредные лучи.']),
      q(['Oxygen and ozone are…', 'Kislorod va ozon…', 'Кислород и озон — это…'], [['Allotropes', 'Allotropik shakllar', 'Аллотропы'], ['Isotopes', 'Izotoplar', 'Изотопы'], ['Oxides', 'Oksidlar', 'Оксиды']], 0, ['Both are simple substances of oxygen.', 'Ikkalasi kislorodning oddiy moddalari.', 'Оба — простые вещества кислорода.']),
    ],
  },
  {
    id: 'biological-role',
    no: 9,
    page: 104,
    ...LESSON_TITLES['biological-role'],
    points: [
      ['Almost all living things need oxygen to breathe: it oxidises food and releases energy, carbon dioxide and water.', 'Deyarli barcha tirik mavjudotlarga nafas olish uchun kislorod kerak: u ozuqani oksidlab energiya, karbonat angidrid va suv beradi.', 'Почти всем живым нужен кислород: он окисляет пищу с выделением энергии, углекислого газа и воды.'],
      ['In blood, haemoglobin carries oxygen.', 'Qonda kislorodni gemoglobin tashiydi.', 'В крови кислород переносит гемоглобин.'],
      ['Most oxygen from photosynthesis is made by water plants.', 'Fotosintezdagi kislorodning koʻpini suv oʻsimliklari ishlab chiqaradi.', 'Большую часть кислорода фотосинтеза дают водные растения.'],
      ['Ozone high up protects life; near the ground it is poisonous, even though small doses disinfect.', 'Yuqoridagi ozon hayotni himoya qiladi; yer yuzasida zaharli, oz miqdori zararsizlantiradi.', 'Озон наверху защищает жизнь, а у земли ядовит, хотя малые дозы обеззараживают.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Breathing', 'Nafas olish', 'Дыхание'],
        equations: [eq(['C6H12O6', 'O2'], ['CO2', 'H2O'], [1, 6, 6, 6])],
      },
      {
        kind: 'sort',
        title: ['Gives or uses oxygen?', 'Kislorod beradimi yoki sarflaydimi?', 'Даёт или расходует кислород?'],
        groups: [['Gives O2', 'O2 beradi', 'Даёт O2'], ['Uses O2', 'O2 sarflaydi', 'Расходует O2']],
        items: [
          { text: ['A leaf in sunlight', 'Quyoshdagi barg', 'Лист на свету'], group: 0 },
          { text: ['A running child', 'Yugurayotgan bola', 'Бегущий ребёнок'], group: 1 },
          { text: ['Seaweed in light', 'Yorugʻlikdagi suvoʻti', 'Водоросли на свету'], group: 0 },
          { text: ['Burning gas', 'Yonayotgan gaz', 'Горящий газ'], group: 1 },
          { text: ['Rotting leaves', 'Chirigan barglar', 'Гниющие листья'], group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Why is it hard to work in a closed, crowded room?', 'Yopiq, odam koʻp xonada ishlash nega qiyin?', 'Почему в закрытой людной комнате трудно работать?'], [['Oxygen falls and carbon dioxide builds up', 'Kislorod kamayib, karbonat angidrid toʻplanadi', 'Кислорода меньше, углекислого газа больше'], ['Nitrogen disappears', 'Azot yoʻqoladi', 'Исчезает азот'], ['Ozone forms', 'Ozon hosil boʻladi', 'Образуется озон']], 0, ['Open the window.', 'Derazani oching.', 'Откройте окно.']),
      q(['How can you show that you breathe out carbon dioxide?', 'Nafas chiqarishda karbonat angidrid borligini qanday isbotlash mumkin?', 'Как показать, что выдыхается углекислый газ?'], [['Blow into limewater: it turns cloudy', 'Ohakli suvga puflash: loyqalanadi', 'Подуть в известковую воду: она помутнеет'], ['Blow on a magnet', 'Magnitga puflash', 'Подуть на магнит'], ['Blow into oil', 'Yogʻga puflash', 'Подуть в масло']], 0, ['CO2 + Ca(OH)2 → CaCO3 + H2O.', 'CO2 + Ca(OH)2 → CaCO3 + H2O.', 'CO2 + Ca(OH)2 → CaCO3 + H2O.']),
    ],
  },
  {
    id: 'oxides',
    no: 10,
    page: 106,
    ...LESSON_TITLES.oxides,
    points: [
      ['Oxides have the general formula ExOy. Name: element + "oxide", with the valency in brackets if it varies: sulfur(VI) oxide.', 'Oksidlar umumiy formulasi ExOy. Nomi: element + "oksid", valentligi oʻzgaruvchan boʻlsa qavsda: oltingugurt(VI) oksidi.', 'Общая формула оксидов ExOy. Название: «оксид» + элемент, при переменной валентности — в скобках: оксид серы(VI).'],
      ['Basic oxides (Na2O, CaO) go with acids; some give alkalis with water.', 'Asosli oksidlar (Na2O, CaO) kislotalar bilan taʼsirlashadi; baʼzilari suv bilan asos beradi.', 'Основные оксиды (Na2O, CaO) реагируют с кислотами; некоторые с водой дают щёлочи.'],
      ['Acidic oxides (SO3, CO2) go with bases and give acids with water.', 'Kislotali oksidlar (SO3, CO2) asoslar bilan taʼsirlashadi va suv bilan kislota beradi.', 'Кислотные оксиды (SO3, CO2) реагируют с основаниями и с водой дают кислоты.'],
      ['Amphoteric oxides (ZnO, Al2O3) react with both. CO, NO and N2O form no salts.', 'Amfoter oksidlar (ZnO, Al2O3) ikkalasi bilan ham taʼsirlashadi. CO, NO, N2O tuz hosil qilmaydi.', 'Амфотерные (ZnO, Al2O3) реагируют и с теми, и с другими. CO, NO и N2O солей не образуют.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which kind of oxide?', 'Qaysi turdagi oksid?', 'Какой это оксид?'],
        groups: [['Basic', 'Asosli', 'Основный'], ['Acidic', 'Kislotali', 'Кислотный'], ['Amphoteric', 'Amfoter', 'Амфотерный'], ['No salts', 'Tuz hosil qilmaydi', 'Несолеобразующий']],
        items: [
          { text: same('CaO'), group: 0 },
          { text: same('SO3'), group: 1 },
          { text: same('Al2O3'), group: 2 },
          { text: same('CO'), group: 3 },
          { text: same('Na2O'), group: 0 },
          { text: same('P2O5'), group: 1 },
          { text: same('ZnO'), group: 2 },
          { text: same('NO'), group: 3 },
        ],
      },
      {
        kind: 'balance',
        title: ['Reactions of oxides', 'Oksidlarning reaksiyalari', 'Реакции оксидов'],
        equations: [eq(['Na2O', 'H2O'], ['NaOH'], [1, 1, 2]), eq(['SO3', 'H2O'], ['H2SO4'], [1, 1, 1]), eq(['Na2O', 'SO3'], ['Na2SO4'], [1, 1, 1]), eq(['Al2O3', 'HCl'], ['AlCl3', 'H2O'], [1, 6, 2, 3]), eq(['CaCO3'], ['CaO', 'CO2'], [1, 1, 1])],
      },
      {
        kind: 'lab',
        preset: 'g7-oxides',
        title: ['Two ways to get copper(II) oxide', 'Mis(II) oksidini ikki usulda olish', 'Два способа получить оксид меди(II)'],
        steps: [
          ['Heat the copper wire in the flame until it turns black.', 'Mis simni alangada qorayguncha qizdiring.', 'Нагрейте медную проволоку до почернения.'],
          ['Put basic copper carbonate into the large tube, fit the delivery tube into limewater and heat.', 'Katta probirkaga mis(II) gidroksokarbonat solib, gaz oʻtkazgichni ohakli suvga tushiring va qizdiring.', 'Поместите в пробирку основный карбонат меди, опустите газоотводную трубку в известковую воду и нагрейте.'],
          ['Watch the colour of the powder and what happens to the limewater.', 'Kukun rangi va ohakli suv oʻzgarishini kuzating.', 'Следите за цветом порошка и известковой водой.'],
        ],
      },
    ],
    quiz: [
      q(['Name SO3.', 'SO3 ni nomlang.', 'Назовите SO3.'], [['Sulfur(VI) oxide', 'Oltingugurt(VI) oksidi', 'Оксид серы(VI)'], ['Sulfur(III) oxide', 'Oltingugurt(III) oksidi', 'Оксид серы(III)'], ['Sulfur(II) oxide', 'Oltingugurt(II) oksidi', 'Оксид серы(II)']], 0, ['3 · II = VI.', '3 · II = VI.', '3 · II = VI.']),
      q(['CaO + H2O gives…', 'CaO + H2O natijasi…', 'CaO + H2O даёт…'], [same('Ca(OH)2'), same('CaH2'), same('CaCO3')], 0, ['A basic oxide gives a base.', 'Asosli oksid asos beradi.', 'Основный оксид даёт основание.']),
    ],
  },
]

/** Topic 11: problems and exercises on the chapter. */
const REVIEW: Lesson = {
  id: 'chapter-4-review',
  no: 11,
  page: 109,
  ...LESSON_TITLES['chapter-4-review'],
  points: [],
  activities: [
    {
      kind: 'problems',
      title: ['Problems', 'Masalalar', 'Задачи'],
      items: [
        ask(['A room is 4 × 4 × 3 m. What volume of oxygen is in it (21 % of the air)? In m³.', 'Xona 4 × 4 × 3 m. Unda necha m³ kislorod bor (havoning 21 %)?', 'Комната 4 × 4 × 3 м. Сколько м³ кислорода в ней (21 % воздуха)?'], 10.08, ['m³', 'm³', 'м³'], ['48 · 0.21 = 10.08', '48 · 0,21 = 10,08', '48 · 0,21 = 10,08']),
        ask(['What mass of O2 forms when 4.9 g of KClO3 decomposes (2KClO3 → 2KCl + 3O2; M = 122.5 g/mol)?', '4,9 g KClO3 parchalanganda necha g O2 hosil boʻladi (2KClO3 → 2KCl + 3O2; M = 122,5 g/mol)?', 'Сколько граммов O2 получится из 4,9 г KClO3 (2KClO3 → 2KCl + 3O2; M = 122,5 г/моль)?'], 1.92, GRAM, ['0.04 mol KClO3 → 0.06 mol O2 → 0.06 · 32 = 1.92 g', '0,04 mol KClO3 → 0,06 mol O2 → 0,06 · 32 = 1,92 g', '0,04 моль KClO3 → 0,06 моль O2 → 0,06 · 32 = 1,92 г']),
        ask(['How many moles are 9.6 g of ozone?', '9,6 g ozon necha mol?', 'Сколько молей в 9,6 г озона?'], 0.2, ['mol', 'mol', 'моль'], ['9.6 : 48 = 0.2', '9,6 : 48 = 0,2', '9,6 : 48 = 0,2']),
        ask(['Mass fraction of oxygen in SO2, per cent', 'SO2 dagi kislorodning massa ulushi, foizda', 'Массовая доля кислорода в SO2, в процентах'], 50, ['%', '%', '%'], ['32 : 64 = 50 %', '32 : 64 = 50 %', '32 : 64 = 50 %']),
        ask(['One person uses 720 L of oxygen a day. How many litres of air hold the oxygen for 5 people (21 %)?', 'Bir kishi kuniga 720 L kislorod sarflaydi. 5 kishiga kerakli kislorod necha litr havoda bor (21 %)?', 'Человеку нужно 720 л кислорода в сутки. В скольких литрах воздуха кислород для 5 человек (21 %)?'], 17143, ['L', 'L', 'л'], ['3600 : 0.21 ≈ 17 143 L', '3600 : 0,21 ≈ 17 143 L', '3600 : 0,21 ≈ 17 143 л']),
        ask(['Valency of manganese in MnO2', 'MnO2 da marganes valentligi', 'Валентность марганца в MnO2'], 4, NO_UNIT, ['2 · 2 = 1 · 4', '2 · 2 = 1 · 4', '2 · 2 = 1 · 4']),
      ],
    },
  ],
  quiz: LESSONS.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER4_LESSONS: Lesson[] = [...LESSONS, REVIEW]
