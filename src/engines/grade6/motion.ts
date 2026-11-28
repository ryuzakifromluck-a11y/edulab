/** Grade 6 mechanical motion: trajectories (topic 18), speed (19), uniform and non-uniform motion (20). */

// ── Trajectory: a point on a rolling wheel ──────────────────────────────

export const WHEEL_POINTS = ['axle', 'spoke', 'rim'] as const
export type WheelPoint = (typeof WHEEL_POINTS)[number]
export const FRAMES = ['road', 'bicycle'] as const
export type Frame = (typeof FRAMES)[number]
export type PathShape = 'line' | 'wave' | 'cycloid' | 'circle' | 'rest'

/** Distance of the marked point from the axle, as a fraction of the wheel radius. */
const OFFSET: Record<WheelPoint, number> = { axle: 0, spoke: 0.5, rim: 1 }

/**
 * Position of the marked point after the wheel has turned through `angle` radians (rolling
 * without slipping). In the road frame the axle moves forward by R·angle; seen from the
 * bicycle the axle stays still.
 */
export function wheelPoint(R: number, point: WheelPoint, frame: Frame, angle: number): [number, number] {
  const r = OFFSET[point] * R
  const forward = frame === 'road' ? R * angle : 0
  return [forward - r * Math.sin(angle), R - r * Math.cos(angle)]
}

export function pathShape(point: WheelPoint, frame: Frame): PathShape {
  if (frame === 'bicycle') return point === 'axle' ? 'rest' : 'circle'
  return point === 'axle' ? 'line' : point === 'rim' ? 'cycloid' : 'wave'
}

/** Length of the trajectory after turning through `angle` (sum of many short chords). */
export function pathLength(R: number, point: WheelPoint, frame: Frame, angle: number): number {
  const steps = Math.max(1, Math.ceil(angle / 0.02))
  let length = 0
  let [x, y] = wheelPoint(R, point, frame, 0)
  for (let i = 1; i <= steps; i++) {
    const [x2, y2] = wheelPoint(R, point, frame, (angle * i) / steps)
    length += Math.hypot(x2 - x, y2 - y)
    x = x2
    y = y2
  }
  return length
}

// ── Speed ───────────────────────────────────────────────────────────────

export const travelTime = (s: number, v: number) => s / v
export const toKmh = (v: number) => v * 3.6

// ── Uniform and non-uniform motion ──────────────────────────────────────

export const PROFILES = ['uniform', 'speeding', 'stops'] as const
export type Profile = (typeof PROFILES)[number]
export const INTERVALS = 5

/** Fraction of the whole way covered after the fraction `u` of the whole time. */
export function covered(profile: Profile, u: number): number {
  const x = Math.min(1, Math.max(0, u))
  if (profile === 'uniform') return x
  if (profile === 'speeding') return x * x
  // Drive, wait at a crossing for a fifth of the time, drive on.
  if (x <= 0.4) return 1.5 * x
  if (x <= 0.6) return 0.6
  return 0.6 + (x - 0.6)
}

/** Speed as a multiple of the average speed. */
export function speedFactor(profile: Profile, u: number): number {
  if (profile === 'uniform') return 1
  if (profile === 'speeding') return 2 * u
  return u < 0.4 ? 1.5 : u < 0.6 ? 0 : 1
}

export const peakSpeedFactor = (profile: Profile) => (profile === 'uniform' ? 1 : profile === 'speeding' ? 2 : 1.5)

/** Distances covered in each of the equal time intervals. */
export function intervalDistances(profile: Profile, distance: number): number[] {
  return Array.from({ length: INTERVALS }, (_, i) => distance * (covered(profile, (i + 1) / INTERVALS) - covered(profile, i / INTERVALS)))
}
