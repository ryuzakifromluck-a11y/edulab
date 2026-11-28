/**
 * Equal-arm balance with a set of weights (6-sinf: "Tarozida jism massasini o‘lchash").
 *
 * Model
 * -----
 * The beam turns about a knife edge. The pans hang from the ends of the beam,
 * a distance L from the middle, at the height of the knife edge, so a load
 * on a pan always pulls with the lever arm L·cos θ. The beam's own mass M has
 * its centre a small distance d *below* the knife edge, which brings it back
 * to level. The turning effect (torque) about the knife edge is
 *
 *     τ = g · [ (m_left − m_right) · L · cos θ − M · d · sin θ ]
 *
 * so the beam comes to rest where tan θ = (m_left − m_right) · L / (M · d).
 * Equal masses → level beam. The motion is integrated with damping (the
 * real balance has friction and air drag) and stops at ±MAX_TILT.
 */

import { clamp, deg, G6, stepDamped } from './common'

/** Half-length of the beam, m. */
export const ARM = 0.15
/** Beam mass (kg) and depth of its centre of mass below the knife edge (m). */
export const BEAM_MASS = 0.2
export const BEAM_DEPTH = 0.043
/** The beam rests on stops at this tilt, degrees. */
export const MAX_TILT = 12
/** Largest load a pan may carry, g. */
export const CAPACITY = 250

/** Standard school weight set, grams (Tarozi toshlari to‘plami). */
export const WEIGHT_SET: number[] = [100, 50, 20, 20, 10, 5, 2, 2, 1, 0.5, 0.2, 0.2, 0.1]

export interface WeighObject {
  id: 'eraser' | 'pencil' | 'coin' | 'battery' | 'stone' | 'apple' | 'cube'
  /** True mass, g. */
  mass: number
  color: string
}

export const OBJECTS: WeighObject[] = [
  { id: 'eraser', mass: 18.4, color: '#f08aa6' },
  { id: 'pencil', mass: 6.2, color: '#f2c14e' },
  { id: 'coin', mass: 7.9, color: '#c9a24a' },
  { id: 'battery', mass: 23.0, color: '#3d4458' },
  { id: 'stone', mass: 63.7, color: '#7d7a73' },
  { id: 'apple', mass: 148.6, color: '#d6413a' },
  { id: 'cube', mass: 21.6, color: '#c8ccd4' },
]

export const objectById = (id: WeighObject['id']) => OBJECTS.find((o) => o.id === id) ?? OBJECTS[0]

/** Sum of the weights at the given indices of WEIGHT_SET, g (rounded to 0.1 g). */
export function sumWeights(indices: number[]): number {
  return Math.round(indices.reduce((s, i) => s + (WEIGHT_SET[i] ?? 0), 0) * 10) / 10
}

/** Angle (degrees) the beam settles at; positive = left pan down. */
export function restTilt(leftGrams: number, rightGrams: number): number {
  const dm = (leftGrams - rightGrams) / 1000
  return clamp(deg(Math.atan((dm * ARM) / (BEAM_MASS * BEAM_DEPTH))), -MAX_TILT, MAX_TILT)
}

/** Balanced when the pointer stays within a quarter of a degree of the middle. */
export const BALANCED_TILT = 0.25

/** Which way the beam leans, for messages to the student. */
export function leaning(leftGrams: number, rightGrams: number): 'left' | 'right' | 'balanced' {
  const t = restTilt(leftGrams, rightGrams)
  if (Math.abs(t) < BALANCED_TILT) return 'balanced'
  return t > 0 ? 'left' : 'right'
}

/** Pointer scale: one division per degree of tilt. */
export const pointerDivisions = (tiltDeg: number) => Math.round(tiltDeg * 2) / 2 || 0 // `|| 0` turns −0 into 0

/** Moment of inertia of beam plus pan loads about the knife edge, kg·m². */
const inertia = (left: number, right: number) => (BEAM_MASS * (2 * ARM) ** 2) / 12 + ((left + right) / 1000 + 0.06) * ARM * ARM

/**
 * The swinging beam. `advance` integrates the motion; `theta` is in radians.
 */
export class BalanceBeam {
  theta = 0
  omega = 0
  left = 0
  right = 0
  private acc = 0
  readonly dt = 1 / 480

  setLoads(leftGrams: number, rightGrams: number) {
    this.left = leftGrams
    this.right = rightGrams
  }

  reset() {
    this.theta = 0
    this.omega = 0
  }

  advance(elapsed: number) {
    this.acc += Math.min(elapsed, 0.1)
    const max = (MAX_TILT * Math.PI) / 180
    while (this.acc >= this.dt) {
      const I = inertia(this.left, this.right)
      const dm = (this.left - this.right) / 1000
      ;[this.theta, this.omega] = stepDamped(this.theta, this.omega, this.dt, (th, w) => {
        const tau = G6 * (dm * ARM * Math.cos(th) - BEAM_MASS * BEAM_DEPTH * Math.sin(th))
        return tau / I - 2.2 * w
      })
      if (this.theta > max) {
        this.theta = max
        this.omega = Math.min(0, this.omega) * -0.2
      } else if (this.theta < -max) {
        this.theta = -max
        this.omega = Math.max(0, this.omega) * -0.2
      }
      this.acc -= this.dt
    }
  }

  get tiltDeg() {
    return deg(this.theta)
  }
}
