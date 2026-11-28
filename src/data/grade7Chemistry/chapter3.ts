/**
 * Grade 7 Chemistry, chapter III "Davriy jadval" (the periodic table), textbook pages 74–83.
 * Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 */
import { LESSON_TITLES } from './titles.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })
const same = (v: string): Tri => [v, v, v]
const find = (question: Tri, z: number) => ({ question, z })
const ask = (question: Tri, answer: number, unit: Tri, why: Tri) => ({ question, answer, unit, why })

const NO_UNIT: Tri = ['(no unit)', '(birliksiz)', '(без единиц)']

export const CHAPTER3_TITLE: Tri = ['Chapter III. The periodic table', 'III bob. Davriy jadval', 'Глава III. Периодическая таблица']

const LESSONS: Lesson[] = [
  {
    id: 'classification-of-elements',
    no: 1,
    page: 75,
    ...LESSON_TITLES['classification-of-elements'],
    points: [
      ['Elements are first divided into metals (conduct heat and electricity, can be shaped, shine) and non-metals.', 'Elementlar avvalo metallar (issiqlik va tok oʻtkazadi, egiluvchan, yaltiroq) va metallmaslarga boʻlinadi.', 'Сначала элементы делят на металлы (проводят тепло и ток, ковки, блестят) и неметаллы.'],
      ['Döbereiner grouped similar elements in threes (1829), de Chancourtois placed them on a spiral (1863), Newlands noticed that every eighth is similar (1865).', 'Dyobereyner oʻxshash elementlarni uchtadan guruhlagan (1829), Shankurtua spiralga joylagan (1863), Nyulends har sakkizinchisi oʻxshashligini payqagan (1865).', 'Дёберейнер объединил похожие элементы в триады (1829), Шанкуртуа расположил их по спирали (1863), Ньюлендс заметил сходство каждого восьмого (1865).'],
      ['Mendeleev (1869) arranged the elements by atomic mass so that similar properties repeat periodically. Meyer reached a similar table (1870).', 'Mendeleyev (1869) elementlarni atom massasi boʻyicha joylab, oʻxshash xossalar davriy takrorlanishini koʻrsatdi. Meyer ham oʻxshash jadval tuzdi (1870).', 'Менделеев (1869) расположил элементы по атомной массе: сходные свойства повторяются периодически. Похожую таблицу составил Мейер (1870).'],
      ['Mendeleev left empty places and predicted gallium, scandium and germanium, which were later discovered.', 'Mendeleyev boʻsh kataklar qoldirib, galliy, skandiy va germaniyni oldindan aytdi; ular keyin kashf etildi.', 'Менделеев оставил пустые клетки и предсказал галлий, скандий и германий; позже их открыли.'],
    ],
    activities: [
      {
        kind: 'order',
        title: ['The road to the periodic table', 'Davriy jadvalga olib borgan yoʻl', 'Путь к периодической таблице'],
        items: [
          { text: ['Triads', 'Triadalar', 'Триады'], note: ['1829, Döbereiner', '1829, Dyobereyner', '1829, Дёберейнер'] },
          { text: ['Spiral', 'Spiral', 'Спираль'], note: ['1863, de Chancourtois', '1863, Shankurtua', '1863, Шанкуртуа'] },
          { text: ['Law of octaves', 'Oktavalar qonuni', 'Закон октав'], note: ['1865, Newlands', '1865, Nyulends', '1865, Ньюлендс'] },
          { text: ['Periodic table of Mendeleev', 'Mendeleyev davriy jadvali', 'Таблица Менделеева'], note: ['1869', '1869', '1869'] },
          { text: ['Meyer’s table', 'Meyer jadvali', 'Таблица Мейера'], note: ['1870', '1870', '1870'] },
          { text: ['Gallium is discovered', 'Galliy kashf etiladi', 'Открыт галлий'], note: ['1875: a prediction comes true', '1875: bashorat tasdiqlandi', '1875: предсказание сбылось'] },
        ],
      },
      {
        kind: 'sort',
        title: ['Metal or non-metal?', 'Metallmi yoki metallmas?', 'Металл или неметалл?'],
        groups: [['Metal', 'Metall', 'Металл'], ['Non-metal', 'Metallmas', 'Неметалл']],
        items: [
          { text: ['Iron', 'Temir', 'Железо'], group: 0 },
          { text: ['Sulfur', 'Oltingugurt', 'Сера'], group: 1 },
          { text: ['Copper', 'Mis', 'Медь'], group: 0 },
          { text: ['Oxygen', 'Kislorod', 'Кислород'], group: 1 },
          { text: ['Sodium', 'Natriy', 'Натрий'], group: 0 },
          { text: ['Chlorine', 'Xlor', 'Хлор'], group: 1 },
          { text: ['Aluminium', 'Alyuminiy', 'Алюминий'], group: 0 },
          { text: ['Phosphorus', 'Fosfor', 'Фосфор'], group: 1 },
        ],
      },
    ],
    quiz: [
      q(['By what did Mendeleev arrange the elements?', 'Mendeleyev elementlarni nimaga qarab joylashtirgan?', 'По какому признаку Менделеев расположил элементы?'], [['Atomic mass', 'Atom massasi', 'Атомная масса'], ['Colour', 'Rang', 'Цвет'], ['Date of discovery', 'Kashf etilgan sana', 'Дата открытия']], 0, ['In rising order of atomic mass.', 'Atom massasi ortib borishi tartibida.', 'В порядке возрастания атомной массы.']),
      q(['Which element did Mendeleev predict before it was found?', 'Mendeleyev qaysi elementni kashf etilishidan oldin aytgan?', 'Какой элемент Менделеев предсказал до открытия?'], [['Gallium', 'Galliy', 'Галлий'], ['Iron', 'Temir', 'Железо'], ['Gold', 'Oltin', 'Золото']], 0, ['Also scandium and germanium.', 'Shuningdek skandiy va germaniy.', 'А также скандий и германий.']),
    ],
  },
  {
    id: 'element-families',
    no: 2,
    page: 79,
    ...LESSON_TITLES['element-families'],
    points: [
      ['Alkali metals (Li, Na, K, Rb, Cs, Fr) are very reactive, have valency I and give alkalis with water. They are stored under kerosene, lithium under petroleum jelly. Their activity grows down the group.', 'Ishqoriy metallar (Li, Na, K, Rb, Cs, Fr) juda faol, I valentli, suv bilan ishqor hosil qiladi. Kerosin ostida, litiy vazelin moyida saqlanadi. Faolligi pastga qarab ortadi.', 'Щелочные металлы (Li, Na, K, Rb, Cs, Fr) очень активны, одновалентны, с водой дают щёлочи. Хранят под керосином, литий — в вазелине. Активность растёт вниз по группе.'],
      ['Halogens (F, Cl, Br, I, At) are non-metals that form salts with metals. Their molecules have two atoms, and their activity falls as atomic mass grows.', 'Galogenlar (F, Cl, Br, I, At) metallar bilan tuz hosil qiluvchi metallmaslar. Molekulasi ikki atomli, atom massasi ortishi bilan faolligi kamayadi.', 'Галогены (F, Cl, Br, I, At) — неметаллы, образующие с металлами соли. Молекулы двухатомны, активность падает с ростом атомной массы.'],
      ['Noble gases (He, Ne, Ar, Kr, Xe, Rn) are colourless one-atom gases that hardly react. Each period ends with one.', 'Inert gazlar (He, Ne, Ar, Kr, Xe, Rn) rangsiz, bir atomli, deyarli reaksiyaga kirishmaydi. Har bir davr inert gaz bilan tugaydi.', 'Благородные газы (He, Ne, Ar, Kr, Xe, Rn) — бесцветные одноатомные, почти не реагируют. Ими заканчивается каждый период.'],
      ['Chalcogens are the family of oxygen: O, S, Se, Te, Po.', 'Xalkogenlar — kislorod oilasi: O, S, Se, Te, Po.', 'Халькогены — семейство кислорода: O, S, Se, Te, Po.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which family?', 'Qaysi oila?', 'Какое семейство?'],
        groups: [['Alkali metals', 'Ishqoriy metallar', 'Щелочные металлы'], ['Halogens', 'Galogenlar', 'Галогены'], ['Noble gases', 'Inert gazlar', 'Благородные газы']],
        items: [
          { text: same('Na'), group: 0 },
          { text: same('Cl'), group: 1 },
          { text: same('Ar'), group: 2 },
          { text: same('K'), group: 0 },
          { text: same('Br'), group: 1 },
          { text: same('He'), group: 2 },
          { text: same('Li'), group: 0 },
          { text: same('F'), group: 1 },
          { text: same('Ne'), group: 2 },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-alkali',
        title: ['Alkali metals and water (teacher’s demonstration)', 'Ishqoriy metallar va suv (oʻqituvchi tajribasi)', 'Щелочные металлы и вода (опыт учителя)'],
        steps: [
          ['Pour water into the three beakers and add a drop of phenolphthalein to each.', 'Uchta stakanga suv quying va har biriga bir tomchi fenolftalein tomizing.', 'Налейте в три стакана воду и добавьте в каждый каплю фенолфталеина.'],
          ['Add a small piece of lithium to the first beaker and potassium to the third. Sodium is stored under oil: take it with the forceps and drop it into the second.', 'Birinchi stakanga kichik litiy, uchinchisiga kaliy boʻlagini soling. Natriy moy ostida saqlanadi: uni qisqich bilan olib, ikkinchi stakanga tashlang.', 'Опустите в первый стакан кусочек лития, а в третий — калия. Натрий хранят под маслом: возьмите его пинцетом и опустите во второй.'],
          ['Compare how violently each reacts and what happens to the colour. In a real lesson only the teacher does this, with very small pieces behind a screen.', 'Reaksiya shiddatini va rang oʻzgarishini solishtiring. Haqiqiy darsda buni faqat oʻqituvchi, juda kichik boʻlaklar bilan, toʻsiq ortida bajaradi.', 'Сравните бурность реакции и изменение цвета. На настоящем уроке это делает только учитель, с очень маленькими кусочками за экраном.'],
        ],
      },
    ],
    quiz: [
      q(['Why are alkali metals kept under kerosene?', 'Ishqoriy metallar nega kerosin ostida saqlanadi?', 'Почему щелочные металлы хранят под керосином?'], [['They react easily with air and water', 'Havo va suv bilan oson reaksiyaga kirishadi', 'Легко реагируют с воздухом и водой'], ['They are very heavy', 'Juda ogʻir', 'Они очень тяжёлые'], ['To keep their smell', 'Hidi saqlanishi uchun', 'Чтобы сохранить запах']], 0, ['The layer keeps air and moisture away.', 'Qatlam havo va namlikni toʻsadi.', 'Слой не пускает воздух и влагу.']),
      q(['What forms when sodium reacts with water?', 'Natriy suv bilan taʼsirlashsa nima hosil boʻladi?', 'Что образуется при реакции натрия с водой?'], [['NaOH and H2', 'NaOH va H2', 'NaOH и H2'], ['NaCl', 'NaCl', 'NaCl'], ['Na2O2 and O2', 'Na2O2 va O2', 'Na2O2 и O2']], 0, ['2Na + 2H2O → 2NaOH + H2.', '2Na + 2H2O → 2NaOH + H2.', '2Na + 2H2O → 2NaOH + H2.']),
      q(['Which halogen is the most active?', 'Qaysi galogen eng faol?', 'Какой галоген самый активный?'], [same('F'), same('Br'), same('I')], 0, ['Activity falls down the group.', 'Faollik pastga qarab kamayadi.', 'Активность падает вниз по группе.']),
    ],
  },
  {
    id: 'periodic-table',
    no: 3,
    page: 81,
    ...LESSON_TITLES['periodic-table'],
    points: [
      ['Periods are the rows. There are 7: periods 1–3 are short, 4–7 long. Each period except the first starts with an alkali metal and ends with a noble gas.', 'Davrlar — gorizontal qatorlar. 7 ta: 1–3 kichik, 4–7 katta davrlar. Birinchisidan boshqa har bir davr ishqoriy metall bilan boshlanib, inert gaz bilan tugaydi.', 'Периоды — горизонтальные ряды. Их 7: 1–3 малые, 4–7 большие. Кроме первого, период начинается щелочным металлом и кончается благородным газом.'],
      ['Groups are the columns. The short form has 8 groups, each with a main (A) and a side (B) subgroup; today the long form numbers 18 columns.', 'Guruhlar — vertikal qatorlar. Qisqa shaklda 8 guruh boʻlib, har biri bosh (A) va qoʻshimcha (B) guruhchaga boʻlinadi; uzun shaklda 18 ustun bor.', 'Группы — вертикальные столбцы. В короткой форме 8 групп с главной (A) и побочной (B) подгруппами; в длинной — 18 столбцов.'],
      ['The group number usually equals the highest valency. Exceptions: oxygen (II) and fluorine (I).', 'Guruh raqami odatda yuqori valentlikka teng. Istisno: kislorod (II) va ftor (I).', 'Номер группы обычно равен высшей валентности. Исключения: кислород (II) и фтор (I).'],
      ['A cell shows the atomic number, the symbol, the name and the atomic mass.', 'Katakda tartib raqami, belgi, nom va atom massasi koʻrsatiladi.', 'В клетке — порядковый номер, символ, название и атомная масса.'],
    ],
    activities: [
      {
        kind: 'table',
        title: ['Interactive periodic table', 'Interaktiv davriy jadval', 'Интерактивная таблица'],
        tasks: [
          find(['The element of group IVA in period 3', 'IVA guruh va 3-davrdagi element', 'Элемент группы IVA в 3-м периоде'], 14),
          find(['The element of group VIIA in period 2', 'VIIA guruh va 2-davrdagi element', 'Элемент группы VIIA во 2-м периоде'], 9),
          find(['The element with atomic number 20', 'Tartib raqami 20 boʻlgan element', 'Элемент с порядковым номером 20'], 20),
          find(['The alkali metal of period 4', '4-davrdagi ishqoriy metall', 'Щелочной металл 4-го периода'], 19),
          find(['The noble gas that ends period 3', '3-davrni tugatuvchi inert gaz', 'Благородный газ, завершающий 3-й период'], 18),
          find(['Ruthenium', 'Ruteniy', 'Рутений'], 44),
        ],
      },
    ],
    quiz: [
      q(['How many periods are there?', 'Davriy jadvalda nechta davr bor?', 'Сколько периодов в таблице?'], [same('7'), same('8'), same('18')], 0, ['Seven rows.', 'Yettita qator.', 'Семь рядов.']),
      q(['What is the highest valency of sulfur (group VIA)?', 'Oltingugurtning (VIA guruh) yuqori valentligi?', 'Высшая валентность серы (группа VIA)?'], [same('II'), same('IV'), same('VI')], 2, ['It equals the group number.', 'Guruh raqamiga teng.', 'Равна номеру группы.']),
    ],
  },
]

