/**
 * Spring dynamometer (6-sinf: "Kuchni dinamometr bilan o‘lchash").
 *
 * A load of mass m pulls the spring with its weight F = m · g. The spring
 * stretches until its elastic force k · x is equal to the weight (Hooke's
 * law), so the pointer stops at x = m · g / k and the scale, marked in
 * newtons, reads F.
 *
 * Motion: m·x″ = m·g − k·x − c·x′ (the pointer bounces a little and stops).
 * The spring is a little heavier than nothing, so a small part of its own
 * mass (0.02 kg) moves too; the zero is set with no load.
 */

import { clamp, G6, readScale, stepDamped } from './common'

export interface DynamometerType {
  id: 'd4' | 'd10'
  /** Largest force on the scale, N. */
  max: number
  /** Value of one scale division, N. */
  division: number
}

/** Two school dynamometers: 4 N with 0.1 N divisions and 10 N with 0.2 N divisions. Scale length 10 cm. */
export const DYNAMOMETERS: DynamometerType[] = [
  { id: 'd4', max: 4, division: 0.1 },
  { id: 'd10', max: 10, division: 0.2 },
]

export const SCALE_LENGTH = 0.1 // m
export const dynamometerById = (id: DynamometerType['id']) => DYNAMOMETERS.find((d) => d.id === id) ?? DYNAMOMETERS[0]

/** Spring constant so that the full scale is SCALE_LENGTH long, N/m. */
export const stiffness = (d: DynamometerType) => d.max / SCALE_LENGTH

/** One school weight ("yuk") has a mass of 102 g, so its weight is 1 N. */
export const LOAD_MASS = 0.102

/** Weight F = m · g, N (mass in kg). */
export const weight = (massKg: number, g = G6) => massKg * g

/** Extension of the spring (m) for a force F, limited by the stop at the end of the scale. */
export const extension = (F: number, d: DynamometerType) => clamp(F / stiffness(d), 0, SCALE_LENGTH * 1.05)

/** The force is more than the scale shows. */
export const overloaded = (F: number, d: DynamometerType) => F > d.max + 1e-9

/** What the student reads: the force rounded to the nearest division. */
export const reading = (F: number, d: DynamometerType) => readScale(clamp(F, 0, d.max), d.division)

const SPRING_MASS = 0.02

export class SpringMotion {
  x = 0
  v = 0
  private acc = 0
  readonly dt = 1 / 480
  constructor(
    public massKg: number,
    public dyn: DynamometerType,
    public g = G6,
  ) {}

  reset() {
    this.x = 0
    this.v = 0
  }

  advance(elapsed: number) {
    this.acc += Math.min(elapsed, 0.1)
    const k = stiffness(this.dyn)
    const m = this.massKg + SPRING_MASS
    const c = 2 * 0.12 * Math.sqrt(k * m) // damping ratio 0.12
    const stop = SCALE_LENGTH * 1.05
    while (this.acc >= this.dt) {
      ;[this.x, this.v] = stepDamped(this.x, this.v, this.dt, (x, v) => (this.massKg * this.g - k * x - c * v) / m)
      if (this.x > stop) {
        this.x = stop
        this.v = 0
      }
      if (this.x < 0) {
        this.x = 0
        this.v = 0
      }
      this.acc -= this.dt
    }
  }

  /** Force shown by the pointer right now, N. */
  get force() {
    return stiffness(this.dyn) * this.x
  }
}
