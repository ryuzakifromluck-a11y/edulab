/**
 * Splitting white light into a spectrum with a glass prism
 * (6-sinf, 56-mavzu, laboratoriya ishi: "Shisha prizma yordamida yorug'likning spektrga ajralishini o'rganish").
 *
 * Model
 * -----
 * A narrow beam of white light from a projector passes a slit and falls on a triangular
 * glass prism; the light that comes out falls on a screen. Seen from above, everything is
 * worked out in a plane.
 *
 *  - Glass bends light because light is slower in glass (n = c / v). The refractive index n
 *    is a little bigger for violet light than for red light (Cauchy's formula n = A + B / λ²),
 *    so violet is bent the most and red the least: white light spreads into colours.
 *  - At each face the ray obeys the law of refraction, sin θ_air = n · sin θ_glass.
 *  - Through the prism (apex angle A, angle of incidence θ₁):
 *        θ₂ = asin(sin θ₁ / n),  θ₃ = A − θ₂,  θ₄ = asin(n · sin θ₃),
 *        deviation δ = θ₁ + θ₄ − A.
 *    If n · sin θ₃ > 1 the light cannot leave the second face (total internal reflection).
 *  - On a screen at distance L, perpendicular to the beam, the spectrum is about
 *    L · (δ_violet − δ_red) wide. A prism with a wider base (bigger apex angle) and a glass
 *    whose n changes more with colour give a wider spectrum.
 */

import { clamp, deg, rad } from './common'

export type GlassId = 'crown' | 'flint' | 'denseFlint'

export interface Glass {
  id: GlassId
  /** Cauchy coefficients: n(λ) = a + b / λ², λ in nm. */
  a: number
  b: number
  color: string
}

/** Typical optical glasses: crown (like BK7), flint (like F2), dense flint (like SF11). */
export const GLASSES: Glass[] = [
  { id: 'crown', a: 1.5046, b: 4200, color: '#cfe8f0' },
  { id: 'flint', a: 1.5942, b: 8950, color: '#d9e3f5' },
  { id: 'denseFlint', a: 1.732, b: 18300, color: '#e6dcf2' },
]
export const glassById = (id: string) => GLASSES.find((g) => g.id === id) ?? GLASSES[0]

export type PrismId = 'p30' | 'p45' | 'p60'

export interface Prism {
  id: PrismId
  /** Apex (refracting) angle, degrees. */
  apex: number
}

/** Three prisms with the same 5 cm sides: the bigger the apex angle, the wider the base. */
export const PRISMS: Prism[] = [
  { id: 'p30', apex: 30 },
  { id: 'p45', apex: 45 },
  { id: 'p60', apex: 60 },
]
export const prismById = (id: string) => PRISMS.find((p) => p.id === id) ?? PRISMS[2]

/** Side length of the prisms, m. */
export const PRISM_SIDE = 0.05
/** Width of the base for a given apex angle, m. */
export const baseWidth = (apex: number) => 2 * PRISM_SIDE * Math.sin(rad(apex) / 2)

/** Speed of light in vacuum (and, near enough, in air), km/s. */
export const C_KM_S = 300000

/** The seven colours of the spectrum, as the textbook lists them, with a typical wavelength (nm). */
export type ColorId = 'red' | 'orange' | 'yellow' | 'green' | 'lightBlue' | 'blue' | 'violet'
export const COLORS: { id: ColorId; lambda: number; from: number; to: number; rgb: string }[] = [
  { id: 'red', lambda: 680, from: 625, to: 700, rgb: '#e8202a' },
  { id: 'orange', lambda: 605, from: 590, to: 625, rgb: '#f57c1f' },
  { id: 'yellow', lambda: 578, from: 565, to: 590, rgb: '#f7d21e' },
  { id: 'green', lambda: 530, from: 500, to: 565, rgb: '#3cba3c' },
  { id: 'lightBlue', lambda: 492, from: 485, to: 500, rgb: '#33c5e8' },
  { id: 'blue', lambda: 465, from: 450, to: 485, rgb: '#2f5fe0' },
  { id: 'violet', lambda: 420, from: 400, to: 450, rgb: '#7a3fd0' },
]
export const RED_EDGE = 700
export const VIOLET_EDGE = 400

/** Refractive index of a glass for light of wavelength λ (nm). */
export const refractiveIndex = (g: Pick<Glass, 'a' | 'b'>, lambda: number) => g.a + g.b / (lambda * lambda)

/** Speed of light in the glass, km/s: v = c / n. */
export const speedInGlass = (g: Pick<Glass, 'a' | 'b'>, lambda: number) => C_KM_S / refractiveIndex(g, lambda)

export interface PrismPath {
  /** Refraction angle inside the glass at the first face, degrees. */
  theta2: number
  /** Angle of incidence on the second face (inside), degrees. */
  theta3: number
  /** Angle of the ray leaving the second face, degrees. */
  theta4: number
  /** Total turn of the ray, degrees. */
  deviation: number
}

/** Path through the prism for one colour, or null if the light cannot leave the second face. */
export function throughPrism(n: number, apex: number, incidence: number): PrismPath | null {
  const theta2 = deg(Math.asin(clamp(Math.sin(rad(incidence)) / n, -1, 1)))
  const theta3 = apex - theta2
  const s = n * Math.sin(rad(theta3))
  if (Math.abs(s) > 1) return null
  const theta4 = deg(Math.asin(s))
  return { theta2, theta3, theta4, deviation: incidence + theta4 - apex }
}

