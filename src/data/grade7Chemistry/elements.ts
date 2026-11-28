/** The 118 elements for the Grade 7 periodic table: names, rounded atomic masses, position and family. */
import type { Tri } from './types.ts'

/* symbol | relative atomic mass ([…] = mass number of a radioactive isotope) | English | Uzbek | Russian */
const RAW = `
H|1.008|Hydrogen|Vodorod|Водород
He|4.0026|Helium|Geliy|Гелий
Li|6.94|Lithium|Litiy|Литий
Be|9.012|Beryllium|Berilliy|Бериллий
B|10.81|Boron|Bor|Бор
C|12.011|Carbon|Uglerod|Углерод
N|14.007|Nitrogen|Azot|Азот
O|15.999|Oxygen|Kislorod|Кислород
F|18.998|Fluorine|Ftor|Фтор
Ne|20.180|Neon|Neon|Неон
Na|22.990|Sodium|Natriy|Натрий
Mg|24.305|Magnesium|Magniy|Магний
Al|26.982|Aluminium|Alyuminiy|Алюминий
Si|28.085|Silicon|Kremniy|Кремний
P|30.974|Phosphorus|Fosfor|Фосфор
S|32.06|Sulfur|Oltingugurt|Сера
Cl|35.45|Chlorine|Xlor|Хлор
Ar|39.95|Argon|Argon|Аргон
K|39.098|Potassium|Kaliy|Калий
Ca|40.08|Calcium|Kalsiy|Кальций
Sc|44.956|Scandium|Skandiy|Скандий
Ti|47.867|Titanium|Titan|Титан
V|50.942|Vanadium|Vanadiy|Ванадий
Cr|51.996|Chromium|Xrom|Хром
Mn|54.938|Manganese|Marganes|Марганец
Fe|55.845|Iron|Temir|Железо
Co|58.933|Cobalt|Kobalt|Кобальт
Ni|58.693|Nickel|Nikel|Никель
Cu|63.546|Copper|Mis|Медь
Zn|65.38|Zinc|Rux|Цинк
Ga|69.723|Gallium|Galliy|Галлий
Ge|72.630|Germanium|Germaniy|Германий
As|74.922|Arsenic|Mishyak|Мышьяк
Se|78.971|Selenium|Selen|Селен
Br|79.904|Bromine|Brom|Бром
Kr|83.798|Krypton|Kripton|Криптон
Rb|85.468|Rubidium|Rubidiy|Рубидий
Sr|87.62|Strontium|Stronsiy|Стронций
Y|88.906|Yttrium|Ittriy|Иттрий
Zr|91.224|Zirconium|Sirkoniy|Цирконий
Nb|92.906|Niobium|Niobiy|Ниобий
Mo|95.95|Molybdenum|Molibden|Молибден
Tc|[98]|Technetium|Texnetsiy|Технеций
Ru|101.07|Ruthenium|Ruteniy|Рутений
Rh|102.91|Rhodium|Rodiy|Родий
Pd|106.42|Palladium|Palladiy|Палладий
Ag|107.87|Silver|Kumush|Серебро
Cd|112.41|Cadmium|Kadmiy|Кадмий
In|114.82|Indium|Indiy|Индий
Sn|118.71|Tin|Qalay|Олово
Sb|121.76|Antimony|Surma|Сурьма
Te|127.60|Tellurium|Tellur|Теллур
I|126.90|Iodine|Yod|Йод
Xe|131.29|Xenon|Ksenon|Ксенон
Cs|132.91|Caesium|Seziy|Цезий
Ba|137.33|Barium|Bariy|Барий
La|138.91|Lanthanum|Lantan|Лантан
Ce|140.12|Cerium|Seriy|Церий
Pr|140.91|Praseodymium|Prazeodim|Празеодим
Nd|144.24|Neodymium|Neodim|Неодим
Pm|[145]|Promethium|Prometiy|Прометий
Sm|150.36|Samarium|Samariy|Самарий
Eu|151.96|Europium|Yevropiy|Европий
Gd|157.25|Gadolinium|Gadoliniy|Гадолиний
Tb|158.93|Terbium|Terbiy|Тербий
Dy|162.50|Dysprosium|Disproziy|Диспрозий
Ho|164.93|Holmium|Golmiy|Гольмий
Er|167.26|Erbium|Erbiy|Эрбий
Tm|168.93|Thulium|Tuliy|Тулий
Yb|173.05|Ytterbium|Itterbiy|Иттербий
Lu|174.97|Lutetium|Lyutetsiy|Лютеций
Hf|178.49|Hafnium|Gafniy|Гафний
Ta|180.95|Tantalum|Tantal|Тантал
W|183.84|Tungsten|Volfram|Вольфрам
Re|186.21|Rhenium|Reniy|Рений
Os|190.23|Osmium|Osmiy|Осмий
Ir|192.22|Iridium|Iridiy|Иридий
Pt|195.08|Platinum|Platina|Платина
Au|196.97|Gold|Oltin|Золото
Hg|200.59|Mercury|Simob|Ртуть
Tl|204.38|Thallium|Talliy|Таллий
Pb|207.2|Lead|Qoʻrgʻoshin|Свинец
Bi|208.98|Bismuth|Vismut|Висмут
Po|[209]|Polonium|Poloniy|Полоний
At|[210]|Astatine|Astat|Астат
Rn|[222]|Radon|Radon|Радон
Fr|[223]|Francium|Fransiy|Франций
Ra|[226]|Radium|Radiy|Радий
Ac|[227]|Actinium|Aktiniy|Актиний
Th|232.04|Thorium|Toriy|Торий
Pa|231.04|Protactinium|Protaktiniy|Протактиний
U|238.03|Uranium|Uran|Уран
Np|[237]|Neptunium|Neptuniy|Нептуний
Pu|[244]|Plutonium|Plutoniy|Плутоний
Am|[243]|Americium|Ameritsiy|Америций
Cm|[247]|Curium|Kyuriy|Кюрий
Bk|[247]|Berkelium|Berkliy|Берклий
Cf|[251]|Californium|Kaliforniy|Калифорний
Es|[252]|Einsteinium|Eynshteyniy|Эйнштейний
Fm|[257]|Fermium|Fermiy|Фермий
Md|[258]|Mendelevium|Mendeleviy|Менделевий
No|[259]|Nobelium|Nobeliy|Нобелий
Lr|[266]|Lawrencium|Lourensiy|Лоуренсий
Rf|[267]|Rutherfordium|Rezerfordiy|Резерфордий
Db|[268]|Dubnium|Dubniy|Дубний
Sg|[269]|Seaborgium|Siborgiy|Сиборгий
Bh|[270]|Bohrium|Boriy|Борий
Hs|[269]|Hassium|Xassiy|Хассий
Mt|[278]|Meitnerium|Meytneriy|Мейтнерий
Ds|[281]|Darmstadtium|Darmshtadtiy|Дармштадтий
Rg|[282]|Roentgenium|Rentgeniy|Рентгений
Cn|[285]|Copernicium|Kopernitsiy|Коперниций
Nh|[286]|Nihonium|Nixoniy|Нихоний
Fl|[289]|Flerovium|Fleroviy|Флеровий
Mc|[290]|Moscovium|Moskoviy|Московий
Lv|[293]|Livermorium|Livermoriy|Ливерморий
Ts|[294]|Tennessine|Tennessin|Теннессин
Og|[294]|Oganesson|Oganesson|Оганесон
`

