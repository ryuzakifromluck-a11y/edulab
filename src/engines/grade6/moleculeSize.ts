/**
 * Measuring the size of a molecule with an oil drop (6-sinf, 9-mavzu: "Molekulalar va ularning o'lchamlari").
 *
 * The textbook's experiment: a drop of oil put on water spreads over the surface until only one
 * layer of molecules is left. Measure the diameter D of the round patch, find its area S, and
 * the thickness of the layer, which is about the size of one molecule, is
 *
 *     d = V / S,   S = π · D² / 4,
 *
 * where V is the volume of oil in the drop. The volume of one drop comes from counting how many
 * drops of the dropper make 1 cm³: V_drop = 1 cm³ / N.
 *
 * A whole drop of pure oil would spread over several square metres, much more than a school
 * tray, so in the classroom the oil is first dissolved in alcohol (for example 1 part oil in
 * 500). The alcohol dissolves in the water and evaporates; only the oil stays on the surface.
 * Lycopodium powder (or chalk dust) on the water makes the edge of the patch easy to see.
 * The oil is oleic acid; its molecules stand up on the water in a layer about 1.1 nm thick.
 */

/** Thickness of a single layer of oleic acid molecules on water, m. */
export const MONOLAYER = 1.1e-9
/** The tray is 40 cm across. */
export const TRAY = 0.4
/** The ruler is read to half a centimetre at the edge of the patch, m. */
export const RULER_STEP = 0.005

export interface DropSetup {
  /** Drops from the dropper that make 1 cm³. */
  dropsPerCm3: number
  /** 1 part oil in this many parts of solution. */
  dilution: number
  /** Drops put on the water. */
  drops: number
}

/** Volume of one drop, m³. */
export const dropVolume = (dropsPerCm3: number) => 1e-6 / dropsPerCm3

/** Volume of oil put on the water, m³. */
export const oilVolume = (s: DropSetup) => (dropVolume(s.dropsPerCm3) * s.drops) / s.dilution

/** Area of the finished patch, m²: the oil spreads until it is one molecule thick. */
export const patchArea = (s: DropSetup) => oilVolume(s) / MONOLAYER

/** Diameter of the round patch, m. */
export const patchDiameter = (s: DropSetup) => Math.sqrt((4 * patchArea(s)) / Math.PI)

/** The patch would be wider than the tray. */
export const tooBig = (s: DropSetup) => patchDiameter(s) > TRAY

/**
 * Diameter of the patch while it spreads, m. It spreads fast at first and slows down
 * (D grows like 1 − e^(−t/τ), τ = 0.8 s).
 */
export const spreadingDiameter = (s: DropSetup, t: number) => Math.min(TRAY, patchDiameter(s)) * (1 - Math.exp(-Math.max(0, t) / 0.8))

/** What the student reads on the ruler, m. */
export const readDiameter = (D: number) => Math.round(D / RULER_STEP) * RULER_STEP

/** d = V / S from a measured diameter, m. */
export function moleculeSize(oil: number, measuredD: number): number | null {
  if (measuredD <= 0) return null
  return oil / ((Math.PI * measuredD * measuredD) / 4)
}
