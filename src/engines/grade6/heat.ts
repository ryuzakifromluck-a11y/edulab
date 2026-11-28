/** Grade 6 heat phenomena (textbook topics 36–39). */

export const ROOM = 20
const WATER_C = 4200

// ── Sources of heat: mechanical work warms a body ───────────────────────

export const METHODS = ['rub', 'hammer', 'bend'] as const
export type Method = (typeof METHODS)[number]
/** Work per stroke (J), mass that warms (kg) and its specific heat (J/(kg·°C)). Illustrative. */
export const SOURCE: Record<Method, { work: number; mass: number; c: number }> = {
  rub: { work: 2, mass: 0.005, c: 1700 },
  hammer: { work: 12, mass: 0.05, c: 130 },
  bend: { work: 3, mass: 0.004, c: 460 },
}
export function warmedBy(method: Method, strokes: number) {
  const s = SOURCE[method]
  const work = s.work * strokes
  return { work, temperature: ROOM + work / (s.mass * s.c) }
}

// ── Thermal expansion ───────────────────────────────────────────────────

export const EXPANDING = ['water', 'milk', 'oil'] as const
export type Expanding = (typeof EXPANDING)[number]
/** Volume expansion, 1/°C (mean values for 20–80 °C). */
const BETA: Record<Expanding, number> = { water: 4.0e-4, milk: 4.6e-4, oil: 7.0e-4 }
/** 100 cm³ flask with a tube of 0.5 cm² cross-section: how far the liquid climbs, cm. */
export const columnRise = (liquid: Expanding, temperature: number) => (100 * BETA[liquid] * (temperature - ROOM)) / 0.5

export const ALPHA = { copper: 17e-6, iron: 12e-6 }
/** Tip deflection (mm) of a 10 cm copper–iron strip 1 mm thick; positive = towards the iron. */
export const bimetalBend = (temperature: number) => ((3 * (ALPHA.copper - ALPHA.iron) * (temperature - ROOM)) / (4 * 0.001)) * 0.1 ** 2 * 1000
/** Growth of a rail, mm. */
export const railGrowth = (length: number, temperature: number) => ALPHA.iron * length * (temperature - ROOM) * 1000

// ── Conduction along rods ───────────────────────────────────────────────

export const RODS = ['copper', 'aluminium', 'iron', 'wood'] as const
export type Rod = (typeof RODS)[number]
/** Thermal diffusivity, m²/s. */
const DIFFUSIVITY: Record<Rod, number> = { copper: 1.11e-4, aluminium: 9.7e-5, iron: 2.3e-5, wood: 1.3e-7 }
export const CONDUCTIVITY: Record<Rod, number> = { copper: 395, aluminium: 209, iron: 73, wood: 0.2 }
export const WAX_MELTS = 60

/** Complementary error function (Abramowitz–Stegun 7.1.26), for x ≥ 0. */
function erfc(x: number) {
  const t = 1 / (1 + 0.3275911 * x)
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
}

/** Temperature `x` metres from the hot end after `t` seconds. */
export function rodTemperature(rod: Rod, x: number, t: number, flame: number) {
  if (t <= 0) return x === 0 ? flame : ROOM
  return ROOM + (flame - ROOM) * erfc(x / (2 * Math.sqrt(DIFFUSIVITY[rod] * t)))
}

/** Seconds until the wax at `x` melts (Infinity if not within a day). */
export function matchFalls(rod: Rod, x: number, flame: number) {
  let lo = 0
  let hi = 86400
  if (rodTemperature(rod, x, hi, flame) < WAX_MELTS) return Infinity
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (rodTemperature(rod, x, mid, flame) < WAX_MELTS) lo = mid
    else hi = mid
  }
  return hi
}

// ── Convection in a beaker ──────────────────────────────────────────────

export const HEATERS = ['bottom', 'top'] as const
export type Heater = (typeof HEATERS)[number]
export const BEAKER_MASS = 0.5

/**
 * Heated from below the water circulates and warms as a whole. Heated from above the hot
 * water stays on top (only the top tenth warms quickly) and the bottom barely changes.
 */
export function convection(heater: Heater, power: number, t: number) {
  const energy = power * t
  if (heater === 'bottom') {
    const mean = Math.min(100, ROOM + energy / (BEAKER_MASS * WATER_C))
    return { top: Math.min(100, mean + 2), bottom: Math.max(ROOM, mean - 2) }
  }
  return {
    top: Math.min(100, ROOM + (energy * 0.95) / (0.1 * BEAKER_MASS * WATER_C)),
    bottom: Math.min(100, ROOM + (energy * 0.05) / (0.9 * BEAKER_MASS * WATER_C)),
  }
}

// ── Radiation ───────────────────────────────────────────────────────────

export const COATS = ['black', 'white', 'silver'] as const
export type Coat = (typeof COATS)[number]
export const ABSORPTION: Record<Coat, number> = { black: 0.95, white: 0.3, silver: 0.1 }

/** A small can under a lamp: it warms towards a limit where it loses as much as it takes in. */
export function radiated(coat: Coat, distanceCm: number, t: number) {
  const intensity = 800 * (20 / distanceCm) ** 2
  const rise = (ABSORPTION[coat] * intensity) / 20
  return Math.min(100, ROOM + rise * (1 - Math.exp(-t / 400)))
}
