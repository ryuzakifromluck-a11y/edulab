/**
 * Grade 7 Chemistry, chapter II "Kimyoviy element, kimyoviy belgi", textbook pages 36–73
 * (topics 11–24). Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 */
import { LESSON_TITLES } from './titles.ts'
import type { Equation } from './chemistry.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })
/** The same option in all languages (numbers, formulas, symbols). */
const same = (v: string): Tri => [v, v, v]
const eq = (left: string[], right: string[], answer: number[]): Equation => ({ left, right, answer })
const ask = (question: Tri, answer: number, unit: Tri, why: Tri) => ({ question, answer, unit, why })

const NO_UNIT: Tri = ['(no unit)', '(birliksiz)', '(без единиц)']
const GRAM: Tri = ['g', 'g', 'г']
const MOL: Tri = ['mol', 'mol', 'моль']
const PERCENT: Tri = ['%', '%', '%']

export const CHAPTER2_TITLE: Tri = ['Chapter II. Chemical element and symbol', 'II bob. Kimyoviy element, kimyoviy belgi', 'Глава II. Химический элемент и символ']

const LESSONS: Lesson[] = [
  {
    id: 'atom',
    no: 11,
    page: 37,
    ...LESSON_TITLES['atom'],
    points: [
      ['"Atomos" means "indivisible" in ancient Greek. Democritus held that matter consists of tiny particles; Aristotle that it is continuous.', '"Atomos" qadimgi yunon tilida "boʻlinmas" degani. Demokrit modda mayda zarralardan iborat, Aristotel esa uzluksiz deb hisoblagan.', '«Атомос» по-древнегречески — «неделимый». Демокрит считал вещество состоящим из мельчайших частиц, Аристотель — непрерывным.'],
      ['Lomonosov wrote that substances consist of molecules and molecules of atoms, which move all the time.', 'Lomonosov moddalar molekulalardan, molekulalar atomlardan tuzilgan va ular toʻxtovsiz harakatda deb yozgan.', 'Ломоносов писал, что вещества состоят из молекул, молекулы — из атомов, и они непрерывно движутся.'],
      ['Dalton (1808) built an atomic theory: atoms of one element are alike and combine in small whole-number ratios.', 'Dalton (1808) atom nazariyasini yaratdi: bir element atomlari bir xil va kichik butun sonlar nisbatida birikadi.', 'Дальтон (1808) создал атомную теорию: атомы одного элемента одинаковы и соединяются в простых целых отношениях.'],
      ['Today we know atoms can be divided further: they contain protons, neutrons and electrons.', 'Bugun atomlar boʻlinishi maʼlum: ularda proton, neytron va elektronlar bor.', 'Сегодня известно, что атом делим: в нём есть протоны, нейтроны и электроны.'],
    ],
    activities: [
      {
        kind: 'order',
        title: ['Who came first?', 'Kim avval?', 'Кто был раньше?'],
        items: [
          { text: ['Democritus', 'Demokrit', 'Демокрит'], note: ['5th–4th century BC: indivisible atoms', 'miloddan avvalgi V–IV asr: boʻlinmas atomlar', 'V–IV вв. до н. э.: неделимые атомы'] },
          { text: ['Aristotle', 'Aristotel', 'Аристотель'], note: ['4th century BC: matter is continuous', 'miloddan avvalgi IV asr: materiya uzluksiz', 'IV в. до н. э.: материя непрерывна'] },
          { text: ['Beruni and Ibn Sina', 'Beruniy va Ibn Sino', 'Беруни и Ибн Сина'], note: ['around 1000: debate on dividing bodies', '1000-yillar atrofi: jismlarning boʻlinishi haqida bahs', 'около 1000 г.: спор о делимости тел'] },
          { text: ['Lomonosov', 'Lomonosov', 'Ломоносов'], note: ['1741: molecules made of atoms', '1741: atomlardan tuzilgan molekulalar', '1741: молекулы из атомов'] },
          { text: ['Dalton', 'Dalton', 'Дальтон'], note: ['1808: atomic theory', '1808: atom nazariyasi', '1808: атомная теория'] },
          { text: ['Thomson', 'Tomson', 'Томсон'], note: ['1897: the electron', '1897: elektron', '1897: электрон'] },
        ],
      },
    ],
    quiz: [
      q(
        ['What does the word "atom" mean?', '"Atom" soʻzi nimani anglatadi?', 'Что означает слово «атом»?'],
        [['Indivisible', 'Boʻlinmas', 'Неделимый'], ['Invisible', 'Koʻrinmas', 'Невидимый'], ['Heavy', 'Ogʻir', 'Тяжёлый']],
        0,
        ['Greek "atomos" is "indivisible".', 'Yunoncha "atomos" – boʻlinmas.', 'Греческое «атомос» — неделимый.'],
      ),
      q(
        ['Which of Dalton’s statements turned out to be wrong?', 'Daltonning qaysi fikri notoʻgʻri chiqdi?', 'Какое утверждение Дальтона оказалось неверным?'],
        [
          ['Atoms cannot be divided', 'Atomlar boʻlinmaydi', 'Атомы неделимы'],
          ['Matter consists of atoms', 'Materiya atomlardan iborat', 'Материя состоит из атомов'],
          ['Atoms combine in whole-number ratios', 'Atomlar butun sonlar nisbatida birikadi', 'Атомы соединяются в целых отношениях'],
        ],
        0,
        ['Atoms consist of smaller particles.', 'Atomlar yanada kichik zarralardan iborat.', 'Атомы состоят из более мелких частиц.'],
      ),
    ],
  },
  {
    id: 'atom-structure',
    no: 12,
    page: 41,
    ...LESSON_TITLES['atom-structure'],
    points: [
      ['Rutherford’s planetary model: a small positive nucleus in the middle and electrons moving around it.', 'Rezerfordning planetar modeli: markazda kichik musbat yadro, uning atrofida elektronlar.', 'Планетарная модель Резерфорда: маленькое положительное ядро и движущиеся вокруг электроны.'],
      ['The nucleus holds protons (+1) and neutrons (no charge). Electrons (−1) are outside it.', 'Yadroda protonlar (+1) va neytronlar (zaryadsiz) bor. Elektronlar (−1) yadrodan tashqarida.', 'В ядре — протоны (+1) и нейтроны (без заряда). Электроны (−1) находятся вне ядра.'],
      ['An atom has as many electrons as protons, so it is neutral.', 'Atomda elektronlar soni protonlar soniga teng, shuning uchun u neytral.', 'В атоме электронов столько же, сколько протонов, поэтому он нейтрален.'],
      ['Almost all the mass is in the nucleus: an electron is nearly 2000 times lighter than a proton.', 'Massaning deyarli hammasi yadroda: elektron protondan qariyb 2000 marta yengil.', 'Почти вся масса — в ядре: электрон почти в 2000 раз легче протона.'],
    ],
    activities: [{ kind: 'atom', title: ['Atom builder', 'Atom konstruktori', 'Конструктор атома'], targets: [{ z: 2, a: 4 }, { z: 6, a: 12 }, { z: 11, a: 23 }] }],
    quiz: [
      q(
        ['Which particle has a negative charge?', 'Qaysi zarra manfiy zaryadli?', 'Какая частица заряжена отрицательно?'],
        [['Proton', 'Proton', 'Протон'], ['Neutron', 'Neytron', 'Нейтрон'], ['Electron', 'Elektron', 'Электрон']],
        2,
        ['The electron carries −1.', 'Elektron zaryadi −1.', 'Заряд электрона −1.'],
      ),
      q(
        ['A sodium atom has 11 protons and 12 neutrons. How many electrons?', 'Natriy atomida 11 proton va 12 neytron bor. Elektronlar nechta?', 'В атоме натрия 11 протонов и 12 нейтронов. Сколько электронов?'],
        [same('11'), same('12'), same('23')],
        0,
        ['As many as there are protons.', 'Protonlar soniga teng.', 'Столько же, сколько протонов.'],
      ),
    ],
  },
  {
    id: 'element-and-symbol',
    no: 13,
    page: 44,
    ...LESSON_TITLES['element-and-symbol'],
    points: [
      ['A chemical element is a particular kind of atom. 118 elements are known.', 'Atomlarning muayyan turi kimyoviy elementdir. 118 ta element maʼlum.', 'Химический элемент — определённый вид атомов. Известно 118 элементов.'],
      ['The symbol comes from the Latin name: one capital letter, or a capital and a small one (Berzelius, 1813).', 'Belgi lotincha nomdan olinadi: bitta bosh harf yoki bosh va kichik harf (Berselius, 1813).', 'Символ берут из латинского названия: одна заглавная буква или заглавная и строчная (Берцелиус, 1813).'],
      ['Most of the Universe is hydrogen; the most common element of the Earth’s crust is oxygen.', 'Koinotda eng koʻp vodorod; Yer qobigʻida eng koʻp tarqalgan element kislorod.', 'Во Вселенной больше всего водорода, в земной коре — кислорода.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which symbol is it?', 'Bu qaysi belgi?', 'Какой это символ?'],
        groups: [same('C'), same('Ca'), same('Cl'), same('Cu')],
        items: [
          { text: ['Carbon (Carboneum)', 'Uglerod (Carboneum)', 'Углерод (Carboneum)'], group: 0 },
          { text: ['Calcium', 'Kalsiy', 'Кальций'], group: 1 },
          { text: ['Chlorine (Chlorum)', 'Xlor (Chlorum)', 'Хлор (Chlorum)'], group: 2 },
          { text: ['Copper (Cuprum)', 'Mis (Cuprum)', 'Медь (Cuprum)'], group: 3 },
        ],
      },
      {
        kind: 'sort',
        title: ['Symbols from Latin names', 'Lotincha nomlardan belgilar', 'Символы из латинских названий'],
        groups: [same('Ag'), same('Au'), same('Hg'), same('Na'), same('Sn')],
        items: [
          { text: ['Gold (Aurum)', 'Oltin (Aurum)', 'Золото (Aurum)'], group: 1 },
          { text: ['Sodium (Natrium)', 'Natriy (Natrium)', 'Натрий (Natrium)'], group: 3 },
          { text: ['Silver (Argentum)', 'Kumush (Argentum)', 'Серебро (Argentum)'], group: 0 },
          { text: ['Tin (Stannum)', 'Qalay (Stannum)', 'Олово (Stannum)'], group: 4 },
          { text: ['Mercury (Hydrargyrum)', 'Simob (Hydrargyrum)', 'Ртуть (Hydrargyrum)'], group: 2 },
        ],
      },
    ],
    quiz: [
      q(
        ['What is the symbol of oxygen?', 'Kislorodning belgisi qaysi?', 'Каков символ кислорода?'],
        [same('K'), same('O'), same('Os')],
        1,
        ['Oxygenium — O.', 'Oxygenium — O.', 'Oxygenium — O.'],
      ),
      q(
        ['Which way of writing a symbol is right?', 'Belgi qaysi variantda toʻgʻri yozilgan?', 'Какое написание символа верно?'],
        [same('MG'), same('mg'), same('Mg')],
        2,
        ['Capital first letter, small second letter.', 'Birinchi harf katta, ikkinchisi kichik.', 'Первая буква заглавная, вторая строчная.'],
      ),
    ],
  },
  {
    id: 'relative-atomic-mass',
    no: 14,
    page: 47,
    ...LESSON_TITLES['relative-atomic-mass'],
    points: [
      ['Atoms are far too light to count in grams, so their masses are compared instead.', 'Atomlar grammda hisoblash uchun juda yengil, shuning uchun massalari solishtiriladi.', 'Атомы слишком лёгкие для граммов, поэтому их массы сравнивают.'],
      ['The atomic mass unit u is 1/12 of the mass of a carbon atom: 1.66 · 10⁻²⁷ kg.', 'Massaning atom birligi u — uglerod atomi massasining 1/12 qismi: 1,66 · 10⁻²⁷ kg.', 'Атомная единица массы u — 1/12 массы атома углерода: 1,66 · 10⁻²⁷ кг.'],
      ['Ar shows how many times an atom is heavier than u. It has no unit: Ar(H) = 1, Ar(O) = 16.', 'Ar atom u dan necha marta ogʻirligini koʻrsatadi. Birligi yoʻq: Ar(H) = 1, Ar(O) = 16.', 'Ar показывает, во сколько раз атом тяжелее u. Единиц нет: Ar(H) = 1, Ar(O) = 16.'],
    ],
    activities: [
      {
        kind: 'problems',
        title: ['Compare the atoms', 'Atomlarni solishtiring', 'Сравните атомы'],
        items: [
          ask(['How many times is an oxygen atom (Ar = 16) heavier than a helium atom (Ar = 4)?', 'Kislorod atomi (Ar = 16) geliy atomidan (Ar = 4) necha marta ogʻir?', 'Во сколько раз атом кислорода (Ar = 16) тяжелее атома гелия (Ar = 4)?'], 4, NO_UNIT, ['16 : 4 = 4', '16 : 4 = 4', '16 : 4 = 4']),
          ask(['An atom has a mass of 9.296 · 10⁻²⁶ kg. Find Ar (u = 1.66 · 10⁻²⁷ kg).', 'Atom massasi 9,296 · 10⁻²⁶ kg. Ar ni toping (u = 1,66 · 10⁻²⁷ kg).', 'Масса атома 9,296 · 10⁻²⁶ кг. Найдите Ar (u = 1,66 · 10⁻²⁷ кг).'], 56, NO_UNIT, ['9.296 · 10⁻²⁶ : 1.66 · 10⁻²⁷ = 56: iron.', '9,296 · 10⁻²⁶ : 1,66 · 10⁻²⁷ = 56: temir.', '9,296 · 10⁻²⁶ : 1,66 · 10⁻²⁷ = 56: железо.']),
        ],
      },
    ],
    quiz: [
      q(
        ['What is the atomic mass unit?', 'Massaning atom birligi nima?', 'Что такое атомная единица массы?'],
        [
          ['1/12 of a carbon atom’s mass', 'Uglerod atomi massasining 1/12 qismi', '1/12 массы атома углерода'],
          ['The mass of an oxygen atom', 'Kislorod atomi massasi', 'Масса атома кислорода'],
          ['One gram', 'Bir gramm', 'Один грамм'],
        ],
        0,
        ['This is the unit of comparison used today.', 'Bu hozirgi taqqoslash birligi.', 'Это современная единица сравнения.'],
      ),
      q(['What is Ar(C)?', 'Ar(C) nechaga teng?', 'Чему равна Ar(C)?'], [same('6'), same('12'), same('14')], 1, ['Carbon: 12.', 'Uglerod: 12.', 'Углерод: 12.']),
    ],
  },
  {
    id: 'isotopes',
    no: 15,
    page: 49,
    ...LESSON_TITLES['isotopes'],
    points: [
      ['Z = number of protons (the place in the periodic table). A = protons + neutrons.', 'Z = protonlar soni (davriy jadvaldagi tartib raqami). A = protonlar + neytronlar.', 'Z — число протонов (номер в таблице). A — протоны + нейтроны.'],
      ['Isotopes: the same protons, different mass (carbon-12, -13, -14).', 'Izotoplar: protonlari bir xil, massasi har xil (uglerod-12, -13, -14).', 'Изотопы: протонов поровну, массы разные (углерод-12, -13, -14).'],
      ['Isobars: the same mass, different protons (K-40 and Ca-40). Isotones: the same neutrons (Cl-37 and Ca-40 have 20).', 'Izobarlar: massasi bir xil, protonlari har xil (K-40 va Ca-40). Izotonlar: neytronlari teng (Cl-37 va Ca-40 da 20 ta).', 'Изобары: масса одна, протоны разные (K-40 и Ca-40). Изотоны: нейтронов поровну (у Cl-37 и Ca-40 по 20).'],
      ['The atomic mass of an element is the average over its isotopes.', 'Elementning atom massasi uning izotoplari massalarining oʻrtachasi.', 'Атомная масса элемента — среднее по его изотопам.'],
    ],
    activities: [
      { kind: 'isotope', title: ['Why is chlorine 35.5?', 'Nega xlorda 35,5?', 'Почему у хлора 35,5?'] },
      { kind: 'atom', title: ['Build the isotopes', 'Izotoplarni yigʻing', 'Соберите изотопы'], targets: [{ z: 6, a: 14 }, { z: 17, a: 37 }, { z: 20, a: 40 }] },
    ],
    quiz: [
      q(
        ['Carbon-12 and carbon-14 are…', 'Uglerod-12 va uglerod-14 …', 'Углерод-12 и углерод-14 — это…'],
        [['Isotopes', 'Izotoplar', 'Изотопы'], ['Isobars', 'Izobarlar', 'Изобары'], ['Isotones', 'Izotonlar', 'Изотоны']],
        0,
        ['Same protons, different neutrons.', 'Protonlar bir xil, neytronlar har xil.', 'Протоны те же, нейтроны разные.'],
      ),
      q(
        ['How many neutrons are in Cl-37 (Z = 17)?', 'Cl-37 da (Z = 17) nechta neytron bor?', 'Сколько нейтронов в Cl-37 (Z = 17)?'],
        [same('17'), same('20'), same('37')],
        1,
        ['37 − 17 = 20.', '37 − 17 = 20.', '37 − 17 = 20.'],
      ),
    ],
  },
  {
    id: 'formula-and-valency',
    no: 16,
    page: 51,
    ...LESSON_TITLES['formula-and-valency'],
    points: [
      ['Valency is the number of other atoms an atom can hold. Hydrogen, always one, is the measure.', 'Valentlik — atomning boshqa atomlarni biriktira olish imkoniyati. Doim bir valentli vodorod oʻlchov birligi.', 'Валентность — способность атома присоединять другие. Мера — всегда одновалентный водород.'],
      ['The index (small number) counts atoms in a molecule; the coefficient (in front) counts molecules.', 'Indeks (pastdagi kichik son) molekuladagi atomlarni, koeffitsiyent (oldidagi son) molekulalarni sanaydi.', 'Индекс (внизу) считает атомы в молекуле, коэффициент (впереди) — молекулы.'],
      ['To write a formula: find the least common multiple of the valencies and divide it by each valency.', 'Formula tuzish: valentliklarning eng kichik umumiy karralisini topib, har bir valentlikka boʻling.', 'Чтобы составить формулу: найдите НОК валентностей и разделите на каждую.'],
    ],
    activities: [{ kind: 'formula', title: ['Formula builder', 'Formula tuzish', 'Составитель формул'] }],
    quiz: [
      q(['Silicon (IV) with nitrogen (III) gives…', 'Kremniy (IV) va azot (III) birikmasi…', 'Кремний (IV) с азотом (III) даёт…'], [same('SiN'), same('Si3N4'), same('Si4N3')], 1, ['LCM 12: 12 : 4 = 3, 12 : 3 = 4.', 'EKUK 12: 12 : 4 = 3, 12 : 3 = 4.', 'НОК 12: 12 : 4 = 3, 12 : 3 = 4.']),
      q(['What does 3H2O mean?', '3H2O nimani bildiradi?', 'Что означает 3H2O?'], [['3 molecules of water', '3 molekula suv', '3 молекулы воды'], ['3 atoms of hydrogen', '3 atom vodorod', '3 атома водорода'], ['A molecule with 3 oxygen atoms', '3 kislorod atomli molekula', 'Молекула с 3 атомами кислорода']], 0, ['The 3 in front is a coefficient.', 'Oldidagi 3 — koeffitsiyent.', 'Тройка впереди — коэффициент.']),
    ],
  },
  {
    id: 'molecular-mass',
    no: 17,
    page: 54,
    ...LESSON_TITLES['molecular-mass'],
    points: [
      ['A molecule is a group of bonded atoms. Molecules are always moving: Brownian motion and diffusion show it.', 'Molekula — oʻzaro bogʻlangan atomlar guruhi. Molekulalar doim harakatda: Broun harakati va diffuziya buni koʻrsatadi.', 'Молекула — группа связанных атомов. Молекулы всегда движутся: это показывают броуновское движение и диффузия.'],
      ['Diffusion is faster when it is warmer.', 'Harorat oshsa diffuziya tezlashadi.', 'При нагревании диффузия идёт быстрее.'],
      ['Mr is the sum of the atomic masses: Mr(H2O) = 2 · 1 + 16 = 18. It has no unit.', 'Mr — atom massalari yigʻindisi: Mr(H2O) = 2 · 1 + 16 = 18. Birligi yoʻq.', 'Mr — сумма атомных масс: Mr(H2O) = 2 · 1 + 16 = 18. Единиц нет.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-diffusion',
        title: ['Diffusion: a colour spreads by itself', 'Diffuziya: rang oʻzi tarqaladi', 'Диффузия: цвет расходится сам'],
        steps: [
          ['Pour water into both beakers.', 'Ikkala stakanga suv quying.', 'Налейте воду в оба стакана.'],
          ['Drop a little potassium permanganate into one without stirring.', 'Biriga ozgina kaliy permanganat soling, aralashtirmang.', 'В один бросьте немного перманганата калия, не перемешивая.'],
          ['Watch how the colour reaches the whole beaker.', 'Rang butun stakanga qanday tarqalishini kuzating.', 'Наблюдайте, как окраска заполняет стакан.'],
        ],
      },
      { kind: 'mass', title: ['Molecular mass and mass fraction', 'Molekulyar massa va massa ulushi', 'Молекулярная масса и массовая доля'], formulas: ['H2O', 'CO2', 'H2SO4', 'CaCO3', 'NaCl'] },
    ],
    quiz: [
      q(['Mr(H2SO4) = ?', 'Mr(H2SO4) = ?', 'Mr(H2SO4) = ?'], [same('49'), same('98'), same('100')], 1, ['2 + 32 + 4 · 16 = 98.', '2 + 32 + 4 · 16 = 98.', '2 + 32 + 4 · 16 = 98.']),
      q(['Which is an example of diffusion?', 'Qaysi biri diffuziyaga misol?', 'Что является примером диффузии?'], [['A smell spreading through a room', 'Hidning xonaga tarqalishi', 'Запах расходится по комнате'], ['A stone falling', 'Toshning tushishi', 'Камень падает'], ['A nail being bent', 'Mixning egilishi', 'Гвоздь гнут']], 0, ['Molecules of one substance move in among those of another.', 'Bir modda molekulalari boshqasi orasiga kiradi.', 'Молекулы одного вещества проникают между молекулами другого.']),
    ],
  },
  {
    id: 'simple-and-compound',
    no: 18,
    page: 56,
    ...LESSON_TITLES['simple-and-compound'],
    points: [
      ['A simple substance is made of atoms of one element (O2, Fe); a compound of different elements (H2O, CO2).', 'Oddiy modda bir element atomlaridan (O2, Fe), murakkab modda turli elementlardan (H2O, CO2) tuzilgan.', 'Простое вещество — из атомов одного элемента (O2, Fe), сложное — из разных (H2O, CO2).'],
      ['Allotropy: one element forms several simple substances, as carbon does (diamond, graphite).', 'Allotropiya: bitta element bir nechta oddiy modda hosil qiladi, masalan uglerod (olmos, grafit).', 'Аллотропия: один элемент образует несколько простых веществ, как углерод (алмаз, графит).'],
      ['In a mixture the substances keep their properties. In a compound they do not, and only a reaction can separate the elements.', 'Aralashmada moddalar xossasini saqlaydi. Birikmada saqlamaydi, elementlarni faqat reaksiya ajratadi.', 'В смеси вещества сохраняют свойства, в соединении — нет, и разделить элементы можно только реакцией.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-compound',
        title: ['Iron and sulfur: mixture, then compound', 'Temir va oltingugurt: avval aralashma, soʻng birikma', 'Железо и сера: смесь, затем соединение'],
        steps: [
          ['Put iron powder and sulfur into a test tube with the spoon. This is a mixture: the grey and the yellow can still be told apart.', 'Qoshiqcha bilan probirkaga temir kukuni va oltingugurt soling. Bu aralashma: kulrang va sariqni hali ajratsa boʻladi.', 'Ложечкой положите в пробирку порошок железа и серу. Это смесь: серое и жёлтое ещё различимы.'],
          ['Heat the tube with the spirit lamp.', 'Probirkani spirt lampasida qizdiring.', 'Нагрейте пробирку на спиртовке.'],
          ['Compare the dark substance that forms with what you put in.', 'Hosil boʻlgan qoramtir moddani boshlangʻich moddalar bilan solishtiring.', 'Сравните получившееся тёмное вещество с исходными.'],
        ],
      },
      {
        kind: 'sort',
        title: ['Simple or compound?', 'Oddiymi yoki murakkab?', 'Простое или сложное?'],
        groups: [['Simple', 'Oddiy', 'Простое'], ['Compound', 'Murakkab', 'Сложное']],
        items: [
          { text: same('O2'), group: 0 },
          { text: same('H2O'), group: 1 },
          { text: same('Fe'), group: 0 },
          { text: same('NaCl'), group: 1 },
          { text: same('O3'), group: 0 },
          { text: same('CO2'), group: 1 },
          { text: same('N2'), group: 0 },
          { text: same('NH3'), group: 1 },
        ],
      },
    ],
    quiz: [
      q(['Which is a compound?', 'Qaysi biri murakkab modda?', 'Что является сложным веществом?'], [same('O2'), same('CaCO3'), same('Cu')], 1, ['It contains three elements.', 'Unda uchta element bor.', 'В нём три элемента.']),
      q(['Oxygen and ozone are…', 'Kislorod va ozon…', 'Кислород и озон — это…'], [['Allotropes of one element', 'Bir elementning allotropik shakllari', 'Аллотропы одного элемента'], ['Isotopes', 'Izotoplar', 'Изотопы'], ['A mixture', 'Aralashma', 'Смесь']], 0, ['Both consist only of oxygen atoms.', 'Ikkalasi faqat kislorod atomlaridan.', 'Оба состоят только из атомов кислорода.']),
    ],
  },
  {
    id: 'mole',
    no: 19,
    page: 60,
    ...LESSON_TITLES['mole'],
    points: [
      ['One mole contains 6.02 · 10²³ particles: the Avogadro constant.', 'Bir molda 6,02 · 10²³ zarra bor: Avogadro doimiysi.', 'В одном моле 6,02 · 10²³ частиц — постоянная Авогадро.'],
      ['The molar mass M, in g/mol, has the same number as Mr: M(H2O) = 18 g/mol.', 'Molyar massa M (g/mol) son jihatidan Mr ga teng: M(H2O) = 18 g/mol.', 'Молярная масса M (г/моль) численно равна Mr: M(H2O) = 18 г/моль.'],
      ['n = m / M and N = n · Nₐ.', 'n = m / M va N = n · Nₐ.', 'n = m / M и N = n · Nₐ.'],
    ],
    activities: [
      { kind: 'mole', title: ['Mole converter', 'Mol hisoblagichi', 'Пересчёт молей'], formulas: ['H2O', 'Fe', 'NaCl', 'CO2', 'H2SO4'] },
      {
        kind: 'lab',
        preset: 'g7-weigh',
        title: ['Weigh 0.1 mol of table salt', '0,1 mol osh tuzini torting', 'Отвесьте 0,1 моль поваренной соли'],
        steps: [
          ['Work out the mass first: 0.1 mol · 58.5 g/mol = 5.85 g.', 'Avval massani hisoblang: 0,1 mol · 58,5 g/mol = 5,85 g.', 'Сначала посчитайте массу: 0,1 моль · 58,5 г/моль = 5,85 г.'],
          ['Put the weighing paper on the balance and switch the balance on.', 'Taroziga tortish qogʻozini qoʻying va tarozini yoqing.', 'Положите на весы бумагу для взвешивания и включите весы.'],
          ['Open the salt bottle, scoop salt with the spoon, tip it onto the paper and watch the reading.', 'Tuzli shishani oching, qoshiqcha bilan tuz oling, qogʻozga toʻking va koʻrsatkichni kuzating.', 'Откройте банку с солью, наберите соль ложечкой, высыпьте на бумагу и следите за показаниями.'],
        ],
      },
    ],
    quiz: [
      q(['What is the mass of 2 mol of water?', '2 mol suvning massasi qancha?', 'Какова масса 2 моль воды?'], [same('18 g'), same('36 g'), same('2 g')], 1, ['2 mol · 18 g/mol = 36 g.', '2 mol · 18 g/mol = 36 g.', '2 моль · 18 г/моль = 36 г.']),
      q(['How many particles are in 1 mol?', '1 molda nechta zarra bor?', 'Сколько частиц в 1 моль?'], [same('6.02 · 10²³'), same('1.66 · 10⁻²⁷'), same('118')], 0, ['The Avogadro constant.', 'Avogadro doimiysi.', 'Постоянная Авогадро.']),
    ],
  },
  {
    id: 'valency-practice',
    no: 20,
    page: 63,
    practical: true,
    ...LESSON_TITLES['valency-practice'],
    points: [
      ['In a two-element compound, valency × number of atoms is the same for both elements.', 'Ikki elementli birikmada valentlik × atomlar soni ikkala element uchun teng.', 'В бинарном соединении «валентность × число атомов» одинаково для обоих элементов.'],
      ['Example: in Cl2O5, oxygen is II, so 5 · 2 = 2 · x and chlorine is V.', 'Masalan: Cl2O5 da kislorod II, demak 5 · 2 = 2 · x, xlor V.', 'Пример: в Cl2O5 кислород II, значит 5 · 2 = 2 · x, хлор V.'],
      ['Compounds of two elements are called binary compounds.', 'Ikki elementdan iborat birikmalar binar birikmalar deyiladi.', 'Соединения из двух элементов называют бинарными.'],
    ],
    activities: [
      {
        kind: 'problems',
        title: ['What is the valency?', 'Valentligi nechaga teng?', 'Чему равна валентность?'],
        items: [
          ask(['Iron in Fe2O3 (oxygen is II)', 'Fe2O3 dagi temir (kislorod II)', 'Железо в Fe2O3 (кислород II)'], 3, NO_UNIT, ['3 · 2 = 2 · 3', '3 · 2 = 2 · 3', '3 · 2 = 2 · 3']),
          ask(['Nitrogen in NH3 (hydrogen is I)', 'NH3 dagi azot (vodorod I)', 'Азот в NH3 (водород I)'], 3, NO_UNIT, ['3 · 1 = 1 · 3', '3 · 1 = 1 · 3', '3 · 1 = 1 · 3']),
          ask(['Sulfur in SO3', 'SO3 dagi oltingugurt', 'Сера в SO3'], 6, NO_UNIT, ['3 · 2 = 1 · 6', '3 · 2 = 1 · 6', '3 · 2 = 1 · 6']),
          ask(['Phosphorus in P2O5', 'P2O5 dagi fosfor', 'Фосфор в P2O5'], 5, NO_UNIT, ['5 · 2 = 2 · 5', '5 · 2 = 2 · 5', '5 · 2 = 2 · 5']),
          ask(['Copper in Cu2O', 'Cu2O dagi mis', 'Медь в Cu2O'], 1, NO_UNIT, ['1 · 2 = 2 · 1', '1 · 2 = 2 · 1', '1 · 2 = 2 · 1']),
        ],
      },
      { kind: 'formula', title: ['Check with the formula builder', 'Formula tuzuvchida tekshiring', 'Проверьте составителем формул'] },
    ],
    quiz: [
      q(['The valency of carbon in CH4 is…', 'CH4 da uglerod valentligi…', 'Валентность углерода в CH4…'], [same('I'), same('II'), same('IV')], 2, ['It holds four hydrogen atoms.', 'U toʻrtta vodorod atomini biriktirgan.', 'Он удерживает четыре атома водорода.']),
      q(['The formula of aluminium oxide is…', 'Alyuminiy oksidining formulasi…', 'Формула оксида алюминия…'], [same('AlO'), same('Al2O3'), same('Al3O2')], 1, ['Al is III, O is II: LCM 6.', 'Al III, O II: EKUK 6.', 'Al III, O II: НОК 6.']),
    ],
  },
  {
    id: 'formula-calculations',
    no: 21,
    page: 65,
    practical: true,
    ...LESSON_TITLES['formula-calculations'],
    points: [
      ['Mass fraction of an element: ω = n · Ar / Mr, often written as a percentage.', 'Elementning massa ulushi: ω = n · Ar / Mr, koʻpincha foizda yoziladi.', 'Массовая доля элемента: ω = n · Ar / Mr, часто в процентах.'],
      ['Mass ratio: multiply each atomic mass by its number of atoms. In H2O, m(H) : m(O) = 1 : 8.', 'Massa nisbati: har bir atom massasini atomlar soniga koʻpaytiring. H2O da m(H) : m(O) = 1 : 8.', 'Массовое отношение: умножьте атомную массу на число атомов. В H2O m(H) : m(O) = 1 : 8.'],
    ],
    activities: [
      { kind: 'mass', title: ['Mass fractions', 'Massa ulushlari', 'Массовые доли'], formulas: ['Al(OH)3', 'H2O', 'CaO', 'SO2', 'CuSO4'] },
      {
        kind: 'problems',
        title: ['Solve', 'Yeching', 'Решите'],
        items: [
          ask(['What amount of substance is 11 g of CO2?', '11 g CO2 necha mol?', 'Сколько молей составляют 11 г CO2?'], 0.25, MOL, ['11 g : 44 g/mol = 0.25 mol', '11 g : 44 g/mol = 0,25 mol', '11 г : 44 г/моль = 0,25 моль']),
          ask(['20.1 g of mercury is 0.1 mol. What is its molar mass in g/mol?', '20,1 g simob 0,1 mol. Molyar massasi necha g/mol?', '20,1 г ртути — 0,1 моль. Какова молярная масса в г/моль?'], 201, ['g/mol', 'g/mol', 'г/моль'], ['20.1 : 0.1 = 201', '20,1 : 0,1 = 201', '20,1 : 0,1 = 201']),
          ask(['Mass fraction of oxygen in SiO2, per cent', 'SiO2 dagi kislorodning massa ulushi, foizda', 'Массовая доля кислорода в SiO2, в процентах'], 53.33, PERCENT, ['32 : 60 = 53.3 %', '32 : 60 = 53,3 %', '32 : 60 = 53,3 %']),
        ],
      },
    ],
    quiz: [
      q(['m(Al) : m(O) : m(H) in Al(OH)3', 'Al(OH)3 da m(Al) : m(O) : m(H)', 'm(Al) : m(O) : m(H) в Al(OH)3'], [same('1 : 3 : 3'), same('9 : 16 : 1'), same('27 : 16 : 1')], 1, ['27 : 48 : 3 = 9 : 16 : 1.', '27 : 48 : 3 = 9 : 16 : 1.', '27 : 48 : 3 = 9 : 16 : 1.']),
      q(['Mass fraction of hydrogen in water', 'Suvdagi vodorodning massa ulushi', 'Массовая доля водорода в воде'], [same('11.1 %'), same('66.7 %'), same('88.9 %')], 0, ['2 : 18 = 11.1 %.', '2 : 18 = 11,1 %.', '2 : 18 = 11,1 %.']),
    ],
  },
  {
    id: 'chemical-equations',
    no: 22,
    page: 67,
    ...LESSON_TITLES['chemical-equations'],
    points: [
      ['Reagents are written on the left of the arrow, products on the right.', 'Reagentlar strelkaning chap tomonida, mahsulotlar oʻng tomonida yoziladi.', 'Реагенты пишут слева от стрелки, продукты — справа.'],
      ['Three steps: say the reaction in words, write the formulas, balance with coefficients.', 'Uch qadam: reaksiyani soʻz bilan ifodalash, formulalarni yozish, koeffitsiyentlar bilan tenglashtirish.', 'Три шага: записать словами, записать формулы, расставить коэффициенты.'],
      ['Never change an index to balance an equation: that would change the substance.', 'Tenglashtirishda indeksni oʻzgartirmang: modda boshqa boʻlib qoladi.', 'Нельзя менять индексы: получится другое вещество.'],
    ],
    activities: [
      { kind: 'balance', title: ['Balance the equations', 'Tenglamalarni tenglashtiring', 'Уравняйте реакции'], equations: [eq(['C', 'O2'], ['CO2'], [1, 1, 1]), eq(['Mg', 'O2'], ['MgO'], [2, 1, 2]), eq(['Zn', 'HCl'], ['ZnCl2', 'H2'], [1, 2, 1, 1])] },
      {
        kind: 'lab',
        preset: 'g7-equations',
        title: ['Watch the reactions', 'Reaksiyalarni kuzating', 'Понаблюдайте реакции'],
        steps: [
          ['Heat the copper wire in the flame. It darkens: 2Cu + O2 → 2CuO.', 'Mis simni alangada qizdiring. U qorayadi: 2Cu + O2 → 2CuO.', 'Нагрейте медную проволоку в пламени. Она темнеет: 2Cu + O2 → 2CuO.'],
          ['Hold the magnesium ribbon with the tongs and set it alight: 2Mg + O2 → 2MgO.', 'Magniy lentasini qisqich bilan ushlab yoqing: 2Mg + O2 → 2MgO.', 'Возьмите ленту магния щипцами и подожгите: 2Mg + O2 → 2MgO.'],
          ['Put zinc into a test tube and add hydrochloric acid. A gas bubbles off: Zn + 2HCl → ZnCl2 + H2.', 'Probirkaga rux solib, xlorid kislota quying. Gaz ajraladi: Zn + 2HCl → ZnCl2 + H2.', 'Положите цинк в пробирку и добавьте соляную кислоту. Выделяется газ: Zn + 2HCl → ZnCl2 + H2.'],
        ],
      },
    ],
    quiz: [
      q(['Which equation is balanced?', 'Qaysi tenglama tenglashtirilgan?', 'Какое уравнение уравнено?'], [same('Mg + O2 → MgO'), same('2Mg + O2 → 2MgO'), same('Mg + O2 → MgO2 + O')], 1, ['2 Mg and 2 O on each side.', 'Har tomonda 2 Mg va 2 O.', 'По 2 Mg и 2 O с каждой стороны.']),
      q(['Which sign shows a gas being given off?', 'Gaz ajralishi qaysi belgi bilan koʻrsatiladi?', 'Каким знаком показывают выделение газа?'], [same('↓'), same('↑'), same('↔')], 1, ['↑ is a gas, ↓ a precipitate.', '↑ — gaz, ↓ — choʻkma.', '↑ — газ, ↓ — осадок.']),
    ],
  },
  {
    id: 'equation-practice',
    no: 23,
    page: 71,
    ...LESSON_TITLES['equation-practice'],
    points: [
      ['Mass is conserved: the products weigh as much as the reagents.', 'Massa saqlanadi: mahsulotlar massasi reagentlar massasiga teng.', 'Масса сохраняется: продукты весят столько же, сколько реагенты.'],
      ['Coefficients show the ratio of moles in which substances react.', 'Koeffitsiyentlar moddalar qanday mol nisbatida reaksiyaga kirishishini koʻrsatadi.', 'Коэффициенты показывают мольные отношения реагирующих веществ.'],
    ],
    activities: [
      {
        kind: 'balance',
        title: ['Balance the equations', 'Tenglamalarni tenglashtiring', 'Уравняйте реакции'],
        equations: [
          eq(['Fe', 'HCl'], ['FeCl2', 'H2'], [1, 2, 1, 1]),
          eq(['NH3'], ['N2', 'H2'], [2, 1, 3]),
          eq(['Fe', 'Cl2'], ['FeCl3'], [2, 3, 2]),
          eq(['N2', 'H2'], ['NH3'], [1, 3, 2]),
          eq(['CH4', 'O2'], ['CO2', 'H2O'], [1, 2, 1, 2]),
          eq(['Al', 'Cl2'], ['AlCl3'], [2, 3, 2]),
          eq(['P', 'O2'], ['P2O5'], [4, 5, 2]),
        ],
      },
      {
        kind: 'problems',
        title: ['Masses in a reaction', 'Reaksiyadagi massalar', 'Массы в реакции'],
        items: [
          ask(['6.4 g of copper reacts completely with 3.2 g of sulfur (Cu + S → CuS). What mass of product forms?', '6,4 g mis 3,2 g oltingugurt bilan toʻliq reaksiyaga kirishdi (Cu + S → CuS). Mahsulot massasi?', '6,4 г меди полностью реагируют с 3,2 г серы (Cu + S → CuS). Какова масса продукта?'], 9.6, GRAM, ['6.4 + 3.2 = 9.6 g', '6,4 + 3,2 = 9,6 g', '6,4 + 3,2 = 9,6 г']),
          ask(['How many moles of O2 turn 1 mol of N2 completely into NO2 (N2 + 2O2 → 2NO2)?', '1 mol N2 ni toʻliq NO2 ga aylantirish uchun necha mol O2 kerak (N2 + 2O2 → 2NO2)?', 'Сколько молей O2 нужно, чтобы превратить 1 моль N2 в NO2 (N2 + 2O2 → 2NO2)?'], 2, MOL, ['The coefficient of O2 is 2.', 'O2 oldidagi koeffitsiyent 2.', 'Коэффициент перед O2 равен 2.']),
        ],
      },
    ],
    quiz: [
      q(['Fill the gap: Ca + 2HCl → CaCl▢ + H2', 'Boʻsh joyni toʻldiring: Ca + 2HCl → CaCl▢ + H2', 'Заполните пропуск: Ca + 2HCl → CaCl▢ + H2'], [same('1'), same('2'), same('3')], 1, ['There are 2 Cl on the left.', 'Chapda 2 ta Cl bor.', 'Слева 2 атома Cl.']),
      q(['In 2H2 + O2 → 2H2O, how many moles of water come from 1 mol of O2?', '2H2 + O2 → 2H2O da 1 mol O2 dan necha mol suv hosil boʻladi?', 'В 2H2 + O2 → 2H2O сколько молей воды даёт 1 моль O2?'], [same('1'), same('2'), same('4')], 1, ['The ratio O2 : H2O is 1 : 2.', 'O2 : H2O = 1 : 2.', 'O2 : H2O = 1 : 2.']),
    ],
  },
]

