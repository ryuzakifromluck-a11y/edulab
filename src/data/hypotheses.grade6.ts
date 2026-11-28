import type { HypothesisSpec } from '../lib/hypothesis'
import type { ProgressSettings } from '../lib/progressModel'
import * as balance from '../engines/grade6/balance'
import * as density from '../engines/grade6/solidDensity'
import * as diffusion from '../engines/grade6/diffusion'
import * as dyn from '../engines/grade6/dynamometer'
import * as arch from '../engines/grade6/archimedesForce'
import * as lever from '../engines/grade6/lever'
import * as mirror from '../engines/grade6/planeMirror'
import * as thermo from '../engines/grade6/thermometer'
import { G_MOON, G6 } from '../engines/grade6/common'

/**
 * Hypothesis stages for the Grade 6 experiments. Same contract as `hypotheses.ts`: variable ids
 * are the keys each experiment saves as progress settings, ranges match its sliders, and every
 * outcome comes from the same engine as the simulation.
 */

const n = (s: ProgressSettings, k: string) => Number(s[k])
const str = <T extends string>(s: ProgressSettings, k: string, fallback: T): T => (typeof s[k] === 'string' ? (s[k] as T) : fallback)
const out = (experimentId: string, id: string, unit: string, digits: number) => ({ id, labelKey: `hypothesis.outcomes.${experimentId}.${id}`, unit, digits })

const diffusionLiquids: HypothesisSpec = {
  experimentId: 'diffusion-liquids',
  variables: [
    { id: 'tempHot', labelKey: 'exp.diffusion-liquids.p.tempHot', unit: '°C', min: 40, max: 90, digits: 0 },
    { id: 'tempCold', labelKey: 'exp.diffusion-liquids.p.tempCold', unit: '°C', min: 2, max: 35, digits: 0 },
  ],
  outcomes: [out('diffusion-liquids', 'mixHot', 'h', 1), out('diffusion-liquids', 'mixCold', 'h', 1)],
  defaults: { tempCold: 10, tempHot: 70, dye: 'permanganate' },
  evaluate: (s) => {
    const dye = diffusion.dyeById(str(s, 'dye', 'permanganate'))
    const t = (temp: number) => diffusion.mixingTime(diffusion.diffusionCoefficient(dye, temp), diffusion.BEAKER.radius, diffusion.BEAKER.height) / 3600
    return { mixHot: t(n(s, 'tempHot')), mixCold: t(n(s, 'tempCold')) }
  },
}

const massBalance: HypothesisSpec = {
  experimentId: 'mass-balance',
  variables: [{ id: 'weights', labelKey: 'exp.mass-balance.m.weights', unit: 'g', min: 0, max: 211, digits: 1 }],
  outcomes: [out('mass-balance', 'pointer', '', 1), out('mass-balance', 'difference', 'g', 1)],
  defaults: { object: 'eraser', weights: 0 },
  evaluate: (s) => {
    const o = balance.objectById(str(s, 'object', 'eraser'))
    const w = n(s, 'weights')
    return { pointer: balance.restTilt(o.mass, w), difference: o.mass - w }
  },
}

const solidDensity: HypothesisSpec = {
  experimentId: 'solid-density',
  variables: [
    { id: 'v1', labelKey: 'exp.solid-density.p.v1', unit: 'mL', min: 45, max: 70, digits: 0 },
    { id: 'lowered', labelKey: 'exp.solid-density.p.lower', unit: '%', min: 0, max: 100, digits: 0 },
  ],
  outcomes: [out('solid-density', 'level', 'mL', 0), out('solid-density', 'volume', 'cm³', 0), out('solid-density', 'density', 'g/cm³', 2)],
  defaults: { material: 'aluminium', v1: 50, lowered: 100 },
  evaluate: (s) => {
    const solid = density.g6SolidById(str(s, 'material', 'aluminium'))
    const v1 = n(s, 'v1')
    const level = density.cylinderLevel(v1, solid, n(s, 'lowered') / 100)
    // Density is what the student gets once the body is completely under water.
    const full = density.cylinderLevel(v1, solid, 1)
    return { level, volume: level - v1, density: density.measuredDensity(density.scaleReading(solid), v1, full) ?? NaN }
  },
}

