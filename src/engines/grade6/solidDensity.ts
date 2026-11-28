/**
 * Density of a solid with a scale and a measuring cylinder
 * (6-sinf: "Qattiq jismning zichligini aniqlash").
 *
 *     ρ = m / V,   V = V₂ − V₁
 *
 * Builds on the general density engine (`densityMeasurement.ts`): the same
 * samples, the same water-displacement model and the same instrument
 * resolutions (scale 0.1 g, cylinder 1 mL). Only samples that sink are
 * offered here, so the displaced volume is the whole volume of the body.
 */

import { BALANCE_RESOLUTION, CYLINDER_RESOLUTION, massOf, readInstrument, SOLIDS, type SolidSample } from '../densityMeasurement'

export type G6SolidId = 'aluminium' | 'steel' | 'brass' | 'stone' | 'glass'

export const G6_SOLIDS: SolidSample[] = SOLIDS.filter((s): s is SolidSample & { id: G6SolidId } =>
  (['aluminium', 'steel', 'brass', 'stone', 'glass'] as string[]).includes(s.id),
)

export const g6SolidById = (id: string) => G6_SOLIDS.find((s) => s.id === id) ?? G6_SOLIDS[0]

/** Capacity of the measuring cylinder, mL. */
export const CYLINDER_CAPACITY = 100

/** Densities from the textbook-style table the student compares with, g/cm³. */
export const DENSITY_TABLE: { id: string; rho: number }[] = [
  { id: 'wood', rho: 0.65 },
  { id: 'ice', rho: 0.9 },
  { id: 'water', rho: 1.0 },
  { id: 'glass', rho: 2.5 },
  { id: 'stone', rho: 2.65 },
  { id: 'aluminium', rho: 2.7 },
  { id: 'steel', rho: 7.85 },
  { id: 'brass', rho: 8.5 },
]

/** Scale reading in grams. */
export const scaleReading = (s: SolidSample) => readInstrument(massOf(s), BALANCE_RESOLUTION)

/**
 * Cylinder reading (mL) with the body lowered by `lowered` (0 = above the
 * water, 1 = resting on the bottom, fully under water).
 */
export function cylinderLevel(start: number, s: SolidSample, lowered: number): number {
  const frac = Math.min(1, Math.max(0, lowered))
  return readInstrument(start + s.volume * frac, CYLINDER_RESOLUTION)
}

/** The water would overflow: the start volume plus the body is more than the cylinder holds. */
export const overflows = (start: number, s: SolidSample) => start + s.volume > CYLINDER_CAPACITY

/** ρ = m / (V₂ − V₁) in g/cm³, or null before the body is under water. */
export function measuredDensity(mass: number, v1: number, v2: number): number | null {
  const v = v2 - v1
  return v > 0 ? mass / v : null
}

/** Closest material in the table to a measured density. */
export function closestMaterial(rho: number): string {
  return DENSITY_TABLE.reduce((best, m) => (Math.abs(m.rho - rho) < Math.abs(best.rho - rho) ? m : best)).id
}
