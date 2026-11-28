import { describe, expect, it } from 'vitest'
import * as diffusion from './diffusion'
import * as balance from './balance'
import * as density from './solidDensity'
import { WEIGHT_SET } from './balance'
import * as dyn from './dynamometer'
import * as arch from './archimedesForce'
import * as lever from './lever'
import * as thermo from './thermometer'
import * as mirror from './planeMirror'
import * as prism from './prism'

describe('diffusion', () => {
  it('uses the real viscosity of water (≈ 1.0 mPa·s at 20 °C, ≈ 0.35 at 80 °C)', () => {
    expect(diffusion.waterViscosity(20) * 1000).toBeCloseTo(1.0, 1)
    expect(diffusion.waterViscosity(80) * 1000).toBeCloseTo(0.355, 2)
  })

  it('diffuses faster in hot water than in cold water', () => {
    const dye = diffusion.dyeById('permanganate')
    expect(diffusion.diffusionCoefficient(dye, 25)).toBeCloseTo(dye.d25, 15)
    expect(diffusion.diffusionCoefficient(dye, 70)).toBeGreaterThan(2 * diffusion.diffusionCoefficient(dye, 10))
    expect(diffusion.mixingTime(diffusion.diffusionCoefficient(dye, 70), 0.032, 0.08)).toBeLessThan(
      diffusion.mixingTime(diffusion.diffusionCoefficient(dye, 10), 0.032, 0.08),
    )
  })

  it('the random walk spreads like ⟨r²⟩ = 6Dt (before it reaches the walls)', () => {
    const D = 1.6e-9
    const cloud = new diffusion.DyeCloud(D, 3000, { radius: 1, height: 2 }, 3)
    cloud.advance(3600)
    const expected = diffusion.rmsDistance(D, 3600)
    expect(cloud.rms() / expected).toBeGreaterThan(0.9)
    expect(cloud.rms() / expected).toBeLessThan(1.1)
  })

  it('keeps every particle in the beaker and approaches 100 % mixed', () => {
    const cloud = new diffusion.DyeCloud(2e-8, 400)
    cloud.advance(4e5)
    const { radius, height } = diffusion.BEAKER
    for (let i = 0; i < cloud.count; i++) {
      const [x, y, z] = [cloud.positions[i * 3], cloud.positions[i * 3 + 1], cloud.positions[i * 3 + 2]]
      expect(Math.hypot(x, z)).toBeLessThanOrEqual(radius + 1e-9)
      expect(Math.abs(y)).toBeLessThanOrEqual(height / 2 + 1e-9)
    }
    expect(cloud.mixedPercent()).toBeGreaterThan(90)
  })

  it('is repeatable: the same seed gives the same run', () => {
    const a = new diffusion.DyeCloud(1e-9, 50)
    const b = new diffusion.DyeCloud(1e-9, 50)
    a.advance(600)
    b.advance(600)
    expect(Array.from(a.positions)).toEqual(Array.from(b.positions))
  })
})

describe('balance', () => {
  it('is level with equal masses and leans to the heavier side', () => {
    expect(balance.restTilt(50, 50)).toBe(0)
    expect(balance.restTilt(60, 50)).toBeGreaterThan(0)
    expect(balance.restTilt(50, 60)).toBeLessThan(0)
    expect(balance.leaning(18.4, 18.4)).toBe('balanced')
    expect(balance.leaning(18.4, 10)).toBe('left')
  })

  it('shows a 1 g difference as about one degree, and stops at the stops', () => {
    expect(balance.restTilt(1, 0)).toBeGreaterThan(0.8)
    expect(balance.restTilt(1, 0)).toBeLessThan(1.2)
    expect(balance.restTilt(200, 0)).toBe(balance.MAX_TILT)
  })

  it('the weight set can balance every object exactly', () => {
    for (const o of balance.OBJECTS) {
      // Greedy choice from the largest weight works for this set.
      const used: number[] = []
      let left = o.mass
      balance.WEIGHT_SET.forEach((w, i) => {
        if (w <= left + 1e-9) {
          used.push(i)
          left = Math.round((left - w) * 10) / 10
        }
      })
      expect(balance.sumWeights(used), o.id).toBeCloseTo(o.mass, 6)
    }
  })

  it('the swinging beam settles at the rest angle', () => {
    const b = new balance.BalanceBeam()
    b.setLoads(23, 20)
    for (let i = 0; i < 600; i++) b.advance(1 / 60)
    expect(b.tiltDeg).toBeCloseTo(balance.restTilt(23, 20), 1)
  })
})

