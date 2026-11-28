import type { QuizQuestionSource } from './quizzes'

/** Text in English, Uzbek and Russian, in that order. */
type Tri = [string, string, string]

/** A question whose right answer is shown at position `at` among two wrong ones. */
const q = (id: string, at: number, question: Tri, right: Tri, wrong: [Tri, Tri], explanation: Tri): QuizQuestionSource => {
  const answers: Tri[] = [...wrong]
  answers.splice(at, 0, right)
  return {
    id,
    question: { en: question[0], uz: question[1], ru: question[2] },
    options: { en: answers.map((a) => a[0]), uz: answers.map((a) => a[1]), ru: answers.map((a) => a[2]) },
    correctIndex: at,
    explanation: { en: explanation[0], uz: explanation[1], ru: explanation[2] },
  }
}

/** The same answer in all languages. */
const same = (v: string): Tri => [v, v, v]

/** Knowledge checks for textbook chapters VI–VII (topics 47–61). */
export const GRADE6_FG_QUIZZES: Record<string, QuizQuestionSource[]> = {
  'light-sources': [
    q('moon', 1, ['Which is NOT a source of light?', 'Qaysi biri yorugʻlik manbai EMAS?', 'Что НЕ является источником света?'], ['The Moon', 'Oy', 'Луна'], [['The Sun', 'Quyosh', 'Солнце'], ['A firefly', 'Yaltiroq qoʻngʻiz', 'Светлячок']], ['The Moon only reflects sunlight.', 'Oy faqat quyosh nurini qaytaradi.', 'Луна лишь отражает солнечный свет.']),
    q('natural', 0, ['Which is a natural source?', 'Qaysi biri tabiiy manba?', 'Что является естественным источником?'], ['Lightning', 'Chaqmoq', 'Молния'], [['A torch', 'Fonar', 'Фонарик'], ['A TV screen', 'Televizor ekrani', 'Экран телевизора']], ['It occurs in nature.', 'U tabiatda yuz beradi.', 'Она возникает в природе.']),
    q('red', 2, ['A lamp on low voltage glows red because …', 'Past kuchlanishdagi lampa qizil yonadi, chunki …', 'Лампа при низком напряжении светит красным, потому что …'], ['its filament is cooler', 'tolasi sovuqroq', 'её нить менее горячая'], [['the glass changes', 'shisha oʻzgaradi', 'меняется стекло'], ['red light is free', 'qizil nur bepul', 'красный свет бесплатный']], ['Colour shows temperature.', 'Rang temperaturani bildiradi.', 'Цвет говорит о температуре.']),
  ],
  'light-straight-line': [
    q('law', 0, ['How does light travel in a uniform medium?', 'Bir jinsli muhitda yorugʻlik qanday tarqaladi?', 'Как свет идёт в однородной среде?'], ['In straight lines', 'Toʻgʻri chiziq boʻylab', 'По прямой'], [['In circles', 'Aylana boʻylab', 'По кругу'], ['In zigzags', 'Siniq chiziq boʻylab', 'Зигзагом']], ['Shadows prove it.', 'Soyalar buni isbotlaydi.', 'Это доказывают тени.']),
    q('image', 1, ['The picture in a pinhole camera is …', 'Teshikli kameradagi tasvir …', 'Изображение в камере-обскуре …'], ['upside down', 'toʻnkarilgan', 'перевёрнутое'], [['upright', 'toʻgʻri', 'прямое'], ['invisible', 'koʻrinmas', 'невидимое']], ['The rays cross in the hole.', 'Nurlar teshikda kesishadi.', 'Лучи пересекаются в отверстии.']),
    q('far', 2, ['The object is moved farther away. The picture …', 'Buyum uzoqlashtirildi. Tasvir …', 'Предмет отодвинули. Изображение …'], ['gets smaller', 'kichrayadi', 'уменьшается'], [['gets bigger', 'kattalashadi', 'увеличивается'], ['does not change', 'oʻzgarmaydi', 'не меняется']], ['Similar triangles.', 'Oʻxshash uchburchaklar.', 'Подобные треугольники.']),
  ],
  shadows: [
    q('why', 2, ['Why does a shadow form?', 'Soya nega hosil boʻladi?', 'Почему образуется тень?'], ['Light cannot bend round an opaque body', 'Yorugʻlik shaffofmas jismni aylanib oʻtolmaydi', 'Свет не огибает непрозрачное тело'], [['The body gives out darkness', 'Jism qorongʻilik chiqaradi', 'Тело испускает темноту'], ['Light is slow', 'Yorugʻlik sekin', 'Свет медленный']], ['Light goes straight.', 'Yorugʻlik toʻgʻri yuradi.', 'Свет идёт прямо.']),
    q('penumbra', 0, ['When do you see a half-shadow?', 'Yarim soya qachon koʻrinadi?', 'Когда видна полутень?'], ['With two lamps or a large lamp', 'Ikki lampa yoki katta lampada', 'При двух лампах или большой лампе'], [['With one tiny lamp', 'Bitta mayda lampada', 'При одной крошечной лампе'], ['With no lamp', 'Lampasiz', 'Без лампы']], ['Part of the light still arrives.', 'Yorugʻlikning bir qismi yetadi.', 'Часть света всё же доходит.']),
    q('size', 1, ['The ball is moved nearer the lamp. Its shadow …', 'Shar lampaga yaqinlashtirildi. Soyasi …', 'Шарик придвинули к лампе. Тень …'], ['gets bigger', 'kattalashadi', 'увеличивается'], [['gets smaller', 'kichrayadi', 'уменьшается'], ['disappears', 'yoʻqoladi', 'исчезает']], ['The rays spread more.', 'Nurlar koʻproq yoyiladi.', 'Лучи расходятся сильнее.']),
  ],
  eclipses: [
    q('solar', 0, ['In a solar eclipse, what is in the middle?', 'Quyosh tutilishida oʻrtada nima turadi?', 'Что посередине при солнечном затмении?'], ['The Moon', 'Oy', 'Луна'], [['The Earth', 'Yer', 'Земля'], ['The Sun', 'Quyosh', 'Солнце']], ['The Moon hides the Sun.', 'Oy Quyoshni toʻsadi.', 'Луна закрывает Солнце.']),
    q('lunar', 2, ['A lunar eclipse happens when …', 'Oy tutilishi qachon boʻladi?', 'Лунное затмение происходит, когда …'], ['the Moon enters the Earth’s shadow', 'Oy Yer soyasiga kirganda', 'Луна входит в тень Земли'], [['clouds hide the Moon', 'bulut Oyni toʻsganda', 'облака закрывают Луну'], ['the Moon is new', 'yangi Oy chiqqanda', 'наступает новолуние']], ['The Earth is between them.', 'Yer ular orasida.', 'Земля между ними.']),
    q('safe', 1, ['How may you look at a solar eclipse?', 'Quyosh tutilishini qanday kuzatish mumkin?', 'Как смотреть солнечное затмение?'], ['Only through a proper solar filter', 'Faqat maxsus filtr orqali', 'Только через специальный фильтр'], [['With the naked eye', 'Koʻz bilan toʻgʻridan-toʻgʻri', 'Невооружённым глазом'], ['Through binoculars', 'Durbin orqali', 'Через бинокль']], ['Sunlight can blind.', 'Quyosh nuri koʻzni ishdan chiqaradi.', 'Солнечный свет может ослепить.']),
  ],
  'light-reflection': [
    q('law', 1, ['A ray strikes a mirror at 35° to the normal. Angle of reflection?', 'Nur koʻzguga perpendikulyarga 35° da tushdi. Qaytish burchagi?', 'Луч падает на зеркало под 35° к перпендикуляру. Угол отражения?'], same('35°'), [same('55°'), same('70°')], ['The angles are equal.', 'Burchaklar teng.', 'Углы равны.']),
    q('paper', 2, ['Why can you not see your face in paper?', 'Qogʻozda yuzingizni nega koʻrmaysiz?', 'Почему в бумаге не видно лица?'], ['Its rough surface scatters light', 'Gʻadir sirti nurni sochadi', 'Её шероховатая поверхность рассеивает свет'], [['Paper reflects no light', 'Qogʻoz nur qaytarmaydi', 'Бумага не отражает свет'], ['Paper is a source', 'Qogʻoz manba', 'Бумага — источник']], ['Diffuse reflection.', 'Sochilib qaytish.', 'Рассеянное отражение.']),
    q('speed', 0, ['The speed of light is about …', 'Yorugʻlik tezligi taxminan …', 'Скорость света около …'], ['300 000 km/s', '300 000 km/s', '300 000 км/с'], [['340 m/s', '340 m/s', '340 м/с'], ['300 km/h', '300 km/soat', '300 км/ч']], ['Far faster than sound.', 'Tovushdan juda tez.', 'Намного быстрее звука.']),
  ],
  'light-refraction': [
    q('into', 0, ['Light goes from air into water. The refraction angle is …', 'Nur havodan suvga oʻtdi. Sinish burchagi …', 'Свет идёт из воздуха в воду. Угол преломления …'], ['smaller than the incidence angle', 'tushish burchagidan kichik', 'меньше угла падения'], [['larger', 'katta', 'больше'], ['always 90°', 'doim 90°', 'всегда 90°']], ['It bends towards the normal.', 'Perpendikulyarga yaqinlashadi.', 'Луч приближается к перпендикуляру.']),
    q('straw', 2, ['Why does a straw in water look bent?', 'Suvdagi naycha nega singandek koʻrinadi?', 'Почему соломинка в воде кажется сломанной?'], ['Refraction of light', 'Yorugʻlik sinishi', 'Преломление света'], [['The water bends it', 'Suv uni egadi', 'Вода её гнёт'], ['Echo', 'Aks sado', 'Эхо']], ['The rays change direction.', 'Nurlar yoʻnalishini oʻzgartiradi.', 'Лучи меняют направление.']),
    q('zero', 1, ['A ray falls along the normal. It …', 'Nur perpendikulyar boʻylab tushdi. U …', 'Луч падает по перпендикуляру. Он …'], ['does not bend', 'sinmaydi', 'не преломляется'], [['turns back completely', 'butunlay qaytadi', 'полностью возвращается'], ['bends by 45°', '45° ga buriladi', 'поворачивает на 45°']], ['Zero incidence, zero refraction angle.', 'Tushish nol — sinish burchagi nol.', 'Угол падения ноль — и преломления ноль.']),
  ],
  'spherical-mirrors': [
    q('car', 1, ['Which mirror is used for a car’s side view?', 'Avtomobilning yon koʻzgusida qaysi koʻzgu ishlatiladi?', 'Какое зеркало ставят для бокового обзора машины?'], ['Convex', 'Qavariq', 'Выпуклое'], [['Concave', 'Botiq', 'Вогнутое'], ['None', 'Hech qaysi', 'Никакое']], ['It shows a wide view.', 'U keng koʻrinish beradi.', 'Оно даёт широкий обзор.']),
    q('virtual', 0, ['An object closer than the focus of a concave mirror gives …', 'Botiq koʻzgu fokusidan yaqin buyum … beradi.', 'Предмет ближе фокуса вогнутого зеркала даёт …'], ['a larger virtual image', 'kattalashgan mavhum tasvir', 'увеличенное мнимое изображение'], [['a smaller real image', 'kichik haqiqiy tasvir', 'уменьшенное действительное'], ['no image', 'tasvir bermaydi', 'никакого']], ['Like a shaving mirror.', 'Soqol olish koʻzgusi kabi.', 'Как зеркало для бритья.']),
    q('radius', 2, ['A concave mirror has radius 40 cm. Its focal length is …', 'Botiq koʻzgu radiusi 40 sm. Fokus masofasi …', 'Радиус вогнутого зеркала 40 см. Фокусное расстояние …'], same('20 cm'), [same('40 cm'), same('80 cm')], ['F = R / 2.', 'F = R / 2.', 'F = R / 2.']),
  ],
  lenses: [
    q('converge', 0, ['A lens that is thicker in the middle …', 'Oʻrtasi qalin linza …', 'Линза, толстая посередине, …'], ['converges light', 'nurni yigʻadi', 'собирает свет'], [['diverges light', 'nurni sochadi', 'рассеивает свет'], ['stops light', 'nurni toʻsadi', 'не пропускает свет']], ['It is a converging lens.', 'U yigʻuvchi linza.', 'Это собирающая линза.']),
    q('power', 2, ['A lens has focal length 0.5 m. Its power is …', 'Linza fokus masofasi 0,5 m. Optik kuchi …', 'Фокусное расстояние линзы 0,5 м. Оптическая сила …'], same('2 D'), [same('0.5 D'), same('50 D')], ['D = 1 / F.', 'D = 1 / F.', 'D = 1 / F.']),
    q('burn', 1, ['Sunlight through a converging lens is gathered at …', 'Yigʻuvchi linzadan oʻtgan quyosh nuri … toʻplanadi.', 'Солнечный свет после собирающей линзы собирается в …'], ['its focus', 'fokusida', 'фокусе'], [['its surface', 'sirtida', 'на поверхности'], ['everywhere equally', 'hamma joyda teng', 'везде поровну']], ['That is why it can burn paper.', 'Shuning uchun qogʻozni kuydiradi.', 'Поэтому она может прожечь бумагу.']),
  ],
  rainbow: [
    q('sun', 0, ['Where is the Sun when you see a rainbow?', 'Kamalakni koʻrganda Quyosh qayerda?', 'Где Солнце, когда вы видите радугу?'], ['Behind you', 'Orqangizda', 'За спиной'], [['In front of you', 'Oldingizda', 'Перед вами'], ['Below the ground', 'Yer ostida', 'Под землёй']], ['The bow is opposite the Sun.', 'Yoy Quyoshga qarshi tomonda.', 'Дуга напротив Солнца.']),
    q('order', 1, ['Which colour is on the outside of the main rainbow?', 'Asosiy kamalakning tashqi tomonida qaysi rang?', 'Какой цвет снаружи главной радуги?'], ['Red', 'Qizil', 'Красный'], [['Violet', 'Binafsha', 'Фиолетовый'], ['Green', 'Yashil', 'Зелёный']], ['Red is outside, violet inside.', 'Qizil tashqarida, binafsha ichkarida.', 'Красный снаружи, фиолетовый внутри.']),
    q('drops', 2, ['What splits sunlight into a rainbow?', 'Quyosh nurini kamalakka nima ajratadi?', 'Что разлагает свет в радугу?'], ['Raindrops', 'Yomgʻir tomchilari', 'Капли дождя'], [['Clouds of dust', 'Chang bulutlari', 'Облака пыли'], ['The Moon', 'Oy', 'Луна']], ['Each drop works like a tiny prism.', 'Har bir tomchi mayda prizmadek.', 'Каждая капля — крошечная призма.']),
  ],
  'sound-sources': [
    q('source', 0, ['What does every source of sound do?', 'Har qanday tovush manbai nima qiladi?', 'Что делает любой источник звука?'], ['Vibrates', 'Tebranadi', 'Колеблется'], [['Glows', 'Nur sochadi', 'Светится'], ['Gets heavier', 'Ogʻirlashadi', 'Тяжелеет']], ['Sound is born from vibration.', 'Tovush tebranishdan hosil boʻladi.', 'Звук рождается колебаниями.']),
    q('range', 2, ['People hear about …', 'Odam taxminan … eshitadi.', 'Человек слышит примерно …'], same('16–20 000 Hz'), [same('1–10 Hz'), same('50 000–90 000 Hz')], ['Outside it is infra- or ultrasound.', 'Undan tashqarisi infra va ultratovush.', 'Вне этого — инфра- и ультразвук.']),
    q('calc', 1, ['A body makes 600 vibrations in 3 s. Frequency?', 'Jism 3 s da 600 marta tebrandi. Chastota?', 'Тело сделало 600 колебаний за 3 с. Частота?'], same('200 Hz'), [same('1800 Hz'), same('600 Hz')], ['600 / 3 = 200 Hz.', '600 / 3 = 200 Hz.', '600 / 3 = 200 Гц.']),
  ],
  'sound-propagation': [
    q('vacuum', 1, ['Can sound travel through a vacuum?', 'Tovush vakuumda tarqaladimi?', 'Распространяется ли звук в вакууме?'], ['No', 'Yoʻq', 'Нет'], [['Yes, faster than in air', 'Ha, havodagidan tez', 'Да, быстрее чем в воздухе'], ['Only loud sounds', 'Faqat qattiq tovush', 'Только громкий']], ['There are no particles to carry it.', 'Uni tashuvchi zarra yoʻq.', 'Нет частиц, чтобы его передать.']),
    q('fast', 0, ['Where is sound fastest?', 'Tovush qayerda eng tez?', 'Где звук самый быстрый?'], ['In iron', 'Temirda', 'В железе'], [['In air', 'Havoda', 'В воздухе'], ['In water', 'Suvda', 'В воде']], ['Solids carry it fastest.', 'Qattiq jismda eng tez.', 'В твёрдых телах быстрее всего.']),
    q('thunder', 2, ['Thunder is heard 3 s after lightning. The distance is about …', 'Momaqaldiroq chaqmoqdan 3 s keyin eshitildi. Masofa taxminan …', 'Гром услышали через 3 с после молнии. Расстояние около …'], ['1 km', '1 km', '1 км'], [['3 km', '3 km', '3 км'], ['100 m', '100 m', '100 м']], ['340 m/s · 3 s ≈ 1 km.', '340 m/s · 3 s ≈ 1 km.', '340 м/с · 3 с ≈ 1 км.']),
  ],
  'sound-pitch-loudness': [
    q('pitch', 0, ['What decides the pitch?', 'Tovush balandligini nima belgilaydi?', 'Что определяет высоту звука?'], ['Frequency', 'Chastota', 'Частота'], [['Amplitude', 'Amplituda', 'Амплитуда'], ['The room', 'Xona', 'Комната']], ['Higher frequency, higher sound.', 'Chastota katta — tovush ingichka.', 'Больше частота — выше звук.']),
    q('loud', 2, ['A tuning fork is struck harder. What grows?', 'Kamerton qattiqroq urildi. Nima ortadi?', 'Камертон ударили сильнее. Что растёт?'], ['Loudness', 'Qattiqlik', 'Громкость'], [['Pitch', 'Balandlik', 'Высота'], ['Speed of sound', 'Tovush tezligi', 'Скорость звука']], ['A bigger amplitude.', 'Amplituda ortadi.', 'Растёт амплитуда.']),
    q('unit', 1, ['Loudness is measured in …', 'Tovush qattiqligi … oʻlchanadi.', 'Громкость измеряют в …'], ['decibels', 'detsibelda', 'децибелах'], [['hertz', 'gersda', 'герцах'], ['metres', 'metrda', 'метрах']], ['Hertz is for frequency.', 'Gers — chastota birligi.', 'Герцы — для частоты.']),
  ],
  echo: [
    q('what', 1, ['What is an echo?', 'Aks sado nima?', 'Что такое эхо?'], ['A reflected sound heard separately', 'Alohida eshitiladigan qaytgan tovush', 'Отражённый звук, слышимый отдельно'], [['A very loud sound', 'Juda qattiq tovush', 'Очень громкий звук'], ['A sound in vacuum', 'Vakuumdagi tovush', 'Звук в вакууме']], ['The sound bounces back.', 'Tovush qaytadi.', 'Звук возвращается.']),
    q('depth', 0, ['At sea an echo returns after 2 s (1500 m/s). Depth?', 'Dengizda aks sado 2 s da qaytdi (1500 m/s). Chuqurlik?', 'В море эхо вернулось через 2 с (1500 м/с). Глубина?'], same('1500 m'), [same('3000 m'), same('750 m')], ['1500 · 2 / 2.', '1500 · 2 / 2.', '1500 · 2 / 2.']),
    q('near', 2, ['Why is there no echo in a small room?', 'Kichik xonada nega aks sado eshitilmaydi?', 'Почему в маленькой комнате нет эха?'], ['The reflection returns too soon to be heard apart', 'Qaytgan tovush juda tez kelib, qoʻshilib ketadi', 'Отражение приходит слишком быстро и сливается'], [['Walls do not reflect', 'Devor qaytarmaydi', 'Стены не отражают'], ['There is no air', 'Havo yoʻq', 'Нет воздуха']], ['It needs about 0.1 s.', 'Taxminan 0,1 s kerak.', 'Нужно около 0,1 с.']),
  ],
  'music-noise': [
    q('absorb', 0, ['Which absorbs sound best?', 'Qaysi biri tovushni eng yaxshi yutadi?', 'Что лучше всего поглощает звук?'], ['Glass wool', 'Shisha paxta', 'Стекловата'], [['Concrete', 'Beton', 'Бетон'], ['Window glass', 'Deraza oynasi', 'Оконное стекло']], ['Porous soft material.', 'Gʻovak yumshoq material.', 'Пористый мягкий материал.']),
    q('harm', 1, ['Long loud noise …', 'Uzoq davom etgan kuchli shovqin …', 'Долгий громкий шум …'], ['harms health', 'sogʻliqqa zarar', 'вредит здоровью'], [['improves hearing', 'eshitishni yaxshilaydi', 'улучшает слух'], ['has no effect', 'taʼsir qilmaydi', 'не влияет']], ['It tires and damages hearing.', 'Charchatadi va quloqqa zarar.', 'Он утомляет и портит слух.']),
    q('music', 2, ['How does a musical sound differ from noise?', 'Musiqiy tovush shovqindan nimasi bilan farq qiladi?', 'Чем музыкальный звук отличается от шума?'], ['Its vibration is regular', 'Tebranishi tartibli', 'Его колебания правильны'], [['It needs no source', 'Manbasi yoʻq', 'Ему не нужен источник'], ['It travels in vacuum', 'Vakuumda tarqaladi', 'Идёт в вакууме']], ['It repeats in order.', 'U tartib bilan takrorlanadi.', 'Они повторяются по порядку.']),
  ],
}
