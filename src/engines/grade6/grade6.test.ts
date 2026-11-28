import { describe, expect, it } from 'vitest'
import * as diffusion from './diffusion'
import * as balance from './balance'
import * as density from './solidDensity'
import * as dyn from './dynamometer'
import * as arch from './archimedesForce'
import * as lever from './lever'
import * as thermo from './thermometer'
import * as mirror from './planeMirror'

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
  it('measures ρ = m / (V₂ − V₁) close to the table value', () => {
    for (const s of density.G6_SOLIDS) {
      const m = density.scaleReading(s)
      const v1 = 50
      const v2 = density.cylinderLevel(v1, s, 1)
      const rho = density.measuredDensity(m, v1, v2)!
      expect(Math.abs(rho - s.density / 1000) / (s.density / 1000)).toBeLessThan(0.01)
      expect(density.closestMaterial(rho)).toBe(s.id)
    }
  })

  it('has no volume before the body is in the water', () => {
    const s = density.g6SolidById('steel')
    expect(density.cylinderLevel(60, s, 0)).toBe(60)
    expect(density.measuredDensity(125.6, 60, 60)).toBeNull()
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
