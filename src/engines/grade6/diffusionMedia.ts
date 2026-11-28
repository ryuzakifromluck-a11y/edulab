/**
 * Diffusion in gases, liquids and solids (6-sinf, 11-mavzu: "Turli muhitlarda diffuziya hodisasi").
 *
 * The textbook's examples: perfume spreading in the air of a room, potassium permanganate
 * colouring still water from the bottom up, and plates of lead and gold pressed together that
 * grew into each other by about 1 mm in 4–5 years. "Diffusion is fast in gases, slower in
 * liquids and very slow in solids; it is faster when it is warmer."
 *
 * Model
 * -----
 * The typical distance particles get into the other substance after a time t is
 * x ≈ √(2 · D · t), with a diffusion coefficient D for each case:
 *
 *  - gas: perfume molecules in air, D ≈ 8·10⁻⁶ m²/s at 20 °C, growing like T^1.75;
 *  - liquid: permanganate in water, D ≈ 1.6·10⁻⁹ m²/s at 25 °C (Stokes–Einstein with the
 *    viscosity of water, as in the "Diffusion in liquids" experiment);
 *  - solid: gold in lead, D chosen so that it gets 1 mm in about 4.5 years at 20 °C, with an
 *    Arrhenius temperature dependence (activation energy 0.6 eV).
 *
 * In a real room air currents carry a smell much faster than diffusion alone; this experiment
 * shows still air, so that the three cases are compared fairly.
 */

import { diffusionCoefficient } from './diffusion'

export type Medium = 'gas' | 'liquid' | 'solid'
export const MEDIA: Medium[] = ['gas', 'liquid', 'solid']

const KELVIN = 273.15
const K_B_EV = 8.617e-5
const YEAR = 365.25 * 24 * 3600

export const GAS_D20 = 8e-6
export const SOLID_D20 = (1e-3) ** 2 / (2 * 4.5 * YEAR)
export const SOLID_EA = 0.6

/** Diffusion coefficient for a medium at a temperature (°C), m²/s. */
export function mediumD(m: Medium, tempC: number): number {
  const T = tempC + KELVIN
  if (m === 'gas') return GAS_D20 * (T / (20 + KELVIN)) ** 1.75
  if (m === 'liquid') return diffusionCoefficient({ d25: 1.6e-9 }, tempC)
  return SOLID_D20 * Math.exp((-SOLID_EA / K_B_EV) * (1 / T - 1 / (20 + KELVIN)))
}

/** Typical distance reached after t seconds, m. */
export const spreadDistance = (D: number, t: number) => Math.sqrt(2 * D * Math.max(0, t))

/** Time to reach a distance x, s. */
export const timeToReach = (D: number, x: number) => (x * x) / (2 * D)

/** A time in seconds as the most readable unit. */
export function humanTime(s: number): { value: number; unit: 's' | 'min' | 'h' | 'd' | 'y' } {
  if (s < 120) return { value: s, unit: 's' }
  if (s < 2 * 3600) return { value: s / 60, unit: 'min' }
  if (s < 2 * 86400) return { value: s / 3600, unit: 'h' }
  if (s < 2 * YEAR) return { value: s / 86400, unit: 'd' }
  return { value: s / YEAR, unit: 'y' }
}

/** How fast time runs in the time-lapse: simulated seconds per real second. */
export const TIME_LAPSE = { real: 1, minute: 60, hour: 3600, day: 86400, year: YEAR } as const
export type TimeLapse = keyof typeof TIME_LAPSE

export { YEAR }
