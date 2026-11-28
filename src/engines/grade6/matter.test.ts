import { describe, expect, it } from 'vitest'
import * as oil from './moleculeSize'
import * as ring from './ballRing'
import * as brown from './brownian'
import * as media from './diffusionMedia'
import * as states from './statesOfMatter'

describe('molecule size from an oil drop', () => {
  const setup = { dropsPerCm3: 50, dilution: 500, drops: 1 }

  it('the patch spreads to about 20 cm and gives back the molecule size', () => {
    const D = oil.patchDiameter(setup)
    expect(D).toBeGreaterThan(0.15)
    expect(D).toBeLessThan(0.3)
    const d = oil.moleculeSize(oil.oilVolume(setup), D)!
    expect(d).toBeCloseTo(oil.MONOLAYER, 12)
  })

  it('reading the ruler to 0.5 cm still gives about 1 nm', () => {
    const d = oil.moleculeSize(oil.oilVolume(setup), oil.readDiameter(oil.patchDiameter(setup)))!
    expect(d * 1e9).toBeGreaterThan(1)
    expect(d * 1e9).toBeLessThan(1.25)
  })

  it('twice the oil gives twice the area; pure oil would not fit in the tray', () => {
    expect(oil.patchArea({ ...setup, drops: 2 })).toBeCloseTo(2 * oil.patchArea(setup), 12)
    expect(oil.tooBig({ ...setup, dilution: 1 })).toBe(true)
    expect(oil.spreadingDiameter(setup, 0)).toBe(0)
    expect(oil.spreadingDiameter(setup, 20)).toBeCloseTo(oil.patchDiameter(setup), 6)
  })
})

describe('ball and ring', () => {
  it('passes cold, sticks hot, and the limit is about 118 °C', () => {
    expect(ring.passes(20)).toBe(true)
    expect(ring.passes(200)).toBe(false)
    expect(ring.stuckAbove()).toBeCloseTo(118, 0)
  })

  it('the flame heats the ball past the limit, cold water cools it quickly', () => {
    let T = ring.ROOM
    T = ring.stepBall(T, 'flame', 300)
    expect(T).toBeGreaterThan(ring.stuckAbove())
    const inWater = ring.stepBall(T, 'water', 20)
    expect(inWater).toBeLessThan(ring.stuckAbove())
    expect(ring.stepBall(T, 'air', 20)).toBeGreaterThan(inWater)
    expect(ring.vibration(200)).toBeGreaterThan(ring.vibration(20))
  })
})

describe('Brownian motion', () => {
  it('a 1 µm grain in water at 20 °C has D ≈ 2·10⁻¹³ m²/s', () => {
    expect(brown.grainD(1e-6, 20)).toBeGreaterThan(1.8e-13)
    expect(brown.grainD(1e-6, 20)).toBeLessThan(2.4e-13)
  })

  it('smaller grains and warmer water move more', () => {
    expect(brown.grainD(0.5e-6, 20)).toBeGreaterThan(brown.grainD(1e-6, 20))
    expect(brown.grainD(1e-6, 60)).toBeGreaterThan(brown.grainD(1e-6, 20))
  })

  it('the simulated grains spread as ⟨r²⟩ = 4Dt', () => {
    const f = new brown.GrainField(400, 1e-6, 20, 3)
    for (let i = 0; i < 40; i++) f.advance(0.25)
    const expected = 4 * brown.grainD(1e-6, 20) * f.time
    expect(f.meanSquare() / expected).toBeGreaterThan(0.8)
    expect(f.meanSquare() / expected).toBeLessThan(1.2)
  })
})

describe('diffusion in gases, liquids and solids', () => {
  it('gas ≫ liquid ≫ solid', () => {
    const g = media.mediumD('gas', 20)
    const l = media.mediumD('liquid', 20)
    const s = media.mediumD('solid', 20)
    expect(g / l).toBeGreaterThan(1000)
    expect(l / s).toBeGreaterThan(1000)
  })

  it('gold gets about 1 mm into lead in 4–5 years (textbook)', () => {
    const t = media.timeToReach(media.mediumD('solid', 20), 1e-3)
    expect(t / media.YEAR).toBeGreaterThan(4)
    expect(t / media.YEAR).toBeLessThan(5)
  })

  it('warmer means faster in every state', () => {
    for (const m of media.MEDIA) expect(media.mediumD(m, 60)).toBeGreaterThan(media.mediumD(m, 20))
  })

  it('picks a readable time unit', () => {
    expect(media.humanTime(30).unit).toBe('s')
    expect(media.humanTime(7200 * 3).unit).toBe('h')
    expect(media.humanTime(media.YEAR * 5).unit).toBe('y')
  })
})

describe('solids, liquids and gases', () => {
  it('water is ice below 0 °C, steam above 100 °C', () => {
    expect(states.waterState(-5)).toBe('solid')
    expect(states.waterState(25)).toBe('liquid')
    expect(states.waterState(110)).toBe('gas')
  })

  it('air squeezes a lot, water and a solid almost not at all', () => {
    expect(states.squeezedVolume('air', 0)).toBeCloseTo(20, 6)
    expect(states.squeezePercent('air', 20)).toBeGreaterThan(40)
    expect(states.squeezePercent('water', 100)).toBeLessThan(0.05)
    expect(states.squeezePercent('solid', 100)).toBeLessThan(states.squeezePercent('water', 100))
    // Boyle: twice the pressure, half the volume.
    expect(states.squeezedVolume('air', states.P_ATM * states.PISTON_AREA)).toBeCloseTo(10, 6)
  })
})