/** Angle of incidence that gives the smallest deviation (the ray goes through symmetrically), degrees. */
export const minDeviationIncidence = (n: number, apex: number) => deg(Math.asin(clamp(n * Math.sin(rad(apex) / 2), -1, 1)))

export interface Spectrum {
  /** Deviation of each of the seven colours, degrees (null: does not come out). */
  colors: { id: ColorId; lambda: number; rgb: string; n: number; deviation: number | null }[]
  deviationRed: number | null
  deviationViolet: number | null
  /** δ_violet − δ_red, degrees. */
  spread: number | null
  /** Width of the spectrum on the screen, cm. */
  width: number | null
  /** Some or all of the light is reflected back inside the prism. */
  blocked: boolean
}

/**
 * The spectrum from one prism. `screen` is the distance from the prism to the screen (m).
 * `only` sends just one colour into the prism (a colour filter in front of the slit).
 */
export function spectrum(glass: Pick<Glass, 'a' | 'b'>, apex: number, incidence: number, screen: number, only?: ColorId): Spectrum {
  const list = only ? COLORS.filter((c) => c.id === only) : COLORS
  const colors = list.map((c) => {
    const n = refractiveIndex(glass, c.lambda)
    const p = throughPrism(n, apex, incidence)
    return { id: c.id, lambda: c.lambda, rgb: c.rgb, n, deviation: p ? p.deviation : null }
  })
  const red = throughPrism(refractiveIndex(glass, RED_EDGE), apex, incidence)
  const violet = throughPrism(refractiveIndex(glass, VIOLET_EDGE), apex, incidence)
  const blocked = !red || !violet || colors.some((c) => c.deviation === null)
  let spread: number | null = null
  let width: number | null = null
  if (only) {
    spread = 0
    width = 0
  } else if (red && violet) {
    spread = violet.deviation - red.deviation
    width = 2 * screen * Math.tan(rad(spread) / 2) * 100
  }
  return { colors, deviationRed: red?.deviation ?? null, deviationViolet: violet?.deviation ?? null, spread, width, blocked }
}

/* ------------------------------------------------------------------ drawing the paths */

export type V2 = [number, number]
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]]
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]]
const mul = (a: V2, k: number): V2 => [a[0] * k, a[1] * k]
const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1]
const dir = (angleDeg: number): V2 => [Math.cos(rad(angleDeg)), Math.sin(rad(angleDeg))]

/**
 * Snell's law in vector form. `d` is the unit direction of the ray, `nrm` the unit normal of
 * the surface pointing back towards the incoming ray, `eta` = n_before / n_after.
 */
export function refract(d: V2, nrm: V2, eta: number): V2 | null {
  const cosi = -dot(nrm, d)
  const k = 1 - eta * eta * (1 - cosi * cosi)
  if (k < 0) return null
  return add(mul(d, eta), mul(nrm, eta * cosi - Math.sqrt(k)))
}

export interface PrismGeometry {
  /** Corners of the prism: apex, then the two ends of the base. */
  corners: [V2, V2, V2]
  /** Where the white beam enters the first face. */
  entry: V2
  /** For each colour: where it leaves the prism and its direction (unit vector), or null. */
  rays: ({ id: ColorId; rgb: string; exit: V2; dir: V2 } | null)[]
}

/**
 * The prism drawn in a plane (units of `side`), centred at the origin, turned so that the beam,
 * which comes along +x, meets the first face at the angle `incidence`. The apex points to +y,
 * so the light is bent towards −y (towards the base).
 */
export function prismGeometry(glass: Pick<Glass, 'a' | 'b'>, apex: number, incidence: number, side: number, only?: ColorId): PrismGeometry {
  // Outward normals of the two faces.
  const n1 = dir(180 - incidence)
  const n2 = dir(apex - incidence)
  // Directions along the faces, from the apex down to the base.
  const u1: V2 = [-n1[1], n1[0]]
  const u2: V2 = [n2[1], -n2[0]]
  const apexPt = mul(add(mul(u1, side), mul(u2, side)), -1 / 3)
  const b1 = add(apexPt, mul(u1, side))
  const b2 = add(apexPt, mul(u2, side))
  const entry = add(apexPt, mul(u1, side / 2))
  const list = only ? COLORS.filter((c) => c.id === only) : COLORS
  const rays = list.map((c) => {
    const n = refractiveIndex(glass, c.lambda)
    const inside = refract([1, 0], n1, 1 / n)
    if (!inside) return null
    const denom = dot(inside, n2)
    if (denom <= 1e-9) return null
    const tau = dot(sub(apexPt, entry), n2) / denom
    const exit = add(entry, mul(inside, tau))
    // The exit point must be on the second face, between the apex and the base.
    const along = dot(sub(exit, apexPt), u2)
    if (along < 0 || along > side) return null
    const out = refract(inside, mul(n2, -1), n)
    if (!out) return null
    return { id: c.id, rgb: c.rgb, exit, dir: out }
  })
  return { corners: [apexPt, b1, b2], entry, rays }
}

/** Angle of a direction, degrees. */
export const angleOf = (v: V2) => deg(Math.atan2(v[1], v[0]))
