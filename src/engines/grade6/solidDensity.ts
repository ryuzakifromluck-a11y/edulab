/**
 * Density of a solid (6-sinf, 17-mavzu, laboratoriya ishi: "Qattiq jismning zichligini aniqlash").
 *
 * The textbook's laboratory work has two parts, both with a beam balance and its weights:
 *
 *   1. Rectangular blocks (wood, plastic, metal): measure the length l₁, width l₂ and
 *      height l₃ with a ruler, V = l₁ · l₂ · l₃.
 *   2. Bodies with an odd shape (small scissors, a pencil sharpener …): lower the body on
 *      a thread into a measuring cylinder (menzurka), V = V₂ − V₁.
 *
 * Then ρ = m / V, and the material is found in the density table (textbook Table 1).
 *
 * Instruments: ruler 1 mm (0.1 cm), cylinder 1 mL, balance to the smallest weight of the
 * school set (0.1 g here; the textbook set goes down to 20 mg). Masses follow from the real
 * densities. Only bodies that sink are lowered into the water.
 */

import { readScale } from './common'
import { WEIGHT_SET } from './balance'

export type G6Material = 'wood' | 'ice' | 'plastic' | 'glass' | 'stone' | 'aluminium' | 'steel' | 'copper' | 'silver' | 'gold'

export type G6SolidId = 'woodBlock' | 'plasticBlock' | 'aluminiumBlock' | 'steelBlock' | 'scissors' | 'sharpener' | 'copper' | 'glass' | 'stone'

export type BodyKind = 'block' | 'irregular'

export interface G6Solid {
  id: G6SolidId
  kind: BodyKind
  material: G6Material
  /** True density, kg/m³. */
  density: number
  /** Volume, cm³. */
  volume: number
  /** Length, width, height of a block, cm (to the ruler's 1 mm). */
  dims?: [number, number, number]
  color: string
}

const block = (id: G6SolidId, material: G6Material, density: number, dims: [number, number, number], color: string): G6Solid => ({
  id,
  kind: 'block',
  material,
  density,
  volume: dims[0] * dims[1] * dims[2],
  dims,
  color,
})

const odd = (id: G6SolidId, material: G6Material, density: number, volume: number, color: string): G6Solid => ({ id, kind: 'irregular', material, density, volume, color })

export const G6_SOLIDS: G6Solid[] = [
  block('woodBlock', 'wood', 650, [6, 4, 2.5], '#b9824a'),
  block('plasticBlock', 'plastic', 1200, [5, 3, 2], '#4f9bd9'),
  block('aluminiumBlock', 'aluminium', 2700, [4, 3, 2], '#c8ccd4'),
  block('steelBlock', 'steel', 7800, [4, 2.5, 1.5], '#8a93a8'),
  odd('scissors', 'steel', 7800, 6, '#9aa3b5'),
  odd('sharpener', 'aluminium', 2700, 4, '#d4d8de'),
  odd('copper', 'copper', 8900, 9, '#c47a4a'),
  odd('glass', 'glass', 2500, 14, '#9fd8e0'),
  odd('stone', 'stone', 2650, 21, '#7d7a73'),
]

export const BLOCKS = G6_SOLIDS.filter((s) => s.kind === 'block')
export const IRREGULAR = G6_SOLIDS.filter((s) => s.kind === 'irregular')

export const g6SolidById = (id: string) => G6_SOLIDS.find((s) => s.id === id) ?? G6_SOLIDS[0]

/** Capacity of the measuring cylinder, mL. */
export const CYLINDER_CAPACITY = 100
export const RULER_DIVISION = 0.1 // cm
export const CYLINDER_DIVISION = 1 // mL
export const BALANCE_DIVISION = 0.1 // g, the smallest weight used here

/**
 * Density table, g/cm³. Values marked `inBook` are from the textbook's Table 1 (16-mavzu);
 * wood, plastic and stone are not in that table and are typical values.
 */
export const DENSITY_TABLE: { id: G6Material; rho: number; inBook: boolean }[] = [
  { id: 'wood', rho: 0.65, inBook: false },
  { id: 'ice', rho: 0.9, inBook: true },
  { id: 'plastic', rho: 1.2, inBook: false },
  { id: 'glass', rho: 2.5, inBook: true },
  { id: 'stone', rho: 2.65, inBook: false },
  { id: 'aluminium', rho: 2.7, inBook: true },
  { id: 'steel', rho: 7.8, inBook: true },
  { id: 'copper', rho: 8.9, inBook: true },
  { id: 'silver', rho: 10.5, inBook: true },
  { id: 'gold', rho: 19.3, inBook: true },
]

/** True mass of a body, g. */
export const massOf = (s: Pick<G6Solid, 'density' | 'volume'>) => (s.density * s.volume) / 1000

/** Mass found on the beam balance, g: the weights that balance the body. */
export const scaleReading = (s: G6Solid) => Math.round(readScale(massOf(s), BALANCE_DIVISION) * 10) / 10

/**
 * The weights from the school set that balance `grams`, largest first (as the textbook says:
 * start with a weight close to the body, then add smaller ones). Returns indices into WEIGHT_SET.
 */
export function weightsFor(grams: number): number[] {
  let left = Math.round(grams * 10)
  const used: number[] = []
  WEIGHT_SET.forEach((g, i) => {
    const tenths = Math.round(g * 10)
    if (tenths <= left) {
      used.push(i)
      left -= tenths
    }
  })
  return used
}

/** Ruler readings of a block, cm. */
export const rulerReadings = (s: G6Solid): [number, number, number] | null =>
  s.dims ? (s.dims.map((d) => Math.round(readScale(d, RULER_DIVISION) * 10) / 10) as [number, number, number]) : null

/** V = l₁ · l₂ · l₃, cm³. */
export const blockVolume = (l: [number, number, number]) => l[0] * l[1] * l[2]

/**
 * Cylinder reading (mL) with the body lowered by `lowered` (0 = above the water,
 * 1 = resting on the bottom, fully under water).
 */
export function cylinderLevel(start: number, s: Pick<G6Solid, 'volume'>, lowered: number): number {
  const frac = Math.min(1, Math.max(0, lowered))
  return readScale(start + s.volume * frac, CYLINDER_DIVISION)
}

/** The water would overflow: the start volume plus the body is more than the cylinder holds. */
export const overflows = (start: number, s: Pick<G6Solid, 'volume'>) => start + s.volume > CYLINDER_CAPACITY

/** ρ = m / (V₂ − V₁) in g/cm³, or null before the body is under water. */
export function measuredDensity(mass: number, v1: number, v2: number): number | null {
  const v = v2 - v1
  return v > 0 ? mass / v : null
}

/** ρ = m / V in g/cm³. */
export const densityOf = (mass: number, volume: number) => (volume > 0 ? mass / volume : null)

/** Closest material in the table to a measured density. */
export function closestMaterial(rho: number): G6Material {
  return DENSITY_TABLE.reduce((best, m) => (Math.abs(m.rho - rho) < Math.abs(best.rho - rho) ? m : best)).id
}
