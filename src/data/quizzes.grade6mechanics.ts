import type { QuizQuestionSource } from './quizzes'

/** Text in English, Uzbek and Russian, in that order. */
type Tri = [string, string, string]

/** One question; each answer is given in the three languages and `correct` is its position. */
const q = (id: string, question: Tri, answers: Tri[], correct: number, explanation: Tri): QuizQuestionSource => ({
  id,
  question: { en: question[0], uz: question[1], ru: question[2] },
  options: { en: answers.map((a) => a[0]), uz: answers.map((a) => a[1]), ru: answers.map((a) => a[2]) },
  correctIndex: correct,
  explanation: { en: explanation[0], uz: explanation[1], ru: explanation[2] },
})

/** The same answer in all languages (numbers with units). */
const same = (v: string): Tri => [v, v, v]

/** Knowledge checks for the mechanics experiments (textbook topics 18–29). */
export const GRADE6_MECHANICS_QUIZZES: Record<string, QuizQuestionSource[]> = {
  trajectory: [
    q(
      'word',
      ['What is a trajectory?', 'Trayektoriya nima?', 'Что такое траектория?'],
      [
        ['The speed of a body', 'Jismning tezligi', 'Скорость тела'],
        ['The line a body moves along', 'Jism harakatlanadigan chiziq', 'Линия, по которой движется тело'],
        ['The time of the motion', 'Harakat vaqti', 'Время движения'],
      ],
      1,
      ['The trajectory is the line of the motion.', 'Trayektoriya – harakat chizigʻi.', 'Траектория — это линия движения.'],
    ),
    q(
      'bus',
      ['A passenger sits in a moving bus. Compared with what is the passenger at rest?', 'Yoʻlovchi ketayotgan avtobusda oʻtiribdi. U nimaga nisbatan tinch?', 'Пассажир сидит в едущем автобусе. Относительно чего он покоится?'],
      [
        ['The road', 'Yoʻlga', 'Дороги'],
        ['A tree', 'Daraxtga', 'Дерева'],
        ['The bus', 'Avtobusga', 'Автобуса'],
      ],
      2,
      ['The passenger does not change position compared with the bus.', 'Avtobusga nisbatan yoʻlovchining vaziyati oʻzgarmaydi.', 'Относительно автобуса положение пассажира не меняется.'],
    ),
    q(
      'axle',
      ['Seen from the road, what does the axle of a rolling wheel draw?', 'Yoʻldan qaralsa, dumalayotgan gʻildirak oʻqi qanday chiziq chizadi?', 'Какую линию чертит ось катящегося колеса, если смотреть с дороги?'],
      [
        ['A straight line', 'Toʻgʻri chiziq', 'Прямую'],
        ['A circle', 'Aylana', 'Окружность'],
        ['Arches', 'Ravoqlar', 'Арки'],
      ],
      0,
      ['The axle stays at the same height and moves forward.', 'Oʻq bir xil balandlikda oldinga siljiydi.', 'Ось движется вперёд на одной высоте.'],
    ),
  ],
  'distance-time-speed': [
    q(
      'formula',
      ['How do you find speed?', 'Tezlik qanday topiladi?', 'Как найти скорость?'],
      [same('v = s · t'), same('v = t / s'), same('v = s / t')],
      2,
      ['Speed is the distance divided by the time.', 'Tezlik – yoʻlning vaqtga nisbati.', 'Скорость — путь, делённый на время.'],
    ),
    q(
      'calc',
      ['A runner covers 100 m in 20 s. What is the speed?', 'Yuguruvchi 100 m ni 20 s da bosdi. Tezligi qancha?', 'Бегун пробежал 100 м за 20 с. Какова скорость?'],
      [same('5 m/s'), same('20 m/s'), same('2000 m/s')],
      0,
      ['100 m / 20 s = 5 m/s.', '100 m / 20 s = 5 m/s.', '100 м / 20 с = 5 м/с.'],
    ),
    q(
      'units',
      ['20 m/s is the same as …', '20 m/s bu …', '20 м/с — это …'],
      [same('20 km/h'), same('72 km/h'), same('36 km/h')],
      1,
      ['Multiply by 3.6: 20 · 3.6 = 72.', '3,6 ga koʻpaytiring: 20 · 3,6 = 72.', 'Умножьте на 3,6: 20 · 3,6 = 72.'],
    ),
  ],
  'uniform-motion': [
    q(
      'what',
      ['In uniform motion a body …', 'Tekis harakatda jism …', 'При равномерном движении тело …'],
      [
        ['covers equal distances in equal times', 'teng vaqtlarda teng yoʻl bosadi', 'за равные времена проходит равные пути'],
        ['keeps speeding up', 'doim tezlashadi', 'всё время разгоняется'],
        ['moves only in a circle', 'faqat aylana boʻylab yuradi', 'движется только по окружности'],
      ],
      0,
      ['That is the definition of uniform motion.', 'Bu tekis harakat taʼrifi.', 'Это определение равномерного движения.'],
    ),
    q(
      'average',
      ['A bus goes 100 km in 2 h, with stops. What is its average speed?', 'Avtobus toʻxtashlar bilan 100 km ni 2 soatda bosdi. Oʻrtacha tezligi?', 'Автобус с остановками прошёл 100 км за 2 ч. Средняя скорость?'],
      [same('200 km/h'), same('50 km/h'), same('100 km/h')],
      1,
      ['Whole distance divided by whole time: 50 km/h.', 'Butun yoʻl butun vaqtga boʻlinadi: 50 km/soat.', 'Весь путь делят на всё время: 50 км/ч.'],
    ),
    q(
      'non',
      ['Which motion is non-uniform?', 'Qaysi harakat notekis?', 'Какое движение неравномерное?'],
      [
        ['The tip of a clock hand', 'Soat mili uchining harakati', 'Движение конца стрелки часов'],
        ['An escalator running steadily', 'Bir tekis ishlayotgan eskalator', 'Равномерно идущий эскалатор'],
        ['A train leaving the station', 'Bekatdan joʻnayotgan poyezd', 'Поезд, отходящий от станции'],
      ],
      2,
      ['A starting train speeds up.', 'Joʻnayotgan poyezd tezlashadi.', 'Отходящий поезд разгоняется.'],
    ),
  ],
  'pressure-area': [
    q(
      'calc',
      ['A force of 100 N presses on 0.5 m². What is the pressure?', '100 N kuch 0,5 m² yuzaga taʼsir etadi. Bosim qancha?', 'Сила 100 Н давит на 0,5 м². Каково давление?'],
      [same('50 Pa'), same('200 Pa'), same('100 Pa')],
      1,
      ['p = F / S = 100 / 0.5 = 200 Pa.', 'p = F / S = 100 / 0,5 = 200 Pa.', 'p = F / S = 100 / 0,5 = 200 Па.'],
    ),
    q(
      'knife',
      ['Why is a knife sharpened?', 'Pichoq nega charxlanadi?', 'Зачем точат нож?'],
      [
        ['To make the area small and the pressure large', 'Yuza kichrayib, bosim ortishi uchun', 'Чтобы уменьшить площадь и увеличить давление'],
        ['To make it heavier', 'Ogʻirroq boʻlishi uchun', 'Чтобы он стал тяжелее'],
        ['To make the force smaller', 'Kuch kamayishi uchun', 'Чтобы уменьшить силу'],
      ],
      0,
      ['The same force on a smaller area gives more pressure.', 'Bir xil kuch kichik yuzada katta bosim beradi.', 'Та же сила на меньшей площади даёт большее давление.'],
    ),
    q(
      'ski',
      ['Why do skis stop you sinking in snow?', 'Changʻi nega qorga botishga yoʻl qoʻymaydi?', 'Почему лыжи не дают провалиться в снег?'],
      [
        ['They make you lighter', 'Ular sizni yengillashtiradi', 'Они делают вас легче'],
        ['They make the snow hard', 'Ular qorni qattiq qiladi', 'Они делают снег твёрдым'],
        ['They spread your weight over a large area', 'Ular ogʻirligingizni katta yuzaga taqsimlaydi', 'Они распределяют вес по большой площади'],
      ],
      2,
      ['A larger area means less pressure.', 'Yuza katta boʻlsa, bosim kichik.', 'Больше площадь — меньше давление.'],
    ),
  ],
  'pascal-law': [
    q(
      'law',
      ["What does Pascal's law say?", 'Paskal qonuni nima deydi?', 'Что гласит закон Паскаля?'],
      [
        ['Liquids cannot flow', 'Suyuqlik oqa olmaydi', 'Жидкости не могут течь'],
        ['Pressure on a liquid is passed on equally in all directions', 'Suyuqlikka berilgan bosim hamma tomonga bir xil uzatiladi', 'Давление на жидкость передаётся одинаково во все стороны'],
        ['Pressure is passed only downwards', 'Bosim faqat pastga uzatiladi', 'Давление передаётся только вниз'],
      ],
      1,
      ['That is why water spurts from every hole.', 'Shuning uchun suv hamma teshikdan otiladi.', 'Поэтому вода бьёт из всех отверстий.'],
    ),
    q(
      'press',
      ['The large piston is 10 times larger in area. You push with 20 N. What force does it give?', 'Katta porshen yuzasi 10 marta katta. Siz 20 N bilan bosasiz. U qanday kuch beradi?', 'Площадь большого поршня в 10 раз больше. Вы давите с силой 20 Н. Какую силу он даёт?'],
      [same('200 N'), same('2 N'), same('20 N')],
      0,
      ['The force grows as many times as the area.', 'Kuch yuza necha marta katta boʻlsa, shuncha ortadi.', 'Сила растёт во столько же раз, что и площадь.'],
    ),
    q(
      'price',
      ['A press gains force. What does it lose?', 'Press kuchdan yutadi. Nimadan yutqazadi?', 'Пресс даёт выигрыш в силе. В чём проигрыш?'],
      [
        ['Nothing', 'Hech nimadan', 'Ни в чём'],
        ['Liquid', 'Suyuqlikdan', 'В жидкости'],
        ['Distance moved', 'Siljish masofasidan', 'В пройденном расстоянии'],
      ],
      2,
      ['The large piston moves less than the small one.', 'Katta porshen kichigidan kam siljiydi.', 'Большой поршень проходит меньший путь.'],
    ),
  ],
  'liquid-pressure': [
    q(
      'depth',
      ['Where is the pressure in a lake greater?', 'Koʻlning qayerida bosim katta?', 'Где в озере давление больше?'],
      [
        ['Near the surface', 'Sirtiga yaqin', 'У поверхности'],
        ['Deep down', 'Chuqurda', 'На глубине'],
        ['It is the same everywhere', 'Hamma joyda bir xil', 'Везде одинаково'],
      ],
      1,
      ['Pressure grows with depth.', 'Bosim chuqurlik bilan ortadi.', 'Давление растёт с глубиной.'],
    ),
    q(
      'shape',
      ['Two vessels, wide and narrow, hold water to the same height. Compare the pressure at the bottom.', 'Keng va tor idishda suv bir xil balandlikda. Tubdagi bosimni solishtiring.', 'В широком и узком сосудах вода на одной высоте. Сравните давление на дно.'],
      [
        ['It is the same', 'Bir xil', 'Одинаковое'],
        ['Greater in the wide one', 'Kengida katta', 'Больше в широком'],
        ['Greater in the narrow one', 'Torida katta', 'Больше в узком'],
      ],
      0,
      ['p = ρgh does not depend on the width.', 'p = ρgh kenglikka bogʻliq emas.', 'p = ρgh не зависит от ширины.'],
    ),
    q(
      'calc',
      ['Water, depth 2 m, g ≈ 10 N/kg. What is the pressure?', 'Suv, chuqurlik 2 m, g ≈ 10 N/kg. Bosim qancha?', 'Вода, глубина 2 м, g ≈ 10 Н/кг. Каково давление?'],
      [same('2000 Pa'), same('500 Pa'), same('20 000 Pa')],
      2,
      ['1000 · 10 · 2 = 20 000 Pa.', '1000 · 10 · 2 = 20 000 Pa.', '1000 · 10 · 2 = 20 000 Па.'],
    ),
  ],
  'communicating-vessels': [
    q(
      'level',
      ['One liquid in joined vessels of different shapes stands …', 'Turli shakldagi tutash idishlarda bir xil suyuqlik …', 'Однородная жидкость в сообщающихся сосудах разной формы стоит …'],
      [
        ['higher in the narrow one', 'torida balandroq', 'выше в узком'],
        ['at the same level', 'bir xil sathda', 'на одном уровне'],
        ['higher in the wide one', 'kengida balandroq', 'выше в широком'],
      ],
      1,
      ['The shape does not matter.', 'Shakl ahamiyatsiz.', 'Форма не имеет значения.'],
    ),
    q(
      'two',
      ['Water on one side, oil on the other. Which column is higher?', 'Bir tomonda suv, ikkinchisida yogʻ. Qaysi ustun balandroq?', 'С одной стороны вода, с другой масло. Какой столб выше?'],
      [
        ['The water', 'Suv', 'Воды'],
        ['They are equal', 'Teng', 'Одинаковые'],
        ['The oil', 'Yogʻ', 'Масла'],
      ],
      2,
      ['The lighter liquid needs a taller column for the same pressure.', 'Bir xil bosim uchun yengil suyuqlik ustuni balandroq boʻladi.', 'Для того же давления лёгкой жидкости нужен более высокий столб.'],
    ),
    q(
      'use',
      ['Which is a pair of communicating vessels?', 'Qaysi biri tutash idishlar?', 'Что является сообщающимися сосудами?'],
      [
        ['A teapot and its spout', 'Choynak va uning jumragi', 'Чайник и его носик'],
        ['Two separate glasses', 'Ikkita alohida stakan', 'Два отдельных стакана'],
        ['A closed bottle', 'Yopiq butilka', 'Закрытая бутылка'],
      ],
      0,
      ['The teapot and spout are joined at the bottom.', 'Choynak va jumrak pastdan tutashgan.', 'Чайник и носик соединены внизу.'],
    ),
  ],
  'atmospheric-pressure': [
    q(
      'height',
      ['What happens to atmospheric pressure as you climb a mountain?', 'Togʻga chiqqanda atmosfera bosimi nima boʻladi?', 'Что происходит с атмосферным давлением при подъёме в горы?'],
      [
        ['It grows', 'Ortadi', 'Растёт'],
        ['It decreases', 'Kamayadi', 'Уменьшается'],
        ['It does not change', 'Oʻzgarmaydi', 'Не меняется'],
      ],
      1,
      ['There is less air above you.', 'Ustingizdagi havo kamayadi.', 'Воздуха над вами становится меньше.'],
    ),
    q(
      'torricelli',
      ["How high is the mercury column in Torricelli's experiment at sea level?", 'Dengiz sathida Torrichelli tajribasida simob ustuni qancha?', 'Какова высота ртутного столба в опыте Торричелли на уровне моря?'],
      [same('760 mm'), same('76 mm'), same('10 m')],
      0,
      ['About 760 mm.', 'Taxminan 760 mm.', 'Около 760 мм.'],
    ),
    q(
      'water',
      ['Why would a water barometer be very long?', 'Nega suvli barometr juda uzun boʻladi?', 'Почему водяной барометр был бы очень длинным?'],
      [
        ['Water is warmer', 'Suv issiqroq', 'Вода теплее'],
        ['Water presses more than mercury', 'Suv simobdan koʻproq bosadi', 'Вода давит сильнее ртути'],
        ['Water is much less dense than mercury', 'Suv zichligi simobnikidan ancha kichik', 'Плотность воды гораздо меньше, чем у ртути'],
      ],
      2,
      ['A lighter liquid must stand higher: over 10 m.', 'Yengil suyuqlik balandroq turadi: 10 m dan ortiq.', 'Лёгкая жидкость поднимается выше: больше 10 м.'],
    ),
  ],
  'mechanical-work': [
    q(
      'hold',
      ['You stand still holding a heavy bag. How much mechanical work is done on the bag?', 'Ogʻir sumkani ushlab, qimirlamay turibsiz. Sumka ustida qancha mexanik ish bajariladi?', 'Вы стоите неподвижно с тяжёлой сумкой. Какая механическая работа совершается над сумкой?'],
      [
        ['A lot', 'Juda koʻp', 'Очень большая'],
        ['Zero', 'Nol', 'Нулевая'],
        ['It depends on the time', 'Vaqtga bogʻliq', 'Зависит от времени'],
      ],
      1,
      ['The bag does not move.', 'Sumka qimirlamaydi.', 'Сумка не перемещается.'],
    ),
    q(
      'calc',
      ['A force of 20 N moves a box 5 m. What is the work?', '20 N kuch qutini 5 m siljitdi. Ish qancha?', 'Сила 20 Н переместила ящик на 5 м. Какова работа?'],
      [same('100 J'), same('4 J'), same('25 J')],
      0,
      ['A = 20 · 5 = 100 J.', 'A = 20 · 5 = 100 J.', 'A = 20 · 5 = 100 Дж.'],
    ),
    q(
      'unit',
      ['What is work measured in?', 'Ish qaysi birlikda oʻlchanadi?', 'В чём измеряется работа?'],
      [
        ['Newtons', 'Nyutonda', 'В ньютонах'],
        ['Watts', 'Vattda', 'В ваттах'],
        ['Joules', 'Joulda', 'В джоулях'],
      ],
      2,
      ['1 J = 1 N · 1 m.', '1 J = 1 N · 1 m.', '1 Дж = 1 Н · 1 м.'],
    ),
  ],
  'potential-kinetic-energy': [
    q(
      'which',
      ['Which has potential energy?', 'Qaysi birida potensial energiya bor?', 'У чего есть потенциальная энергия?'],
      [
        ['Water held behind a high dam', 'Baland toʻgʻon ortidagi suvda', 'У воды за высокой плотиной'],
        ['A stone lying at the bottom of a pit', 'Chuqur tubida yotgan toshda', 'У камня на дне ямы относительно дна'],
        ['None of them', 'Hech birida', 'Ни у чего'],
      ],
      0,
      ['The raised water can do work when it falls.', 'Balanddagi suv tushganda ish bajaradi.', 'Поднятая вода при падении совершает работу.'],
    ),
    q(
      'fall',
      ['As a ball falls, its potential energy …', 'Toʻp tushayotganda potensial energiyasi …', 'Когда мяч падает, его потенциальная энергия …'],
      [
        ['grows', 'ortadi', 'растёт'],
        ['turns into kinetic energy', 'kinetik energiyaga aylanadi', 'превращается в кинетическую'],
        ['stays the same', 'oʻzgarmaydi', 'не меняется'],
      ],
      1,
      ['Height is lost and speed is gained.', 'Balandlik kamayib, tezlik ortadi.', 'Высота уменьшается, а скорость растёт.'],
    ),
    q(
      'nail',
      ['How can a falling block drive a nail deeper?', 'Tushayotgan yuk mixni qanday chuqurroq kiritadi?', 'Как падающему грузу забить гвоздь глубже?'],
      [
        ['Drop it from lower', 'Pastroqdan tashlash', 'Бросить с меньшей высоты'],
        ['Use a lighter block', 'Yengilroq yuk olish', 'Взять груз полегче'],
        ['Drop it from higher', 'Balandroqdan tashlash', 'Бросить с большей высоты'],
      ],
      2,
      ['More height gives more energy.', 'Balandlik katta boʻlsa, energiya koʻp.', 'Больше высота — больше энергии.'],
    ),
  ],
  'mechanical-power': [
    q(
      'what',
      ['What does power show?', 'Quvvat nimani koʻrsatadi?', 'Что показывает мощность?'],
      [
        ['How heavy a body is', 'Jism qanchalik ogʻirligini', 'Насколько тяжело тело'],
        ['How fast work is done', 'Ish qanchalik tez bajarilishini', 'Как быстро совершается работа'],
        ['How far a body moved', 'Jism qancha siljiganini', 'Насколько переместилось тело'],
      ],
      1,
      ['Power is work per second.', 'Quvvat – bir sekunddagi ish.', 'Мощность — работа за секунду.'],
    ),
    q(
      'calc',
      ['600 J of work is done in 30 s. What is the power?', '30 s da 600 J ish bajarildi. Quvvat qancha?', 'За 30 с совершена работа 600 Дж. Какова мощность?'],
      [same('20 W'), same('18 000 W'), same('630 W')],
      0,
      ['N = 600 / 30 = 20 W.', 'N = 600 / 30 = 20 W.', 'N = 600 / 30 = 20 Вт.'],
    ),
    q(
      'faster',
      ['Two pupils climb the same stairs, one twice as fast. They weigh the same. The faster one …', 'Ikki oʻquvchi bir xil zinadan chiqadi, biri ikki marta tez. Massalari teng. Tezrogʻi …', 'Два ученика равной массы поднимаются по одной лестнице, один вдвое быстрее. Тот, что быстрее, …'],
      [
        ['does more work', 'koʻproq ish bajaradi', 'совершает большую работу'],
        ['does less work', 'kamroq ish bajaradi', 'совершает меньшую работу'],
        ['develops twice the power', 'ikki marta katta quvvat koʻrsatadi', 'развивает вдвое большую мощность'],
      ],
      2,
      ['The work is equal, the time is half.', 'Ish teng, vaqt ikki marta kam.', 'Работа равна, а время вдвое меньше.'],
    ),
  ],
}