describe('solid density', () => {
  it('part 2: measures ρ = m / (V₂ − V₁) close to the table value', () => {
    for (const s of density.IRREGULAR) {
      const m = density.scaleReading(s)
      const v1 = 50
      const v2 = density.cylinderLevel(v1, s, 1)
      const rho = density.measuredDensity(m, v1, v2)!
      expect(Math.abs(rho - s.density / 1000) / (s.density / 1000)).toBeLessThan(0.01)
      expect(density.closestMaterial(rho)).toBe(s.material)
    }
  })

  it('part 1: a block gives V = l₁·l₂·l₃ from the ruler', () => {
    for (const s of density.BLOCKS) {
      const l = density.rulerReadings(s)!
      const rho = density.densityOf(density.scaleReading(s), density.blockVolume(l))!
      expect(Math.abs(rho - s.density / 1000) / (s.density / 1000)).toBeLessThan(0.01)
      expect(density.closestMaterial(rho)).toBe(s.material)
    }
    const al = density.g6SolidById('aluminiumBlock')
    expect(density.blockVolume(density.rulerReadings(al)!)).toBe(24)
    expect(density.scaleReading(al)).toBeCloseTo(64.8, 5)
  })

  it('balances the body with weights from the school set', () => {
    for (const s of density.G6_SOLIDS) {
      const m = density.scaleReading(s)
      const sum = density.weightsFor(m).reduce((a, i) => a + WEIGHT_SET[i], 0)
      expect(sum).toBeCloseTo(m, 5)
    }
    expect(density.weightsFor(64.8).map((i) => WEIGHT_SET[i])).toEqual([50, 10, 2, 2, 0.5, 0.2, 0.1])
  })

  it('has no volume before the body is in the water', () => {
    const s = density.g6SolidById('stone')
    expect(density.cylinderLevel(60, s, 0)).toBe(60)
    expect(density.measuredDensity(55.7, 60, 60)).toBeNull()
    expect(density.overflows(90, s)).toBe(true)
  })
})

describe('dynamometer', () => {
  it('one school weight (102 g) weighs 1 N', () => {
    expect(dyn.weight(dyn.LOAD_MASS)).toBeCloseTo(1, 2)
  })

  it('stretches in proportion to the force (Hooke) and settles at mg/k', () => {
    const d = dyn.dynamometerById('d4')
    expect(dyn.extension(2, d)).toBeCloseTo(2 * dyn.extension(1, d), 12)
    const s = new dyn.SpringMotion(0.204, d)
    for (let i = 0; i < 60 * 10; i++) s.advance(1 / 60)
    expect(s.force).toBeCloseTo(0.204 * 9.8, 2)
    expect(dyn.reading(s.force, d)).toBeCloseTo(2.0, 6)
  })

  it('flags a load larger than the scale', () => {
    const d = dyn.dynamometerById('d4')
    expect(dyn.overloaded(5, d)).toBe(true)
    expect(dyn.reading(5, d)).toBe(4)
    expect(dyn.overloaded(5, dyn.dynamometerById('d10'))).toBe(false)
  })

  it('weighs less on the Moon', () => {
    expect(dyn.weight(1, 1.62)).toBeLessThan(dyn.weight(1))
  })
})

describe('dynamometer: friction and rubber (lab parts 2 and 3)', () => {
  it('a board pulled steadily shows the sliding friction, after a peak at the start', () => {
    for (const load of dyn.BOARD_LOADS) {
      const pull = new dyn.FrictionPull(load, dyn.dynamometerById('d10'))
      let peak = 0
      for (let i = 0; i < 400; i++) {
        pull.advance(0.02)
        peak = Math.max(peak, pull.force)
      }
      const Fk = dyn.frictionForce(load)
      expect(pull.moving).toBe(true)
      expect(Math.abs(pull.force - Fk)).toBeLessThan(0.05)
      expect(peak).toBeGreaterThan(Fk)
      expect(peak).toBeLessThan(dyn.staticFriction(load) * 1.1)
    }
  })

  it('friction grows with the load on the board', () => {
    expect(dyn.frictionForce(1)).toBeGreaterThan(dyn.frictionForce(0))
    expect(dyn.frictionForce(1) / dyn.frictionForce(0)).toBeCloseTo(6, 5)
  })

  it('rubber stretches in proportion to the force; folded in two it stretches a quarter as much', () => {
    expect(dyn.rubberStretch(1)).toBeCloseTo(0.04, 6)
    expect(dyn.rubberStretch(2)).toBeCloseTo(0.08, 6)
    expect(dyn.rubberStretch(2, true)).toBeCloseTo(0.02, 6)
    expect(dyn.rubberLength(0)).toBeCloseTo(0.12, 6)
  })
})

