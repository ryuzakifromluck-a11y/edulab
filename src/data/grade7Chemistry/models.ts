/** Data behind the two Grade 7 simulations that have no counterpart in the virtual laboratory. */
import type { Tri } from './types.ts'

export type Method = 'filter' | 'evaporate' | 'magnet' | 'decant' | 'distil' | 'chromatography'

export const METHODS: Record<Method, { name: Tri; uses: Tri }> = {
  filter: { name: ['Filtering', 'Filtrlash', 'Фильтрование'], uses: ['holds back solid particles that did not dissolve', 'erimagan qattiq zarrachalarni tutib qoladi', 'задерживает нерастворённые твёрдые частицы'] },
  evaporate: { name: ['Evaporating', 'Bugʻlatish', 'Выпаривание'], uses: ['drives off the liquid and leaves the dissolved solid', 'suyuqlikni uchirib, erigan qattiq moddani qoldiradi', 'удаляет жидкость и оставляет растворённое твёрдое вещество'] },
  magnet: { name: ['Magnet', 'Magnit', 'Магнит'], uses: ['pulls out iron', 'temirni tortib oladi', 'вытягивает железо'] },
  decant: { name: ['Settling and decanting', 'Tindirib quyib olish', 'Отстаивание'], uses: ['separates liquids that do not mix, or a liquid from a heavy sediment', 'aralashmaydigan suyuqliklarni yoki suyuqlikni choʻkmadan ajratadi', 'разделяет несмешивающиеся жидкости или жидкость и осадок'] },
  distil: { name: ['Distilling', 'Haydash', 'Дистилляция'], uses: ['uses different boiling points and collects the vapour again', 'turli qaynash haroratidan foydalanib, bugʻni qayta yigʻadi', 'использует разные температуры кипения и снова собирает пар'] },
  chromatography: { name: ['Chromatography', 'Xromatografiya', 'Хроматография'], uses: ['spreads dissolved dyes that travel at different speeds', 'har xil tezlikda siljiydigan boʻyoqlarni yoyib ajratadi', 'разносит красители, движущиеся с разной скоростью'] },
}

export const MIXTURES: { name: Tri; method: Method; result: Tri; colors: readonly [string, string] }[] = [
  { name: ['Sand and water', 'Qum va suv', 'Песок и вода'], method: 'filter', colors: ['#c9a05a', '#7cc4ee'], result: ['Sand stays on the paper, clear water passes through.', 'Qum qogʻozda qoladi, tiniq suv oʻtadi.', 'Песок остаётся на бумаге, чистая вода проходит.'] },
  { name: ['Salt solution', 'Tuzli suv', 'Раствор соли'], method: 'evaporate', colors: ['#f4f4f4', '#7cc4ee'], result: ['Water evaporates, white salt crystals remain.', 'Suv bugʻlanadi, oq tuz kristallari qoladi.', 'Вода испаряется, остаются белые кристаллы соли.'] },
  { name: ['Iron filings and sulfur', 'Temir qirindisi va oltingugurt', 'Железные опилки и сера'], method: 'magnet', colors: ['#7b808a', '#f2d544'], result: ['Iron jumps to the magnet, yellow sulfur stays.', 'Temir magnitga yopishadi, sariq oltingugurt qoladi.', 'Железо притягивается к магниту, жёлтая сера остаётся.'] },
  { name: ['Oil and water', 'Yogʻ va suv', 'Масло и вода'], method: 'decant', colors: ['#e8b33a', '#7cc4ee'], result: ['Oil floats on top and is poured off.', 'Yogʻ yuqoriga qalqib chiqadi va quyib olinadi.', 'Масло всплывает и его сливают.'] },
  { name: ['Alcohol and water', 'Spirt va suv', 'Спирт и вода'], method: 'distil', colors: ['#c8a8f0', '#7cc4ee'], result: ['Alcohol boils first (about 78 °C) and is collected separately.', 'Spirt avval qaynaydi (taxminan 78 °C) va alohida yigʻiladi.', 'Спирт закипает первым (около 78 °C) и собирается отдельно.'] },
  { name: ['Marker ink', 'Flomaster siyohi', 'Чернила фломастера'], method: 'chromatography', colors: ['#d64b8a', '#3a78d6'], result: ['The black spot spreads into rings of different colours.', 'Dogʻ turli rangli halqalarga ajraladi.', 'Пятно расходится на разноцветные кольца.'] },
]

export type NailId = 'water' | 'salt' | 'copper' | 'zinc'

/**
 * Relative rusting speed of the four nails of the practical. A teaching model of the order
 * (salt > copper contact > plain water > zinc contact), not measured corrosion rates.
 */
export const NAILS: { id: NailId; rate: number; name: Tri; why: Tri }[] = [
  { id: 'water', rate: 0.45, name: ['Water', 'Suv', 'Вода'], why: ['Water and dissolved air rust the nail slowly.', 'Suv va unda erigan havo mixni asta zanglatadi.', 'Вода и растворённый воздух медленно вызывают ржавчину.'] },
  { id: 'salt', rate: 1, name: ['Water + salt', 'Suv + osh tuzi', 'Вода + соль'], why: ['Salt speeds rusting up the most.', 'Tuz zanglashni eng koʻp tezlashtiradi.', 'Соль ускоряет ржавление сильнее всего.'] },
  { id: 'copper', rate: 0.75, name: ['Water + copper', 'Suv + mis', 'Вода + медь'], why: ['Touching a less active metal, iron rusts faster.', 'Faolligi past metallga tegsa, temir tezroq zanglaydi.', 'При контакте с менее активным металлом железо ржавеет быстрее.'] },
  { id: 'zinc', rate: 0.03, name: ['Water + zinc', 'Suv + rux', 'Вода + цинк'], why: ['Zinc is destroyed instead of iron and protects it.', 'Temir oʻrniga rux yemirilib, uni himoya qiladi.', 'Вместо железа разрушается цинк и защищает его.'] },
]

export const RUST_DAYS = 14

/** Share of the nail covered by rust after `day` days, 0–1. */
export const rustCover = (rate: number, day: number) => 1 - Math.exp((-rate * Math.max(0, day)) / 6)