export type Family = 'alkali' | 'chalcogen' | 'halogen' | 'noble' | 'other'
export type Kind = 'metal' | 'nonmetal' | 'metalloid'

export interface Element {
  z: number
  symbol: string
  mass: string
  name: Tri
  period: number
  /** Column 1–18; undefined for the lanthanides and actinides drawn below the table. */
  column?: number
  family: Family
  kind: Kind
}

const NONMETALS = new Set([1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36, 53, 54, 86])
const METALLOIDS = new Set([5, 14, 32, 33, 51, 52])

/** Period and column of an element in the long (18-column) table. */
export function position(z: number): { period: number; column?: number } {
  const ends = [2, 10, 18, 36, 54, 86, 118]
  const period = ends.findIndex((end) => z <= end) + 1
  const start = period === 1 ? 1 : ends[period - 2] + 1
  const offset = z - start
  if (period === 1) return { period, column: z === 1 ? 1 : 18 }
  if (period <= 3) return { period, column: offset < 2 ? offset + 1 : offset + 11 }
  if (period <= 5) return { period, column: offset + 1 }
  // Periods 6 and 7: La–Lu and Ac–Lr form their own rows.
  if (offset < 2) return { period, column: offset + 1 }
  return offset <= 16 ? { period } : { period, column: offset - 13 }
}

/** The textbook's group label of a column: IA–VIIIA, or the B (side) subgroups. */
export function groupLabel(column: number): string {
  const labels = ['IA', 'IIA', 'IIIB', 'IVB', 'VB', 'VIB', 'VIIB', 'VIIIB', 'VIIIB', 'VIIIB', 'IB', 'IIB', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA']
  return labels[column - 1]
}

function familyOf(z: number, column?: number): Family {
  if (column === 18) return 'noble'
  if (column === 17) return 'halogen'
  if (column === 16 && z <= 84) return 'chalcogen'
  if (column === 1 && z > 1) return 'alkali'
  return 'other'
}

export const ELEMENT_TABLE: Element[] = RAW.trim()
  .split('\n')
  .map((line, i) => {
    const [symbol, mass, en, uz, ru] = line.split('|')
    const z = i + 1
    const { period, column } = position(z)
    return {
      z,
      symbol,
      mass,
      name: [en, uz, ru],
      period,
      column,
      family: familyOf(z, column),
      kind: NONMETALS.has(z) ? 'nonmetal' : METALLOIDS.has(z) ? 'metalloid' : 'metal',
    }
  })
