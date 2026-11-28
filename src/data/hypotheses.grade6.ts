import type { HypothesisSpec } from '../lib/hypothesis'
import type { ProgressSettings } from '../lib/progressModel'
import * as balance from '../engines/grade6/balance'
import * as density from '../engines/grade6/solidDensity'
import * as diffusion from '../engines/grade6/diffusion'
import * as dyn from '../engines/grade6/dynamometer'
import * as arch from '../engines/grade6/archimedesForce'
import * as lever from '../engines/grade6/lever'
import * as mirror from '../engines/grade6/planeMirror'
import * as prism from '../engines/grade6/prism'
import * as oil from '../engines/grade6/moleculeSize'
import * as ring from '../engines/grade6/ballRing'
import * as brown from '../engines/grade6/brownian'
import * as media from '../engines/grade6/diffusionMedia'
import * as states from '../engines/grade6/statesOfMatter'
import * as thermo from '../engines/grade6/thermometer'
import { G_MOON, G6 } from '../engines/grade6/common'
import * as motion from '../engines/grade6/motion'
import * as press from '../engines/grade6/pressure'
import * as energyEngine from '../engines/grade6/workEnergy'
import * as machines from '../engines/grade6/machines'
import * as heat from '../engines/grade6/heat'
import * as electric from '../engines/grade6/electricity'
import * as light from '../engines/grade6/light'
import * as sound from '../engines/grade6/sound'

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
  defaults: { body: 'stone', v1: 50, lowered: 100 },
  evaluate: (s) => {
    // The hypothesis is about the measuring cylinder, so it always uses an odd-shaped body (part 2).
    const chosen = density.g6SolidById(str(s, 'body', 'stone'))
    const solid = chosen.kind === 'irregular' ? chosen : density.g6SolidById('stone')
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

const prismSpectrum: HypothesisSpec = {
  experimentId: 'prism-spectrum',
  variables: [
    { id: 'screen', labelKey: 'exp.prism-spectrum.p.screen', unit: 'm', min: 0.5, max: 2, digits: 1 },
    { id: 'incidence', labelKey: 'exp.prism-spectrum.p.incidence', unit: '°', min: 20, max: 80, digits: 0 },
  ],
  outcomes: [out('prism-spectrum', 'width', 'cm', 1), out('prism-spectrum', 'violet', '°', 1)],
  defaults: { prism: 'p60', glass: 'crown', incidence: 50, screen: 1, filter: 'none', second: false },
  evaluate: (s) => {
    const g = prism.glassById(str(s, 'glass', 'crown'))
    const p = prism.prismById(str(s, 'prism', 'p60'))
    const sp = prism.spectrum(g, p.apex, n(s, 'incidence'), n(s, 'screen'))
    return { width: sp.width ?? NaN, violet: sp.deviationViolet ?? NaN }
  },
}

const moleculeSize: HypothesisSpec = {
  experimentId: 'molecule-size',
  variables: [
    { id: 'drops', labelKey: 'exp.molecule-size.p.drops', unit: '', min: 1, max: 3, digits: 0 },
    { id: 'count', labelKey: 'exp.molecule-size.p.count', unit: '', min: 30, max: 80, digits: 0 },
  ],
  outcomes: [out('molecule-size', 'diameter', 'cm', 1), out('molecule-size', 'area', 'cm²', 0)],
  defaults: { count: 50, dilution: 500, drops: 1 },
  evaluate: (s) => {
    const setup = { dropsPerCm3: n(s, 'count'), dilution: Number(s.dilution ?? 500), drops: n(s, 'drops') }
    const D = oil.patchDiameter(setup)
    return { diameter: D * 100, area: oil.patchArea(setup) * 1e4 }
  },
}

const molecularMotion: HypothesisSpec = {
  experimentId: 'molecular-motion',
  variables: [{ id: 'temp', labelKey: 'exp.molecular-motion.m.temp', unit: '°C', min: 20, max: 500, digits: 0 }],
  outcomes: [out('molecular-motion', 'growth', 'µm', 0), out('molecular-motion', 'gap', 'µm', 0)],
  defaults: { place: 'air', temp: 20 },
  evaluate: (s) => {
    const T = n(s, 'temp')
    return { growth: (ring.ballDiameter(T) - ring.BALL_D0) * 1000, gap: (ring.RING_D - ring.ballDiameter(T)) * 1000 }
  },
}

const brownianMotion: HypothesisSpec = {
  experimentId: 'brownian-motion',
  variables: [
    { id: 'temp', labelKey: 'exp.brownian-motion.p.temp', unit: '°C', min: 5, max: 80, digits: 0 },
    { id: 'radius', labelKey: 'exp.brownian-motion.p.radius', unit: 'µm', min: 0.5, max: 2, digits: 1 },
  ],
  outcomes: [out('brownian-motion', 'in10', 'µm', 1)],
  defaults: { radius: 1, temp: 20, paths: true },
  evaluate: (s) => ({ in10: brown.rmsStep2D(brown.grainD(n(s, 'radius') * 1e-6, n(s, 'temp')), 10) * 1e6 }),
}

const diffusionMedia: HypothesisSpec = {
  experimentId: 'diffusion-media',
  variables: [{ id: 'temp', labelKey: 'exp.diffusion-media.p.temp', unit: '°C', min: 0, max: 60, digits: 0 }],
  outcomes: [out('diffusion-media', 'gas', 's', 1), out('diffusion-media', 'liquid', 'h', 1)],
  defaults: { temp: 20, lapse: 'minute' },
  evaluate: (s) => {
    const T = n(s, 'temp')
    return { gas: media.timeToReach(media.mediumD('gas', T), 0.01), liquid: media.timeToReach(media.mediumD('liquid', T), 0.01) / 3600 }
  },
}

const statesOfMatter: HypothesisSpec = {
  experimentId: 'states-of-matter',
  variables: [{ id: 'force', labelKey: 'exp.states-of-matter.p.force', unit: 'N', min: 0, max: 100, digits: 0 }],
  outcomes: [out('states-of-matter', 'air', 'cm³', 1), out('states-of-matter', 'water', 'mm³', 2)],
  defaults: { part: 'squeeze', temp: 20, vessel: 'tall', filling: 'air', force: 0 },
  evaluate: (s) => ({ air: states.squeezedVolume('air', n(s, 'force')), water: (states.SYRINGE_V0 - states.squeezedVolume('water', n(s, 'force'))) * 1000 }),
}

/** A slider variable of a Grade 6 mechanics experiment, labelled by the experiment's own control. */
const sv = (experimentId: string, id: string, unit: string, min: number, max: number, digits = 0) => ({ id, labelKey: `exp.${experimentId}.p.${id}`, unit, min, max, digits })

function spec(
  experimentId: string,
  variables: [string, string, number, number, number?][],
  outcomes: [string, string, number][],
  defaults: ProgressSettings,
  evaluate: HypothesisSpec['evaluate'],
): HypothesisSpec {
  return {
    experimentId,
    variables: variables.map(([id, unit, min, max, digits]) => sv(experimentId, id, unit, min, max, digits)),
    outcomes: outcomes.map(([id, unit, digits]) => out(experimentId, id, unit, digits)),
    defaults,
    evaluate,
  }
}

const mechanicsSpecs: HypothesisSpec[] = [
  spec('trajectory', [['radius', 'm', 0.2, 0.5, 2], ['turns', '', 1, 4]], [['rim', 'm', 1], ['axle', 'm', 1]], { point: 'rim', frame: 'road', radius: 0.3, turns: 2 }, (s) => {
    const a = n(s, 'turns') * 2 * Math.PI
    return { rim: motion.pathLength(n(s, 'radius'), 'rim', 'road', a), axle: motion.pathLength(n(s, 'radius'), 'axle', 'road', a) }
  }),
  spec('distance-time-speed', [['speed', 'm/s', 1, 30], ['distance', 'm', 50, 500]], [['time', 's', 1], ['kmh', 'km/h', 1]], { speed: 10, distance: 200 }, (s) => ({
    time: motion.travelTime(n(s, 'distance'), n(s, 'speed')),
    kmh: motion.toKmh(n(s, 'speed')),
  })),
  spec('uniform-motion', [['distance', 'm', 100, 400], ['time', 's', 10, 60]], [['average', 'm/s', 1], ['peak', 'm/s', 1]], { profile: 'stops', distance: 200, time: 20 }, (s) => {
    const average = n(s, 'distance') / n(s, 'time')
    return { average, peak: average * motion.peakSpeedFactor(str(s, 'profile', 'stops')) }
  }),
  spec('pressure-area', [['bricks', '', 1, 6]], [['pressure', 'Pa', 0], ['depth', 'mm', 0]], { face: 'flat', bricks: 1, surface: 'sand' }, (s) => {
    const p = press.brickPressure(str(s, 'face', 'flat'), n(s, 'bricks'))
    return { pressure: p, depth: press.sinkDepth(str(s, 'surface', 'sand'), p) }
  }),
  spec('pascal-law', [['f1', 'N', 0, 200], ['s1', 'cm²', 2, 10], ['s2', 'cm²', 10, 200]], [['force', 'N', 0], ['rise', 'cm', 2]], { view: 'press', f1: 50, s1: 5, s2: 50 }, (s) => {
    const r = press.press(n(s, 'f1'), n(s, 's1'), n(s, 's2'))
    return { force: r.f2, rise: r.h2 }
  }),
  spec('liquid-pressure', [['depth', 'cm', 0, 100], ['level', 'cm', 20, 100]], [['pressure', 'Pa', 0], ['jet', 'cm', 0]], { liquid: 'water', shape: 'narrow', depth: 50, level: 80 }, (s) => ({
    pressure: press.hydrostatic(press.DENSITY[str<press.Liquid>(s, 'liquid', 'water')], Math.min(n(s, 'depth'), n(s, 'level')) / 100),
    jet: press.jetRange(n(s, 'level') / 100, 0.1) * 100,
  })),
  spec('communicating-vessels', [['water', 'cm', 8, 20], ['column', 'cm', 0, 20]], [['left', 'cm', 1], ['difference', 'cm', 1]], { tube: 'wide', added: 'kerosene', water: 15, column: 10 }, (s) => {
    const v = press.vessels(str(s, 'tube', 'wide'), n(s, 'water'), str(s, 'added', 'kerosene'), n(s, 'column'))
    return { left: v.left, difference: v.right - v.left }
  }),
  spec('atmospheric-pressure', [['altitude', 'm', 0, 9000], ['width', 'cm', 1, 4]], [['column', 'mm', 0], ['pressure', 'kPa', 1]], { fluid: 'mercury', altitude: 0, width: 1 }, (s) => {
    const p = press.airPressure(n(s, 'altitude'))
    return { column: press.barometerColumn(p, 'mercury') * 1000, pressure: p / 1000 }
  }),
  spec('mechanical-work', [['force', 'N', 10, 100], ['distance', 'm', 1, 10]], [['work', 'J', 0]], { action: 'push', force: 50, distance: 4 }, (s) => ({
    work: energyEngine.work(str(s, 'action', 'push'), n(s, 'force'), n(s, 'distance')),
  })),
  spec('potential-kinetic-energy', [['mass', 'kg', 0.5, 5, 1], ['height', 'm', 0.5, 5, 1]], [['potential', 'J', 0], ['speed', 'm/s', 1], ['nail', 'mm', 0]], { mass: 2, height: 3 }, (s) => {
    const m = n(s, 'mass')
    const h = n(s, 'height')
    const start = energyEngine.fall(m, h, 0)
    return { potential: start.potential, speed: energyEngine.fall(m, h, start.fallTime).speed, nail: energyEngine.nailDepth(m, h) }
  }),
  spec('mechanical-power', [['mass', 'kg', 10, 100], ['height', 'm', 1, 20], ['time', 's', 2, 60]], [['work', 'J', 0], ['power', 'W', 0]], { mass: 40, height: 6, time: 20 }, (s) => {
    const A = energyEngine.liftWork(n(s, 'mass'), n(s, 'height'))
    return { work: A, power: energyEngine.power(A, n(s, 'time')) }
  }),
]

const cdeSpecs: HypothesisSpec[] = [
  spec('centre-of-mass', [['clay', 'g', 0, 100]], [['x', 'cm', 1], ['turn', '°', 0]], { plate: 'corner', hole: 'a', clay: 0 }, (s) => ({
    x: machines.centreOfMass(str(s, 'plate', 'corner'), n(s, 'clay'))[0],
    turn: machines.hangAngle(str(s, 'plate', 'corner'), str(s, 'hole', 'a'), n(s, 'clay')),
  })),
  spec('equilibrium-types', [['height', 'cm', 5, 30], ['width', 'cm', 5, 20]], [['critical', '°', 1]], { view: 'box', tilt: 10, height: 20, width: 10, push: 5, support: 'bowl' }, (s) => ({
    critical: machines.tipAngle(n(s, 'width'), n(s, 'height')),
  })),
  spec('pulleys', [['mass', 'kg', 1, 20], ['lift', 'm', 0.2, 1, 1]], [['effort', 'N', 1], ['rope', 'm', 1]], { tackle: 'movable', mass: 10, lift: 1 }, (s) => {
    const r = machines.pulley(str(s, 'tackle', 'movable'), n(s, 'mass'), n(s, 'lift'))
    return { effort: r.effort, rope: r.rope }
  }),
  spec('inclined-plane', [['length', 'm', 1, 5, 2], ['height', 'm', 0.2, 1, 1], ['mass', 'kg', 5, 100]], [['effort', 'N', 1], ['gain', '×', 1]], { length: 3, height: 1, mass: 20 }, (s) => {
    const r = machines.ramp(n(s, 'mass'), n(s, 'height'), n(s, 'length'))
    return { effort: r.effort, gain: r.gain }
  }),
  spec('golden-rule', [['gain', '×', 2, 10], ['load', 'N', 100, 1000], ['lift', 'm', 0.1, 2, 1]], [['effort', 'N', 0], ['way', 'm', 1], ['work', 'J', 0]], { machine: 'lever', gain: 4, load: 500, lift: 0.5 }, (s) => {
    const r = machines.goldenRule(n(s, 'load'), n(s, 'gain'), n(s, 'lift'))
    return { effort: r.effort, way: r.way, work: r.total }
  }),
  spec('machine-efficiency', [['height', 'm', 0.1, 0.8, 2], ['mass', 'kg', 0.5, 5, 1]], [['eta', '%', 0], ['effort', 'N', 1]], { surface: 'wood', height: 0.4, length: 1, mass: 1 }, (s) => {
    const r = machines.ramp(n(s, 'mass'), n(s, 'height'), Number(s.length ?? 1), machines.RAMP_MU[str<machines.RampSurface>(s, 'surface', 'wood')])
    return { eta: r.efficiency, effort: r.effort }
  }),
  spec('heat-sources', [['strokes', '', 5, 100]], [['temp', '°C', 0], ['work', 'J', 0]], { method: 'rub', strokes: 20 }, (s) => {
    const r = heat.warmedBy(str(s, 'method', 'rub'), n(s, 'strokes'))
    return { temp: r.temperature, work: r.work }
  }),
  spec('thermal-expansion', [['temp', '°C', 20, 80], ['rail', 'm', 5, 50]], [['oil', 'cm', 1], ['rail', 'mm', 1]], { view: 'liquids', temp: 40, rail: 25 }, (s) => ({
    oil: heat.columnRise('oil', n(s, 'temp')),
    rail: heat.railGrowth(n(s, 'rail'), n(s, 'temp')),
  })),
  spec('heat-conduction', [['distance', 'cm', 5, 20], ['flame', '°C', 200, 600]], [['copper', 's', 0], ['iron', 's', 0]], { rod: 'copper', distance: 10, flame: 400 }, (s) => ({
    copper: heat.matchFalls('copper', n(s, 'distance') / 100, n(s, 'flame')),
    iron: heat.matchFalls('iron', n(s, 'distance') / 100, n(s, 'flame')),
  })),
  spec('convection', [['power', 'W', 100, 1000]], [['top', '°C', 0], ['bottom', '°C', 0]], { heater: 'bottom', power: 500 }, (s) => heat.convection(str(s, 'heater', 'bottom'), n(s, 'power'), 60)),
  spec('heat-radiation', [['distance', 'cm', 10, 50]], [['black', '°C', 0], ['silver', '°C', 1]], { distance: 20 }, (s) => ({
    black: heat.radiated('black', n(s, 'distance'), 600),
    silver: heat.radiated('silver', n(s, 'distance'), 600),
  })),
  spec('electrification', [['rubs', '', 0, 20], ['distance', 'cm', 1, 10]], [['charge', 'nC', 0], ['bits', '', 0]], { object: 'comb', rubs: 8, distance: 3 }, (s) => ({
    charge: electric.rubbedCharge(n(s, 'rubs')),
    bits: electric.bitsLifted(n(s, 'rubs'), n(s, 'distance')),
  })),
  spec('electric-charges', [['charge', 'nC', 10, 100], ['distance', 'cm', 5, 30]], [['force', 'mN', 2]], { pair: 'plusPlus', charge: 50, distance: 10 }, (s) => ({
    force: electric.chargeForce(str(s, 'pair', 'plusPlus'), n(s, 'charge'), n(s, 'distance')),
  })),
  spec('current-sources', [['count', '', 1, 6]], [['voltage', 'V', 1], ['current', 'A', 2]], { material: 'copper', cell: 'battery', count: 3 }, (s) =>
    electric.testCircuit(str(s, 'cell', 'battery'), n(s, 'count'), str(s, 'material', 'copper')),
  ),
  spec('simple-circuit', [['voltage', 'V', 1.5, 12, 1]], [['current', 'A', 2], ['power', 'W', 1]], { switch: 'closed', layout: 'one', voltage: 6 }, (s) => {
    const r = electric.circuit(str(s, 'layout', 'one'), n(s, 'voltage'), s.switch !== 'open')
    return { current: r.current, power: r.lampPower }
  }),
  spec('energy-saving', [['hours', 'h', 0, 24], ['count', '', 1, 10]], [['kwh', 'kWh', 1], ['cost', '', 0]], { appliance: 'bulb', hours: 5, count: 4, tariff: 600 }, (s) => {
    const r = electric.monthly(str(s, 'appliance', 'bulb'), n(s, 'count'), n(s, 'hours'), Number(s.tariff ?? 600))
    return { kwh: r.kwh, cost: r.cost }
  }),
]

/** Image distance and size for a mirror or lens, from the experiment's settings. */
const imaging = (experimentId: string, type: string, negative: string): HypothesisSpec =>
  spec(experimentId, [['distance', 'cm', 10, 100], ['focal', 'cm', 10, 40]], [['image', 'cm', 1], ['size', '×', 2]], { type, distance: 60, focal: 20 }, (s) => {
    const r = light.image(n(s, 'distance'), s.type === negative ? -n(s, 'focal') : n(s, 'focal'))
    return { image: Math.abs(r.f), size: Math.abs(r.m) }
  })

const fgSpecs: HypothesisSpec[] = [
  spec('light-sources', [['percent', '%', 10, 100]], [['temp', 'K', 0], ['power', 'W', 0]], { source: 'filament', percent: 100 }, (s) => ({
    temp: light.filamentTemperature(n(s, 'percent')),
    power: light.filamentPower(n(s, 'percent')),
  })),
  spec('light-straight-line', [['distance', 'cm', 20, 100], ['length', 'cm', 5, 40], ['height', 'cm', 5, 30]], [['image', 'cm', 1]], { distance: 60, length: 20, height: 20 }, (s) => ({
    image: light.pinholeImage(n(s, 'height'), n(s, 'distance'), n(s, 'length')),
  })),
  spec('shadows', [['object', 'cm', 10, 50], ['gap', 'cm', 1, 12]], [['outer', 'cm', 1], ['umbra', 'cm', 1]], { lamps: 'two', object: 20, gap: 4 }, (s) => {
    const r = light.shadow(4, n(s, 'object'), 60, s.lamps === 'one' ? 1 : 2, n(s, 'gap'))
    return { outer: r.outer, umbra: r.umbra }
  }),
  spec('eclipses', [['offset', '', -2.5, 2.5, 1]], [['cover', '%', 0]], { body: 'solar', offset: 0.8, moon: 1.02 }, (s) => ({
    cover: s.body === 'lunar' ? light.lunarCover(n(s, 'offset') * 2) : light.solarCover(n(s, 'offset'), Number(s.moon ?? 1.02)),
  })),
  spec('light-reflection', [['angle', '°', 0, 80]], [['beta', '°', 0], ['between', '°', 0]], { surface: 'mirror', angle: 40 }, (s) => ({ beta: n(s, 'angle'), between: 2 * n(s, 'angle') })),
  spec('light-refraction', [['angle', '°', 0, 80]], [['gamma', '°', 1]], { medium: 'water', way: 'into', angle: 40 }, (s) => ({
    gamma: light.refract(n(s, 'angle'), str(s, 'medium', 'water'), s.way !== 'out') ?? 90,
  })),
  imaging('spherical-mirrors', 'concave', 'convex'),
  imaging('lenses', 'converging', 'diverging'),
  spec('rainbow', [['sun', '°', 0, 50]], [['top', '°', 1]], { sun: 15 }, (s) => ({ top: light.bowTop('red', n(s, 'sun')) })),
  spec('sound-sources', [['length', 'cm', 5, 30]], [['f', 'Hz', 1]], { length: 10, push: 50 }, (s) => ({ f: sound.rulerFrequency(n(s, 'length')) })),
  spec('sound-propagation', [['distance', 'm', 100, 1700], ['temp', '°C', -20, 50]], [['time', 's', 2], ['speed', 'm/s', 0]], { carrier: 'air', distance: 680, temp: 20 }, (s) => {
    const v = sound.soundSpeed(str(s, 'carrier', 'air'), n(s, 'temp'))
    return { time: sound.travel(n(s, 'distance'), v), speed: v }
  }),
  spec('sound-pitch-loudness', [['frequency', 'Hz', 100, 1000], ['amplitude', '%', 5, 100]], [['period', 'ms', 2], ['db', 'dB', 0]], { frequency: 200, amplitude: 60, timbre: 'fork' }, (s) => ({
    period: 1000 / n(s, 'frequency'),
    db: sound.loudness(n(s, 'amplitude')),
  })),
  spec('echo', [['distance', 'm', 5, 1000], ['temp', '°C', -20, 40]], [['time', 's', 2]], { place: 'cliff', distance: 170, temp: 20 }, (s) => ({
    time: sound.echoTime(n(s, 'distance'), sound.echoSpeed(str(s, 'place', 'cliff'), n(s, 'temp'))),
  })),
  spec('music-noise', [['bounces', '', 1, 20]], [['left', '%', 1]], { wall: 'carpet', bounces: 5, level: 60, kind: 'music' }, (s) => ({
    left: sound.remaining(str(s, 'wall', 'carpet'), n(s, 'bounces')),
  })),
]

export const GRADE6_HYPOTHESIS_SPECS: HypothesisSpec[] = [
  ...fgSpecs,
  ...cdeSpecs,
  ...mechanicsSpecs,
  diffusionLiquids,
  massBalance,
  solidDensity,
  forceDynamometer,
  archimedesForce,
  leverEquilibrium,
  temperatureThermometer,
  planeMirrorReflection,
  prismSpectrum,
  moleculeSize,
  molecularMotion,
  brownianMotion,
  diffusionMedia,
  statesOfMatter,
]
