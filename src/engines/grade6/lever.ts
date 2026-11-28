/**
 * Lever equilibrium (6-sinf: "Richagning muvozanat shartini o‘rganish").
 *
 * A school lever: a bar with eight holes on each side of the axis, 5 cm
 * apart. 1 N weights hang from one hole on each side.
 *
 *     Moment of force:      M = F · l
 *     Equilibrium rule:     F₁ · l₁ = F₂ · l₂   (M₁ = M₂)
 *
 * The bar is balanced by its nuts and turns on an axis a little above its
 * centre of mass (distance d), so with equal moments it stays level and with
 * unequal moments it turns until it rests on a stop:
 *
 *     I·θ″ = (F₁·l₁ − F₂·l₂)·cos θ − M_bar·g·d·sin θ − c·θ′
 *
 * (θ > 0: the left side goes down.)
 */

import { clamp, deg, G6, stepDamped } from './common'

export const HOLES = 8
export const HOLE_SPACING = 0.05 // m
export const MAX_LOADS = 6
/** Each load weighs 1 N. */
export const LOAD_FORCE = 1
export const BAR_MASS = 0.15 // kg
export const BAR_LENGTH = 0.9 // m
export const AXIS_HEIGHT = 0.02 // m above the bar's centre of mass
export const MAX_TILT = 15 // degrees, the stops

export interface LeverSide {
  /** Number of 1 N loads. */
  loads: number
  /** Hole number, 1 (next to the axis) … 8. */
  hole: number
}

/** Arm length l in metres. */
export const armLength = (hole: number) => clamp(Math.round(hole), 1, HOLES) * HOLE_SPACING
/** Force F in newtons. */
export const sideForce = (s: LeverSide) => clamp(Math.round(s.loads), 0, MAX_LOADS) * LOAD_FORCE
/** Moment of force M = F · l, N·m. */
export const moment = (s: LeverSide) => sideForce(s) * armLength(s.hole)

/** Equal moments (within rounding). */
export const isBalanced = (left: LeverSide, right: LeverSide) => Math.abs(moment(left) - moment(right)) < 1e-9

/** Angle (degrees) the bar settles at; positive = left side down. */
export function restTilt(left: LeverSide, right: LeverSide): number {
  const dM = moment(left) - moment(right)
  return clamp(deg(Math.atan(dM / (BAR_MASS * G6 * AXIS_HEIGHT))), -MAX_TILT, MAX_TILT)
}

/** The hole on the right that balances the left side with `rightLoads` loads, or null if none does. */
export function balancingHole(left: LeverSide, rightLoads: number): number | null {
  if (rightLoads <= 0) return moment(left) === 0 ? 1 : null
  const l = moment(left) / (rightLoads * LOAD_FORCE)
  const hole = l / HOLE_SPACING
  return Number.isInteger(Math.round(hole * 1e6) / 1e6) && hole >= 1 && hole <= HOLES ? Math.round(hole) : null
}

export class LeverMotion {
  theta = 0
  omega = 0
  private acc = 0
  readonly dt = 1 / 480
  left: LeverSide = { loads: 0, hole: 1 }
  right: LeverSide = { loads: 0, hole: 1 }

  set(left: LeverSide, right: LeverSide) {
    this.left = left
    this.right = right
  }

  reset() {
    this.theta = 0
    this.omega = 0
  }

  advance(elapsed: number) {
    this.acc += Math.min(elapsed, 0.1)
    const max = (MAX_TILT * Math.PI) / 180
    const loadMass = (sideForce(this.left) + sideForce(this.right)) / G6
    const I = (BAR_MASS * BAR_LENGTH ** 2) / 12 + loadMass * 0.04
    const dM = moment(this.left) - moment(this.right)
    // Friction in the axis: damping ratio 0.6, so the bar swings once and settles.
    const c = 2 * 0.6 * Math.sqrt((BAR_MASS * G6 * AXIS_HEIGHT) / I)
    while (this.acc >= this.dt) {
      ;[this.theta, this.omega] = stepDamped(this.theta, this.omega, this.dt, (th, w) => {
        const tau = dM * Math.cos(th) - BAR_MASS * G6 * AXIS_HEIGHT * Math.sin(th)
        return tau / I - c * w
      })
      if (this.theta > max) {
        this.theta = max
        this.omega = 0
      } else if (this.theta < -max) {
        this.theta = -max
        this.omega = 0
      }
      this.acc -= this.dt
    }
  }

  get tiltDeg() {
    return deg(this.theta)
  }
}
