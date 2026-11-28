/** Grade 6 pressure: solids (topic 23), Pascal (24), liquids and communicating vessels (25), the atmosphere (26). */
import { G6 } from './common'

export const pressure = (force: number, area: number) => force / area

// ── Pressure and area: a brick 20 × 10 × 5 cm ───────────────────────────

export const FACES = ['flat', 'side', 'end'] as const
export type Face = (typeof FACES)[number]
/** Face areas in m². */
export const FACE_AREA: Record<Face, number> = { flat: 0.02, side: 0.01, end: 0.005 }
/** Weight of one brick, N (the textbook's worked example). */
export const BRICK_WEIGHT = 10

export const SURFACES = ['snow', 'sand', 'board'] as const
export type Surface = (typeof SURFACES)[number]
/** How far the surface gives way per pascal, mm/Pa (illustrative values). */
const GIVE: Record<Surface, number> = { snow: 0.006, sand: 0.002, board: 0 }
export const brickPressure = (face: Face, bricks: number) => pressure(bricks * BRICK_WEIGHT, FACE_AREA[face])
export const sinkDepth = (surface: Surface, p: number) => GIVE[surface] * p

// ── Pascal's law: hydraulic press ───────────────────────────────────────

/** Small-piston push of 5 cm, used to show the price of the gain in force. */
export const STROKE_1 = 5

/** Areas in cm², force in N. The pressure is passed on unchanged. */
export function press(f1: number, s1: number, s2: number) {
  const p = pressure(f1, s1 / 1e4)
  return { p, f2: (p * s2) / 1e4, gain: s2 / s1, h2: (STROKE_1 * s1) / s2 }
}

// ── Pressure in a liquid ────────────────────────────────────────────────

export const LIQUIDS = ['kerosene', 'water', 'honey'] as const
export type Liquid = (typeof LIQUIDS)[number]
/** Densities in kg/m³ (textbook table 1). */
export const DENSITY: Record<Liquid, number> = { kerosene: 800, water: 1000, honey: 1350 }
export const hydrostatic = (density: number, depth: number) => density * G6 * depth

/** How far a jet from a hole `holeHeight` above the table reaches, for a surface at `level` (m, no losses). */
export function jetRange(level: number, holeHeight: number): number {
  const head = level - holeHeight
  return head <= 0 ? 0 : 2 * Math.sqrt(head * holeHeight)
}

// ── Communicating vessels ───────────────────────────────────────────────

export const TUBES = ['narrow', 'wide', 'slanted'] as const
export type Tube = (typeof TUBES)[number]
/** Cross-section of the right tube compared with the left one. */
export const TUBE_AREA: Record<Tube, number> = { narrow: 0.4, wide: 2.5, slanted: 1 }
export const ADDED = ['none', 'kerosene', 'oil'] as const
export type Added = (typeof ADDED)[number]
export const ADDED_DENSITY: Record<Added, number> = { none: 0, kerosene: 800, oil: 900 }

/**
 * Levels (cm above the bottom pipe) in two connected tubes. `water` is the height the water
 * would have in both tubes; `column` is the height of a lighter liquid poured on the right.
 * Pressure at the bottom must match on both sides, and the water keeps its volume.
 */
export function vessels(tube: Tube, water: number, added: Added, column: number) {
  const a = TUBE_AREA[tube]
  const h = added === 'none' ? 0 : column
  const balancing = (h * ADDED_DENSITY[added]) / DENSITY.water
  // left = interface + balancing; left·1 + interface·a = water·(1 + a)
  const boundary = (water * (1 + a) - balancing) / (1 + a)
  const left = boundary + balancing
  return { left, boundary, right: boundary + h, balancing }
}

// ── Atmospheric pressure: Torricelli ────────────────────────────────────

export const P0 = 101325
export const FLUIDS = ['mercury', 'water'] as const
export type BarometerFluid = (typeof FLUIDS)[number]
export const FLUID_DENSITY: Record<BarometerFluid, number> = { mercury: 13600, water: 1000 }
/** The air pressure halves every 5.4 km (textbook). */
export const airPressure = (altitude: number) => P0 * 2 ** (-altitude / 5400)
/** Height of the column the air can hold up, m. */
export const barometerColumn = (p: number, fluid: BarometerFluid) => p / (FLUID_DENSITY[fluid] * G6)
export const toMmHg = (p: number) => p / 133.3