describe("Archimedes' force", () => {
  it('measured P_air − P_liquid agrees with ρ g V', () => {
    const b = arch.g6BodyById('aluminium')
    const f = arch.g6FluidById('water')
    const m = arch.measuredForce(b, f, b.height)
    expect(m.force).toBeCloseTo(arch.theoryForce(f.density, b.volume), 1)
  })

  it('grows while the body goes in, then stays the same', () => {
    const b = arch.g6BodyById('stone')
    const f = arch.g6FluidById('water')
    const half = arch.lowerBody(b, f, b.height / 2).buoyancy
    const full = arch.lowerBody(b, f, b.height).buoyancy
    const deeper = arch.lowerBody(b, f, b.height + 2).buoyancy
    expect(full).toBeCloseTo(2 * half, 9)
    expect(deeper).toBeCloseTo(full, 9)
  })

  it('is larger in salt water than in oil', () => {
    const b = arch.g6BodyById('brass')
    expect(arch.lowerBody(b, arch.g6FluidById('saltWater'), 10).buoyancy).toBeGreaterThan(arch.lowerBody(b, arch.g6FluidById('oil'), 10).buoyancy)
  })

  it('wood floats: the dynamometer shows zero', () => {
    const r = arch.lowerBody(arch.g6BodyById('wood'), arch.g6FluidById('water'), 6)
    expect(r.floating).toBe(true)
    expect(r.apparent).toBe(0)
  })
})

describe('lever', () => {
  it('balances when F₁·l₁ = F₂·l₂', () => {
    const left = { loads: 2, hole: 3 }
    const right = { loads: 3, hole: 2 }
    expect(lever.isBalanced(left, right)).toBe(true)
    expect(lever.restTilt(left, right)).toBeCloseTo(0, 9)
    expect(lever.moment(left)).toBeCloseTo(0.3, 12)
  })

  it('turns towards the larger moment', () => {
    expect(lever.restTilt({ loads: 2, hole: 4 }, { loads: 2, hole: 3 })).toBeGreaterThan(0)
    expect(lever.restTilt({ loads: 1, hole: 4 }, { loads: 3, hole: 4 })).toBeLessThan(0)
  })

  it('finds the balancing hole', () => {
    expect(lever.balancingHole({ loads: 2, hole: 6 }, 3)).toBe(4)
    expect(lever.balancingHole({ loads: 1, hole: 5 }, 2)).toBeNull()
  })

  it('the bar comes back to level when balanced', () => {
    const m = new lever.LeverMotion()
    m.set({ loads: 3, hole: 4 }, { loads: 1, hole: 4 })
    for (let i = 0; i < 300; i++) m.advance(1 / 60)
    expect(m.tiltDeg).toBeCloseTo(lever.MAX_TILT, 6)
    m.set({ loads: 3, hole: 4 }, { loads: 4, hole: 3 })
    for (let i = 0; i < 1200; i++) m.advance(1 / 60)
    expect(Math.abs(m.tiltDeg)).toBeLessThan(0.2)
  })
})

describe('thermometer', () => {
  it('works out the value of one division', () => {
    expect(thermo.divisionValue(thermo.thermometerById('lab'))).toBe(1)
    expect(thermo.divisionValue(thermo.thermometerById('room'))).toBe(2)
  })

  it('the reading catches up with the water temperature', () => {
    const run = new thermo.ThermometerRun(60, thermo.thermometerById('lab'))
    run.advance(2)
    expect(run.theta).toBeLessThan(40)
    for (let i = 0; i < 60; i++) run.advance(1)
    expect(run.theta).toBeCloseTo(run.water, 0)
    expect(run.settled).toBe(true)
  })

  it('heats with the plate on, cools towards the room with it off, never above 100 °C', () => {
    expect(thermo.waterRate(30, true)).toBeGreaterThan(0)
    expect(thermo.waterRate(60, false)).toBeLessThan(0)
    const run = new thermo.ThermometerRun(95, thermo.thermometerById('lab'))
    run.heaterOn = true
    for (let i = 0; i < 120; i++) run.advance(1)
    expect(run.water).toBe(thermo.BOILING)
  })

  it('flags temperatures outside the scale', () => {
    const room = thermo.thermometerById('room')
    expect(thermo.outOfRange(70, room)).toBe(true)
    expect(thermo.reading(70, room)).toBe(50)
    expect(thermo.columnFraction(thermo.ROOM, room)).toBeCloseTo((22 + 30) / 80, 12)
  })
})

describe('thermometer: mixing cold and hot water (lab work)', () => {
  it('equal amounts without a bowl give the average temperature', () => {
    expect(thermo.mixTemperature(20, 60, 100, 100, 0)).toBeCloseTo(40, 6)
  })

  it('the bowl takes some heat, so the mixture is a little cooler than the average', () => {
    const t3 = thermo.mixTemperature(18, 70)
    expect(t3).toBeLessThan((18 + 70) / 2)
    expect(t3).toBeGreaterThan((18 + 70) / 2 - 4)
  })

  it('more hot water gives a warmer mixture', () => {
    expect(thermo.mixTemperature(20, 70, 100, 150)).toBeGreaterThan(thermo.mixTemperature(20, 70, 100, 100))
  })
})