/** Topic 24: chapter tests and exercises. */
const REVIEW: Lesson = {
  id: 'chapter-2-review',
  no: 24,
  page: 72,
  ...LESSON_TITLES['chapter-2-review'],
  points: [],
  activities: [
    {
      kind: 'problems',
      title: ['Problems', 'Masalalar', 'Задачи'],
      items: [
        ask(['What amount of substance is 20.8 g of chromium (Ar = 52)?', '20,8 g xrom (Ar = 52) necha mol?', 'Сколько молей в 20,8 г хрома (Ar = 52)?'], 0.4, MOL, ['20.8 : 52 = 0.4', '20,8 : 52 = 0,4', '20,8 : 52 = 0,4']),
        ask(['Mass of 6.02 · 10²³ molecules of methane, CH4', '6,02 · 10²³ ta metan (CH4) molekulasining massasi', 'Масса 6,02 · 10²³ молекул метана CH4'], 16, GRAM, ['That is 1 mol: 16 g.', 'Bu 1 mol: 16 g.', 'Это 1 моль: 16 г.']),
        ask(['Mass of 0.25 mol of Fe2O3', '0,25 mol Fe2O3 massasi', 'Масса 0,25 моль Fe2O3'], 40, GRAM, ['0.25 · 160 = 40', '0,25 · 160 = 40', '0,25 · 160 = 40']),
      ],
    },
  ],
  quiz: LESSONS.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER2_LESSONS: Lesson[] = [...LESSONS, REVIEW]
