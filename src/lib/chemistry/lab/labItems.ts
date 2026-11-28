import type { ChemistryItem } from '../../../data/chemistryItems'
import { SUBSTANCES } from '../substanceCatalog'
import { reagentFor } from './species'

/**
 * How each catalog item behaves on the Virtual Laboratory bench: which library section it is
 * listed under, what it does when used on another object, how big it is drawn and, for vessels,
 * the shape its liquid fills.
 */

export const LAB_CATEGORIES = ['all', 'glassware', 'equipment', 'measuring', 'solutions', 'metals', 'solids', 'gases', 'effects'] as const
export type LabCategory = (typeof LAB_CATEGORIES)[number]

const MEASURING = new Set(['measuring-cylinder-10', 'measuring-cylinder-50', 'measuring-cylinder-100', 'burette', 'thermometer', 'stopwatch', 'balance', 'ph-meter'])
const GLASSWARE_TOOLS = new Set(['funnel'])

export function labCategory(item: ChemistryItem): Exclude<LabCategory, 'all'> {
  if (MEASURING.has(item.id)) return 'measuring'
  switch (item.category) {
    case 'container':
      return 'glassware'
    case 'solution':
      return 'solutions'
    case 'substance':
      return SUBSTANCES[item.id.slice('substance-'.length)]?.category === 'metal' ? 'metals' : 'solids'
    case 'reaction':
      return 'effects'
    case 'gas':
      return item.formula ? 'gases' : item.id === 'gas-jar' ? 'glassware' : 'equipment'
    default:
      return GLASSWARE_TOOLS.has(item.id) ? 'glassware' : 'equipment'
  }
}

export type LabRole = 'vessel' | 'heater' | 'dropper' | 'reagent' | 'matches' | 'thermometer' | 'ph-meter' | 'balance' | 'stopwatch' | 'support' | 'effect' | 'prop'

// ---------------------------------------------------------------------------------------------
// Vessel interiors, as polygons in the item's drawing (0–1 of width and height).

type Pt = [number, number]

export interface VesselShape {
  /** Interior outline the liquid is clipped to. */
  outline: (aspect: number) => Pt[]
  /** Liquid surface height (0–1, top to bottom) when empty and when full. */
  bottom: number
  top: number
  /** The drawing is opaque (porcelain), so the contents are drawn in front of it. */
  front?: boolean
  /** Mouth of the vessel, where pouring and "above" effects happen (0–1). */
  mouth: number
}

const poly = (pts: Pt[]) => () => pts
const sym = (half: Pt[]): Pt[] => [...half, ...half.map(([x, y]) => [1 - x, y] as Pt).reverse()]

/** A tube with a round bottom: straight sides then a semicircle (aspect = w / h). */
const tube = (left: number, top: number, bottom: number) => (aspect: number) => {
  const r = 0.5 - left
  const pts: Pt[] = [[left, top]]
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI
    pts.push([0.5 + Math.cos(a) * r, bottom + Math.sin(a) * r * aspect])
  }
  pts.push([1 - left, top])
  return pts
}

/**
 * A round flask drawn in the left `xScale` of its picture: a neck, then a circle of radius
 * r·(xScale·w) resting on the bottom (aspect = w / h). Walks from the neck round the bottom.
 */
const flask = (neck: number, r: number, xScale = 1) => (aspect: number) => {
  const ry = r * xScale * aspect
  const cy = 1 - ry - 0.03
  const pts: Pt[] = [[(0.5 - neck) * xScale, 0.04]]
  const a0 = Math.asin(neck / r)
  for (let i = 0; i <= 20; i++) {
    const a = -Math.PI / 2 - a0 - (i / 20) * (2 * Math.PI - 2 * a0)
    pts.push([(0.5 + Math.cos(a) * r) * xScale, cy + Math.sin(a) * ry])
  }
  pts.push([(0.5 + neck) * xScale, 0.04])
  return pts
}

const BOTTLE: VesselShape = { outline: poly([[0.13, 0.43], [0.87, 0.43], [0.87, 0.94], [0.13, 0.94]]), bottom: 0.94, top: 0.45, mouth: 0.2 }

