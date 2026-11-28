/**
 * Reflection of light in a plane mirror
 * (6-sinf: "Yorug‘likning yassi ko‘zgudan qaytishini o‘rganish").
 *
 * Seen from above, on an optical disc. The mirror passes through the centre
 * of the disc; its normal (perpendicular) makes the angle `mirrorDeg` with
 * the disc's 0° line. A ray from the light box hits the centre.
 *
 *  - Law of reflection: the angle of reflection equals the angle of
 *    incidence, β = α, both measured from the normal, and the two rays and
 *    the normal lie in one plane.
 *  - The reflected direction is r = d − 2 (d · n) n.
 *  - The image in a plane mirror is as far behind the mirror as the object
 *    is in front of it, is the same size, and is virtual (light does not
 *    really come from it).
 */

import { deg, rad } from './common'

export type Vec2 = [number, number]

const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1]
const len = (a: Vec2) => Math.hypot(a[0], a[1])
const norm = (a: Vec2): Vec2 => {
  const l = len(a) || 1
  return [a[0] / l, a[1] / l]
}

/** Unit vector at an angle (degrees, counter-clockwise from +x). */
export const unit = (angleDeg: number): Vec2 => [Math.cos(rad(angleDeg)), Math.sin(rad(angleDeg))]

/** r = d − 2 (d · n) n for a unit normal n. */
export function reflect(d: Vec2, n: Vec2): Vec2 {
  const nn = norm(n)
  const k = 2 * dot(d, nn)
  return [d[0] - k * nn[0], d[1] - k * nn[1]]
}

/** Angle between two directions, degrees (0…180). */
export function angleBetween(a: Vec2, b: Vec2): number {
  const c = dot(a, b) / ((len(a) || 1) * (len(b) || 1))
  return deg(Math.acos(Math.min(1, Math.max(-1, c))))
}

export interface MirrorSetup {
  /** Angle of incidence chosen on the light box, degrees from the normal (0–85). */
  incidence: number
  /** Turn of the mirror from its starting position, degrees (−20…20). */
  mirrorTurn: number
}

/**
 * Rays in the disc's frame. The normal starts along +y (pointing at the
 * light box side). The light box stays fixed: the incoming ray comes in at
 * `incidence` to the original normal. Turning the mirror turns the normal.
 */
export function traceRay(s: MirrorSetup) {
  const normal = unit(90 + s.mirrorTurn)
  // Direction from the centre back towards the light box.
  const toSource = unit(90 + s.incidence)
  const incoming: Vec2 = [-toSource[0], -toSource[1]]
  const reflected = reflect(incoming, normal)
  const facesMirror = dot(toSource, normal) > 1e-9
  const alpha = angleBetween(toSource, normal)
  const beta = angleBetween(reflected, normal)
  return {
    normal,
    toSource,
    incoming,
    reflected,
    /** Light reaches the shiny side of the mirror. */
    hits: facesMirror,
    /** Angle of incidence α, degrees. */
    alpha,
    /** Angle of reflection β, degrees. */
    beta,
    /** Angle between the incident ray and the reflected ray, degrees: α + β = 2α. */
    between: angleBetween(toSource, reflected),
  }
}

/** Direction of the reflected ray, degrees from the disc's 0° line. */
export const reflectedAngle = (s: MirrorSetup) => {
  const r = traceRay(s).reflected
  return deg(Math.atan2(r[1], r[0]))
}

/** Position of the image of a point P in a mirror through the origin with normal n. */
export function imagePoint(p: Vec2, n: Vec2): Vec2 {
  const nn = norm(n)
  const k = 2 * dot(p, nn)
  return [p[0] - k * nn[0], p[1] - k * nn[1]]
}

/** Distance of a point from the mirror line through the origin with normal n. */
export const distanceToMirror = (p: Vec2, n: Vec2) => Math.abs(dot(p, norm(n)))