/** Topic 4: chapter tests and exercises. */
const REVIEW: Lesson = {
  id: 'chapter-3-review',
  no: 4,
  page: 83,
  ...LESSON_TITLES['chapter-3-review'],
  points: [],
  activities: [
    {
      kind: 'problems',
      title: ['Problems', 'Masalalar', 'Задачи'],
      items: [
        ask(['In which period is the element with atomic number 15?', 'Tartib raqami 15 boʻlgan element nechanchi davrda?', 'В каком периоде элемент с номером 15?'], 3, NO_UNIT, ['Phosphorus: period 3, group VA.', 'Fosfor: 3-davr, VA guruh.', 'Фосфор: 3-й период, группа VA.']),
        ask(['How many electrons does that atom have?', 'Shu atomda nechta elektron bor?', 'Сколько электронов в этом атоме?'], 15, NO_UNIT, ['As many as its atomic number.', 'Tartib raqamiga teng.', 'Столько же, сколько порядковый номер.']),
        ask(['What mass of lithium is needed to make 1.2 mol of LiCl (2Li + Cl2 → 2LiCl)?', '1,2 mol LiCl olish uchun qancha litiy kerak (2Li + Cl2 → 2LiCl)?', 'Какая масса лития нужна для получения 1,2 моль LiCl (2Li + Cl2 → 2LiCl)?'], 8.4, ['g', 'g', 'г'], ['1.2 mol · 7 g/mol = 8.4 g', '1,2 mol · 7 g/mol = 8,4 g', '1,2 моль · 7 г/моль = 8,4 г']),
      ],
    },
    { kind: 'table', title: ['Look it up', 'Jadvaldan qidiring', 'Найдите по таблице'], tasks: [find(['Bromine', 'Brom', 'Бром'], 35), find(['Platinum', 'Platina', 'Платина'], 78), find(['Zinc', 'Rux', 'Цинк'], 30)] },
  ],
  quiz: LESSONS.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER3_LESSONS: Lesson[] = [...LESSONS, REVIEW]
