/** Grade 6 light phenomena (textbook topics 47–50 and 52–54). */
import { clamp, deg, rad } from './common'

// ── Sources of light ────────────────────────────────────────────────────

export const SOURCES = ['sun', 'filament', 'led', 'firefly', 'moon'] as const
export type Source = (typeof SOURCES)[number]
export const sourceKind = (s: Source) => (s === 'moon' ? 'reflector' : s === 'sun' || s === 'firefly' ? 'natural' : 'artificial')

/** Temperature (K) of a lamp filament at `percent` of its voltage. */
export const filamentTemperature = (percent: number) => 2700 * (percent / 100) ** 0.38
/** Power drawn by a 60 W filament lamp at `percent` of its voltage. */
export const filamentPower = (percent: number) => 60 * (percent / 100) ** 1.55

// ── Straight-line propagation: the pinhole camera ───────────────────────

/** Height of the upside-down picture: similar triangles. */
export const pinholeImage = (objectHeight: number, distance: number, boxLength: number) => (objectHeight * boxLength) / distance

// ── Shadows ─────────────────────────────────────────────────────────────

/**
 * Shadow of a ball of width `size` on a screen `screen` cm from the lamps, the ball `object`
 * cm from them. With two lamps `gap` cm apart there is a dark umbra and a half-dark penumbra.
 */
export function shadow(size: number, object: number, screen: number, lamps: 1 | 2, gap: number) {
  const width = (size * screen) / object
  const spread = lamps === 2 ? (gap * (screen - object)) / object : 0
  return { width, umbra: Math.max(0, width - spread), outer: width + spread, penumbra: Math.min(width, spread) * 2 }
}

// ── Eclipses ────────────────────────────────────────────────────────────

/** Area common to two circles of radii `a` and `b` whose centres are `d` apart. */
export function overlap(a: number, b: number, d: number) {
  if (d >= a + b) return 0
  if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2
  const x = Math.acos((d * d + a * a - b * b) / (2 * d * a))
  const y = Math.acos((d * d + b * b - a * a) / (2 * d * b))
  return a * a * (x - Math.sin(2 * x) / 2) + b * b * (y - Math.sin(2 * y) / 2)
}

/** Percentage of the Sun's disc (radius 1) hidden by a Moon of radius `moon`, offset in Sun radii. */
export const solarCover = (offset: number, moon: number) => (overlap(1, moon, Math.abs(offset)) / Math.PI) * 100
/** The Earth's shadow at the Moon is about 2.7 Moon radii; percentage of the Moon inside it. */
export const SHADOW_RADIUS = 2.7
export const lunarCover = (offset: number) => (overlap(1, SHADOW_RADIUS, Math.abs(offset)) / Math.PI) * 100
export type EclipseKind = 'total' | 'annular' | 'partial' | 'none'
export function eclipseKind(cover: number, moon: number, offset: number): EclipseKind {
  if (cover <= 0) return 'none'
  if (cover > 99.9) return 'total'
  return moon < 1 && Math.abs(offset) <= 1 - moon ? 'annular' : 'partial'
}

// ── Reflection and refraction ───────────────────────────────────────────

export const MEDIA = ['water', 'glass', 'diamond'] as const
export type Medium = (typeof MEDIA)[number]
export const INDEX: Record<Medium, number> = { water: 1.33, glass: 1.5, diamond: 2.42 }
export const lightSpeed = (m: Medium) => 300000 / INDEX[m]

/** Angle of the refracted ray, or null when all the light is reflected back. */
export function refract(incidence: number, medium: Medium, into: boolean): number | null {
  const ratio = into ? 1 / INDEX[medium] : INDEX[medium]
  const s = Math.sin(rad(incidence)) * ratio
  return s > 1 ? null : deg(Math.asin(s))
}

// ── Mirrors and lenses ──────────────────────────────────────────────────

export type ImageKind = 'realSmaller' | 'realEqual' | 'realLarger' | 'virtualLarger' | 'virtualSmaller' | 'none'

/**
 * 1/d + 1/f = 1/F. `focal` is positive for a concave mirror or converging lens, negative for a
 * convex mirror or diverging lens. A negative image distance means a virtual image.
 */
export function image(distance: number, focal: number) {
  if (Math.abs(distance - focal) < 1e-9) return { f: Infinity, m: Infinity, kind: 'none' as ImageKind }
  const f = (focal * distance) / (distance - focal)
  const m = -f / distance
  const size = Math.abs(m)
  const kind: ImageKind = f > 0 ? (Math.abs(size - 1) < 0.01 ? 'realEqual' : size > 1 ? 'realLarger' : 'realSmaller') : size > 1 ? 'virtualLarger' : 'virtualSmaller'
  return { f, m, kind }
}

/** Optical power in dioptres from a focal length in cm. */
export const dioptres = (focalCm: number) => 100 / focalCm

// ── Rainbow ─────────────────────────────────────────────────────────────

/** Angle between a bow's colour and the point opposite the Sun. */
export const BOW = { red: 42.4, violet: 40.6 }
/** Height of the top of each colour above the horizon for a Sun at `altitude`. */
export const bowTop = (colour: keyof typeof BOW, altitude: number) => clamp(BOW[colour] - altitude, 0, 90)
