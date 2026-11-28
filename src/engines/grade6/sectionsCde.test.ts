import { describe, expect, it } from 'vitest'
import * as m from './machines'
import * as h from './heat'
import * as e from './electricity'

describe('equilibrium and simple machines', () => {
  it('finds the centre of mass of uniform plates', () => {
    expect(m.centroid(m.OUTLINE.rectangle)).toEqual([10, 6])
    const [x, y] = m.centroid(m.OUTLINE.triangle)
    expect(x).toBeCloseTo(8, 9)
    expect(y).toBeCloseTo(16 / 3, 9)
  })

  it('a hung plate turns until the centre of mass is straight below the hole', () => {
    for (const plate of m.PLATES)
      for (const hole of m.HOLES) {
        const a = (m.hangAngle(plate, hole, 30) * Math.PI) / 180
        const [hx, hy] = m.holePoint(plate, hole)
        const [cx, cy] = m.centreOfMass(plate, 30)
        const x = (cx - hx) * Math.cos(a) - (cy - hy) * Math.sin(a)
        const y = (cx - hx) * Math.sin(a) + (cy - hy) * Math.cos(a)
        expect(x).toBeCloseTo(0, 6)
        expect(y).toBeLessThan(0)
      }
  })

  it('a tall box tips at a smaller tilt than a low one', () => {
    expect(m.tipAngle(10, 10)).toBeCloseTo(45, 9)
    expect(m.tipAngle(10, 30)).toBeLessThan(m.tipAngle(10, 10))
    expect(m.topples(10, 10, 46)).toBe(true)
  })

  it('pulleys and ideal machines keep the work', () => {
    const r = m.pulley('movable', 10, 2)
    expect(r.effort).toBeCloseTo(49, 9)
    expect(r.rope).toBe(4)
    expect(r.effort * r.rope).toBeCloseTo(r.work, 9)
    // Textbook: 100 kg up 10 m with 245 N needs 40 m of way.
    expect(m.goldenRule(980, 4, 10)).toMatchObject({ effort: 245, way: 40 })
  })

  it('friction lowers the efficiency of a ramp below 100 %', () => {
    expect(m.ramp(10, 1, 4).efficiency).toBeCloseTo(100, 9)
    expect(m.ramp(10, 1, 4).effort).toBeCloseTo(24.5, 9)
    expect(m.ramp(10, 1, 4, 0.25).efficiency).toBeLessThan(60)
    expect(m.ramp(10, 1, 4, 0.5).efficiency).toBeLessThan(m.ramp(10, 1, 4, 0.25).efficiency)
  })
})

describe('heat', () => {
  it('work warms; cooling expands nothing at room temperature', () => {
    expect(h.warmedBy('hammer', 0).temperature).toBe(h.ROOM)
    expect(h.warmedBy('hammer', 20).temperature).toBeGreaterThan(50)
    expect(h.columnRise('oil', h.ROOM)).toBe(0)
    expect(h.columnRise('oil', 60)).toBeGreaterThan(h.columnRise('water', 60))
    expect(h.bimetalBend(80)).toBeGreaterThan(0)
    expect(h.railGrowth(25, 60)).toBeCloseTo(12, 0)
  })

  it('wax falls first from copper, then aluminium, then iron', () => {
    const [cu, al, fe, wood] = h.RODS.map((r) => h.matchFalls(r, 0.1, 400))
    expect(cu).toBeLessThan(al)
    expect(al).toBeLessThan(fe)
    expect(fe).toBeLessThan(wood)
    expect(h.rodTemperature('copper', 0.1, cu, 400)).toBeCloseTo(h.WAX_MELTS, 1)
  })

  it('convection warms all the water; heating from the top does not', () => {
    const below = h.convection('bottom', 500, 120)
    const above = h.convection('top', 500, 120)
    expect(below.bottom).toBeGreaterThan(40)
    expect(above.bottom).toBeLessThan(23)
    expect(above.top).toBeGreaterThan(below.top)
  })

  it('black warms most, silver least, and nearer is hotter', () => {
    const [black, white, silver] = h.COATS.map((c) => h.radiated(c, 20, 600))
    expect(black).toBeGreaterThan(white)
    expect(white).toBeGreaterThan(silver)
    expect(h.radiated('black', 10, 600)).toBeGreaterThan(black)
  })
})

describe('electricity', () => {
  it('more rubbing lifts more paper; farther lifts less', () => {
    expect(e.bitsLifted(0, 3)).toBe(0)
    expect(e.bitsLifted(30, 3)).toBeGreaterThan(e.bitsLifted(5, 3))
    expect(e.bitsLifted(30, 8)).toBeLessThan(e.bitsLifted(30, 3))
  })

  it('like charges repel; the force quarters when the distance doubles', () => {
    expect(e.pairAction('plusPlus')).toBe('repel')
    expect(e.pairAction('plusMinus')).toBe('attract')
    expect(e.chargeForce('plusPlus', 50, 20)).toBeCloseTo(e.chargeForce('plusPlus', 50, 10) / 4, 9)
  })

  it('only conductors let the current through', () => {
    expect(e.testCircuit('battery', 3, 'copper').voltage).toBe(4.5)
    expect(e.testCircuit('battery', 3, 'plastic').current).toBe(0)
    expect(e.testCircuit('battery', 3, 'saltWater').current).toBeGreaterThan(0)
  })

  it('series lamps are dim, parallel lamps are as bright as one', () => {
    const one = e.circuit('one', 6, true)
    expect(e.circuit('series', 6, true).lampPower).toBeCloseTo(one.lampPower / 4, 9)
    expect(e.circuit('parallel', 6, true).lampPower).toBeCloseTo(one.lampPower, 9)
    expect(e.circuit('parallel', 6, true).current).toBeCloseTo(2 * one.current, 9)
    expect(e.circuit('one', 6, false).current).toBe(0)
  })

  it('an LED lamp uses a tenth of what a bulb does', () => {
    expect(e.monthly('bulb', 1, 5, 600).kwh).toBeCloseTo(15, 9)
    expect(e.monthly('led', 1, 5, 600).kwh).toBeCloseTo(1.5, 9)
    expect(e.monthly('led', 1, 5, 600).cost).toBeCloseTo(900, 9)
  })
})
