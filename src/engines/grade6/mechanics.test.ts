import { describe, expect, it } from 'vitest'
import * as motion from './motion'
import * as p from './pressure'
import * as we from './workEnergy'

describe('trajectory of a point on a wheel', () => {
  const turn = 2 * Math.PI

  it('one turn: the axle goes 2πR, a rim point 8R (cycloid)', () => {
    expect(motion.pathLength(0.3, 'axle', 'road', turn)).toBeCloseTo(turn * 0.3, 4)
    expect(motion.pathLength(0.3, 'rim', 'road', turn)).toBeCloseTo(8 * 0.3, 3)
  })

  it('the shape depends on the reference body', () => {
    expect(motion.pathShape('rim', 'road')).toBe('cycloid')
    expect(motion.pathShape('rim', 'bicycle')).toBe('circle')
    expect(motion.pathShape('axle', 'bicycle')).toBe('rest')
    expect(motion.pathLength(0.3, 'axle', 'bicycle', turn)).toBe(0)
  })

  it('the rim point touches the road after a whole turn', () => {
    expect(motion.wheelPoint(0.3, 'rim', 'road', turn)[1]).toBeCloseTo(0, 9)
  })
})

describe('speed and uniform motion', () => {
  it('72 km/h is 20 m/s', () => {
    expect(motion.toKmh(20)).toBeCloseTo(72, 9)
    expect(motion.travelTime(100, 20)).toBe(5)
  })

  it('every profile covers the whole way; only uniform motion has equal pieces', () => {
    for (const profile of motion.PROFILES) {
      const parts = motion.intervalDistances(profile, 200)
      expect(parts.reduce((a, b) => a + b, 0)).toBeCloseTo(200, 9)
      expect(new Set(parts.map((v) => v.toFixed(3))).size === 1).toBe(profile === 'uniform')
    }
    expect(motion.covered('stops', 0.45)).toBe(motion.covered('stops', 0.55))
  })
})

describe('pressure', () => {
  it('textbook brick: 10 N gives 500, 1000 and 2000 Pa', () => {
    expect(p.FACES.map((f) => p.brickPressure(f, 1))).toEqual([500, 1000, 2000])
    expect(p.sinkDepth('board', 2000)).toBe(0)
  })

  it('hydraulic press: 10 times the area gives 10 times the force and a tenth of the way', () => {
    const r = p.press(20, 5, 50)
    expect(r.f2).toBeCloseTo(200, 9)
    expect(r.h2).toBeCloseTo(0.5, 9)
    expect(r.f2 * r.h2).toBeCloseTo(20 * p.STROKE_1, 9)
  })

  it('aquarium 40 cm deep... 50 cm of water gives 4900 Pa', () => {
    expect(p.hydrostatic(1000, 0.5)).toBeCloseTo(4900, 6)
    expect(p.jetRange(0.4, 0.5)).toBe(0)
    expect(p.jetRange(0.4, 0.1)).toBeGreaterThan(p.jetRange(0.4, 0.35))
  })

  it('communicating vessels: equal levels for one liquid, h₁ρ₁ = h₂ρ₂ for two', () => {
    for (const tube of p.TUBES) {
      const one = p.vessels(tube, 20, 'none', 10)
      expect(one.left).toBeCloseTo(one.right, 9)
      const two = p.vessels(tube, 20, 'kerosene', 10)
      expect(two.left - two.boundary).toBeCloseTo(8, 9)
      expect(two.left + two.boundary * p.TUBE_AREA[tube]).toBeCloseTo(20 * (1 + p.TUBE_AREA[tube]), 9)
    }
  })

  it('Torricelli: about 760 mm of mercury or 10 m of water, half the pressure at 5.4 km', () => {
    expect(p.barometerColumn(p.P0, 'mercury') * 1000).toBeCloseTo(760.3, 0)
    expect(p.barometerColumn(p.P0, 'water')).toBeGreaterThan(10)
    expect(p.airPressure(5400)).toBeCloseTo(p.P0 / 2, 6)
    expect(p.toMmHg(p.P0)).toBeCloseTo(760, 0)
  })
})

describe('work, energy and power', () => {
  it('50 N over 20 m is 1000 J; holding or carrying does no work', () => {
    expect(we.work('push', 50, 20)).toBe(1000)
    expect(we.work('carry', 50, 20)).toBe(0)
    expect(we.work('hold', 50, 20)).toBe(0)
  })

  it('a falling body turns potential energy into kinetic energy', () => {
    const start = we.fall(2, 5, 0)
    const mid = we.fall(2, 5, 0.5)
    const end = we.fall(2, 5, 10)
    expect(start.kinetic).toBe(0)
    expect(mid.total).toBeCloseTo(start.total, 6)
    expect(end.height).toBeCloseTo(0, 9)
    expect(end.kinetic).toBeCloseTo(start.potential, 6)
  })

  it('half the time needs twice the power', () => {
    const A = we.liftWork(50, 4)
    expect(we.power(A, 5)).toBeCloseTo(2 * we.power(A, 10), 9)
  })
})
