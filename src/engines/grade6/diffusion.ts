/**
 * Diffusion of a dye in still water (6-sinf: "Suyuqliklarda diffuziya").
 *
 * Model
 * -----
 * Dye particles take a random walk (Brownian motion): in each time step dt
 * every particle moves by a random amount along x, y and z with a normal
 * distribution of standard deviation √(2·D·dt). That is exactly how diffusion
 * works, so the cloud spreads with the textbook law for three dimensions
 *
 *     ⟨r²⟩ = 6 · D · t
 *
 * The diffusion coefficient D grows with temperature. We use the
 * Stokes–Einstein relation D ∝ T / η(T), with the viscosity of water η(T)
 * from the Vogel equation η = A · 10^(B / (T − C)) (T in kelvin).
 *
 * Assumptions (stated in the experiment):
 *  - still water, no stirring and no convection currents (in a real glass
 *    small currents make the dye spread faster than pure diffusion);
 *  - the beaker walls reflect particles;
 *  - real diffusion takes hours, so the simulation runs as a time-lapse.
 */

import { clamp, gaussian, mulberry32 } from './common'

export interface Dye {
  id: 'permanganate' | 'foodDye'
  /** Diffusion coefficient in water at 25 °C, m²/s. */
  d25: number
  color: string
}

/** Literature values: KMnO₄ ≈ 1.6·10⁻⁹ m²/s, a blue food dye (brilliant blue) ≈ 0.5·10⁻⁹ m²/s. */
export const DYES: Dye[] = [
  { id: 'permanganate', d25: 1.6e-9, color: '#8e2bb8' },
  { id: 'foodDye', d25: 0.5e-9, color: '#1f5fd6' },
]

export const dyeById = (id: Dye['id']) => DYES.find((d) => d.id === id) ?? DYES[0]

const KELVIN = 273.15

/** Viscosity of liquid water, Pa·s (Vogel equation, good from 0 to 100 °C). */
export function waterViscosity(tempC: number): number {
  const T = tempC + KELVIN
  return 2.414e-5 * 10 ** (247.8 / (T - 140))
}

/** Diffusion coefficient of a dye at a water temperature (°C), m²/s. */
export function diffusionCoefficient(dye: Pick<Dye, 'd25'>, tempC: number): number {
  const T = tempC + KELVIN
  return dye.d25 * (T / (25 + KELVIN)) * (waterViscosity(25) / waterViscosity(tempC))
}

/** Root-mean-square distance travelled after t seconds in 3D, m. */
export const rmsDistance = (D: number, t: number) => Math.sqrt(6 * D * Math.max(0, t))

/**
 * RMS distance of a uniformly mixed cylinder (radius R, height H) from its
 * centre: √(R²/2 + H²/12). When the cloud reaches this the dye is mixed.
 */
export const mixedRms = (R: number, H: number) => Math.sqrt((R * R) / 2 + (H * H) / 12)

/** Time (s) for pure diffusion to spread the dye through the whole beaker. */
export function mixingTime(D: number, R: number, H: number): number {
  const r = mixedRms(R, H)
  return (r * r) / (6 * D)
}

/** A cylindrical beaker of water, metres. */
export interface Beaker {
  radius: number
  height: number
}

/** A 250 mL school beaker filled to 8 cm: radius 3.2 cm. */
export const BEAKER: Beaker = { radius: 0.032, height: 0.08 }

/**
 * A cloud of dye particles in one beaker. Positions are stored in a flat
 * Float32Array (x, y, z per particle, metres, origin at the beaker centre)
 * so the 3D view can copy them straight into an instanced mesh.
 */
export class DyeCloud {
  readonly count: number
  readonly positions: Float32Array
  readonly beaker: Beaker
  /** Where the drop was released (beaker centre). */
  readonly start: [number, number, number] = [0, 0, 0]
  time = 0
  D: number
  private rand: () => number
  private readonly seed: number

  constructor(D: number, count = 500, beaker: Beaker = BEAKER, seed = 7) {
    this.count = count
    this.beaker = beaker
    this.D = D
    this.seed = seed
    this.positions = new Float32Array(count * 3)
    this.rand = mulberry32(seed)
    this.reset()
  }

  /** Put every particle back into a small drop (radius 2 mm) at the centre. */
  reset() {
    this.rand = mulberry32(this.seed)
    this.time = 0
    const r0 = 0.002
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3] = gaussian(this.rand) * r0 * 0.5
      this.positions[i * 3 + 1] = gaussian(this.rand) * r0 * 0.5
      this.positions[i * 3 + 2] = gaussian(this.rand) * r0 * 0.5
    }
  }

  /** Advance by dt seconds of simulated time (split into steps of at most maxStep). */
  advance(dt: number, maxStep = 120) {
    let left = dt
    while (left > 1e-9) {
      const h = Math.min(maxStep, left)
      this.step(h)
      left -= h
    }
  }

  private step(dt: number) {
    const s = Math.sqrt(2 * this.D * dt)
    const { radius: R, height: H } = this.beaker
    const p = this.positions
    for (let i = 0; i < this.count; i++) {
      let x = p[i * 3] + gaussian(this.rand) * s
      let y = p[i * 3 + 1] + gaussian(this.rand) * s
      let z = p[i * 3 + 2] + gaussian(this.rand) * s
      // Reflect from the bottom and the surface.
      if (y > H / 2) y = H - y
      if (y < -H / 2) y = -H - y
      y = clamp(y, -H / 2, H / 2)
      // Reflect from the side wall.
      const r = Math.hypot(x, z)
      if (r > R) {
        const k = (2 * R - r) / r
        x *= k
        z *= k
      }
      p[i * 3] = x
      p[i * 3 + 1] = y
      p[i * 3 + 2] = z
    }
    this.time += dt
  }

  /** Measured RMS distance of the particles from the drop point, m. */
  rms(): number {
    const p = this.positions
    let sum = 0
    for (let i = 0; i < this.count; i++) {
      const dx = p[i * 3] - this.start[0]
      const dy = p[i * 3 + 1] - this.start[1]
      const dz = p[i * 3 + 2] - this.start[2]
      sum += dx * dx + dy * dy + dz * dz
    }
    return Math.sqrt(sum / this.count)
  }

  /** How mixed the beaker is, 0–100 %: measured RMS over the RMS of a fully mixed beaker. */
  mixedPercent(): number {
    return clamp((this.rms() / mixedRms(this.beaker.radius, this.beaker.height)) * 100, 0, 100)
  }
}

/** Theoretical spread curve for charts: time in hours, RMS distance in cm. */
export function spreadCurve(D: number, hours: number, points = 40, beaker: Beaker = BEAKER) {
  const cap = mixedRms(beaker.radius, beaker.height)
  return Array.from({ length: points + 1 }, (_, i) => {
    const t = (hours * 3600 * i) / points
    return { hours: t / 3600, cm: Math.min(cap, rmsDistance(D, t)) * 100 }
  })
}
