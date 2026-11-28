/**
 * Grade 7 Chemistry, chapter VIII "Foydali qazilmalar" (mineral resources), textbook pages 163–174.
 * Notes: docs/GRADE7_CHEMISTRY_NOTES.md.
 *
 * The lesson texts are written for EduLab from the topics of the book; they are not copies of it.
 * Facts about deposits in Uzbekistan follow the textbook (2022).
 */
import { LESSON_TITLES } from './titles.ts'
import type { Lesson, QuizItem, Tri } from './types.ts'

const q = (question: Tri, options: Tri[], correct: number, why: Tri): QuizItem => ({ question, options, correct, why })
const ask = (question: Tri, answer: number, unit: Tri, why: Tri) => ({ question, answer, unit, why })

export const CHAPTER8_TITLE: Tri = ['Chapter VIII. Mineral resources', 'VIII bob. Foydali qazilmalar', 'Глава VIII. Полезные ископаемые']

const LESSONS: Lesson[] = [
  {
    id: 'minerals-of-the-earth',
    no: 1,
    page: 164,
    ...LESSON_TITLES['minerals-of-the-earth'],
    points: [
      ['The solid shell of the Earth is the lithosphere. Geochemistry studies how elements are spread in it.', 'Yerning qattiq qobigʻi litosfera deyiladi. Undagi elementlar tarqalishini geokimyo oʻrganadi.', 'Твёрдая оболочка Земли — литосфера. Распределение элементов в ней изучает геохимия.'],
      ['Oxygen and silicon together make about three quarters of the crust.', 'Kislorod va kremniy birgalikda yer qobigʻining qariyb toʻrtdan uch qismini tashkil qiladi.', 'Кислород и кремний вместе составляют около трёх четвертей земной коры.'],
      ['Minerals are natural solids, liquids or gases of definite make-up; about 3000 are mentioned in the book. Quartz is among the commonest.', 'Minerallar — maʼlum tarkibli tabiiy qattiq, suyuq yoki gazsimon moddalar; darslikda 3000 ga yaqin deyiladi. Kvars eng keng tarqalganlaridan.', 'Минералы — природные твёрдые, жидкие или газообразные вещества определённого состава; в учебнике названо около 3000. Кварц — один из самых распространённых.'],
      ['An ore is rock from which it pays to extract a metal. Aluminium, for example, is obtained from its oxide with electric current.', 'Ruda — undan metall ajratib olish foydali boʻlgan togʻ jinsi. Masalan, alyuminiy oksididan elektr toki yordamida olinadi.', 'Руда — порода, из которой выгодно получать металл. Например, алюминий получают из его оксида электрическим током.'],
    ],
    activities: [
      {
        kind: 'bars',
        title: ['Elements of the Earth’s crust, by mass', 'Yer qobigʻidagi elementlar (massa boʻyicha)', 'Элементы земной коры по массе'],
        items: [
          { symbol: 'O', name: ['Oxygen', 'Kislorod', 'Кислород'], percent: 49.5 },
          { symbol: 'Si', name: ['Silicon', 'Kremniy', 'Кремний'], percent: 25.3 },
          { symbol: 'Al', name: ['Aluminium', 'Alyuminiy', 'Алюминий'], percent: 7.5 },
          { symbol: 'Fe', name: ['Iron', 'Temir', 'Железо'], percent: 5.08 },
          { symbol: 'Ca', name: ['Calcium', 'Kalsiy', 'Кальций'], percent: 3.39 },
          { symbol: 'Na', name: ['Sodium', 'Natriy', 'Натрий'], percent: 2.63 },
          { symbol: 'K', name: ['Potassium', 'Kaliy', 'Калий'], percent: 2.4 },
          { symbol: 'Mg', name: ['Magnesium', 'Magniy', 'Магний'], percent: 1.93 },
          { symbol: 'H', name: ['Hydrogen', 'Vodorod', 'Водород'], percent: 0.97 },
        ],
        note: ['Values as printed in the textbook; other sources give slightly different figures.', 'Qiymatlar darslikdagidek; boshqa manbalarda biroz farq qilishi mumkin.', 'Значения по учебнику; в других источниках цифры немного отличаются.'],
      },
      {
        kind: 'order',
        title: ['From ore to a finished product', 'Rudadan tayyor mahsulotgacha', 'От руды до изделия'],
        items: [
          { text: ['Mining', 'Qazib olish', 'Добыча'], note: ['ore is taken from the ground', 'ruda yerdan olinadi', 'руду извлекают из земли'] },
          { text: ['Crushing', 'Maydalash', 'Дробление'], note: ['the rock is broken up', 'tosh maydalanadi', 'породу измельчают'] },
          { text: ['Enrichment', 'Boyitish', 'Обогащение'], note: ['waste rock is removed', 'keraksiz jinsdan ajratiladi', 'отделяют пустую породу'] },
          { text: ['Extraction of the metal', 'Metallni ajratib olish', 'Выделение металла'], note: ['by heating, chemicals or current', 'kuydirish, kimyoviy usul yoki tok bilan', 'обжигом, химически или током'] },
          { text: ['Pure metal', 'Toza metall', 'Чистый металл'], note: ['cast into ingots', 'quymalarga quyiladi', 'разливают в слитки'] },
          { text: ['Making products', 'Mahsulot ishlab chiqarish', 'Производство изделий'], note: ['wire, sheets, parts', 'sim, list, detallar', 'проволока, листы, детали'] },
          { text: ['To the user', 'Isteʼmolga chiqarish', 'Потребителю'], note: ['sold and used', 'sotiladi va ishlatiladi', 'продают и используют'] },
        ],
      },
      { kind: 'mass', title: ['How much of an ore is metal?', 'Rudada metall ulushi qancha?', 'Сколько металла в руде?'], formulas: ['Fe3O4', 'Al2O3', 'FeS2', 'SiO2'] },
    ],
    quiz: [
      q(['Which element is most common in the crust?', 'Yer qobigʻida qaysi element eng koʻp?', 'Какого элемента в коре больше всего?'], [['Oxygen', 'Kislorod', 'Кислорода'], ['Iron', 'Temir', 'Железа'], ['Carbon', 'Uglerod', 'Углерода']], 0, ['About half of its mass.', 'Massasining qariyb yarmi.', 'Около половины массы.']),
      q(['What is diamond made of?', 'Olmos nimadan tuzilgan?', 'Из чего состоит алмаз?'], [['Carbon', 'Ugleroddan', 'Из углерода'], ['Silicon dioxide', 'Kremniy oksididan', 'Из диоксида кремния'], ['Calcium carbonate', 'Kalsiy karbonatdan', 'Из карбоната кальция']], 0, ['It is a form of carbon.', 'U uglerodning bir shakli.', 'Это форма углерода.']),
    ],
  },
  {
    id: 'resources-of-uzbekistan',
    no: 2,
    page: 167,
    ...LESSON_TITLES['resources-of-uzbekistan'],
    points: [
      ['Mineral resources fall into three groups: ores, non-metallic minerals and fuels. A place where they have gathered in useful amounts is a deposit.', 'Foydali qazilmalar uch guruhga boʻlinadi: rudali, noruda va yonilgʻi. Ular foydali miqdorda toʻplangan joy kon deyiladi.', 'Полезные ископаемые делят на три группы: рудные, нерудные и горючие. Место их выгодного скопления — месторождение.'],
      ['Gold is mined at Muruntau in the Kyzylkum; copper in the Tashkent region (Kalmakyr).', 'Qizilqumdagi Muruntogʻda oltin, Toshkent viloyatida (Qalmoqqir) mis qazib olinadi.', 'Золото добывают в Мурунтау в Кызылкумах, медь — в Ташкентской области (Кальмакыр).'],
      ['There is marble at Gozgan and Nurata, phosphorite at Jeroy-Sardara, rock salt at Khojaikan, Tubakat and Barsakelmes.', 'Gʻozgʻon va Nurotada marmar, Jeroy-Sardarada fosforit, Xoʻjaikon, Tubakat va Borsakelmasda tosh tuzi bor.', 'Мрамор есть в Газгане и Нурате, фосфориты — в Джерой-Сардаре, каменная соль — в Ходжаикане, Тюбегатане и Барсакельмесе.'],
      ['Gas comes mainly from the Bukhara and Kashkadarya regions, oil from the Fergana valley, coal from Angren and Shargun.', 'Gaz asosan Buxoro va Qashqadaryodan, neft Fargʻona vodiysidan, koʻmir Ohangaron (Angren) va Shargʻundan olinadi.', 'Газ добывают в основном в Бухарской и Кашкадарьинской областях, нефть — в Ферганской долине, уголь — в Ангрене и Шаргуне.'],
      ['These resources took thousands of years or longer to form and are used up far faster.', 'Bu boyliklar ming yillar va undan koʻp vaqtda hosil boʻlgan, sarflanishi esa ancha tez.', 'Эти богатства образовывались тысячелетиями и дольше, а расходуются гораздо быстрее.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which group?', 'Qaysi guruh?', 'Какая группа?'],
        groups: [['Ore', 'Rudali', 'Рудные'], ['Non-metallic', 'Noruda', 'Нерудные'], ['Fuel', 'Yonilgʻi', 'Горючие']],
        items: [
          { text: ['Gold', 'Oltin', 'Золото'], group: 0 },
          { text: ['Marble', 'Marmar', 'Мрамор'], group: 1 },
          { text: ['Natural gas', 'Tabiiy gaz', 'Природный газ'], group: 2 },
          { text: ['Copper ore', 'Mis rudasi', 'Медная руда'], group: 0 },
          { text: ['Rock salt', 'Tosh tuzi', 'Каменная соль'], group: 1 },
          { text: ['Coal', 'Koʻmir', 'Уголь'], group: 2 },
          { text: ['Phosphorite', 'Fosforit', 'Фосфорит'], group: 1 },
          { text: ['Oil', 'Neft', 'Нефть'], group: 2 },
        ],
      },
      {
        kind: 'sort',
        title: ['What comes from here?', 'Bu yerdan nima olinadi?', 'Что добывают здесь?'],
        groups: [['Gold', 'Oltin', 'Золото'], ['Copper', 'Mis', 'Медь'], ['Marble', 'Marmar', 'Мрамор'], ['Salt', 'Tuz', 'Соль'], ['Coal', 'Koʻmir', 'Уголь']],
        items: [
          { text: ['Muruntau', 'Muruntogʻ', 'Мурунтау'], group: 0 },
          { text: ['Kalmakyr', 'Qalmoqqir', 'Кальмакыр'], group: 1 },
          { text: ['Gozgan', 'Gʻozgʻon', 'Газган'], group: 2 },
          { text: ['Khojaikan', 'Xoʻjaikon', 'Ходжаикан'], group: 3 },
          { text: ['Shargun', 'Shargʻun', 'Шаргунь'], group: 4 },
        ],
      },
    ],
    quiz: [
      q(['Which is a non-metallic mineral resource?', 'Qaysi biri noruda foydali qazilma?', 'Что относится к нерудным ископаемым?'], [['Marble', 'Marmar', 'Мрамор'], ['Gold', 'Oltin', 'Золото'], ['Natural gas', 'Tabiiy gaz', 'Природный газ']], 0, ['It is used as a stone, not for a metal.', 'U metall uchun emas, tosh sifatida ishlatiladi.', 'Его используют как камень, а не ради металла.']),
    ],
  },
  {
    id: 'mining-and-environment',
    no: 3,
    page: 170,
    ...LESSON_TITLES['mining-and-environment'],
    points: [
      ['Mining and processing affect all of the Earth’s shells: lithosphere, atmosphere, hydrosphere and biosphere.', 'Qazib olish va qayta ishlash Yerning barcha qobiqlariga taʼsir qiladi: litosfera, atmosfera, gidrosfera, biosfera.', 'Добыча и переработка влияют на все оболочки Земли: литосферу, атмосферу, гидросферу и биосферу.'],
      ['Underground cavities can collapse; waste rock makes huge heaps where little grows.', 'Yer osti boʻshliqlari qulashi mumkin; chiqindi jinslar oʻsimlik oʻsmaydigan ulkan uyumlar hosil qiladi.', 'Подземные пустоты могут обрушиться; пустая порода образует огромные отвалы, где почти ничего не растёт.'],
      ['Dust and gases get into the air, harmful substances into water and soil.', 'Havoga chang va gazlar, suv va tuproqqa zararli moddalar tushadi.', 'В воздух попадают пыль и газы, в воду и почву — вредные вещества.'],
      ['Damage is reduced by better technology, filling old workings, cleaning emissions and restoring land with soil care and trees.', 'Zararni takomillashgan texnologiya, boʻshliqlarni toʻldirish, chiqindilarni tozalash va yerni oʻgʻitlab daraxt ekish kamaytiradi.', 'Вред уменьшают лучшие технологии, засыпка выработок, очистка выбросов и восстановление земель удобрением и посадками.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Which shell of the Earth is hit?', 'Qaysi qobiq zararlanadi?', 'Какая оболочка страдает?'],
        groups: [['Lithosphere', 'Litosfera', 'Литосфера'], ['Atmosphere', 'Atmosfera', 'Атмосфера'], ['Hydrosphere', 'Gidrosfera', 'Гидросфера'], ['Biosphere', 'Biosfera', 'Биосфера']],
        items: [
          { text: ['Ground collapsing over a mine', 'Kon ustidagi yerning qulashi', 'Провал грунта над шахтой'], group: 0 },
          { text: ['Dust and sulfur oxides from processing', 'Qayta ishlashdagi chang va oltingugurt oksidlari', 'Пыль и оксиды серы при переработке'], group: 1 },
          { text: ['Salt waste washed into a river', 'Tuz chiqindisining daryoga yuvilishi', 'Солевые отходы смываются в реку'], group: 2 },
          { text: ['Animals leaving because plants died', 'Oʻsimliklar qurib, hayvonlarning koʻchishi', 'Животные уходят: растения погибли'], group: 3 },
        ],
      },
      {
        kind: 'problems',
        title: ['How much is waste?', 'Chiqindi qancha?', 'Сколько отходов?'],
        items: [
          ask(['The book says up to 20 t of raw material a year is mined per person, and under 10 % becomes a product. If exactly 10 % did, how many tonnes would be waste?', 'Darslikka koʻra har bir kishiga yiliga 20 t gacha xomashyo qazib olinadi, 10 % dan kami mahsulotga aylanadi. Aynan 10 % boʻlsa, necha tonna chiqindi qoladi?', 'По учебнику на человека добывают до 20 т сырья в год, и в продукт идёт меньше 10 %. Если бы ровно 10 %, сколько тонн стало бы отходами?'], 18, ['t', 't', 'т'], ['20 − 2 = 18 t', '20 − 2 = 18 t', '20 − 2 = 18 т']),
        ],
      },
    ],
    quiz: [
      q(['Which measure helps restore land after mining?', 'Konchilikdan keyin yerni tiklashga qaysi chora yordam beradi?', 'Что помогает восстановить землю после добычи?'], [['Planting trees and improving the soil', 'Daraxt ekish va tuproqni oʻgʻitlash', 'Посадка деревьев и улучшение почвы'], ['Leaving waste heaps', 'Chiqindi uyumlarini qoldirish', 'Оставить отвалы'], ['Draining waste into rivers', 'Chiqindini daryoga oqizish', 'Слить отходы в реки']], 0, ['These are compensating measures.', 'Bular tiklovchi choralar.', 'Это восстановительные меры.']),
    ],
  },
  {
    id: 'ecological-footprint',
    no: 4,
    page: 173,
    practical: true,
    ...LESSON_TITLES['ecological-footprint'],
    points: [
      ['The ecological footprint shows how much of nature is needed for the resources we use and the waste we make.', 'Ekologik iz biz ishlatadigan resurslar va chiqarayotgan chiqindilar uchun qancha tabiat kerakligini koʻrsatadi.', 'Экологический след показывает, сколько природы нужно для наших ресурсов и отходов.'],
      ['It can be made smaller without living worse: save water and power, recycle, plant, use the car less.', 'Hayot sifatini pasaytirmasdan uni kamaytirish mumkin: suv va energiyani tejash, chiqindini qayta ishlash, daraxt ekish, mashinadan kamroq foydalanish.', 'Его можно уменьшить, не живя хуже: беречь воду и энергию, перерабатывать отходы, сажать растения, меньше ездить на машине.'],
      ['Spilled oil floats and spreads fast, especially in waves; it harms birds and sea life for a long time.', 'Toʻkilgan neft suzib, ayniqsa toʻlqinda tez tarqaladi; qushlar va dengiz hayotiga uzoq zarar yetkazadi.', 'Разлитая нефть всплывает и быстро растекается, особенно в волнах; долго вредит птицам и морской жизни.'],
    ],
    activities: [
      {
        kind: 'sort',
        title: ['Bigger footprint or smaller?', 'Iz kattalashadimi yoki kichrayadimi?', 'След растёт или уменьшается?'],
        groups: [['Smaller', 'Kichrayadi', 'Уменьшается'], ['Bigger', 'Kattalashadi', 'Растёт']],
        items: [
          { text: ['Turning off lights in an empty room', 'Boʻsh xonada chiroqni oʻchirish', 'Гасить свет в пустой комнате'], group: 0 },
          { text: ['Leaving the tap running', 'Jumrakni ochiq qoldirish', 'Не закрывать кран'], group: 1 },
          { text: ['Sorting rubbish for recycling', 'Chiqindini qayta ishlashga ajratish', 'Сортировать мусор'], group: 0 },
          { text: ['Using solar panels', 'Quyosh batareyalaridan foydalanish', 'Солнечные батареи'], group: 0 },
          { text: ['Driving a short way you could walk', 'Piyoda borsa boʻladigan joyga mashinada borish', 'Ехать туда, куда можно дойти'], group: 1 },
          { text: ['Throwing things away after one use', 'Narsalarni bir marta ishlatib tashlash', 'Выбрасывать после одного раза'], group: 1 },
        ],
      },
      {
        kind: 'lab',
        preset: 'g7-oil-spill',
        title: ['Clean up an oil spill', 'Neft toʻkilishini tozalang', 'Уберите разлив нефти'],
        steps: [
          ['Pour water into the large beaker.', 'Katta stakanga suv quying.', 'Налейте воду в большой стакан.'],
          ['Add a little vegetable oil, which stands in for crude oil. Where does it go?', 'Neft oʻrnida ozgina oʻsimlik yogʻi quying. U qayerda toʻplanadi?', 'Добавьте немного растительного масла вместо нефти. Где оно окажется?'],
          ['Pick up cotton with the forceps and soak up the oil from the surface.', 'Qisqich bilan paxta olib, yuzadagi yogʻni shimdirib oling.', 'Пинцетом возьмите вату и соберите масло с поверхности.'],
          ['Think: why is this far harder with a real spill at sea?', 'Oʻylab koʻring: dengizdagi haqiqiy toʻkilishda bu nega ancha qiyin?', 'Подумайте: почему с настоящим разливом в море это намного труднее?'],
        ],
      },
    ],
    quiz: [
      q(['Why does spilled oil stay on top of water?', 'Toʻkilgan neft nega suv yuzida qoladi?', 'Почему разлитая нефть остаётся на воде?'], [['It is lighter than water and does not dissolve', 'Suvdan yengil va erimaydi', 'Она легче воды и не растворяется'], ['It is heavier than water', 'Suvdan ogʻir', 'Она тяжелее воды'], ['It reacts with water', 'Suv bilan reaksiyaga kirishadi', 'Реагирует с водой']], 0, ['So it spreads over the surface.', 'Shuning uchun yuzaga yoyiladi.', 'Поэтому растекается по поверхности.']),
    ],
  },
]

export const CHAPTER8_LESSONS: Lesson[] = LESSONS
