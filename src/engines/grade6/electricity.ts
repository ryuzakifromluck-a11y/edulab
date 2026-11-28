/** Grade 6 electrical phenomena (textbook topics 43–46). */
import { clamp, deg, G6 } from './common'

// ── Charging by rubbing ─────────────────────────────────────────────────

export const RUBBED = ['comb', 'ebonite', 'glass'] as const
export type Rubbed = (typeof RUBBED)[number]
/** Sign of the charge left on the rubbed object. */
export const SIGN: Record<Rubbed, 1 | -1> = { comb: -1, ebonite: -1, glass: 1 }
export const PAPER_BITS = 12

/** Charge in nC after rubbing; it levels off. */
export const rubbedCharge = (rubs: number) => 40 * (1 - Math.exp(-rubs / 8))
/** How many paper bits jump up (illustrative: grows with charge, falls with distance). */
export const bitsLifted = (rubs: number, distanceCm: number) => clamp(Math.round((PAPER_BITS * (rubbedCharge(rubs) / 40) ** 2 * 9) / distanceCm ** 2), 0, PAPER_BITS)

// ── Two charged balls ───────────────────────────────────────────────────

export const PAIRS = ['plusPlus', 'minusMinus', 'plusMinus', 'plusZero'] as const
export type Pair = (typeof PAIRS)[number]
export type Action = 'repel' | 'attract' | 'none'
export const pairAction = (pair: Pair): Action => (pair === 'plusZero' ? 'attract' : pair === 'plusMinus' ? 'attract' : 'repel')

/** Coulomb force in mN between balls with charges of size q (nC), r cm apart. */
export function chargeForce(pair: Pair, q: number, r: number) {
  const f = ((9e9 * (q * 1e-9) ** 2) / (r / 100) ** 2) * 1000
  // A neutral ball is only attracted weakly, by the charges it has separated (illustrative).
  return pair === 'plusZero' ? f * 0.1 : f
}

/** Lean of a 0.2 g ball on a thread under a sideways force (mN). */
export const lean = (forceMn: number) => deg(Math.atan(forceMn / (0.2 * G6)))

// ── Sources and conductors ──────────────────────────────────────────────

export const CELLS = ['coin', 'battery', 'accumulator'] as const
export type Cell = (typeof CELLS)[number]
export const CELL_VOLTS: Record<Cell, number> = { coin: 0.7, battery: 1.5, accumulator: 2 }

export const MATERIALS = ['copper', 'iron', 'saltWater', 'pureWater', 'plastic', 'rubber'] as const
export type Material = (typeof MATERIALS)[number]
export const conducts = (m: Material) => m === 'copper' || m === 'iron' || m === 'saltWater'
/** Resistance of the sample placed in the gap, Ω (illustrative for conductors). */
const SAMPLE: Record<Material, number> = { copper: 0.1, iron: 0.5, saltWater: 30, pureWater: Infinity, plastic: Infinity, rubber: Infinity }
export const LAMP_R = 12

export function testCircuit(cell: Cell, count: number, material: Material) {
  const voltage = CELL_VOLTS[cell] * count
  const current = conducts(material) ? voltage / (LAMP_R + SAMPLE[material]) : 0
  return { voltage, current }
}

// ── Simple circuits ─────────────────────────────────────────────────────

export const LAYOUTS = ['one', 'series', 'parallel'] as const
export type Layout = (typeof LAYOUTS)[number]

export function circuit(layout: Layout, voltage: number, closed: boolean) {
  const total = layout === 'series' ? 2 * LAMP_R : layout === 'parallel' ? LAMP_R / 2 : LAMP_R
  const current = closed ? voltage / total : 0
  const perLamp = layout === 'parallel' ? current / 2 : current
  return { resistance: total, current, lampCurrent: perLamp, lampPower: perLamp ** 2 * LAMP_R, lamps: layout === 'one' ? 1 : 2 }
}

// ── Electricity at home ─────────────────────────────────────────────────

export const APPLIANCES = ['led', 'bulb', 'tv', 'fridge', 'iron', 'kettle'] as const
export type Appliance = (typeof APPLIANCES)[number]
export const WATTS: Record<Appliance, number> = { led: 10, bulb: 100, tv: 80, fridge: 50, iron: 1500, kettle: 2000 }

export function monthly(appliance: Appliance, count: number, hours: number, tariff: number) {
  const kwh = (WATTS[appliance] * count * hours * 30) / 1000
  return { power: WATTS[appliance] * count, kwh, cost: kwh * tariff }
}