describe('plane mirror', () => {
  it('angle of reflection equals angle of incidence', () => {
    for (const a of [0, 15, 30, 45, 60, 80]) {
      const r = mirror.traceRay({ incidence: a, mirrorTurn: 0 })
      expect(r.alpha).toBeCloseTo(a, 9)
      expect(r.beta).toBeCloseTo(a, 9)
      expect(r.between).toBeCloseTo(2 * a, 9)
    }
  })

  it('turning the mirror by δ turns the reflected ray by 2δ', () => {
    const before = mirror.reflectedAngle({ incidence: 30, mirrorTurn: 0 })
    const after = mirror.reflectedAngle({ incidence: 30, mirrorTurn: 10 })
    expect(after - before).toBeCloseTo(20, 9)
  })

  it('puts the image as far behind the mirror as the object is in front', () => {
    const n = mirror.unit(90)
    const p: mirror.Vec2 = [3, 12]
    const img = mirror.imagePoint(p, n)
    expect(img[1]).toBeCloseTo(-12, 12)
    expect(mirror.distanceToMirror(img, n)).toBeCloseTo(mirror.distanceToMirror(p, n), 12)
  })
})

describe('glass prism and the spectrum', () => {
  const crown = prism.glassById('crown')

  it('uses real refractive indices (crown glass n ≈ 1.517 for yellow light)', () => {
    expect(prism.refractiveIndex(crown, 589)).toBeCloseTo(1.5167, 3)
    expect(prism.refractiveIndex(prism.glassById('flint'), 589)).toBeCloseTo(1.62, 2)
    expect(prism.speedInGlass(crown, 589)).toBeGreaterThan(195000)
    expect(prism.speedInGlass(crown, 589)).toBeLessThan(200000)
  })

  it('violet is bent the most and red the least, in the textbook order', () => {
    const s = prism.spectrum(crown, 60, 50, 1)
    const devs = s.colors.map((c) => c.deviation!)
    for (let i = 1; i < devs.length; i++) expect(devs[i]).toBeGreaterThan(devs[i - 1])
    expect(s.colors.map((c) => c.id)).toEqual(['red', 'orange', 'yellow', 'green', 'lightBlue', 'blue', 'violet'])
  })

  it('a 60° crown prism near minimum deviation turns yellow light by about 38.6°', () => {
    const n = prism.refractiveIndex(crown, 589)
    const i = prism.minDeviationIncidence(n, 60)
    const p = prism.throughPrism(n, 60, i)!
    expect(p.deviation).toBeCloseTo(38.6, 0)
    expect(p.theta2).toBeCloseTo(30, 5)
  })

  it('the spectrum is wider for a wider prism, for flint glass and for a farther screen', () => {
    const w = (g: string, a: number, L: number, inc = 55) => prism.spectrum(prism.glassById(g), a, inc, L).width!
    expect(w('crown', 60, 1)).toBeGreaterThan(w('crown', 45, 1))
    expect(w('crown', 45, 1)).toBeGreaterThan(w('crown', 30, 1))
    expect(w('flint', 60, 1)).toBeGreaterThan(w('crown', 60, 1))
    expect(w('crown', 60, 2)).toBeCloseTo(2 * w('crown', 60, 1), 1)
    expect(w('crown', 60, 1)).toBeGreaterThan(1)
    expect(w('crown', 60, 1)).toBeLessThan(5)
  })

  it('light cannot leave the prism when it meets the second face too steeply', () => {
    const s = prism.spectrum(prism.glassById('denseFlint'), 60, 25, 1)
    expect(s.blocked).toBe(true)
    expect(s.width).toBeNull()
  })

  it('one colour sent in comes out as one colour, without spreading', () => {
    const s = prism.spectrum(crown, 60, 50, 1, 'green')
    expect(s.colors).toHaveLength(1)
    expect(s.width).toBe(0)
  })

  it('the drawn rays turn by the same angle as the formula', () => {
    for (const inc of [40, 50, 60]) {
      const g = prism.prismGeometry(crown, 60, inc, 1)
      const s = prism.spectrum(crown, 60, inc, 1)
      g.rays.forEach((r, k) => {
        expect(r).not.toBeNull()
        // The beam came along +x (angle 0); a ray bent towards the base points below it.
        expect(-prism.angleOf(r!.dir)).toBeCloseTo(s.colors[k].deviation!, 6)
      })
    }
  })
})