export const VESSEL_SHAPES: Record<string, VesselShape> = {
  beaker: { outline: poly([[0.21, 0.08], [0.79, 0.08], [0.79, 0.92], [0.74, 0.96], [0.26, 0.96], [0.21, 0.92]]), bottom: 0.96, top: 0.2, mouth: 0.06 },
  'conical-flask-100': { outline: poly(sym([[0.41, 0.04], [0.41, 0.3], [0.09, 0.92], [0.15, 0.96]])), bottom: 0.96, top: 0.35, mouth: 0.03 },
  'conical-flask-250': { outline: poly(sym([[0.42, 0.04], [0.42, 0.3], [0.09, 0.92], [0.15, 0.96]])), bottom: 0.96, top: 0.35, mouth: 0.03 },
  'test-tube': { outline: tube(0.18, 0.03, 0.85), bottom: 0.96, top: 0.12, mouth: 0.03 },
  'big-test-tube': { outline: tube(0.18, 0.03, 0.85), bottom: 0.96, top: 0.12, mouth: 0.03 },
  'round-bottom-flask': { outline: flask(0.1, 0.41), bottom: 0.96, top: 0.3, mouth: 0.03 },
  'florence-flask': { outline: flask(0.1, 0.41), bottom: 0.96, top: 0.3, mouth: 0.03 },
  'distilling-flask': { outline: flask(0.1, 0.41, 0.8), bottom: 0.96, top: 0.3, mouth: 0.03 },
  'evaporating-dish': { outline: poly([[0.07, 0.24], [0.93, 0.24], [0.8, 0.82], [0.5, 0.9], [0.2, 0.82]]), bottom: 0.9, top: 0.28, front: true, mouth: 0.2 },
  crucible: { outline: poly([[0.11, 0.16], [0.89, 0.16], [0.77, 0.93], [0.23, 0.93]]), bottom: 0.93, top: 0.2, front: true, mouth: 0.12 },
  'measuring-cylinder-10': { outline: poly([[0.27, 0.05], [0.73, 0.05], [0.73, 0.89], [0.27, 0.89]]), bottom: 0.89, top: 0.1, mouth: 0.03 },
  'measuring-cylinder-50': { outline: poly([[0.27, 0.05], [0.73, 0.05], [0.73, 0.89], [0.27, 0.89]]), bottom: 0.89, top: 0.1, mouth: 0.03 },
  'measuring-cylinder-100': { outline: poly([[0.27, 0.05], [0.73, 0.05], [0.73, 0.89], [0.27, 0.89]]), bottom: 0.89, top: 0.1, mouth: 0.03 },
  'volumetric-flask-50': { outline: poly(sym([[0.44, 0.03], [0.44, 0.55], [0.12, 0.75], [0.2, 0.96]])), bottom: 0.96, top: 0.25, mouth: 0.02 },
  'volumetric-flask-100': { outline: poly(sym([[0.44, 0.03], [0.44, 0.55], [0.12, 0.75], [0.2, 0.96]])), bottom: 0.96, top: 0.25, mouth: 0.02 },
  'volumetric-flask-250': { outline: poly(sym([[0.44, 0.03], [0.44, 0.55], [0.12, 0.75], [0.2, 0.96]])), bottom: 0.96, top: 0.25, mouth: 0.02 },
  'separating-funnel': { outline: poly(sym([[0.45, 0.03], [0.45, 0.08], [0.11, 0.45], [0.46, 0.68]])), bottom: 0.68, top: 0.1, mouth: 0.02 },
  'watch-glass': { outline: poly([[0.05, 0.18], [0.95, 0.18], [0.5, 0.74]]), bottom: 0.74, top: 0.2, mouth: 0.15 },
  'gas-jar': { outline: poly([[0.13, 0.07], [0.87, 0.07], [0.87, 0.94], [0.13, 0.94]]), bottom: 0.94, top: 0.1, mouth: 0.04 },
  burette: { outline: poly([[0.31, 0.02], [0.69, 0.02], [0.69, 0.83], [0.31, 0.83]]), bottom: 0.83, top: 0.04, mouth: 0.01 },
  'wide-mouth-bottle': BOTTLE,
  'narrow-mouth-bottle': BOTTLE,
  'dropping-bottle': { ...BOTTLE, outline: poly([[0.13, 0.53], [0.87, 0.53], [0.87, 0.94], [0.13, 0.94]]), top: 0.55, mouth: 0.3 },
  dropper: { outline: poly([[0.32, 0.32], [0.68, 0.32], [0.68, 0.75], [0.54, 0.97], [0.46, 0.97], [0.32, 0.75]]), bottom: 0.97, top: 0.34, mouth: 0.97 },
}

/** Capacities for vessels without one in the catalog (mL). */
const CAPACITY: Record<string, number> = { 'watch-glass': 5, dropper: 2, 'separating-funnel': 250 }

export const DROPPER_ML = 2
/** One squeeze of the dropper: about 10 drops. */
export const DROP_ML = 0.5

export interface HeaterSpec {
  /** Hottest a dry solid in the flame gets (°C). */
  max: number
  /** Where the flame sits on the drawing (0–1). */
  flame: Pt
}

export const HEATERS: Record<string, HeaterSpec> = {
  'alcohol-lamp': { max: 650, flame: [0.5, 0.12] },
  'bunsen-burner': { max: 1000, flame: [0.5, 0.05] },
}

/** Objects other things can stand on; `top` is where their surface is (0–1 of height). */
export const SUPPORTS: Record<string, { top: number }> = {
  tripod: { top: 0.06 },
  'wire-gauze': { top: 0.32 },
  balance: { top: 0.3 },
}

export function labRole(item: ChemistryItem): LabRole {
  if (item.id === 'dropper') return 'dropper'
  if (VESSEL_SHAPES[item.id]) return 'vessel'
  if (HEATERS[item.id]) return 'heater'
  if (reagentFor(item.id)) return 'reagent'
  if (item.category === 'reaction') return 'effect'
  switch (item.id) {
    case 'matches':
      return 'matches'
    case 'thermometer':
      return 'thermometer'
    case 'ph-meter':
      return 'ph-meter'
    case 'stopwatch':
      return 'stopwatch'
    case 'balance':
      return 'balance'
  }
  return SUPPORTS[item.id] ? 'support' : 'prop'
}

export const vesselCapacity = (item: ChemistryItem) => item.capacity ?? CAPACITY[item.id] ?? 50

/** Empty mass of a piece of glassware for the balance (g): roughly proportional to its size. */
export const emptyMass = (item: ChemistryItem) => Math.round(15 + vesselCapacity(item) * 0.45)

/** World pixels per drawing pixel, so items keep their relative sizes on the bench. */
const BASE_SCALE = 0.6
const SIZE_OVERRIDE: Record<string, number> = { 'bunsen-burner': 0.4, 'retort-stand': 1.05, burette: 0.62, 'test-tube-rack': 0.55, balance: 0.65 }

export const worldSize = (item: ChemistryItem) => {
  const k = SIZE_OVERRIDE[item.id] ?? (item.category === 'substance' ? 0.5 : BASE_SCALE)
  return { w: item.art.w * k, h: item.art.h * k }
}
