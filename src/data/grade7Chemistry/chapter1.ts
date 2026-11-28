/**
 * Grade 7 Chemistry, chapter I "Moddalar" (Matter), textbook pages 6–35
 * (Respublika taʼlim markazi, Toshkent 2022). Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 */
import { LESSON_TITLES } from './titles.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })

const PHYSICAL: Tri = ['Physical', 'Fizik', 'Физическое']
const CHEMICAL: Tri = ['Chemical', 'Kimyoviy', 'Химическое']

export const CHAPTER1_TITLE: Tri = ['Chapter I. Matter', 'I bob. Moddalar', 'Глава I. Вещества']

export const CHAPTER1: Lesson[] = [
  {
    id: 'what-is-chemistry',
    no: 1,
    page: 7,
    ...LESSON_TITLES['what-is-chemistry'],
    points: [
      [
        'Chemistry studies the composition, structure and properties of substances and how they change.',
        'Kimyo moddalarning tarkibi, tuzilishi, xossalari va oʻzgarishlarini oʻrganadi.',
        'Химия изучает состав, строение и свойства веществ и их превращения.',
      ],
      [
        'It has two main tasks: to make substances and materials with useful properties, and to use the energy released in chemical changes.',
        'Ikki asosiy vazifasi bor: foydali xossali modda va materiallar olish hamda kimyoviy oʻzgarishlarda ajraladigan energiyadan foydalanish.',
        'У неё две главные задачи: получать вещества и материалы с полезными свойствами и использовать энергию химических превращений.',
      ],
      [
        'Ar-Razi first divided substances into mineral, plant and animal ones. Beruni compared precious stones by their specific weight. Ibn Sina used many substances to make medicines.',
        'Ar-Roziy moddalarni birinchi boʻlib mineral, oʻsimlik va hayvonot moddalariga ajratgan. Beruniy qimmatbaho toshlarning solishtirma ogʻirligini aniqlagan. Ibn Sino dori tayyorlashda koʻplab moddalardan foydalangan.',
        'Ар-Рази первым разделил вещества на минеральные, растительные и животные. Беруни сравнивал драгоценные камни по удельному весу. Ибн Сина использовал множество веществ для лекарств.',
      ],
    ],
    activities: [
      {
        kind: 'order',
        title: ['Put the history of chemistry in order', 'Kimyo tarixini tartib bilan joylashtiring', 'Расставьте периоды истории химии по порядку'],
        items: [
          { text: ['Before alchemy', 'Alkimyodan oldingi davr', 'Доалхимический период'], note: ['until the 3rd century BC: crafts', 'miloddan avvalgi III asrgacha: hunarmandchilik', 'до III века до н. э.: ремёсла'] },
          { text: ['Alchemy', 'Alkimyo davri', 'Алхимия'], note: ['3rd century BC – 17th century', 'miloddan avvalgi III asr – XVII asr', 'III в. до н. э. – XVII в.'] },
          { text: ['Birth of scientific chemistry', 'Ilmiy kimyoning tugʻilishi', 'Рождение научной химии'], note: ['16th–18th centuries', 'XVI–XVIII asrlar', 'XVI–XVIII века'] },
          { text: ['Discovery of the main laws', 'Asosiy qonuniyatlar kashf etilishi', 'Открытие основных законов'], note: ['1789–1860', '1789–1860-yillar', '1789–1860 гг.'] },
          { text: ['Classical chemistry', 'Klassik kimyo davri', 'Классический период'], note: ['1860 – end of the 19th century', '1860-yil – XIX asr oxiri', '1860 г. – конец XIX века'] },
          { text: ['Modern period', 'Zamonaviy davr', 'Современный период'], note: ['20th century – today', 'XX asr boshidan hozirgacha', 'с XX века по сей день'] },
        ],
      },
    ],
    quiz: [
      q(
        ['What does chemistry study?', 'Kimyo nimani oʻrganadi?', 'Что изучает химия?'],
        [
          ['Substances and how they change', 'Moddalar va ularning oʻzgarishlarini', 'Вещества и их превращения'],
          ['Only living things', 'Faqat tirik organizmlarni', 'Только живые организмы'],
          ['Stars and planets', 'Yulduz va sayyoralarni', 'Звёзды и планеты'],
        ],
        0,
        ['Substances, their properties and changes are the subject of chemistry.', 'Moddalar, ularning xossalari va oʻzgarishlari kimyo predmetidir.', 'Предмет химии — вещества, их свойства и превращения.'],
      ),
      q(
        ['Who divided substances into mineral, plant and animal ones?', 'Moddalarni mineral, oʻsimlik va hayvonot moddalariga kim ajratgan?', 'Кто разделил вещества на минеральные, растительные и животные?'],
        [
          ['Beruni', 'Beruniy', 'Беруни'],
          ['Ar-Razi', 'Ar-Roziy', 'Ар-Рази'],
          ['Al-Kindi', 'Al-Kindiy', 'Аль-Кинди'],
        ],
        1,
        ['Abu Bakr ar-Razi made this first classification.', 'Bu birinchi tasnifni Abu Bakr ar-Roziy bergan.', 'Эту первую классификацию дал Абу Бакр ар-Рази.'],
      ),
    ],
  },
  {
    id: 'matter-and-properties',
    no: 2,
    page: 12,
    ...LESSON_TITLES['matter-and-properties'],
    points: [
      [
        'A body has mass, shape and volume. Bodies are made of substances: a nail is a body, iron is a substance.',
        'Jism massa, shakl va hajmga ega. Jismlar moddalardan tashkil topgan: mix – jism, temir – modda.',
        'Тело имеет массу, форму и объём. Тела состоят из веществ: гвоздь — тело, железо — вещество.',
      ],
      [
        'Physical properties can be sensed or measured: colour, smell, density, melting and boiling points, electrical conductivity.',
        'Fizik xossalarni sezgi aʼzolari bilan bilish yoki oʻlchash mumkin: rang, hid, zichlik, erish va qaynash harorati, elektr oʻtkazuvchanlik.',
        'Физические свойства воспринимаются или измеряются: цвет, запах, плотность, температуры плавления и кипения, электропроводность.',
      ],
      [
        'Chemical properties show how a substance can turn into new substances: burning, rusting, a cut potato going brown.',
        'Kimyoviy xossalar moddaning yangi modda hosil qilish qobiliyatini koʻrsatadi: yonish, zanglash, archilgan kartoshkaning qorayishi.',
        'Химические свойства показывают, как вещество превращается в новые: горение, ржавление, потемнение очищенного картофеля.',
      ],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Body or substance?', 'Jismmi yoki modda?', 'Тело или вещество?'],
        groups: [
          ['Body', 'Jism', 'Тело'],
          ['Substance', 'Modda', 'Вещество'],
        ],
        items: [
          { text: ['Nail', 'Mix', 'Гвоздь'], group: 0 },
          { text: ['Iron', 'Temir', 'Железо'], group: 1 },
          { text: ['Glass cup', 'Shisha stakan', 'Стеклянный стакан'], group: 0 },
          { text: ['Water', 'Suv', 'Вода'], group: 1 },
          { text: ['Copper wire', 'Mis sim', 'Медная проволока'], group: 0 },
          { text: ['Sugar', 'Shakar', 'Сахар'], group: 1 },
          { text: ['Spoon', 'Qoshiq', 'Ложка'], group: 0 },
          { text: ['Oxygen', 'Kislorod', 'Кислород'], group: 1 },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-starch',
        title: ['A chemical property: the secret message', 'Kimyoviy xossa: maxfiy xabar', 'Химическое свойство: тайное послание'],
        steps: [
          ['Pour a little starch solution into one test tube and water into the other.', 'Bir probirkaga ozgina kraxmal eritmasi, ikkinchisiga suv quying.', 'Налейте в одну пробирку немного раствора крахмала, в другую — воду.'],
          ['Add a few crystals of iodine to each tube.', 'Har bir probirkaga bir nechta yod kristali soling.', 'Бросьте в каждую пробирку несколько кристаллов йода.'],
          ['Compare the colours. Starch turns blue with iodine: this is how the hidden letters of the message appear.', 'Ranglarni solishtiring. Kraxmal yod taʼsirida koʻkaradi: maxfiy xabardagi harflar shunday koʻrinadi.', 'Сравните цвета. Крахмал с йодом синеет: так проявляются буквы тайного послания.'],
        ],
      },
    ],
    quiz: [
      q(
        ['Which is a physical property?', 'Qaysi biri fizik xossa?', 'Что является физическим свойством?'],
        [
          ['Burning', 'Yonish', 'Горение'],
          ['Density', 'Zichlik', 'Плотность'],
          ['Rusting', 'Zanglash', 'Ржавление'],
        ],
        1,
        ['Density is measured without making a new substance.', 'Zichlik yangi modda hosil qilmasdan oʻlchanadi.', 'Плотность измеряют, не получая нового вещества.'],
      ),
      q(
        ['Which of these is a substance?', 'Qaysi biri modda?', 'Что из этого — вещество?'],
        [
          ['Aluminium', 'Alyuminiy', 'Алюминий'],
          ['Saucepan', 'Qozon', 'Кастрюля'],
          ['Key', 'Kalit', 'Ключ'],
        ],
        0,
        ['A saucepan and a key are bodies made of substances.', 'Qozon va kalit – moddalardan yasalgan jismlar.', 'Кастрюля и ключ — тела из веществ.'],
      ),
    ],
  },
  {
    id: 'lab-safety',
    no: 3,
    page: 14,
    ...LESSON_TITLES['lab-safety'],
    points: [
      ['Never taste substances or touch them with bare hands. To smell one, fan the vapour towards you with your hand.', 'Moddalarni tatib koʻrmang va qoʻl bilan ushlamang. Hidlash uchun bugʻini kaftingiz bilan oʻzingizga yelping.', 'Не пробуйте вещества на вкус и не трогайте руками. Чтобы понюхать, подгоняйте пары к себе ладонью.'],
      ['Point the mouth of a heated test tube away from yourself and from other people.', 'Qizdirilayotgan probirka ogʻzini oʻzingiz va boshqalardan teskari tomonga qarating.', 'Отверстие нагреваемой пробирки направляйте от себя и от других.'],
      ['To dilute an acid, pour the acid into water slowly, never water into concentrated acid.', 'Kislotani suyultirishda kislotani suvga oz-ozdan quying, konsentrlangan kislotaga suv quymang.', 'При разбавлении приливайте кислоту в воду понемногу, а не воду в концентрированную кислоту.'],
      ['Do not return unused reagent to the bottle or pour waste into the sink. Keep your place clean and switch off heaters after work.', 'Ortgan reaktivni shishaga qaytarmang, qoldiqlarni rakovinaga toʻkmang. Ish joyini toza saqlang, ishdan soʻng isitgichlarni oʻchiring.', 'Не возвращайте остатки реактивов в склянку и не выливайте отходы в раковину. Держите место в чистоте, выключайте нагреватели.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Allowed or forbidden?', 'Mumkinmi yoki taqiqlanadimi?', 'Можно или нельзя?'],
        groups: [
          ['Allowed', 'Mumkin', 'Можно'],
          ['Forbidden', 'Taqiqlanadi', 'Нельзя'],
        ],
        items: [
          { text: ['Wearing goggles when heating acids', 'Kislotani qizdirishda koʻzoynak taqish', 'Надевать очки при нагревании кислот'], group: 0 },
          { text: ['Tasting a white powder to find out what it is', 'Oq kukun nimaligini bilish uchun tatib koʻrish', 'Пробовать белый порошок на вкус'], group: 1 },
          { text: ['Taking only as much substance as needed', 'Moddani kerakli miqdorda olish', 'Брать вещества столько, сколько нужно'], group: 0 },
          { text: ['Pouring leftovers back into the reagent bottle', 'Ortgan reaktivni shishaga qaytarib quyish', 'Сливать остатки обратно в склянку'], group: 1 },
          { text: ['Eating in the chemistry room', 'Kimyo xonasida ovqatlanish', 'Есть в кабинете химии'], group: 1 },
          { text: ['Leaning over a vessel in which a reaction is going on', 'Reaksiya ketayotgan idishga engashib qarash', 'Наклоняться над сосудом, где идёт реакция'], group: 1 },
          { text: ['Smelling by fanning the vapour with your hand', 'Bugʻni qoʻl bilan yelpib hidlash', 'Нюхать, подгоняя пары ладонью'], group: 0 },
          { text: ['Putting out a spirit lamp by blowing on it', 'Spirt lampasini puflab oʻchirish', 'Задувать спиртовку'], group: 1, why: ['Cover it with its cap.', 'Qalpoqchasi bilan yoping.', 'Накройте её колпачком.'] },
        ],
      },
    ],
    quiz: [
      q(
        ['How do you put out a spirit lamp?', 'Spirt lampasi qanday oʻchiriladi?', 'Как потушить спиртовку?'],
        [
          ['Blow it out', 'Puflab', 'Задуть'],
          ['Cover the wick with the cap', 'Pilikni qalpoqcha bilan yopib', 'Накрыть фитиль колпачком'],
          ['Pour water on it', 'Suv quyib', 'Залить водой'],
        ],
        1,
        ['The cap cuts off the air, so the flame goes out safely.', 'Qalpoqcha havoni toʻsadi va alanga xavfsiz oʻchadi.', 'Колпачок перекрывает воздух, и пламя гаснет безопасно.'],
      ),
      q(
        ['A fire starts at the desk. What may be used?', 'Stolda yongʻin chiqdi. Nimadan foydalanish mumkin?', 'На столе начался пожар. Чем тушить?'],
        [
          ['Sand or a fire blanket', 'Qum yoki yopqich', 'Песок или покрывало'],
          ['A fan', 'Ventilyator', 'Вентилятор'],
          ['Paper', 'Qogʻoz', 'Бумага'],
        ],
        0,
        ['Remove the source, then cover with sand or a blanket; use an extinguisher if the flame spreads.', 'Avval manbani oʻchiring, soʻng qum seping yoki yopqich yoping; alanga yoyilsa, oʻt oʻchirgich ishlating.', 'Уберите источник, засыпьте песком или накройте; если огонь растёт — огнетушитель.'],
      ),
    ],
  },
  {
    id: 'stand-and-burners',
    no: 4,
    page: 16,
    practical: true,
    ...LESSON_TITLES['stand-and-burners'],
    points: [
      ['The stand has a base and a rod; clamps and rings are fixed to the rod and can be moved up and down.', 'Shtativ taglik va oʻzakdan iborat; oʻzakka qisqich va halqalar mahkamlanadi, ularni yuqoriga-pastga surish mumkin.', 'Штатив состоит из основания и стержня; лапки и кольца крепятся на стержне и передвигаются.'],
      ['A spirit lamp has a vessel for spirit (filled to about half), a metal disc, a wick and a cap.', 'Spirt lampasi spirt quyiladigan idish (taxminan yarmigacha), metall disk, pilik va qalpoqchadan iborat.', 'Спиртовка: резервуар (заполняют примерно наполовину), металлический диск, фитиль и колпачок.'],
      ['The top of a flame is the hottest part. Warm the whole test tube first, then heat where the substance is.', 'Alanganing yuqori qismi eng issiq. Avval probirkani butunlay isiting, soʻng modda turgan joyini qizdiring.', 'Самая горячая часть пламени — верхняя. Сначала прогрейте всю пробирку, затем место с веществом.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-apparatus',
        title: ['Set up and heat', 'Yigʻing va qizdiring', 'Соберите и нагрейте'],
        steps: [
          ['Pour water into the large test tube, about a third of it.', 'Katta probirkaning taxminan uchdan bir qismigacha suv quying.', 'Налейте воду в большую пробирку примерно на треть.'],
          ['Fix the test tube in the clamp of the stand, or hold it with the test tube holder.', 'Probirkani shtativ qisqichiga mahkamlang yoki probirka tutqich bilan ushlang.', 'Закрепите пробирку в лапке штатива или возьмите держателем.'],
          ['Put the spirit lamp under it, take off the cap and light it with a match.', 'Ostiga spirt lampasini qoʻying, qalpoqchasini olib, gugurt bilan yoqing.', 'Поставьте под неё спиртовку, снимите колпачок и зажгите спичкой.'],
          ['Watch the water until it boils, then put the cap back on the lamp. Try the gas burner too.', 'Suv qaynaguncha kuzating, soʻng lampa qalpoqchasini yoping. Gaz gorelkasini ham sinab koʻring.', 'Наблюдайте до кипения, затем накройте спиртовку колпачком. Попробуйте и газовую горелку.'],
        ],
      },
    ],
    quiz: [
      q(
        ['Which part of the flame is hottest?', 'Alanganing qaysi qismi eng issiq?', 'Какая часть пламени самая горячая?'],
        [
          ['The lower part', 'Pastki qismi', 'Нижняя'],
          ['The upper part', 'Yuqori qismi', 'Верхняя'],
          ['All are equal', 'Hammasi bir xil', 'Все одинаковы'],
        ],
        1,
        ['The gases burn completely at the top, so it is hottest there.', 'Yuqorida gazlar toʻliq yonadi, shuning uchun u yer eng issiq.', 'Вверху газы сгорают полностью, поэтому там горячее всего.'],
      ),
      q(
        ['Where should the mouth of a heated test tube point?', 'Qizdirilayotgan probirka ogʻzi qayerga qaratiladi?', 'Куда направлять отверстие нагреваемой пробирки?'],
        [
          ['Away from all people', 'Hech kim yoʻq tomonga', 'Туда, где никого нет'],
          ['Towards yourself', 'Oʻzingizga', 'К себе'],
          ['Towards your neighbour', 'Yoningizdagiga', 'К соседу'],
        ],
        0,
        ['Hot liquid can spurt out of the tube.', 'Issiq suyuqlik probirkadan sachrashi mumkin.', 'Горячая жидкость может выплеснуться.'],
      ),
    ],
  },
  {
    id: 'pure-substances-and-mixtures',
    no: 5,
    page: 20,
    ...LESSON_TITLES['pure-substances-and-mixtures'],
    points: [
      ['A pure substance has the same composition and properties throughout: distilled water, table salt, oxygen.', 'Sof moddaning tarkibi va xossalari butun hajmi boʻyicha bir xil: distillangan suv, osh tuzi, kislorod.', 'У чистого вещества состав и свойства одинаковы во всём объёме: дистиллированная вода, соль, кислород.'],
      ['In a mixture each substance keeps its own properties. In a homogeneous mixture the parts cannot be seen (salt water); in a heterogeneous one they can (sand in water).', 'Aralashmada har bir modda oʻz xossasini saqlaydi. Gomogen aralashmada qismlar koʻrinmaydi (shoʻr suv), geterogenda koʻrinadi (suvdagi qum).', 'В смеси каждое вещество сохраняет свои свойства. В гомогенной смеси частей не видно (солёная вода), в гетерогенной — видно (песок в воде).'],
      ['Mixtures are separated by physical methods: filtering, settling and decanting, evaporating, distilling, using a magnet, chromatography.', 'Aralashmalar fizik usullar bilan ajratiladi: filtrlash, tindirib quyib olish, bugʻlatish, haydash, magnit, xromatografiya.', 'Смеси разделяют физическими способами: фильтрование, отстаивание, выпаривание, дистилляция, магнит, хроматография.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Pure substance or mixture?', 'Sof moddami yoki aralashmami?', 'Чистое вещество или смесь?'],
        groups: [
          ['Pure substance', 'Sof modda', 'Чистое вещество'],
          ['Mixture', 'Aralashma', 'Смесь'],
        ],
        items: [
          { text: ['Distilled water', 'Distillangan suv', 'Дистиллированная вода'], group: 0 },
          { text: ['Sea water', 'Dengiz suvi', 'Морская вода'], group: 1 },
          { text: ['Air', 'Havo', 'Воздух'], group: 1 },
          { text: ['Oxygen', 'Kislorod', 'Кислород'], group: 0 },
          { text: ['Milk', 'Sut', 'Молоко'], group: 1 },
          { text: ['Iron', 'Temir', 'Железо'], group: 0 },
          { text: ['Granite', 'Granit', 'Гранит'], group: 1 },
          { text: ['Nitrogen', 'Azot', 'Азот'], group: 0 },
        ],
      },
      { kind: 'separate', title: ['Separate the mixture', 'Aralashmani ajrating', 'Разделите смесь'] },
    ],
    quiz: [
      q(
        ['How can you get salt back from salt water?', 'Shoʻr suvdan tuzni qanday ajratib olish mumkin?', 'Как получить соль из солёной воды?'],
        [
          ['Filtering', 'Filtrlash', 'Фильтрованием'],
          ['Evaporating the water', 'Suvni bugʻlatish', 'Выпариванием воды'],
          ['Using a magnet', 'Magnit bilan', 'Магнитом'],
        ],
        1,
        ['Dissolved salt passes through a filter, but stays behind when water evaporates.', 'Erigan tuz filtrdan oʻtadi, suv bugʻlanganda esa qoladi.', 'Растворённая соль проходит через фильтр, но остаётся при выпаривании.'],
      ),
      q(
        ['Which is a heterogeneous mixture?', 'Qaysi biri geterogen aralashma?', 'Какая смесь гетерогенная?'],
        [
          ['Sugar solution', 'Shakarli suv', 'Раствор сахара'],
          ['Iron filings with sulfur', 'Temir qirindisi va oltingugurt', 'Железные опилки с серой'],
          ['Salt solution', 'Tuzli suv', 'Раствор соли'],
        ],
        1,
        ['You can see both substances in it.', 'Unda ikkala modda ham koʻrinadi.', 'В ней видны оба вещества.'],
      ),
    ],
  },
  {
    id: 'salt-purification',
    no: 6,
    page: 24,
    practical: true,
    ...LESSON_TITLES['salt-purification'],
    points: [
      ['Salt dissolves in water, but sand does not. That difference lets us separate them.', 'Tuz suvda eriydi, qum esa erimaydi. Ajratish shu farqqa asoslanadi.', 'Соль растворяется в воде, а песок нет. На этом различии основано разделение.'],
      ['The clear liquid that passes through the filter is the filtrate. The filter is folded into a cone and sits about 0.5 cm below the rim of the funnel.', 'Filtrdan oʻtgan tiniq suyuqlik filtrat deyiladi. Filtr konus shaklida buklanadi va voronka chetidan 0,5 sm pastda turadi.', 'Прозрачная жидкость после фильтра — фильтрат. Фильтр складывают конусом, он на 0,5 см ниже края воронки.'],
      ['Stop heating the filtrate when crystals start to appear, and stir so it does not spatter.', 'Kristallar hosil boʻla boshlashi bilan qizdirishni toʻxtating, sachramasligi uchun aralashtirib turing.', 'Прекратите нагрев, когда появятся кристаллы; перемешивайте, чтобы не разбрызгивалось.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-salt',
        title: ['Dissolve, filter, evaporate', 'Eritish, filtrlash, bugʻlatish', 'Растворение, фильтрование, выпаривание'],
        steps: [
          ['Pour water into the small beaker, add the crude salt a little at a time and stir with the glass rod.', 'Kichik stakanga suv quying, ifloslangan tuzni oz-ozdan soling va shisha tayoqcha bilan aralashtiring.', 'Налейте воду в малый стакан, понемногу добавляйте загрязнённую соль и мешайте стеклянной палочкой.'],
          ['Click the filter paper to fold it and put it into the funnel. Set the funnel on the ring above the large beaker.', 'Filtr qogʻozini buklash uchun ustiga bosing va voronkaga soling. Voronkani katta stakan ustidagi halqaga oʻrnating.', 'Нажмите на фильтр, чтобы сложить его, и вложите в воронку. Поставьте воронку на кольцо над большим стаканом.'],
          ['Pour the cloudy solution into the funnel along the glass rod. What stays on the paper?', 'Loyqa eritmani shisha tayoqcha boʻylab voronkaga quying. Qogʻozda nima qoladi?', 'Лейте мутный раствор в воронку по палочке. Что остаётся на бумаге?'],
          ['Pour the filtrate into the evaporating dish, put it on the ring and heat with the spirit lamp until crystals appear.', 'Filtratni chinni kosachaga quying, halqaga oʻrnating va kristall hosil boʻlguncha spirt lampasida qizdiring.', 'Перелейте фильтрат в выпарительную чашку, поставьте на кольцо и грейте до появления кристаллов.'],
        ],
      },
    ],
    quiz: [
      q(
        ['What remains on the filter paper?', 'Filtr qogʻozida nima qoladi?', 'Что остаётся на фильтре?'],
        [
          ['Dissolved salt', 'Erigan tuz', 'Растворённая соль'],
          ['Sand and other insoluble dirt', 'Qum va boshqa erimaydigan qoʻshimchalar', 'Песок и другие нерастворимые примеси'],
          ['Water', 'Suv', 'Вода'],
        ],
        1,
        ['Insoluble particles are too large for the pores of the paper.', 'Erimaydigan zarrachalar qogʻoz teshiklaridan oʻtolmaydi.', 'Нерастворимые частицы не проходят через поры бумаги.'],
      ),
      q(
        ['What is the order of the work?', 'Ish qaysi tartibda bajariladi?', 'Каков порядок работы?'],
        [
          ['Evaporate, dissolve, filter', 'Bugʻlatish, eritish, filtrlash', 'Выпаривание, растворение, фильтрование'],
          ['Filter, evaporate, dissolve', 'Filtrlash, bugʻlatish, eritish', 'Фильтрование, выпаривание, растворение'],
          ['Dissolve, filter, evaporate', 'Eritish, filtrlash, bugʻlatish', 'Растворение, фильтрование, выпаривание'],
        ],
        2,
        ['First the salt goes into water, then dirt is removed, then water is driven off.', 'Avval tuz eritiladi, soʻng qoʻshimchalar ajratiladi, keyin suv bugʻlatiladi.', 'Сначала растворяют соль, затем убирают примеси, потом удаляют воду.'],
      ),
    ],
  },
  {
    id: 'changes-of-state',
    no: 7,
    page: 26,
    ...LESSON_TITLES['changes-of-state'],
    points: [
      ['A solid has its own shape and volume; a liquid keeps its volume but takes the shape of the vessel; a gas fills the whole vessel.', 'Qattiq modda oʻz shakli va hajmiga ega; suyuqlik hajmini saqlab, idish shaklini oladi; gaz butun idishni egallaydi.', 'Твёрдое тело сохраняет форму и объём; жидкость — объём, но не форму; газ занимает весь сосуд.'],
      ['Melting and freezing, boiling or evaporation and condensation are physical changes: the substance stays the same.', 'Erish va qotish, bugʻlanish va kondensatsiya fizik oʻzgarishlardir: modda oʻzgarmaydi.', 'Плавление и затвердевание, испарение и конденсация — физические изменения: вещество то же.'],
      ['Sublimation is passing from solid straight to gas, as iodine, naphthalene and dry ice do.', 'Sublimatlanish – qattiq holatdan toʻgʻridan toʻgʻri gazga oʻtish: yod, naftalin, quruq muz.', 'Возгонка — переход из твёрдого состояния сразу в газ: йод, нафталин, сухой лёд.'],
      ['At normal pressure (101.3 kPa) water freezes at 0 °C and boils at 100 °C.', 'Normal bosimda (101,3 kPa) suv 0 °C da muzlaydi va 100 °C da qaynaydi.', 'При нормальном давлении (101,3 кПа) вода замерзает при 0 °C и кипит при 100 °C.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-states',
        title: ['Boil water, sublime iodine', 'Suvni qaynating, yodni sublimatlang', 'Вскипятите воду, возгоните йод'],
        steps: [
          ['Pour water into the beaker and put the thermometer in it. Note the temperature.', 'Stakanga suv quyib, termometrni soling. Haroratni yozib oling.', 'Налейте воду в стакан и опустите термометр. Запишите температуру.'],
          ['Set the beaker on the gauze on the ring and heat it with the spirit lamp.', 'Stakanni halqadagi toʻrga qoʻyib, spirt lampasida qizdiring.', 'Поставьте стакан на сетку на кольце и нагревайте спиртовкой.'],
          ['Watch the thermometer while the water boils. Does the temperature keep rising?', 'Suv qaynayotganda termometrni kuzating. Harorat koʻtarilishda davom etadimi?', 'Следите за термометром при кипении. Растёт ли температура дальше?'],
          ['Put a little iodine into the test tube and warm it gently. Look for violet vapour and crystals higher up.', 'Probirkaga ozgina yod solib, ohista isiting. Binafsha bugʻ va yuqorida hosil boʻlgan kristallarni kuzating.', 'Положите немного йода в пробирку и осторожно нагрейте. Ищите фиолетовый пар и кристаллы выше.'],
        ],
      },
    ],
    quiz: [
      q(
        ['What is sublimation?', 'Sublimatlanish nima?', 'Что такое возгонка?'],
        [
          ['Solid → gas directly', 'Qattiq → toʻgʻridan toʻgʻri gaz', 'Твёрдое → сразу газ'],
          ['Gas → liquid', 'Gaz → suyuqlik', 'Газ → жидкость'],
          ['Liquid → solid', 'Suyuqlik → qattiq', 'Жидкость → твёрдое'],
        ],
        0,
        ['The solid skips the liquid state.', 'Qattiq modda suyuq holatni chetlab oʻtadi.', 'Твёрдое вещество минует жидкое состояние.'],
      ),
      q(
        ['Water boils into steam. What happens to its molecules?', 'Suv bugʻga aylandi. Molekulalari oʻzgaradimi?', 'Вода превратилась в пар. Изменились ли молекулы?'],
        [
          ['They become other molecules', 'Boshqa molekulaga aylanadi', 'Стали другими'],
          ['They stay the same but move far apart', 'Oʻzgarmaydi, faqat uzoqlashadi', 'Те же, но разошлись дальше'],
          ['They disappear', 'Yoʻqoladi', 'Исчезли'],
        ],
        1,
        ['A change of state does not change the substance.', 'Holat oʻzgarishi moddani oʻzgartirmaydi.', 'Смена состояния не меняет вещество.'],
      ),
    ],
  },
  {
    id: 'physical-and-chemical-changes',
    no: 8,
    page: 28,
    ...LESSON_TITLES['physical-and-chemical-changes'],
    points: [
      ['In a physical phenomenon only the state, shape or size changes; no new substance appears.', 'Fizik hodisada faqat holat, shakl yoki oʻlcham oʻzgaradi; yangi modda hosil boʻlmaydi.', 'При физическом явлении меняются только состояние, форма или размер.'],
      ['In a chemical phenomenon new substances form.', 'Kimyoviy hodisada yangi moddalar hosil boʻladi.', 'При химическом явлении образуются новые вещества.'],
      ['Signs: a gas is given off, a precipitate forms, the colour or smell changes, heat or light is released or absorbed.', 'Belgilari: gaz ajralishi, choʻkma tushishi, rang yoki hid oʻzgarishi, issiqlik va yorugʻlik ajralishi yoki yutilishi.', 'Признаки: выделение газа, осадок, изменение цвета или запаха, выделение или поглощение тепла и света.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-phenomena',
        title: ['Three signs of a chemical change', 'Kimyoviy oʻzgarishning uch belgisi', 'Три признака химического превращения'],
        steps: [
          ['Gas: put a little chalk (calcium carbonate) into a test tube and add dilute hydrochloric acid.', 'Gaz: probirkaga ozgina boʻr (kalsiy karbonat) solib, suyultirilgan xlorid kislota quying.', 'Газ: положите в пробирку немного мела (карбонат кальция) и добавьте разбавленную соляную кислоту.'],
          ['Precipitate: in a second tube mix copper sulfate solution with sodium hydroxide solution.', 'Choʻkma: ikkinchi probirkada mis sulfat va natriy gidroksid eritmalarini aralashtiring.', 'Осадок: во второй пробирке смешайте растворы сульфата меди и гидроксида натрия.'],
          ['Colour: pour sodium hydroxide solution into the third tube and add a drop of phenolphthalein.', 'Rang: uchinchi probirkaga natriy gidroksid eritmasi quyib, bir tomchi fenolftalein tomizing.', 'Цвет: в третью пробирку налейте раствор щёлочи и добавьте каплю фенолфталеина.'],
          ['Write down which sign you saw in each tube.', 'Har bir probirkada qaysi belgini koʻrganingizni yozing.', 'Запишите, какой признак вы увидели в каждой пробирке.'],
        ],
      },
      {
        kind: 'sort',
        title: ['Physical or chemical?', 'Fizikmi yoki kimyoviy?', 'Физическое или химическое?'],
        groups: [PHYSICAL, CHEMICAL],
        items: [
          { text: ['Ice melting', 'Muzning erishi', 'Таяние льда'], group: 0 },
          { text: ['An iron bucket rusting', 'Temir chelakning zanglashi', 'Ржавление ведра'], group: 1 },
          { text: ['Limewater turning cloudy with carbon dioxide', 'Karbonat angidriddan ohak suvining loyqalanishi', 'Помутнение известковой воды от углекислого газа'], group: 1 },
          { text: ['Water boiling', 'Suvning qaynashi', 'Кипение воды'], group: 0 },
          { text: ['A candle burning', 'Shamning yonishi', 'Горение свечи'], group: 1, why: ['The wax also melts, which on its own is physical.', 'Mum erishi ham kuzatiladi, bu esa fizik hodisa.', 'Воск ещё и плавится, а это уже физическое явление.'] },
          { text: ['Sugar dissolving in water', 'Shakarning suvda erishi', 'Растворение сахара в воде'], group: 0 },
          { text: ['A silver spoon darkening', 'Kumush qoshiqning qorayishi', 'Потемнение серебряной ложки'], group: 1 },
          { text: ['Leaves rotting', 'Barglarning chirishi', 'Гниение листьев'], group: 1 },
        ],
      },
    ],
    quiz: [
      q(
        ['Which is a sign of a chemical reaction?', 'Qaysi biri kimyoviy reaksiya belgisi?', 'Что является признаком химической реакции?'],
        [
          ['A precipitate forms', 'Choʻkma tushishi', 'Выпадение осадка'],
          ['The body is cut in two', 'Jismning ikkiga boʻlinishi', 'Тело разрезали'],
          ['The shape changes', 'Shaklning oʻzgarishi', 'Изменение формы'],
        ],
        0,
        ['A precipitate is a new, insoluble substance.', 'Choʻkma – yangi, erimaydigan modda.', 'Осадок — новое нерастворимое вещество.'],
      ),
      q(
        ['Chalk is ground to powder. This is a…', 'Boʻr maydalandi. Bu…', 'Мел растёрли в порошок. Это…'],
        [CHEMICAL, PHYSICAL],
        1,
        ['It is still calcium carbonate.', 'Bu hamon kalsiy karbonat.', 'Это по-прежнему карбонат кальция.'],
      ),
    ],
  },
  {
    id: 'chemistry-in-daily-life',
    no: 9,
    page: 31,
    practical: true,
    ...LESSON_TITLES['chemistry-in-daily-life'],
    points: [
      ['Burning charcoal gives off heat and carbon dioxide: a fast chemical process.', 'Koʻmir yonganda issiqlik va karbonat angidrid ajraladi: bu tez boradigan kimyoviy jarayon.', 'При горении угля выделяются тепло и углекислый газ: быстрый химический процесс.'],
      ['Rusting is a slow chemical process: iron is destroyed by water together with oxygen from the air.', 'Zanglash sekin kimyoviy jarayon: temir suv va havodagi kislorod taʼsirida yemiriladi.', 'Ржавление — медленный процесс: железо разрушается водой и кислородом воздуха.'],
      ['Salt water speeds rusting up. Some stains are removed by dissolving them (ink in spirit), others by a chemical reaction.', 'Shoʻr suv zanglashni tezlashtiradi. Baʼzi dogʻlar eritish bilan (siyoh spirtda), baʼzilari kimyoviy reaksiya bilan ketkaziladi.', 'Солёная вода ускоряет ржавление. Одни пятна растворяют (чернила в спирте), другие удаляют реакцией.'],
    ],
    activities: [
      {
        kind: 'lab',
        preset: 'g7-burning',
        title: ['Burning charcoal', 'Koʻmirning yonishi', 'Горение угля'],
        steps: [
          ['Take a small piece of charcoal with the tongs or the combustion spoon.', 'Kichik koʻmir boʻlagini qisqich yoki yondirish qoshiqchasi bilan oling.', 'Возьмите маленький кусочек угля щипцами или ложечкой для сжигания.'],
          ['Heat it in the flame of the spirit lamp until it glows.', 'Spirt lampasi alangasida choʻgʻlanguncha qizdiring.', 'Нагрейте в пламени спиртовки до накаливания.'],
          ['Lower the glowing charcoal into the bottle of oxygen. Compare how it burns with burning in air.', 'Choʻgʻlangan koʻmirni kislorodli idishga tushiring. Havodagi yonish bilan solishtiring.', 'Опустите уголёк в склянку с кислородом. Сравните с горением на воздухе.'],
          ['Pour a little limewater into the bottle and shake it. What happens to the limewater?', 'Idishga ozgina ohakli suv quyib chayqating. Ohakli suv bilan nima boʻladi?', 'Налейте в склянку немного известковой воды и взболтайте. Что с ней происходит?'],
        ],
      },
      { kind: 'rust', title: ['Four nails, two weeks', 'Toʻrt mix, ikki hafta', 'Четыре гвоздя, две недели'] },
    ],
    quiz: [
      q(
        ['In which glass does the nail rust fastest?', 'Qaysi stakanda mix eng tez zanglaydi?', 'В каком стакане гвоздь ржавеет быстрее всего?'],
        [
          ['Water with salt', 'Tuzli suv', 'Вода с солью'],
          ['Water with a zinc plate', 'Rux plastinkali suv', 'Вода с цинковой пластинкой'],
          ['Plain water', 'Oddiy suv', 'Чистая вода'],
        ],
        0,
        ['Salt makes the water conduct and speeds up the destruction of iron.', 'Tuz temirning yemirilishini tezlashtiradi.', 'Соль ускоряет разрушение железа.'],
      ),
      q(
        ['What does zinc touching the nail do?', 'Mixga tegib turgan rux nima qiladi?', 'Что делает цинк, касающийся гвоздя?'],
        [
          ['Speeds up rusting', 'Zanglashni tezlashtiradi', 'Ускоряет ржавление'],
          ['Protects the iron', 'Temirni himoya qiladi', 'Защищает железо'],
          ['Changes nothing', 'Hech narsa qilmaydi', 'Ничего'],
        ],
        1,
        ['Zinc is more active, so it is destroyed instead of the iron.', 'Rux faolroq, temir oʻrniga u yemiriladi.', 'Цинк активнее и разрушается вместо железа.'],
      ),
    ],
  },
]

/** Topic 10 of the chapter: review questions over everything above. */
export const CHAPTER1_REVIEW: Lesson = {
  id: 'review',
  no: 10,
  page: 34,
  ...LESSON_TITLES['review'],
  points: [],
  activities: [],
  // Every question of the chapter's lessons.
  quiz: CHAPTER1.flatMap((lesson) => lesson.quiz),
}

export const CHAPTER1_LESSONS: Lesson[] = [...CHAPTER1, CHAPTER1_REVIEW]

