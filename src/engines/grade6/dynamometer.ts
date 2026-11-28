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

/* ------------------------------------------------------------------------------------------
 * Textbook lab work (22-mavzu), parts 2 and 3: friction and the elastic force of rubber.
 * ---------------------------------------------------------------------------------------- */

/** Smooth wooden board with a hook, kg. */
export const BOARD_MASS = 0.2
/** Wood on a wooden table: static and sliding friction coefficients. */
export const MU_STATIC = 0.36
export const MU_SLIDING = 0.3
/** The hand pulls the dynamometer slowly and steadily, m/s. */
export const PULL_SPEED = 0.03
/** Loads put on the board, kg (the textbook puts a 1 kg weight on it). */
export const BOARD_LOADS = [0, 0.5, 1, 1.5, 2]
/** The board is pulled this far along the table, then the hand stops, m. */
export const MAX_TRAVEL = 0.6

/** Sliding friction on the board with a load, N: F_fr = μ · (m_board + m_load) · g. */
export const frictionForce = (loadKg: number, g = G6) => MU_SLIDING * (BOARD_MASS + loadKg) * g
/** Largest force before the board starts to move, N. */
export const staticFriction = (loadKg: number, g = G6) => MU_STATIC * (BOARD_MASS + loadKg) * g

/**
 * The board pulled along the table by a dynamometer whose end moves at PULL_SPEED.
 * The spring force is k · (hand − board) plus the spring's own damping. The board stays
 * put until that force is bigger than static friction, then slides against sliding friction.
 * After a short start the board moves steadily and the dynamometer shows F = F_fr.
 */
export class FrictionPull {
  hand = 0
  board = 0
  vb = 0
  moving = false
  private acc = 0
  readonly dt = 1 / 960
  constructor(
    public loadKg: number,
    public dyn: DynamometerType,
    public g = G6,
  ) {}

  reset() {
    this.hand = 0
    this.board = 0
    this.vb = 0
    this.moving = false
  }

  /** Force shown by the spring right now, N. */
  get force() {
    return Math.max(0, stiffness(this.dyn) * (this.hand - this.board))
  }

  /** Stretch of the spring, m (limited by the stop at the end of the scale). */
  get stretch() {
    return clamp(this.hand - this.board, 0, SCALE_LENGTH * 1.05)
  }

  advance(elapsed: number) {
    this.acc += Math.min(elapsed, 0.1)
    const k = stiffness(this.dyn)
    const m = BOARD_MASS + this.loadKg
    const c = 2 * 0.6 * Math.sqrt(k * m)
    const Fs = staticFriction(this.loadKg, this.g)
    const Fk = frictionForce(this.loadKg, this.g)
    while (this.acc >= this.dt) {
      const pulling = this.hand < MAX_TRAVEL
      if (pulling) this.hand += PULL_SPEED * this.dt
      // The spring cannot stretch past its stop: then the hand drags the board directly.
      if (this.hand - this.board > SCALE_LENGTH * 1.05) this.board = this.hand - SCALE_LENGTH * 1.05
      const pull = k * (this.hand - this.board) + c * ((pulling ? PULL_SPEED : 0) - this.vb)
      if (!this.moving) {
        if (pull > Fs) this.moving = true
      }
      if (this.moving) {
        this.vb += ((pull - Fk) / m) * this.dt
        if (this.vb <= 0) {
          this.vb = 0
          if (pull <= Fs) this.moving = false
        }
        this.board += this.vb * this.dt
      }
      this.acc -= this.dt
    }
  }
}

/** Rubber band hung below the dynamometer: unstretched length (m) and stiffness (N/m). */
export const RUBBER_LENGTH = 0.12
export const RUBBER_K = 25

/** Length of the rubber band with a force F, m. Folded in two it is half as long and four times as stiff. */
export function rubberLength(F: number, folded = false) {
  const l0 = folded ? RUBBER_LENGTH / 2 : RUBBER_LENGTH
  const k = folded ? RUBBER_K * 4 : RUBBER_K
  return l0 + Math.max(0, F) / k
}

/** Stretch of the rubber band, m. */
export const rubberStretch = (F: number, folded = false) => rubberLength(F, folded) - (folded ? RUBBER_LENGTH / 2 : RUBBER_LENGTH)
