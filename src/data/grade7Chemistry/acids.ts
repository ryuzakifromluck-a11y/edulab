/** Chapter V models: the activity series with dilute acids, and the pH scale with indicators. */
import type { Equation } from './chemistry.ts'
import type { Tri } from './types.ts'

/** Beketov's series as printed in the textbook; metals before H2 displace it from acids. */
export const SERIES = ['Li', 'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb', 'H2', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'] as const

export type Speed = 'violent' | 'fast' | 'steady' | 'slow' | 'none'

/** The metals offered for testing. Speeds are a classroom comparison, not measured rates. */
export const METALS: { symbol: string; name: Tri; valency: 1 | 2 | 3; speed: Speed }[] = [
  { symbol: 'Na', name: ['Sodium', 'Natriy', 'Натрий'], valency: 1, speed: 'violent' },
  { symbol: 'Ca', name: ['Calcium', 'Kalsiy', 'Кальций'], valency: 2, speed: 'violent' },
  { symbol: 'Mg', name: ['Magnesium', 'Magniy', 'Магний'], valency: 2, speed: 'fast' },
  { symbol: 'Al', name: ['Aluminium', 'Alyuminiy', 'Алюминий'], valency: 3, speed: 'steady' },
  { symbol: 'Zn', name: ['Zinc', 'Rux', 'Цинк'], valency: 2, speed: 'steady' },
  { symbol: 'Fe', name: ['Iron', 'Temir', 'Железо'], valency: 2, speed: 'slow' },
  { symbol: 'Sn', name: ['Tin', 'Qalay', 'Олово'], valency: 2, speed: 'slow' },
  { symbol: 'Pb', name: ['Lead', 'Qoʻrgʻoshin', 'Свинец'], valency: 2, speed: 'slow' },
  { symbol: 'Cu', name: ['Copper', 'Mis', 'Медь'], valency: 2, speed: 'none' },
  { symbol: 'Ag', name: ['Silver', 'Kumush', 'Серебро'], valency: 1, speed: 'none' },
  { symbol: 'Au', name: ['Gold', 'Oltin', 'Золото'], valency: 1, speed: 'none' },
]

export type Acid = 'HCl' | 'H2SO4'

export const displacesHydrogen = (symbol: string) => SERIES.indexOf(symbol as (typeof SERIES)[number]) < SERIES.indexOf('H2')

/** The balanced equation of a metal with a dilute acid, or null when nothing happens. */
export function metalWithAcid(symbol: string, valency: 1 | 2 | 3, acid: Acid): Equation | null {
  if (!displacesHydrogen(symbol)) return null
  if (acid === 'HCl') {
    const salt = `${symbol}Cl${valency > 1 ? valency : ''}`
    const answer = valency === 1 ? [2, 2, 2, 1] : valency === 2 ? [1, 2, 1, 1] : [2, 6, 2, 3]
    return { left: [symbol, 'HCl'], right: [salt, 'H2'], answer }
  }
  const salt = valency === 1 ? `${symbol}2SO4` : valency === 2 ? `${symbol}SO4` : `${symbol}2(SO4)3`
  const answer = valency === 1 ? [2, 1, 1, 1] : valency === 2 ? [1, 1, 1, 1] : [2, 3, 1, 3]
  return { left: [symbol, 'H2SO4'], right: [salt, 'H2'], answer }
}

export type Medium = 'acidic' | 'neutral' | 'alkaline'

export const medium = (pH: number): Medium => (pH < 7 ? 'acidic' : pH > 7 ? 'alkaline' : 'neutral')

export type IndicatorColor = 'red' | 'purple' | 'blue' | 'orange' | 'yellow' | 'colourless' | 'pink'

/** The colour each indicator takes at a given pH (usual transition ranges). */
export const indicators = (pH: number): { litmus: IndicatorColor; methylOrange: IndicatorColor; phenolphthalein: IndicatorColor } => ({
  litmus: pH < 5 ? 'red' : pH > 8 ? 'blue' : 'purple',
  methylOrange: pH < 3.1 ? 'red' : pH > 4.4 ? 'yellow' : 'orange',
  phenolphthalein: pH >= 8.2 ? 'pink' : 'colourless',
})

/** Clean rain is already slightly acidic (dissolved CO2); acid rain is below this. */
export const CLEAN_RAIN_PH = 5.6

export const PH_EXAMPLES: { pH: number; name: Tri }[] = [
  { pH: 2, name: ['Lemon juice', 'Limon sharbati', 'Лимонный сок'] },
  { pH: 3, name: ['Table vinegar', 'Osh sirkasi', 'Столовый уксус'] },
  { pH: 4, name: ['Acid rain', 'Kislotali yomgʻir', 'Кислотный дождь'] },
  { pH: 5.6, name: ['Clean rain', 'Toza yomgʻir', 'Чистый дождь'] },
  { pH: 7, name: ['Distilled water', 'Distillangan suv', 'Дистиллированная вода'] },
  { pH: 8.5, name: ['Baking soda solution', 'Osh sodasi eritmasi', 'Раствор соды'] },
  { pH: 10, name: ['Soap solution', 'Sovunli suv', 'Мыльная вода'] },
  { pH: 12.5, name: ['Limewater', 'Ohakli suv', 'Известковая вода'] },
]
