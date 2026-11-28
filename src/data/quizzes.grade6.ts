import type { QuizQuestionSource } from './quizzes'
import { GRADE6_MECHANICS_QUIZZES } from './quizzes.grade6mechanics'
import { GRADE6_CDE_QUIZZES } from './quizzes.grade6cde'
import { GRADE6_FG_QUIZZES } from './quizzes.grade6fg'

/** Knowledge checks for the Grade 6 experiments: short, everyday questions for 11–12 year olds. */
export const GRADE6_QUIZZES: Record<string, QuizQuestionSource[]> = {
  ...GRADE6_MECHANICS_QUIZZES,
  ...GRADE6_CDE_QUIZZES,
  ...GRADE6_FG_QUIZZES,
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
  'prism-spectrum': [
    {
      id: 'order',
      question: {
        en: 'White light passes through a glass prism. Which colour is bent the most?',
        uz: 'Oq yorugʻlik shisha prizmadan oʻtdi. Qaysi rang eng koʻp ogʻadi?',
        ru: 'Белый свет проходит через стеклянную призму. Какой цвет отклоняется сильнее всего?',
      },
      options: {
        en: ['Red', 'Yellow', 'Green', 'Violet'],
        uz: ['Qizil', 'Sariq', 'Yashil', 'Binafsha'],
        ru: ['Красный', 'Жёлтый', 'Зелёный', 'Фиолетовый'],
      },
      correctIndex: 3,
      explanation: {
        en: 'Violet is bent the most and red the least, so the colours come out in the order red, orange, yellow, green, light blue, blue, violet.',
        uz: 'Binafsha eng koʻp, qizil eng kam ogʻadi, shuning uchun ranglar qizil, zargʻaldoq, sariq, yashil, havorang, koʻk, binafsha tartibida chiqadi.',
        ru: 'Фиолетовый отклоняется сильнее всего, красный — слабее всего, поэтому цвета идут по порядку: красный, оранжевый, жёлтый, зелёный, голубой, синий, фиолетовый.',
      },
    },
    {
      id: 'white',
      question: {
        en: 'What did Newton show with his prism?',
        uz: 'Nyuton prizma bilan nimani koʻrsatdi?',
        ru: 'Что Ньютон показал с помощью призмы?',
      },
      options: {
        en: ['The prism paints the light', 'White light is a mixture of colours', 'Light travels in curves', 'Glass makes light faster'],
        uz: ['Prizma yorugʻlikni boʻyaydi', 'Oq yorugʻlik ranglar aralashmasidir', 'Yorugʻlik egri chiziq boʻylab tarqaladi', 'Shisha yorugʻlikni tezlashtiradi'],
        ru: ['Призма окрашивает свет', 'Белый свет — смесь цветов', 'Свет идёт по кривой', 'Стекло ускоряет свет'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The colours are already in white light: a second prism turned the other way puts them back together into white light.',
        uz: 'Ranglar oq yorugʻlikning oʻzida bor: teskari qoʻyilgan ikkinchi prizma ularni yana oq yorugʻlikka qoʻshadi.',
        ru: 'Цвета уже есть в белом свете: вторая призма, повёрнутая наоборот, снова собирает их в белый свет.',
      },
    },
    {
      id: 'width',
      question: {
        en: 'How can you make the spectrum on the screen wider?',
        uz: 'Ekrandagi spektrni qanday qilib kengroq qilish mumkin?',
        ru: 'Как сделать спектр на экране шире?',
      },
      options: {
        en: ['Move the screen closer', 'Use a prism with a wider base', 'Use only red light', 'Turn the lamp off'],
        uz: ['Ekranni yaqinlashtirish', 'Asosi kengroq prizmadan foydalanish', 'Faqat qizil yorugʻlik yuborish', 'Chiroqni oʻchirish'],
        ru: ['Придвинуть экран ближе', 'Взять призму с более широким основанием', 'Пустить только красный свет', 'Выключить лампу'],
      },
      correctIndex: 1,
      explanation: {
        en: 'A prism with a wider base (bigger apex angle) bends the colours more and spreads them further apart. A farther screen also helps.',
        uz: 'Asosi kengroq (uchidagi burchagi kattaroq) prizma ranglarni koʻproq ogʻdiradi va bir-biridan uzoqroqqa yoyadi. Ekranni uzoqlashtirish ham yordam beradi.',
        ru: 'Призма с более широким основанием (большим преломляющим углом) сильнее отклоняет цвета и разводит их дальше друг от друга. Помогает и более далёкий экран.',
      },
    },
  ],
  'molecule-size': [
    {
      id: 'layer',
      question: {
        en: 'Why does a drop of oil spread on water into a thin round patch?',
        uz: 'Nima uchun yogʻ tomchisi suv sirtida yupqa dumaloq dogʻ boʻlib yoyiladi?',
        ru: 'Почему капля масла растекается по воде тонким круглым пятном?',
      },
      options: {
        en: ['It sinks to the bottom', 'It spreads until only one layer of molecules is left', 'It dissolves completely', 'It evaporates at once'],
        uz: ['U tubiga choʻkadi', 'U faqat bir qavat molekula qolguncha yoyiladi', 'U butunlay eriydi', 'U darhol bugʻlanadi'],
        ru: ['Она тонет', 'Она растекается, пока не останется один слой молекул', 'Она полностью растворяется', 'Она сразу испаряется'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The patch stops growing when it is one molecule thick, so its thickness is the size of a molecule.',
        uz: 'Dogʻ bir molekula qalinligida boʻlganda oʻsishdan toʻxtaydi, shuning uchun uning qalinligi molekula oʻlchamiga teng.',
        ru: 'Пятно перестаёт расти, когда его толщина равна одной молекуле, поэтому толщина и есть размер молекулы.',
      },
    },
    {
      id: 'formula',
      question: {
        en: 'How do you find the thickness d of the oil layer?',
        uz: 'Yogʻ qatlamining qalinligi d qanday topiladi?',
        ru: 'Как найти толщину d слоя масла?',
      },
      options: {
        en: ['d = V · S', 'd = V / S', 'd = S / V', 'd = V + S'],
        uz: ['d = V · S', 'd = V / S', 'd = S / V', 'd = V + S'],
        ru: ['d = V · S', 'd = V / S', 'd = S / V', 'd = V + S'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The volume of oil is spread over the area S, so its thickness is d = V / S.',
        uz: 'Yogʻ hajmi S yuzaga yoyilgan, shuning uchun qalinligi d = V / S.',
        ru: 'Объём масла распределён по площади S, поэтому толщина d = V / S.',
      },
    },
    {
      id: 'small',
      question: {
        en: 'About how big is a molecule?',
        uz: 'Molekula taxminan qancha kattalikda?',
        ru: 'Примерно какого размера молекула?',
      },
      options: {
        en: ['About 1 mm', 'About 0.01 mm', 'About a millionth of a millimetre', 'As big as a grain of sand'],
        uz: ['Taxminan 1 mm', 'Taxminan 0,01 mm', 'Taxminan millimetrning milliondan biri', 'Qum donasidek'],
        ru: ['Около 1 мм', 'Около 0,01 мм', 'Около миллионной доли миллиметра', 'Как песчинка'],
      },
      correctIndex: 2,
      explanation: {
        en: 'Molecules are so small that even the best optical microscope cannot show them.',
        uz: 'Molekulalar shunchalik kichikki, eng yaxshi optik mikroskop ham ularni koʻrsata olmaydi.',
        ru: 'Молекулы так малы, что их не видно даже в лучший оптический микроскоп.',
      },
    },
  ],
  'molecular-motion': [
    {
      id: 'ring',
      question: {
        en: 'A heated metal ball no longer passes through the ring. Why?',
        uz: 'Qizdirilgan metall shar halqadan oʻtmay qoldi. Nima uchun?',
        ru: 'Нагретый металлический шар больше не проходит через кольцо. Почему?',
      },
      options: {
        en: ['It became heavier', 'Its particles move faster and it grew a little', 'The ring got hotter', 'The air pushes it back'],
        uz: ['U ogʻirlashdi', 'Uning zarralari tezroq harakatlanadi va u biroz kattalashdi', 'Halqa qizib ketdi', 'Havo uni orqaga itaradi'],
        ru: ['Он стал тяжелее', 'Его частицы движутся быстрее, и он немного увеличился', 'Кольцо нагрелось', 'Воздух его выталкивает'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Heating makes the particles move faster and push a little further apart, so the ball expands.',
        uz: 'Qizdirilganda zarralar tezroq harakatlanib, bir-biridan biroz uzoqlashadi, shuning uchun shar kengayadi.',
        ru: 'При нагревании частицы движутся быстрее и немного раздвигаются, поэтому шар расширяется.',
      },
    },
    {
      id: 'cool',
      question: {
        en: 'What happens when the hot ball is cooled in water?',
        uz: 'Issiq shar suvda sovitilsa nima boʻladi?',
        ru: 'Что будет, если горячий шар охладить в воде?',
      },
      options: {
        en: ['It stays big', 'It shrinks and passes through the ring again', 'It melts', 'It becomes lighter'],
        uz: ['U katta boʻlib qoladi', 'U kichrayadi va yana halqadan oʻtadi', 'U eriydi', 'U yengillashadi'],
        ru: ['Он остаётся большим', 'Он уменьшается и снова проходит через кольцо', 'Он плавится', 'Он становится легче'],
      },
      correctIndex: 1,
      explanation: {
        en: 'When it cools, the particles move more slowly and come back closer together.',
        uz: 'Soviganda zarralar sekinroq harakatlanadi va yana bir-biriga yaqinlashadi.',
        ru: 'При остывании частицы движутся медленнее и снова сближаются.',
      },
    },
    {
      id: 'attract',
      question: {
        en: 'Why does a solid not fall apart into separate molecules?',
        uz: 'Nima uchun qattiq jism alohida molekulalarga ajralib ketmaydi?',
        ru: 'Почему твёрдое тело не рассыпается на отдельные молекулы?',
      },
      options: {
        en: ['Molecules attract each other', 'The air holds it together', 'Molecules do not move', 'It is too heavy'],
        uz: ['Molekulalar bir-birini tortadi', 'Havo uni ushlab turadi', 'Molekulalar harakatlanmaydi', 'U juda ogʻir'],
        ru: ['Молекулы притягиваются друг к другу', 'Его держит воздух', 'Молекулы не движутся', 'Оно слишком тяжёлое'],
      },
      correctIndex: 0,
      explanation: {
        en: 'There are forces of attraction between molecules; they act only when molecules are very close.',
        uz: 'Molekulalar orasida tortishish kuchlari bor; ular faqat molekulalar juda yaqin boʻlganda taʼsir qiladi.',
        ru: 'Между молекулами есть силы притяжения; они действуют только на очень малых расстояниях.',
      },
    },
  ],
  'brownian-motion': [
    {
      id: 'cause',
      question: {
        en: 'Why do the tiny grains in water keep jiggling?',
        uz: 'Nima uchun suvdagi mayda zarrachalar toʻxtovsiz tebranib turadi?',
        ru: 'Почему крошечные частицы в воде всё время дёргаются?',
      },
      options: {
        en: ['They are alive', 'Water molecules keep hitting them from all sides', 'The microscope shakes', 'Light pushes them'],
        uz: ['Ular tirik', 'Suv molekulalari ularga har tomondan urilib turadi', 'Mikroskop silkinadi', 'Yorugʻlik ularni itaradi'],
        ru: ['Они живые', 'Молекулы воды всё время ударяют их со всех сторон', 'Микроскоп трясётся', 'Их толкает свет'],
      },
      correctIndex: 1,
      explanation: {
        en: 'The pushes from the invisible molecules do not cancel exactly, so the grain moves in a random zig-zag.',
        uz: 'Koʻrinmas molekulalarning turtkilari bir-birini toʻla yoʻqqa chiqarmaydi, shuning uchun zarracha tartibsiz harakatlanadi.',
        ru: 'Толчки невидимых молекул не уравновешиваются полностью, поэтому частица движется беспорядочно.',
      },
    },
    {
      id: 'warm',
      question: {
        en: 'What happens to Brownian motion in warmer water?',
        uz: 'Iliqroq suvda Broun harakati qanday oʻzgaradi?',
        ru: 'Что происходит с броуновским движением в более тёплой воде?',
      },
      options: {
        en: ['It stops', 'It becomes livelier', 'It stays the same', 'The grains sink'],
        uz: ['Toʻxtaydi', 'Jadallashadi', 'Oʻzgarmaydi', 'Zarrachalar choʻkadi'],
        ru: ['Прекращается', 'Становится оживлённее', 'Не меняется', 'Частицы тонут'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Warmer water molecules move faster and push harder.',
        uz: 'Iliqroq suvning molekulalari tezroq harakatlanadi va kuchliroq turtadi.',
        ru: 'В тёплой воде молекулы движутся быстрее и толкают сильнее.',
      },
    },
    {
      id: 'size',
      question: {
        en: 'Which grains move more: big or small ones?',
        uz: 'Qaysi zarrachalar koʻproq harakatlanadi: katta yoki kichiklari?',
        ru: 'Какие частицы движутся больше: крупные или мелкие?',
      },
      options: {
        en: ['Big ones', 'Small ones', 'They move the same', 'Only medium ones'],
        uz: ['Kattalari', 'Kichiklari', 'Bir xil', 'Faqat oʻrtachalari'],
        ru: ['Крупные', 'Мелкие', 'Одинаково', 'Только средние'],
      },
      correctIndex: 1,
      explanation: {
        en: 'A small grain is easier to push, so the random hits move it more.',
        uz: 'Kichik zarrachani turtish osonroq, shuning uchun tasodifiy zarbalar uni koʻproq siljitadi.',
        ru: 'Мелкую частицу легче сдвинуть, поэтому случайные удары перемещают её сильнее.',
      },
    },
  ],
  'diffusion-media': [
    {
      id: 'order',
      question: {
        en: 'Where is diffusion fastest?',
        uz: 'Diffuziya qayerda eng tez boradi?',
        ru: 'Где диффузия идёт быстрее всего?',
      },
      options: {
        en: ['In solids', 'In liquids', 'In gases', 'It is the same everywhere'],
        uz: ['Qattiq jismlarda', 'Suyuqliklarda', 'Gazlarda', 'Hamma joyda bir xil'],
        ru: ['В твёрдых телах', 'В жидкостях', 'В газах', 'Везде одинаково'],
      },
      correctIndex: 2,
      explanation: {
        en: 'Gas molecules are far apart and fast; in liquids they are close; in solids they only vibrate in place.',
        uz: 'Gaz molekulalari bir-biridan uzoq va tez; suyuqliklarda ular yaqin; qattiq jismlarda faqat joyida tebranadi.',
        ru: 'Молекулы газа далеко друг от друга и быстрые; в жидкости они близко; в твёрдом теле лишь колеблются на месте.',
      },
    },
    {
      id: 'gold',
      question: {
        en: 'Plates of lead and gold were pressed together. How far had they grown into each other after 4–5 years?',
        uz: 'Qoʻrgʻoshin va oltin plastinalar bir-biriga bostirib qoʻyildi. 4–5 yildan keyin ular bir-biriga qanchaga kirishgan?',
        ru: 'Пластины свинца и золота прижали друг к другу. Насколько они проникли друг в друга через 4–5 лет?',
      },
      options: {
        en: ['Not at all', 'About 1 mm', 'About 1 m', 'They mixed completely'],
        uz: ['Umuman kirishmagan', 'Taxminan 1 mm', 'Taxminan 1 m', 'Butunlay aralashgan'],
        ru: ['Совсем нет', 'Примерно на 1 мм', 'Примерно на 1 м', 'Полностью смешались'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Diffusion in solids is very slow, but it does happen.',
        uz: 'Qattiq jismlarda diffuziya juda sekin, lekin u boradi.',
        ru: 'Диффузия в твёрдых телах очень медленная, но она идёт.',
      },
    },
    {
      id: 'heat',
      question: {
        en: 'How does diffusion change when it gets warmer?',
        uz: 'Isiganda diffuziya qanday oʻzgaradi?',
        ru: 'Как меняется диффузия при нагревании?',
      },
      options: {
        en: ['It slows down', 'It speeds up', 'It stops', 'It does not change'],
        uz: ['Sekinlashadi', 'Tezlashadi', 'Toʻxtaydi', 'Oʻzgarmaydi'],
        ru: ['Замедляется', 'Ускоряется', 'Прекращается', 'Не меняется'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Particles move faster when it is warmer, so they mix faster.',
        uz: 'Issiqroqda zarralar tezroq harakatlanadi, shuning uchun tezroq aralashadi.',
        ru: 'В тепле частицы движутся быстрее, поэтому смешиваются быстрее.',
      },
    },
  ],
  'states-of-matter': [
    {
      id: 'gas',
      question: {
        en: 'Which has neither its own shape nor its own volume?',
        uz: 'Qaysi birining na oʻz shakli, na oʻz hajmi bor?',
        ru: 'У чего нет ни своей формы, ни своего объёма?',
      },
      options: {
        en: ['A solid', 'A liquid', 'A gas', 'Ice'],
        uz: ['Qattiq jism', 'Suyuqlik', 'Gaz', 'Muz'],
        ru: ['Твёрдое тело', 'Жидкость', 'Газ', 'Лёд'],
      },
      correctIndex: 2,
      explanation: {
        en: 'A gas fills the whole vessel it is put into.',
        uz: 'Gaz oʻzi solingan idishni toʻla egallaydi.',
        ru: 'Газ заполняет весь сосуд, в который его поместили.',
      },
    },
    {
      id: 'squeeze',
      question: {
        en: 'A closed syringe is full of water. You press the piston hard. What happens?',
        uz: 'Berk shprits suvga toʻla. Porshenni qattiq bosasiz. Nima boʻladi?',
        ru: 'Закрытый шприц полон воды. Вы сильно давите на поршень. Что произойдёт?',
      },
      options: {
        en: ['The water squeezes to half', 'The water hardly squeezes at all', 'The water turns into ice', 'The water disappears'],
        uz: ['Suv yarmigacha siqiladi', 'Suv deyarli siqilmaydi', 'Suv muzga aylanadi', 'Suv yoʻqoladi'],
        ru: ['Вода сожмётся вдвое', 'Вода почти не сожмётся', 'Вода превратится в лёд', 'Вода исчезнет'],
      },
      correctIndex: 1,
      explanation: {
        en: 'In a liquid the molecules are already close together, so it is very hard to squeeze.',
        uz: 'Suyuqlikda molekulalar allaqachon bir-biriga yaqin, shuning uchun uni siqish juda qiyin.',
        ru: 'В жидкости молекулы уже близко друг к другу, поэтому её очень трудно сжать.',
      },
    },
    {
      id: 'same',
      question: {
        en: 'What is the difference between ice, water and steam?',
        uz: 'Muz, suv va bugʻ nimasi bilan farq qiladi?',
        ru: 'Чем отличаются лёд, вода и пар?',
      },
      options: {
        en: ['They are made of different molecules', 'The same molecules are arranged and move differently', 'Steam has no molecules', 'Ice molecules are bigger'],
        uz: ['Ular har xil molekulalardan tashkil topgan', 'Bir xil molekulalar har xil joylashgan va harakatlanadi', 'Bugʻda molekula yoʻq', 'Muz molekulalari kattaroq'],
        ru: ['Они из разных молекул', 'Одни и те же молекулы по-разному расположены и движутся', 'В паре нет молекул', 'Молекулы льда крупнее'],
      },
      correctIndex: 1,
      explanation: {
        en: 'Ice, water and steam are all H₂O; only the arrangement and motion of the molecules differ.',
        uz: 'Muz, suv va bugʻ – hammasi H₂O; faqat molekulalarning joylashishi va harakati farq qiladi.',
        ru: 'Лёд, вода и пар — это всё H₂O; различаются только расположение и движение молекул.',
      },
    },
  ],
}