const forceDynamometer: HypothesisSpec = {
  experimentId: 'force-dynamometer',
  variables: [{ id: 'loads', labelKey: 'exp.force-dynamometer.p.loads', unit: '', min: 0, max: 6, digits: 0 }],
  outcomes: [out('force-dynamometer', 'force', 'N', 1), out('force-dynamometer', 'stretch', 'cm', 1)],
  defaults: { loads: 2, dyn: 'd4', place: 'earth' },
  evaluate: (s) => {
    const d = dyn.dynamometerById(str(s, 'dyn', 'd4'))
    const g = str<'earth' | 'moon'>(s, 'place', 'earth') === 'moon' ? G_MOON : G6
    const F = dyn.weight(Math.round(n(s, 'loads')) * dyn.LOAD_MASS, g)
    return { force: dyn.reading(F, d), stretch: dyn.extension(F, d) * 100 }
  },
}

const archimedesForce: HypothesisSpec = {
  experimentId: 'archimedes-force',
  variables: [{ id: 'depth', labelKey: 'exp.archimedes-force.p.depth', unit: 'cm', min: 0, max: 8, digits: 1 }],
  outcomes: [out('archimedes-force', 'force', 'N', 2), out('archimedes-force', 'reading', 'N', 2)],
  defaults: { body: 'aluminium', fluid: 'water', depth: 2 },
  evaluate: (s) => {
    const r = arch.lowerBody(arch.g6BodyById(str(s, 'body', 'aluminium')), arch.g6FluidById(str(s, 'fluid', 'water')), n(s, 'depth'))
    return { force: r.buoyancy, reading: r.apparent }
  },
}

const leverEquilibrium: HypothesisSpec = {
  experimentId: 'lever-equilibrium',
  variables: [
    { id: 'rightLoads', labelKey: 'exp.lever-equilibrium.p.rightLoads', unit: 'N', min: 0, max: 6, digits: 0 },
    { id: 'rightHole', labelKey: 'exp.lever-equilibrium.p.rightHole', unit: '', min: 1, max: 8, digits: 0 },
    { id: 'leftLoads', labelKey: 'exp.lever-equilibrium.p.leftLoads', unit: 'N', min: 0, max: 6, digits: 0 },
    { id: 'leftHole', labelKey: 'exp.lever-equilibrium.p.leftHole', unit: '', min: 1, max: 8, digits: 0 },
  ],
  outcomes: [out('lever-equilibrium', 'tilt', '°', 1), out('lever-equilibrium', 'momentDiff', 'N·m', 2)],
  defaults: { leftLoads: 2, leftHole: 3, rightLoads: 1, rightHole: 4 },
  evaluate: (s) => {
    const left = { loads: n(s, 'leftLoads'), hole: n(s, 'leftHole') }
    const right = { loads: n(s, 'rightLoads'), hole: n(s, 'rightHole') }
    return { tilt: lever.restTilt(left, right), momentDiff: lever.moment(left) - lever.moment(right) }
  },
}

const temperatureThermometer: HypothesisSpec = {
  experimentId: 'temperature-thermometer',
  variables: [{ id: 'waterTemp', labelKey: 'exp.temperature-thermometer.p.water', unit: '°C', min: 0, max: 90, digits: 0 }],
  outcomes: [out('temperature-thermometer', 'reading', '°C', 0), out('temperature-thermometer', 'column', 'mm', 0)],
  defaults: { waterTemp: 40, thermometer: 'lab' },
  evaluate: (s) => {
    const th = thermo.thermometerById(str(s, 'thermometer', 'lab'))
    const T = n(s, 'waterTemp')
    return { reading: thermo.reading(T, th), column: thermo.columnFraction(T, th) * 150 }
  },
}

const planeMirrorReflection: HypothesisSpec = {
  experimentId: 'plane-mirror-reflection',
  variables: [
    { id: 'incidence', labelKey: 'exp.plane-mirror-reflection.p.incidence', unit: '°', min: 0, max: 80, digits: 0 },
    { id: 'mirrorTurn', labelKey: 'exp.plane-mirror-reflection.p.turn', unit: '°', min: -20, max: 20, digits: 0 },
  ],
  outcomes: [out('plane-mirror-reflection', 'beta', '°', 0), out('plane-mirror-reflection', 'between', '°', 0)],
  defaults: { incidence: 35, mirrorTurn: 0, mode: 'ray' },
  evaluate: (s) => {
    const r = mirror.traceRay({ incidence: n(s, 'incidence'), mirrorTurn: n(s, 'mirrorTurn') })
    return { beta: r.beta, between: r.between }
  },
}

export const GRADE6_HYPOTHESIS_SPECS: HypothesisSpec[] = [
  diffusionLiquids,
  massBalance,
  solidDensity,
  forceDynamometer,
  archimedesForce,
  leverEquilibrium,
  temperatureThermometer,
  planeMirrorReflection,
]
