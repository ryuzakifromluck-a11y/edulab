import type { QuizQuestionSource } from './quizzes'

/** Knowledge checks for the Grade 6 experiments: short, everyday questions for 11–12 year olds. */
export const GRADE6_QUIZZES: Record<string, QuizQuestionSource[]> = {
  'diffusion-liquids': [
    {
      id: 'what',
      question: {
        en: 'What is diffusion?',
        uz: 'Diffuziya nima?',
        ru: 'Что такое диффузия?',
      },
      options: {
        en: ['Mixing by stirring with a spoon', 'Particles of substances getting in between each other by themselves', 'A liquid turning into a gas', 'Water freezing'],
        uz: ['Qoshiq bilan aralashtirish', 'Moddalar zarrachalarining oʻz-oʻzidan bir-biri orasiga kirishi', 'Suyuqlikning gazga aylanishi', 'Suvning muzlashi'],
        ru: ['Перемешивание ложкой', 'Самопроизвольное проникновение частиц веществ друг в друга', 'Превращение жидкости в газ', 'Замерзание воды'],
      },
      correctIndex: 1,
      explanation: {
        en: 'In diffusion nobody stirs: the particles move by themselves and slowly mix.',
        uz: 'Diffuziyada hech kim aralashtirmaydi: zarrachalar oʻzi harakatlanib, asta-sekin aralashadi.',
        ru: 'При диффузии никто не перемешивает: частицы движутся сами и постепенно перемешиваются.',
      },
    },
    {
      id: 'hot',
      question: {
        en: 'In which glass does a drop of dye spread faster?',
        uz: 'Bir tomchi boʻyoq qaysi stakanda tezroq tarqaladi?',
        ru: 'В каком стакане капля красителя растечётся быстрее?',
      },
      options: {
        en: ['In cold water', 'In hot water', 'The same in both', 'It does not spread at all'],
        uz: ['Sovuq suvda', 'Issiq suvda', 'Ikkalasida bir xil', 'Umuman tarqalmaydi'],
        ru: ['В холодной воде', 'В горячей воде', 'Одинаково', 'Вообще не растечётся'],
      },
      correctIndex: 1,
      explanation: {
        en: 'In hot water the particles move faster, so diffusion goes faster.',
        uz: 'Issiq suvda zarrachalar tezroq harakatlanadi, shuning uchun diffuziya tezroq boradi.',
        ru: 'В горячей воде частицы движутся быстрее, поэтому диффузия идёт быстрее.',
      },
    },
    {
      id: 'example',
      question: {
        en: 'Which of these is an example of diffusion?',
        uz: 'Quyidagilardan qaysi biri diffuziyaga misol?',
        ru: 'Что из этого — пример диффузии?',
      },
      options: {
        en: ['The smell of perfume fills a room', 'A ball rolls down a hill', 'A stone sinks in water', 'A mirror reflects light'],
        uz: ['Atir hidi butun xonaga tarqaladi', 'Toʻp tepalikdan dumalaydi', 'Tosh suvga choʻkadi', 'Koʻzgu yorugʻlikni qaytaradi'],
        ru: ['Запах духов заполняет комнату', 'Мяч скатывается с горки', 'Камень тонет в воде', 'Зеркало отражает свет'],
      },
      correctIndex: 0,
      explanation: {
        en: 'The particles of the perfume move in between the particles of the air and spread through the room.',
        uz: 'Atir zarrachalari havo zarrachalari orasiga kirib, xonaga tarqaladi.',
        ru: 'Частицы духов проникают между частицами воздуха и распространяются по комнате.',
      },
    },
  ],
  'mass-balance': [
    {
      id: 'level',
      question: {
        en: 'When is the mass of the object equal to the mass of the weights?',
        uz: 'Jism massasi toshlar massasiga qachon teng boʻladi?',
        ru: 'Когда масса тела равна массе гирь?',
      },
      options: {
        en: ['When the left pan is lower', 'When the right pan is lower', 'When the beam is level and the pointer is in the middle', 'Never'],
        uz: ['Chap palla pastda boʻlganda', 'Oʻng palla pastda boʻlganda', 'Shayin gorizontal, koʻrsatkich oʻrtada boʻlganda', 'Hech qachon'],
        ru: ['Когда левая чаша ниже', 'Когда правая чаша ниже', 'Когда коромысло горизонтально и стрелка посередине', 'Никогда'],
      },
      correctIndex: 2,
      explanation: {
        en: 'The balance is level only when both pans hold the same mass.',
        uz: 'Tarozi faqat ikkala pallada massa bir xil boʻlganda muvozanatda turadi.',
        ru: 'Весы уравновешены, только когда на обеих чашах одинаковая масса.',
      },
    },
    {
      id: 'sum',
      question: {
        en: 'The weights 50 g, 20 g, 5 g and 2 g balance an apple. What is its mass?',
        uz: '50 g, 20 g, 5 g va 2 g li toshlar olmani muvozanatlashtirdi. Olmaning massasi qancha?',
        ru: 'Гири 50 г, 20 г, 5 г и 2 г уравновесили яблоко. Какова его масса?',
      },
      options: {
        en: ['57 g', '75 g', '77 g', '50 g'],
        uz: ['57 g', '75 g', '77 g', '50 g'],
        ru: ['57 г', '75 г', '77 г', '50 г'],
      },
      correctIndex: 2,
      explanation: {
        en: 'Add up the weights: 50 + 20 + 5 + 2 = 77 g.',
        uz: 'Toshlarni qoʻshamiz: 50 + 20 + 5 + 2 = 77 g.',
        ru: 'Складываем гири: 50 + 20 + 5 + 2 = 77 г.',
      },
    },
    {
      id: 'kg',
      question: {
        en: 'How many grams are in 1 kilogram?',
        uz: '1 kilogrammda necha gramm bor?',
        ru: 'Сколько граммов в 1 килограмме?',
      },
      options: {
        en: ['10 g', '100 g', '1000 g', '10 000 g'],
        uz: ['10 g', '100 g', '1000 g', '10 000 g'],
        ru: ['10 г', '100 г', '1000 г', '10 000 г'],
      },
      correctIndex: 2,
      explanation: {
        en: '1 kg = 1000 g.',
        uz: '1 kg = 1000 g.',
        ru: '1 кг = 1000 г.',
      },
    },
  ],
  'solid-density': [
    {
      id: 'formula',
      question: {
        en: 'How do you find the density of a body?',
        uz: 'Jismning zichligi qanday topiladi?',
        ru: 'Как найти плотность тела?',
      },
      options: {
        en: ['Mass times volume', 'Mass divided by volume', 'Volume divided by mass', 'Mass plus volume'],
        uz: ['Massani hajmga koʻpaytirib', 'Massani hajmga boʻlib', 'Hajmni massaga boʻlib', 'Massaga hajmni qoʻshib'],
        ru: ['Умножить массу на объём', 'Разделить массу на объём', 'Разделить объём на массу', 'Сложить массу и объём'],
      },
      correctIndex: 1,
      explanation: {
        en: 'ρ = m / V: the mass of the body divided by its volume.',
        uz: 'ρ = m / V: jism massasi uning hajmiga boʻlinadi.',
        ru: 'ρ = m / V: масса тела делится на его объём.',
      },
    },
    {
      id: 'volume',
      question: {
        en: 'The water was at 50 mL. With a stone in it, the level is 71 mL. What is the volume of the stone?',
        uz: 'Suv 50 mL da edi. Tosh solingandan keyin 71 mL ga chiqdi. Toshning hajmi qancha?',
        ru: 'Вода была на отметке 50 мл. С камнем уровень стал 71 мл. Каков объём камня?',
      },
      options: {
        en: ['21 cm³', '50 cm³', '71 cm³', '121 cm³'],
        uz: ['21 cm³', '50 cm³', '71 cm³', '121 cm³'],
        ru: ['21 см³', '50 см³', '71 см³', '121 см³'],
      },
      correctIndex: 0,
      explanation: {
        en: 'V = V₂ − V₁ = 71 − 50 = 21 mL, and 1 mL = 1 cm³.',
        uz: 'V = V₂ − V₁ = 71 − 50 = 21 mL, 1 mL = 1 cm³.',
        ru: 'V = V₂ − V₁ = 71 − 50 = 21 мл, а 1 мл = 1 см³.',
      },
    },
    {
      id: 'same',
      question: {
        en: 'You cut an aluminium bar in half. What happens to the density of each half?',
        uz: 'Alyuminiy boʻlagini teng ikkiga kesdingiz. Har bir yarmining zichligi qanday boʻladi?',
        ru: 'Вы разрезали алюминиевый брусок пополам. Что станет с плотностью каждой половины?',
      },
      options: {
        en: ['It halves', 'It doubles', 'It stays the same', 'It becomes zero'],
        uz: ['Ikki marta kamayadi', 'Ikki marta ortadi', 'Oʻzgarmaydi', 'Nolga teng boʻladi'],
        ru: ['Уменьшится в 2 раза', 'Увеличится в 2 раза', 'Не изменится', 'Станет равной нулю'],
      },
      correctIndex: 2,
      explanation: {
        en: 'Mass and volume both halve, so m / V stays the same. Density depends only on the substance.',
        uz: 'Massa ham, hajm ham ikki marta kamayadi, shuning uchun m / V oʻzgarmaydi. Zichlik faqat moddaga bogʻliq.',
        ru: 'И масса, и объём уменьшаются вдвое, поэтому m / V не меняется. Плотность зависит только от вещества.',
      },
    },
  ],
  'force-dynamometer': [
    {
      id: 'unit',
      question: {
        en: 'In what unit is force measured?',
        uz: 'Kuch qanday birlikda oʻlchanadi?',
        ru: 'В каких единицах измеряется сила?',
      },
      options: {
        en: ['Kilograms', 'Newtons', 'Metres', 'Degrees'],
        uz: ['Kilogramm', 'Nyuton', 'Metr', 'Gradus'],
        ru: ['Килограммы', 'Ньютоны', 'Метры', 'Градусы'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Force is measured in newtons (N), named after Isaac Newton.',
        uz: 'Kuch nyutonlarda (N) oʻlchanadi. Bu birlik Isaak Nyuton nomi bilan atalgan.',
        ru: 'Сила измеряется в ньютонах (Н), в честь Исаака Ньютона.',
      },
    },
    {
      id: 'division',
      question: {
        en: 'Between the numbers 1 N and 2 N there are 10 small steps. What is the value of one division?',
        uz: '1 N va 2 N sonlari orasida 10 ta kichik boʻlak bor. Bir boʻlinish qiymati qancha?',
        ru: 'Между числами 1 Н и 2 Н 10 маленьких делений. Какова цена деления?',
      },
      options: {
        en: ['0.1 N', '1 N', '0.5 N', '10 N'],
        uz: ['0,1 N', '1 N', '0,5 N', '10 N'],
        ru: ['0,1 Н', '1 Н', '0,5 Н', '10 Н'],
      },
      correctIndex: 0,
      explanation: {
        en: '(2 N − 1 N) ÷ 10 = 0.1 N.',
        uz: '(2 N − 1 N) : 10 = 0,1 N.',
        ru: '(2 Н − 1 Н) : 10 = 0,1 Н.',
      },
    },
    {
      id: 'moon',
      question: {
        en: 'On the Moon you hang the same weight on the dynamometer. What does it show?',
        uz: 'Oyda dinamometrga xuddi shu yukni osdingiz. U nimani koʻrsatadi?',
        ru: 'На Луне вы подвесили к динамометру тот же груз. Что он покажет?',
      },
      options: {
        en: ['More than on Earth', 'The same as on Earth', 'Less than on Earth', 'Zero'],
        uz: ['Yerdagidan koʻproq', 'Yerdagi bilan bir xil', 'Yerdagidan kamroq', 'Nol'],
        ru: ['Больше, чем на Земле', 'Столько же, сколько на Земле', 'Меньше, чем на Земле', 'Ноль'],
      },
      correctIndex: 2,
      explanation: {
        en: 'The Moon pulls about six times weaker, so the weight of the load is smaller. Its mass stays the same.',
        uz: 'Oy jismlarni taxminan olti marta kuchsizroq tortadi, shuning uchun yukning ogʻirligi kamroq. Massasi esa oʻzgarmaydi.',
        ru: 'Луна притягивает примерно в шесть раз слабее, поэтому вес груза меньше. Масса при этом не меняется.',
      },
    },
  ],
  'archimedes-force': [
    {
      id: 'direction',
      question: {
        en: "Which way does Archimedes' force push a body in water?",
        uz: 'Arximed kuchi suvdagi jismni qaysi tomonga itaradi?',
        ru: 'Куда направлена архимедова сила, действующая на тело в воде?',
      },
      options: {
        en: ['Down', 'Up', 'Sideways', 'It does not push'],
        uz: ['Pastga', 'Yuqoriga', 'Yon tomonga', 'Itarmaydi'],
        ru: ['Вниз', 'Вверх', 'Вбок', 'Никуда'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The liquid pushes the body up. That is why things feel lighter in water.',
        uz: 'Suyuqlik jismni yuqoriga itaradi. Shuning uchun suvda narsalar yengilroq tuyuladi.',
        ru: 'Жидкость выталкивает тело вверх. Поэтому в воде предметы кажутся легче.',
      },
    },
    {
      id: 'measure',
      question: {
        en: 'In air the dynamometer shows 1.3 N, in water 0.8 N. What is the Archimedes force?',
        uz: 'Havoda dinamometr 1,3 N, suvda 0,8 N koʻrsatdi. Arximed kuchi qancha?',
        ru: 'В воздухе динамометр показывает 1,3 Н, в воде 0,8 Н. Какова архимедова сила?',
      },
      options: {
        en: ['2.1 N', '1.3 N', '0.8 N', '0.5 N'],
        uz: ['2,1 N', '1,3 N', '0,8 N', '0,5 N'],
        ru: ['2,1 Н', '1,3 Н', '0,8 Н', '0,5 Н'],
      },
      correctIndex: 3,
      explanation: {
        en: 'F = P₁ − P₂ = 1.3 − 0.8 = 0.5 N.',
        uz: 'F = P₁ − P₂ = 1,3 − 0,8 = 0,5 N.',
        ru: 'F = P₁ − P₂ = 1,3 − 0,8 = 0,5 Н.',
      },
    },
    {
      id: 'salt',
      question: {
        en: 'Where is Archimedes’ force on the same body bigger?',
        uz: 'Bir xil jismga taʼsir etuvchi Arximed kuchi qayerda kattaroq?',
        ru: 'Где архимедова сила, действующая на одно и то же тело, больше?',
      },
      options: {
        en: ['In oil', 'In fresh water', 'In salt water', 'It is the same everywhere'],
        uz: ['Moyda', 'Chuchuk suvda', 'Shoʻr suvda', 'Hamma joyda bir xil'],
        ru: ['В масле', 'В пресной воде', 'В солёной воде', 'Везде одинакова'],
      },
      correctIndex: 2,
      explanation: {
        en: 'Salt water is the densest of the three, and a denser liquid pushes up harder.',
        uz: 'Shoʻr suv uchalasidan eng zich, zichroq suyuqlik esa kuchliroq itaradi.',
        ru: 'Солёная вода — самая плотная из трёх, а более плотная жидкость выталкивает сильнее.',
      },
    },
  ],
  'lever-equilibrium': [
    {
      id: 'rule',
      question: {
        en: 'When is a lever in balance?',
        uz: 'Richag qachon muvozanatda boʻladi?',
        ru: 'Когда рычаг находится в равновесии?',
      },
      options: {
        en: ['When the forces on both sides are equal', 'When F₁ · l₁ = F₂ · l₂', 'When the arms are equal', 'Never'],
        uz: ['Ikkala tomondagi kuchlar teng boʻlganda', 'F₁ · l₁ = F₂ · l₂ boʻlganda', 'Yelkalar teng boʻlganda', 'Hech qachon'],
        ru: ['Когда силы с обеих сторон равны', 'Когда F₁ · l₁ = F₂ · l₂', 'Когда плечи равны', 'Никогда'],
      },
      correctIndex: 1,
      explanation: {
        en: 'What matters is force times arm (the moment), not only the force.',
        uz: 'Faqat kuch emas, kuch bilan yelka koʻpaytmasi (kuch momenti) muhim.',
        ru: 'Важна не только сила, а произведение силы на плечо (момент силы).',
      },
    },
    {
      id: 'calc',
      question: {
        en: 'On the left 2 N hang 30 cm from the axis. On the right 3 N hang. How far from the axis to balance?',
        uz: 'Chapda oʻqdan 30 cm masofada 2 N yuk osilgan. Oʻngda 3 N yuk. Muvozanat uchun u oʻqdan qancha masofada boʻlishi kerak?',
        ru: 'Слева на расстоянии 30 см от оси висит груз 2 Н. Справа — 3 Н. На каком расстоянии от оси его повесить для равновесия?',
      },
      options: {
        en: ['10 cm', '20 cm', '30 cm', '45 cm'],
        uz: ['10 cm', '20 cm', '30 cm', '45 cm'],
        ru: ['10 см', '20 см', '30 см', '45 см'],
      },
      correctIndex: 1,
      explanation: {
        en: '2 N · 30 cm = 60, and 60 ÷ 3 N = 20 cm.',
        uz: '2 N · 30 cm = 60, 60 : 3 N = 20 cm.',
        ru: '2 Н · 30 см = 60, 60 : 3 Н = 20 см.',
      },
    },
    {
      id: 'long',
      question: {
        en: 'Why is it easier to open a door by pushing far from the hinges?',
        uz: 'Nima uchun eshikni oshiq-moshiqdan uzoqroqdan itarib ochish osonroq?',
        ru: 'Почему дверь легче открыть, толкая её подальше от петель?',
      },
      options: {
        en: ['The door is lighter there', 'The arm of the force is longer, so a smaller force is enough', 'There is less air there', 'It is not easier'],
        uz: ['U yerda eshik yengilroq', 'Kuch yelkasi uzunroq, shuning uchun kichikroq kuch yetarli', 'U yerda havo kamroq', 'Osonroq emas'],
        ru: ['Там дверь легче', 'Плечо силы длиннее, поэтому хватает меньшей силы', 'Там меньше воздуха', 'Не легче'],
      },
      correctIndex: 1,
      explanation: {
        en: 'A longer arm gives a bigger moment for the same force.',
        uz: 'Yelka qancha uzun boʻlsa, bir xil kuch shuncha katta moment beradi.',
        ru: 'Чем длиннее плечо, тем больше момент при той же силе.',
      },
    },
  ],
  'temperature-thermometer': [
    {
      id: 'unit',
      question: {
        en: 'In what unit do we usually measure temperature in school?',
        uz: 'Maktabda haroratni odatda qanday birlikda oʻlchaymiz?',
        ru: 'В каких единицах в школе обычно измеряют температуру?',
      },
      options: {
        en: ['Degrees Celsius (°C)', 'Newtons (N)', 'Grams (g)', 'Metres (m)'],
        uz: ['Selsiy gradusi (°C)', 'Nyuton (N)', 'Gramm (g)', 'Metr (m)'],
        ru: ['Градусы Цельсия (°C)', 'Ньютоны (Н)', 'Граммы (г)', 'Метры (м)'],
      },
      correctIndex: 0,
      explanation: {
        en: 'On the Celsius scale ice melts at 0 °C and water boils at 100 °C.',
        uz: 'Selsiy shkalasida muz 0 °C da eriydi, suv 100 °C da qaynaydi.',
        ru: 'По шкале Цельсия лёд тает при 0 °C, а вода кипит при 100 °C.',
      },
    },
    {
      id: 'wait',
      question: {
        en: 'You put a thermometer into hot water. When should you read it?',
        uz: 'Termometrni issiq suvga tushirdingiz. Uni qachon oʻqish kerak?',
        ru: 'Вы опустили термометр в горячую воду. Когда снимать показания?',
      },
      options: {
        en: ['At once', 'When the column stops moving', 'After taking it out of the water', 'It does not matter'],
        uz: ['Darhol', 'Ustuncha harakatdan toʻxtaganda', 'Suvdan olgandan keyin', 'Farqi yoʻq'],
        ru: ['Сразу', 'Когда столбик перестанет двигаться', 'Вынув из воды', 'Неважно'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The liquid in the thermometer needs a few seconds to take the temperature of the water.',
        uz: 'Termometrdagi suyuqlik suv haroratini olishi uchun bir necha soniya kerak.',
        ru: 'Жидкости в термометре нужно несколько секунд, чтобы принять температуру воды.',
      },
    },
    {
      id: 'division',
      question: {
        en: 'Between 20 °C and 30 °C there are 5 small steps. What is one division worth?',
        uz: '20 °C va 30 °C orasida 5 ta kichik boʻlak bor. Bir boʻlinish qiymati qancha?',
        ru: 'Между 20 °C и 30 °C 5 маленьких делений. Какова цена деления?',
      },
      options: {
        en: ['1 °C', '2 °C', '5 °C', '10 °C'],
        uz: ['1 °C', '2 °C', '5 °C', '10 °C'],
        ru: ['1 °C', '2 °C', '5 °C', '10 °C'],
      },
      correctIndex: 1,
      explanation: {
        en: '(30 − 20) ÷ 5 = 2 °C.',
        uz: '(30 − 20) : 5 = 2 °C.',
        ru: '(30 − 20) : 5 = 2 °C.',
      },
    },
  ],
  'plane-mirror-reflection': [
    {
      id: 'law',
      question: {
        en: 'A ray hits a mirror at 40° to the normal. What is the angle of reflection?',
        uz: 'Nur koʻzguga normalga nisbatan 40° burchak ostida tushdi. Qaytish burchagi qancha?',
        ru: 'Луч падает на зеркало под углом 40° к нормали. Каков угол отражения?',
      },
      options: {
        en: ['20°', '40°', '50°', '80°'],
        uz: ['20°', '40°', '50°', '80°'],
        ru: ['20°', '40°', '50°', '80°'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The angle of reflection equals the angle of incidence.',
        uz: 'Qaytish burchagi tushish burchagiga teng.',
        ru: 'Угол отражения равен углу падения.',
      },
    },
    {
      id: 'normal',
      question: {
        en: 'What is the normal?',
        uz: 'Normal nima?',
        ru: 'Что такое нормаль?',
      },
      options: {
        en: ['The surface of the mirror', 'A line at 90° to the mirror where the ray hits it', 'The reflected ray', 'The light box'],
        uz: ['Koʻzgu sirti', 'Nur tushgan nuqtada koʻzguga 90° ostida oʻtkazilgan chiziq', 'Qaytgan nur', 'Yorugʻlik manbai'],
        ru: ['Поверхность зеркала', 'Линия под углом 90° к зеркалу в точке падения луча', 'Отражённый луч', 'Осветитель'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Both angles are measured from the normal, not from the mirror.',
        uz: 'Ikkala burchak ham koʻzgudan emas, normaldan oʻlchanadi.',
        ru: 'Оба угла отсчитывают от нормали, а не от зеркала.',
      },
    },
    {
      id: 'image',
      question: {
        en: 'You stand 2 m in front of a mirror. How far from you is your image?',
        uz: 'Siz koʻzgudan 2 m oldinda turibsiz. Tasviringiz sizdan qancha uzoqda?',
        ru: 'Вы стоите в 2 м перед зеркалом. На каком расстоянии от вас ваше изображение?',
      },
      options: {
        en: ['1 m', '2 m', '4 m', '0 m'],
        uz: ['1 m', '2 m', '4 m', '0 m'],
        ru: ['1 м', '2 м', '4 м', '0 м'],
      },
      correctIndex: 2,
      explanation: {
        en: 'The image is 2 m behind the mirror, so it is 2 + 2 = 4 m from you.',
        uz: 'Tasvir koʻzgu ortida 2 m da, demak sizdan 2 + 2 = 4 m uzoqlikda.',
        ru: 'Изображение находится в 2 м за зеркалом, значит, в 2 + 2 = 4 м от вас.',
      },
    },
  ],
}
