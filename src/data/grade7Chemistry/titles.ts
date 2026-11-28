/**
 * Title and summary of every lesson, apart from the lesson texts: page metadata needs only these,
 * and it is part of the main bundle.
 */
import type { Tri } from './types.ts'

export const LESSON_TITLES: Record<string, { title: Tri; summary: Tri }> = {
  'what-is-chemistry': {
    title: ['Chemistry and its tasks', 'Kimyo fani va uning vazifalari', 'Химия и её задачи'],
    summary: ['What chemistry studies, how it grew over centuries and what scholars of the East added to it.', 'Kimyo nimani oʻrganadi, asrlar davomida qanday rivojlandi va Sharq allomalari unga nima qoʻshdi.', 'Что изучает химия, как она развивалась веками и что внесли в неё учёные Востока.'],
  },
  'matter-and-properties': {
    title: ['Matter and its properties', 'Modda va uning xossalari', 'Вещество и его свойства'],
    summary: ['Tell a body from a substance, and physical properties from chemical ones.', 'Jismni moddadan, fizik xossalarni kimyoviy xossalardan farqlang.', 'Научитесь отличать тело от вещества, а физические свойства от химических.'],
  },
  'lab-safety': {
    title: ['Safety in the chemistry room', 'Kimyo xonasida mehnat xavfsizligi', 'Техника безопасности в кабинете химии'],
    summary: ['The rules to know before you touch any equipment.', 'Jihozlarga qoʻl tekkizishdan oldin bilish shart boʻlgan qoidalar.', 'Правила, которые нужно знать до того, как взять оборудование.'],
  },
  'stand-and-burners': {
    title: ['Practical: stand, spirit lamp and burners', 'Amaliy mashgʻulot: shtativ, spirt lampa, gorelkalar', 'Практика: штатив, спиртовка и горелки'],
    summary: ['Learn the parts of the laboratory stand and heat water in a test tube safely.', 'Laboratoriya shtativi qismlarini oʻrganing va probirkadagi suvni xavfsiz qizdiring.', 'Изучите части штатива и безопасно нагрейте воду в пробирке.'],
  },
  'pure-substances-and-mixtures': {
    title: ['Pure substances and mixtures', 'Sof modda va aralashmalar', 'Чистые вещества и смеси'],
    summary: ['Which things are pure substances, and how mixtures are taken apart.', 'Qaysilari sof modda va aralashmalar qanday ajratiladi.', 'Что считается чистым веществом и как разделяют смеси.'],
  },
  'salt-purification': {
    title: ['Practical: cleaning contaminated table salt', 'Amaliy mashgʻulot: ifloslangan osh tuzini tozalash', 'Практика: очистка загрязнённой поваренной соли'],
    summary: ['Dissolve, filter and evaporate to get clean salt.', 'Toza tuz olish uchun eriting, filtrlang va bugʻlating.', 'Растворите, отфильтруйте и выпарите, чтобы получить чистую соль.'],
  },
  'changes-of-state': {
    title: ['Changes of state', 'Moddalarning agregat holati oʻzgarishi', 'Изменение агрегатного состояния'],
    summary: ['Solid, liquid and gas, and the changes between them.', 'Qattiq, suyuq va gaz holatlari hamda ular orasidagi oʻtishlar.', 'Твёрдое, жидкое, газообразное состояния и переходы между ними.'],
  },
  'physical-and-chemical-changes': {
    title: ['Physical and chemical phenomena', 'Fizik va kimyoviy hodisalar', 'Физические и химические явления'],
    summary: ['Find the signs that a new substance has formed.', 'Yangi modda hosil boʻlganining belgilarini toping.', 'Найдите признаки образования нового вещества.'],
  },
  'chemistry-in-daily-life': {
    title: ['Practical: chemical processes in daily life', 'Amaliy mashgʻulot: kundalik hayotdagi kimyoviy jarayonlar', 'Практика: химические процессы в быту'],
    summary: ['Watch charcoal burn and iron nails rust.', 'Koʻmirning yonishi va temir mixlarning zanglashini kuzating.', 'Понаблюдайте горение угля и ржавление гвоздей.'],
  },
  'review': {
    title: ['Chapter review', 'Bobni takrorlash: masalalar yechish', 'Повторение главы'],
    summary: ['Check what you remember from the whole chapter.', 'Butun bobdan nimalarni eslab qolganingizni tekshiring.', 'Проверьте, что вы запомнили из всей главы.'],
  },
  'atom': {
    title: ['The atom', 'Atom', 'Атом'],
    summary: ['How the idea of the atom grew from the ancient philosophers to Dalton.', 'Atom haqidagi tasavvur qadimgi faylasuflardan Daltongacha qanday rivojlandi.', 'Как развивалось представление об атоме от древних философов до Дальтона.'],
  },
  'atom-structure': {
    title: ['Atom structure: protons, neutrons, electrons', 'Atom tuzilishi: proton, neytron, elektron', 'Строение атома: протоны, нейтроны, электроны'],
    summary: ['Build atoms from their three particles.', 'Atomlarni uch xil zarradan yigʻing.', 'Соберите атомы из трёх видов частиц.'],
  },
  'element-and-symbol': {
    title: ['Chemical element and symbol', 'Kimyoviy element. Kimyoviy belgi', 'Химический элемент и символ'],
    summary: ['Read the short names chemists use all over the world.', 'Butun dunyo kimyogarlari ishlatadigan qisqa belgilarni oʻqing.', 'Научитесь читать краткие обозначения, общие для химиков всего мира.'],
  },
  'relative-atomic-mass': {
    title: ['Relative atomic mass', 'Kimyoviy elementning nisbiy atom massasi', 'Относительная атомная масса'],
    summary: ['Compare atoms with one twelfth of a carbon atom.', 'Atomlarni uglerod atomining 1/12 qismi bilan solishtiring.', 'Сравнивайте атомы с 1/12 массы атома углерода.'],
  },
  'isotopes': {
    title: ['Isotopes, isobars, isotones', 'Izotoplar, izobarlar, izotonlar', 'Изотопы, изобары, изотоны'],
    summary: ['Atoms that share protons, mass or neutrons.', 'Protonlari, massasi yoki neytronlari bir xil atomlar.', 'Атомы с одинаковыми протонами, массой или нейтронами.'],
  },
  'formula-and-valency': {
    title: ['Chemical formula and valency', 'Kimyoviy formula. Valentlik', 'Химическая формула и валентность'],
    summary: ['Write the formula of a compound from the valencies of its elements.', 'Elementlar valentligiga qarab birikma formulasini tuzing.', 'Составляйте формулу по валентности элементов.'],
  },
  'molecular-mass': {
    title: ['Molecule. Relative molecular mass', 'Molekula. Nisbiy molekulyar massa', 'Молекула. Относительная молекулярная масса'],
    summary: ['See molecules move, then add up their masses.', 'Molekulalar harakatini kuzating, soʻng massalarini hisoblang.', 'Увидьте движение молекул и посчитайте их массы.'],
  },
  'simple-and-compound': {
    title: ['Simple and compound substances', 'Oddiy va murakkab moddalar', 'Простые и сложные вещества'],
    summary: ['One kind of atom or several, and why a compound is not a mixture.', 'Bir xil yoki har xil atomlar, birikma nega aralashma emas.', 'Один вид атомов или несколько и почему соединение — не смесь.'],
  },
  'mole': {
    title: ['Amount of substance, the mole, molar mass', 'Modda miqdori, mol, molyar massa', 'Количество вещества, моль, молярная масса'],
    summary: ['Count particles by weighing.', 'Zarrachalarni tortish orqali sanang.', 'Считайте частицы взвешиванием.'],
  },
  'valency-practice': {
    title: ['Practical: finding valencies', 'Amaliy mashgʻulot: valentliklarni aniqlash', 'Практика: определение валентности'],
    summary: ['Work backwards from a formula to the valency.', 'Formuladan valentlikni toping.', 'Найдите валентность по формуле.'],
  },
  'formula-calculations': {
    title: ['Practical: calculations from formulas', 'Amaliy mashgʻulot: formulalar asosida hisoblash', 'Практика: расчёты по формулам'],
    summary: ['Molar mass, number of molecules, mass ratios and mass fractions.', 'Molyar massa, molekulalar soni, massa nisbati va massa ulushi.', 'Молярная масса, число молекул, массовые отношения и доли.'],
  },
  'chemical-equations': {
    title: ['Writing chemical equations', 'Kimyoviy reaksiya tenglamalarini tuzish', 'Составление уравнений реакций'],
    summary: ['Both sides must hold the same atoms.', 'Ikkala tomonda atomlar soni teng boʻlishi kerak.', 'С обеих сторон должно быть поровну атомов.'],
  },
  'equation-practice': {
    title: ['Practice with equations', 'Reaksiya tenglamalariga oid mashqlar', 'Упражнения с уравнениями'],
    summary: ['More equations, and the masses that react.', 'Yana tenglamalar va reaksiyaga kirishuvchi massalar.', 'Ещё уравнения и массы реагирующих веществ.'],
  },
  'chapter-2-review': {
    title: ['Chapter II review', 'II bob boʻyicha testlar va mashqlar', 'Повторение главы II'],
    summary: ['Problems and test questions over the whole chapter.', 'Butun bob boʻyicha masala va testlar.', 'Задачи и тесты по всей главе.'],
  },
  'classification-of-elements': {
    title: ['Classifying the elements', 'Kimyoviy elementlarning tavsiflanishi', 'Классификация химических элементов'],
    summary: ['How chemists searched for order among the elements until Mendeleev found it.', 'Kimyogarlar elementlar orasidagi tartibni Mendeleyevgacha qanday izlagan.', 'Как химики искали порядок среди элементов, пока его не нашёл Менделеев.'],
  },
  'element-families': {
    title: ['Natural families of elements', 'Kimyoviy elementlarning tabiiy oilalari', 'Естественные семейства элементов'],
    summary: ['Alkali metals, halogens and noble gases.', 'Ishqoriy metallar, galogenlar va inert gazlar.', 'Щелочные металлы, галогены и благородные газы.'],
  },
  'periodic-table': {
    title: ['The periodic table: periods and groups', 'Kimyoviy elementlar davriy jadvali', 'Периодическая таблица: периоды и группы'],
    summary: ['Find your way around the table of 118 elements.', '118 ta element jadvalida yoʻl topishni oʻrganing.', 'Научитесь ориентироваться в таблице из 118 элементов.'],
  },
  'chapter-3-review': {
    title: ['Chapter III review', 'III bob boʻyicha testlar va mashqlar', 'Повторение главы III'],
    summary: ['Use the table to answer, then take the chapter test.', 'Jadvaldan foydalanib javob bering, soʻng bob testini yeching.', 'Ответьте по таблице и пройдите тест по главе.'],
  },
  'air-composition': {
    title: ['Air and its composition', 'Havo va uning tarkibi', 'Воздух и его состав'],
    summary: ['What the air around us is made of.', 'Atrofimizdagi havo nimadan iborat.', 'Из чего состоит окружающий нас воздух.'],
  },
  'air-pollution': {
    title: ['What pollutes the air', 'Havoni ifloslantiruvchi omillar', 'Загрязнение воздуха'],
    summary: ['Where pollution comes from and how to reduce it.', 'Ifloslanish qayerdan kelib chiqadi va uni qanday kamaytirish mumkin.', 'Откуда берётся загрязнение и как его уменьшить.'],
  },
  'oxygen': {
    title: ['Oxygen: an overview', 'Kislorodning umumiy tavsifi', 'Общая характеристика кислорода'],
    summary: ['Where oxygen is found and how it goes round in nature.', 'Kislorod qayerda uchraydi va tabiatda qanday aylanadi.', 'Где встречается кислород и как он круговращается в природе.'],
  },
  'oxygen-preparation': {
    title: ['Oxygen: properties, preparation and uses', 'Kislorodning fizik xossalari, olinishi va ishlatilishi', 'Свойства, получение и применение кислорода'],
    summary: ['How to make oxygen, and what a catalyst does.', 'Kislorod qanday olinadi va katalizator nima qiladi.', 'Как получить кислород и что делает катализатор.'],
  },
  'oxygen-chemistry': {
    title: ['Chemical properties of oxygen', 'Kislorodning kimyoviy xossalari', 'Химические свойства кислорода'],
    summary: ['What oxygen does with metals, non-metals and compounds.', 'Kislorod metall, metallmas va birikmalar bilan nima qiladi.', 'Как кислород действует на металлы, неметаллы и соединения.'],
  },
  'combustion': {
    title: ['Combustion', 'Yonish', 'Горение'],
    summary: ['What a fire needs and how to put it out.', 'Olovga nima kerak va uni qanday oʻchirish kerak.', 'Что нужно огню и как его потушить.'],
  },
  'flame-and-burning': {
    title: ['Practical: the flame and burning in oxygen', 'Amaliy mashgʻulot: alanga tuzilishi va kislorodda yonish', 'Практика: пламя и горение в кислороде'],
    summary: ['Study the flame, make oxygen and burn substances in it.', 'Alangani oʻrganing, kislorod oling va moddalarni unda yoqing.', 'Изучите пламя, получите кислород и сожгите в нём вещества.'],
  },
  'ozone': {
    title: ['Ozone and its uses', 'Ozon va uning ishlatilishi', 'Озон и его применение'],
    summary: ['The other form of oxygen.', 'Kislorodning boshqa shakli.', 'Другая форма кислорода.'],
  },
  'biological-role': {
    title: ['Oxygen and ozone in living nature', 'Kislorod va ozonning biologik ahamiyati', 'Биологическая роль кислорода и озона'],
    summary: ['Breathing, photosynthesis and protection from the Sun.', 'Nafas olish, fotosintez va Quyoshdan himoya.', 'Дыхание, фотосинтез и защита от Солнца.'],
  },
  'oxides': {
    title: ['Oxides', 'Oksidlar', 'Оксиды'],
    summary: ['Name oxides, sort them and get them.', 'Oksidlarni nomlang, turlarga ajrating va oling.', 'Называйте, классифицируйте и получайте оксиды.'],
  },
  'chapter-4-review': {
    title: ['Chapter IV review', 'IV bobga oid masala va mashqlar', 'Повторение главы IV'],
    summary: ['Problems and questions on air, oxygen and burning.', 'Havo, kislorod va yonish boʻyicha masala va savollar.', 'Задачи и вопросы о воздухе, кислороде и горении.'],
  },
  'hydrogen': {
    title: ['Hydrogen', 'Vodorod', 'Водород'],
    summary: ['The first element: where it is and how to get it.', 'Birinchi element: qayerda uchraydi va qanday olinadi.', 'Первый элемент: где он есть и как его получить.'],
  },
  'hydrogen-practical': {
    title: ['Practical: getting and testing hydrogen', 'Amaliy mashgʻulot: vodorodning olinishi va xossalarini sinash', 'Практика: получение и проверка водорода'],
    summary: ['Make hydrogen safely and try what it does.', 'Vodorodni xavfsiz oling va xossalarini sinang.', 'Безопасно получите водород и проверьте его свойства.'],
  },
  'hydrogen-properties': {
    title: ['Properties and uses of hydrogen', 'Vodorodning xossalari va ishlatilishi', 'Свойства и применение водорода'],
    summary: ['The lightest gas and its reactions.', 'Eng yengil gaz va uning reaksiyalari.', 'Самый лёгкий газ и его реакции.'],
  },
  'acids': {
    title: ['Acids', 'Kislotalar', 'Кислоты'],
    summary: ['Recognise, name and sort acids.', 'Kislotalarni taniang, nomlang va turlarga ajrating.', 'Узнавайте, называйте и классифицируйте кислоты.'],
  },
  'acids-practical': {
    title: ['Practical: properties of acids', 'Amaliy mashgʻulot: kislotalarning olinishi va xossalari', 'Практика: получение и свойства кислот'],
    summary: ['Indicators, oxides, alkalis and carbonates.', 'Indikatorlar, oksidlar, ishqorlar va karbonatlar.', 'Индикаторы, оксиды, щёлочи и карбонаты.'],
  },
  'acids-and-metals': {
    title: ['Practical: acids and metals', 'Amaliy mashgʻulot: kislotalarning metallar bilan oʻzaro taʼsiri', 'Практика: взаимодействие кислот с металлами'],
    summary: ['Find out which metals drive hydrogen out of acids.', 'Qaysi metallar kislotadan vodorodni siqib chiqarishini aniqlang.', 'Узнайте, какие металлы вытесняют водород из кислот.'],
  },
  'acid-rain': {
    title: ['Acid rain', 'Kislotali yomgʻirlar', 'Кислотные дожди'],
    summary: ['pH, indicators and why rain turns sour.', 'pH, indikatorlar va yomgʻir nega kislotali boʻladi.', 'pH, индикаторы и почему дождь становится кислым.'],
  },
  'chapter-5-review': {
    title: ['Chapter V review', 'V bobga oid mashq va masalalar', 'Повторение главы V'],
    summary: ['Problems and questions on hydrogen and acids.', 'Vodorod va kislotalar boʻyicha masala va savollar.', 'Задачи и вопросы о водороде и кислотах.'],
  },
  'water-composition': {
    title: ['What water is made of', 'Suvning tarkibi', 'Состав воды'],
    summary: ['Find out which elements make water and in what proportion.', 'Suv qaysi elementlardan va qanday nisbatda tuzilganini bilib oling.', 'Узнайте, из каких элементов и в каком отношении состоит вода.'],
  },
  'water-states': {
    title: ['States of water and the water cycle', 'Suvning agregat holatlari va tabiatda aylanishi', 'Состояния воды и круговорот в природе'],
    summary: ['Ice, water, vapour and the journey between them.', 'Muz, suv, bugʻ va ular orasidagi yoʻl.', 'Лёд, вода, пар и путь между ними.'],
  },
  'water-physical': {
    title: ['Physical properties of water', 'Suvning fizik xossalari', 'Физические свойства воды'],
    summary: ['Clear, odourless and a great solvent.', 'Shaffof, hidsiz va ajoyib erituvchi.', 'Прозрачная, без запаха и отличный растворитель.'],
  },
  'water-chemical': {
    title: ['Chemical properties of water', 'Suvning kimyoviy xossalari', 'Химические свойства воды'],
    summary: ['How water reacts with metals and oxides.', 'Suv metall va oksidlar bilan qanday reaksiyaga kirishadi.', 'Как вода реагирует с металлами и оксидами.'],
  },
  'water-oxides': {
    title: ['Practical: water and oxides', 'Amaliy mashgʻulot: suvning oksidlar bilan oʻzaro taʼsiri', 'Практика: взаимодействие воды с оксидами'],
    summary: ['Make a base and an acid and show them with indicators.', 'Asos va kislota hosil qilib, indikator bilan aniqlang.', 'Получите основание и кислоту и обнаружьте их индикаторами.'],
  },
  'neutralisation': {
    title: ['Neutralisation', 'Neytrallanish reaksiyalari', 'Реакции нейтрализации'],
    summary: ['An acid and a base cancel each other.', 'Kislota va asos bir-birini neytrallaydi.', 'Кислота и основание нейтрализуют друг друга.'],
  },
  'water-purification': {
    title: ['Water pollution and purification', 'Suvning ifloslanishi va uni tozalash usullari', 'Загрязнение и очистка воды'],
    summary: ['What dirties water and how it is made safe.', 'Suvni nima ifloslantiradi va u qanday xavfsiz qilinadi.', 'Что загрязняет воду и как её делают безопасной.'],
  },
  'water-problems': {
    title: ['Water problems', 'Suvga oid masalalar', 'Задачи о воде'],
    summary: ['Calculate masses, moles and humidity.', 'Massa, mol va namlikni hisoblang.', 'Рассчитайте массы, моли и влажность.'],
  },
  'chapter-6-review': {
    title: ['Chapter VI review', 'VI bobni takrorlash: masalalar yechish', 'Повторение главы VI'],
    summary: ['Problems, equation chains and questions on water.', 'Suv boʻyicha masala, zanjir va savollar.', 'Задачи, цепочки и вопросы о воде.'],
  },
  'elements-in-life': {
    title: ['Chemical elements in living things', 'Tirik organizmlardagi kimyoviy elementlar', 'Химические элементы в живых организмах'],
    summary: ['Which elements build living things.', 'Tirik organizmlar qaysi elementlardan tuzilgan.', 'Из каких элементов построено живое.'],
  },
  'nutrients': {
    title: ['Proteins, fats and carbohydrates', 'Oqsillar, yogʻlar, uglevodlar', 'Белки, жиры, углеводы'],
    summary: ['What food gives the body to build and to burn.', 'Ovqat tanaga qurilish va energiya uchun nima beradi.', 'Что пища даёт телу для роста и энергии.'],
  },
  'vitamins': {
    title: ['Vitamins', 'Vitaminlar', 'Витамины'],
    summary: ['Tiny amounts, great importance.', 'Miqdori oz, ahamiyati katta.', 'Мало по количеству, велико по значению.'],
  },
  'minerals': {
    title: ['Minerals in human life', 'Minerallarning inson hayotidagi ahamiyati', 'Значение минералов для человека'],
    summary: ['Macroelements, microelements and where to find them.', 'Makro va mikroelementlar hamda ularning manbalari.', 'Макро- и микроэлементы и их источники.'],
  },
  'apple-practical': {
    title: ['Practical: what is in an apple?', 'Amaliy mashgʻulot: olma tarkibini aniqlash', 'Практика: что содержится в яблоке'],
    summary: ['Test apple juice and judge what the tests really show.', 'Olma sharbatini sinang va sinovlar aslida nimani koʻrsatishini baholang.', 'Проверьте яблочный сок и оцените, что на самом деле показывают опыты.'],
  },
  'minerals-of-the-earth': {
    title: ['Minerals of the Earth', 'Geologik kimyoviy birikmalar', 'Минералы Земли'],
    summary: ['What the crust is made of and how ore becomes metal.', 'Yer qobigʻi nimadan iborat va ruda qanday metallga aylanadi.', 'Из чего состоит земная кора и как из руды получают металл.'],
  },
  'resources-of-uzbekistan': {
    title: ['Mineral resources of Uzbekistan', 'Oʻzbekistondagi foydali qazilmalar va konlar', 'Полезные ископаемые Узбекистана'],
    summary: ['Ores, stones, salts and fuels of the country.', 'Mamlakatning ruda, tosh, tuz va yonilgʻi boyliklari.', 'Руды, камень, соли и топливо страны.'],
  },
  'mining-and-environment': {
    title: ['Mining and the environment', 'Foydali qazilmalarni ishlab chiqarishdagi ekologik aspektlar', 'Добыча и окружающая среда'],
    summary: ['What mining does to land, air, water and life.', 'Konchilik yer, havo, suv va hayotga qanday taʼsir qiladi.', 'Как добыча действует на землю, воздух, воду и жизнь.'],
  },
  'ecological-footprint': {
    title: ['Practical: a smaller ecological footprint', 'Amaliy mashgʻulot: ekologik izni kamaytirish', 'Практика: уменьшаем экологический след'],
    summary: ['Everyday choices and cleaning up an oil spill.', 'Kundalik tanlovlar va neft toʻkilishini tozalash.', 'Повседневный выбор и уборка разлива нефти.'],
  },
}
