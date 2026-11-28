/**
 * Solids, liquids and gases (6-sinf, 12-mavzu: "Qattiq jism, suyuqlik va gazlarning molekulyar tuzilishi").
 *
 * The textbook: water is found as ice, liquid water and steam; they are made of the same
 * molecules and differ only in how the molecules are arranged and move.
 *  - Gas: no shape and no volume of its own; it fills any vessel and is easy to squeeze.
 *    The molecules are far apart and fly about freely (the book says the distances are 100–1000
 *    times the size of a molecule; in air at room conditions they are about 10 times, and each
 *    molecule has about 1000 times its own volume of space).
 *  - Liquid: keeps its volume but takes the shape of the vessel; very hard to squeeze.
 *  - Solid: keeps its shape and volume; the particles sit in order and vibrate in place.
 *
 * Part 1: the state of water at a temperature (normal pressure: melts at 0 °C, boils at 100 °C).
 * Part 2: squeezing a closed syringe of air, water or a solid with a force on the piston:
 *  - air: Boyle's law at constant temperature, p · V = const;
 *  - water and solid: V = V₀ · (1 − Δp / K), bulk modulus K (water 2.2 GPa, a hard plastic
 *    plug 4 GPa), so the change is far too small to see.
 */

export type State = 'solid' | 'liquid' | 'gas'

export const MELT = 0
export const BOIL = 100

/** State of water at normal pressure. */
export const waterState = (tempC: number): State => (tempC < MELT ? 'solid' : tempC < BOIL ? 'liquid' : 'gas')

export type Filling = 'air' | 'water' | 'solid'
export const FILLINGS: Filling[] = ['air', 'water', 'solid']

/** Syringe: 20 cm³ of filling, piston area 2 cm², atmospheric pressure 101 kPa. */
export const SYRINGE_V0 = 20
export const PISTON_AREA = 2e-4
export const P_ATM = 101325
export const BULK: Record<Exclude<Filling, 'air'>, number> = { water: 2.2e9, solid: 4e9 }

/** Extra pressure from a force F (N) on the piston, Pa. */
export const extraPressure = (F: number) => Math.max(0, F) / PISTON_AREA

/** Volume of the filling while the piston is pushed with force F, cm³. */
export function squeezedVolume(f: Filling, F: number): number {
  const dp = extraPressure(F)
  if (f === 'air') return (SYRINGE_V0 * P_ATM) / (P_ATM + dp)
  return SYRINGE_V0 * (1 - dp / BULK[f])
}

/** By how many percent the volume went down. */
export const squeezePercent = (f: Filling, F: number) => (1 - squeezedVolume(f, F) / SYRINGE_V0) * 100

/**
 * Typical distance between neighbouring particles, in molecule sizes, for the particle picture:
 * about 1 in solids and liquids, about 10 in a gas at room conditions (the volume per molecule is
 * ~1000 times bigger).
 */
export const spacing: Record<State, number> = { solid: 1, liquid: 1.1, gas: 10 }
