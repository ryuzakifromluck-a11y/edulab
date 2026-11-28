/**
 * Archimedes' force with a dynamometer (6-sinf: "Arximed kuchini o‘rganish").
 *
 *     F_A = P_air − P_liquid          (what the student measures)
 *     F_A = ρ_liquid · g · V_under    (what theory predicts)
 *
 * A thin wrapper around the general engine (`archimedesPrinciple.ts`) that
 * uses g = 9,8 N/kg, the Grade 6 set of bodies and liquids, and the 4 N
 * school dynamometer for the reading.
 */

import { BODIES, FLUIDS, immerse, immersionCurve, type Body, type Fluid, type Reading } from '../archimedesPrinciple'
import { G6 } from './common'
import { dynamometerById, reading as dynReading } from './dynamometer'

export const G6_BODIES: Body[] = BODIES.filter((b) => ['aluminium', 'brass', 'stone', 'glass', 'wood'].includes(b.id))
export const G6_FLUIDS: Fluid[] = FLUIDS.filter((f) => ['water', 'saltWater', 'oil'].includes(f.id))

export const g6BodyById = (id: string) => G6_BODIES.find((b) => b.id === id) ?? G6_BODIES[0]
export const g6FluidById = (id: string) => G6_FLUIDS.find((f) => f.id === id) ?? G6_FLUIDS[0]

export const DYNAMOMETER = dynamometerById('d4')

/** Reading with the body lowered by `depthCm` below the point where it first touches the liquid. */
export function lowerBody(b: Body, f: Fluid, depthCm: number): Reading {
  return immerse(b, f, depthCm / b.height, G6)
}

/** The two readings a student writes down and the force they give. */
export function measuredForce(b: Body, f: Fluid, depthCm: number) {
  const r = lowerBody(b, f, depthCm)
  const pAir = dynReading(r.weight, DYNAMOMETER)
  const pLiquid = dynReading(r.apparent, DYNAMOMETER)
  return { reading: r, pAir, pLiquid, force: Math.max(0, pAir - pLiquid) }
}

/** Theory: F_A = ρ g V with V in cm³, N. */
export const theoryForce = (rho: number, volumeCm3: number) => rho * G6 * volumeCm3 * 1e-6

/** Reading against depth (cm) for the chart. */
export const depthCurve = (b: Body, f: Fluid) => immersionCurve(b, f, 31, G6)
