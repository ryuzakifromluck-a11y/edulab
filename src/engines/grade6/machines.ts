/** Grade 6 equilibrium and simple machines (textbook topics 30, 33–35). */
import { clamp, deg, G6, rad } from './common'

// ── Centre of mass of a flat plate ──────────────────────────────────────

export type Point = [number, number]
export const PLATES = ['rectangle', 'triangle', 'corner'] as const
export type Plate = (typeof PLATES)[number]
export const HOLES = ['a', 'b', 'c'] as const
export type Hole = (typeof HOLES)[number]
export const PLATE_MASS = 100

/** Outlines in cm, anticlockwise. */
export const OUTLINE: Record<Plate, Point[]> = {
  rectangle: [[0, 0], [20, 0], [20, 12], [0, 12]],
  triangle: [[0, 0], [20, 0], [4, 16]],
  corner: [[0, 0], [18, 0], [18, 6], [6, 6], [6, 16], [0, 16]],
}

/** Centroid of a uniform polygon (shoelace formula). */
export function centroid(points: Point[]): Point {
  let area = 0
  let x = 0
  let y = 0
  points.forEach(([x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length]
    const cross = x1 * y2 - x2 * y1
    area += cross
    x += (x1 + x2) * cross
    y += (y1 + y2) * cross
  })
  return [x / (3 * area), y / (3 * area)]
}

/** Hanging holes: just inside three corners of each plate. */
export function holePoint(plate: Plate, hole: Hole): Point {
  const o = OUTLINE[plate]
  const corner = o[hole === 'a' ? 0 : hole === 'b' ? 1 : o.length - 1]
  const c = centroid(o)
  return [corner[0] + (c[0] - corner[0]) * 0.12, corner[1] + (c[1] - corner[1]) * 0.12]
}

/** Centre of mass of the plate with `clay` grams of plasticine stuck at its second corner. */
export function centreOfMass(plate: Plate, clay: number): Point {
  const c = centroid(OUTLINE[plate])
  const p = OUTLINE[plate][1]
  const w = clay / (PLATE_MASS + clay)
  return [c[0] + (p[0] - c[0]) * w, c[1] + (p[1] - c[1]) * w]
}

/** Turn (degrees) that brings the centre of mass straight below the hole. */
export function hangAngle(plate: Plate, hole: Hole, clay: number): number {
  const [hx, hy] = holePoint(plate, hole)
  const [cx, cy] = centreOfMass(plate, clay)
  const a = -90 - deg(Math.atan2(cy - hy, cx - hx))
  return ((((a + 180) % 360) + 360) % 360) - 180
}

// ── Kinds of equilibrium and tipping ────────────────────────────────────

/** A box tips over when the vertical through its centre of mass leaves the base. */
export const tipAngle = (width: number, height: number) => deg(Math.atan(width / height))
export const topples = (width: number, height: number, tilt: number) => tilt > tipAngle(width, height)

export const SUPPORTS = ['bowl', 'dome', 'table'] as const
export type Support = (typeof SUPPORTS)[number]
export const equilibriumKind = (s: Support) => (s === 'bowl' ? 'stable' : s === 'dome' ? 'unstable' : 'neutral')

// ── Pulleys ─────────────────────────────────────────────────────────────

export const TACKLES = ['fixed', 'movable', 'block'] as const
export type Tackle = (typeof TACKLES)[number]
export const TACKLE_GAIN: Record<Tackle, number> = { fixed: 1, movable: 2, block: 4 }

export function pulley(tackle: Tackle, mass: number, lift: number) {
  const gain = TACKLE_GAIN[tackle]
  const weight = mass * G6
  return { gain, weight, effort: weight / gain, rope: lift * gain, work: weight * lift }
}

// ── Inclined plane and efficiency ───────────────────────────────────────

export function ramp(mass: number, height: number, length: number, mu = 0) {
  const sin = clamp(height / length, 0, 1)
  const cos = Math.sqrt(1 - sin * sin)
  const weight = mass * G6
  const effort = weight * (sin + mu * cos)
  const useful = weight * height
  const total = effort * length
  return { weight, effort, useful, total, gain: weight / effort, efficiency: total > 0 ? (useful / total) * 100 : 0, angle: deg(Math.asin(sin)) }
}

export const RAMP_SURFACES = ['smooth', 'wood', 'rough'] as const
export type RampSurface = (typeof RAMP_SURFACES)[number]
export const RAMP_MU: Record<RampSurface, number> = { smooth: 0.05, wood: 0.25, rough: 0.5 }
export const surfaceHeight = (length: number, angle: number) => length * Math.sin(rad(angle))

// ── Golden rule of mechanics ────────────────────────────────────────────

export const MACHINES = ['lever', 'ramp', 'windlass'] as const
export type Machine = (typeof MACHINES)[number]

/** An ideal machine: what is gained in force is lost in distance. */
export function goldenRule(load: number, gain: number, lift: number) {
  const effort = load / gain
  const way = lift * gain
  return { effort, way, useful: load * lift, total: effort * way }
}
