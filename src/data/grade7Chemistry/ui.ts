/** Interface strings of the Grade 7 chemistry pages. */
import type { Tri } from './types.ts'

export const UI = {
  catalogTitle: ['Grade 7 Chemistry', '7-sinf Kimyo', 'Химия, 7 класс'],
  catalogIntro: [
    'Lessons follow the Grade 7 chemistry textbook (2022) topic by topic. Practical work opens in the Virtual Laboratory with the apparatus already on the bench.',
    'Darslar 7-sinf kimyo darsligi (2022) mavzulari tartibida. Amaliy ishlar Virtual laboratoriyada ochiladi, jihozlar stolga tayyorlab qoʻyilgan.',
    'Уроки идут по темам учебника химии для 7 класса (2022). Практические работы открываются в виртуальной лаборатории с готовым оборудованием на столе.',
  ],
  topic: ['Topic', 'Mavzu', 'Тема'],
  page: ['Textbook page', 'Darslik beti', 'Стр. учебника'],
  practical: ['Practical work', 'Amaliy mashgʻulot', 'Практическая работа'],
  labCards: ['Grade 7 virtual lab experiments', '7-sinf virtual laboratoriya tajribalari', 'Опыты виртуальной лаборатории, 7 класс'],
  lab: ['Virtual lab', 'Virtual laboratoriya', 'Виртуальная лаборатория'],
  open: ['Open lesson', 'Darsni ochish', 'Открыть урок'],
  back: ['All lessons', 'Barcha darslar', 'Все уроки'],
  previous: ['Previous', 'Oldingi', 'Назад'],
  next: ['Next', 'Keyingi', 'Далее'],
  remember: ['What to remember', 'Asosiy tushunchalar', 'Главное'],
  steps: ['What to do', 'Ishning borishi', 'Порядок работы'],
  startLab: ['Open the laboratory', 'Laboratoriyani ochish', 'Открыть лабораторию'],
  restartLab: ['Set the bench again', 'Stolni qayta tayyorlash', 'Подготовить стол заново'],
  labHint: [
    'To pour: pull the stopper off the bottle, drag the bottle onto the mouth of the vessel, then drag the round button upwards. To heat: take the cap off the spirit lamp, drag a match to the wick and put the lamp under the vessel. Loading can take half a minute. Real experiments with heat and chemicals are done only with a teacher.',
    'Quyish uchun: shishaning tiqinini oling, shishani idish ogʻziga olib boring va dumaloq tugmani yuqoriga torting. Qizdirish uchun: spirt lampasining qalpogʻini oling, gugurtni pilikka olib boring va lampani idish tagiga qoʻying. Yuklanish yarim daqiqagacha choʻzilishi mumkin. Haqiqiy isitish va kimyoviy tajribalar faqat oʻqituvchi bilan bajariladi.',
    'Чтобы налить: снимите пробку с бутылки, поднесите бутылку к горлу сосуда и потяните круглую кнопку вверх. Чтобы нагреть: снимите колпачок спиртовки, поднесите спичку к фитилю и поставьте спиртовку под сосуд. Загрузка может занять до полуминуты. Настоящие опыты с нагревом и реактивами проводят только с учителем.',
  ],
  quiz: ['Check yourself', 'Oʻzingizni tekshiring', 'Проверьте себя'],
  score: ['Correct', 'Toʻgʻri', 'Верно'],
  retry: ['Try again', 'Qaytadan', 'Ещё раз'],
  right: ['Correct!', 'Toʻgʻri!', 'Верно!'],
  wrong: ['Not quite.', 'Unchalik emas.', 'Не совсем.'],
  orderHint: ['Tap the periods from the earliest to the latest.', 'Davrlarni eng qadimgisidan boshlab bosing.', 'Нажимайте периоды от самого раннего к позднему.'],
  orderDone: ['All in order.', 'Hammasi tartibda.', 'Всё по порядку.'],
} satisfies Record<string, Tri>
