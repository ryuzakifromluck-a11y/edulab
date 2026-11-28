/**
 * Shared constants and helpers for the Grade 6 (6-sinf) physics engines.
 *
 * Grade 6 textbooks in Uzbekistan use g ≈ 9,8 N/kg, so every Grade 6 engine
 * uses that value (the older, more advanced experiments keep 9.81 m/s²).
 */

/** Gravitational field strength used in Grade 6, N/kg. */
export const G6 = 9.8

/** Gravity on the Moon, N/kg (for "what if" comparisons). */
export const G_MOON = 1.62

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** A reading rounded to the nearest scale mark of an instrument. */
export const readScale = (value: number, division: number) => Math.round(value / division) * division

/** Degrees ↔ radians. */
export const rad = (deg: number) => (deg * Math.PI) / 180
export const deg = (r: number) => (r * 180) / Math.PI

/**
 * Small deterministic pseudo-random generator (mulberry32). The diffusion
 * random walk uses it so a run can be replayed exactly with the same seed.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Standard normal sample from two uniforms (Box–Muller). */
export function gaussian(rand: () => number): number {
  const u = Math.max(1e-12, rand())
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/**
 * One step of a damped rotation or oscillation, semi-implicit Euler at a fixed
 * step. `accel(x, v)` returns the acceleration. Stable for the stiff, damped
 * systems used here at dt ≤ 1/240 s.
 */
export function stepDamped(x: number, v: number, dt: number, accel: (x: number, v: number) => number): [number, number] {
  const a = accel(x, v)
  const v2 = v + a * dt
  return [x + v2 * dt, v2]
}
