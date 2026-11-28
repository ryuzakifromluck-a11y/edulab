import { describe, expect, it } from 'vitest'
import * as l from './light'
import * as s from './sound'

describe('light', () => {
  it('sorts sources; a dimmer lamp is cooler and uses less', () => {
    expect(l.sourceKind('moon')).toBe('reflector')
    expect(l.sourceKind('led')).toBe('artificial')
    expect(l.filamentTemperature(100)).toBeCloseTo(2700, 6)
    expect(l.filamentTemperature(30)).toBeLessThan(2000)
    expect(l.filamentPower(50)).toBeLessThan(30)
  })

  it('straight lines give similar triangles', () => {
    expect(l.pinholeImage(20, 100, 10)).toBe(2)
    const one = l.shadow(4, 20, 60, 1, 10)
    expect(one.umbra).toBe(12)
    expect(one.penumbra).toBe(0)
    const two = l.shadow(4, 20, 60, 2, 4)
    expect(two.umbra).toBe(4)
    expect(two.outer).toBe(20)
    expect(l.shadow(4, 20, 60, 2, 10).umbra).toBe(0)
  })

  it('eclipses: total, ring-shaped, partial or none', () => {
    expect(l.eclipseKind(l.solarCover(0, 1.03), 1.03, 0)).toBe('total')
    expect(l.eclipseKind(l.solarCover(0, 0.93), 0.93, 0)).toBe('annular')
    expect(l.eclipseKind(l.solarCover(1, 1), 1, 1)).toBe('partial')
    expect(l.solarCover(2.5, 1)).toBe(0)
    expect(l.lunarCover(0)).toBeCloseTo(100, 6)
  })

  it('refraction bends towards the normal going in; total reflection coming out', () => {
    expect(l.refract(45, 'glass', true)!).toBeLessThan(45)
    expect(l.refract(30, 'glass', false)!).toBeGreaterThan(30)
    expect(l.refract(60, 'glass', false)).toBeNull()
    expect(l.lightSpeed('water')).toBeCloseTo(225564, 0)
  })

  it('mirror and lens formula', () => {
    expect(l.image(40, 20)).toMatchObject({ f: 40, m: -1, kind: 'realEqual' })
    expect(l.image(60, 20).kind).toBe('realSmaller')
    expect(l.image(30, 20).kind).toBe('realLarger')
    expect(l.image(10, 20).kind).toBe('virtualLarger')
    expect(l.image(30, -20).kind).toBe('virtualSmaller')
    expect(l.image(20, 20).kind).toBe('none')
    expect(l.dioptres(25)).toBe(4)
  })

  it('a rainbow sinks as the Sun rises and is gone above 42°', () => {
    expect(l.bowTop('red', 10)).toBeGreaterThan(l.bowTop('violet', 10))
    expect(l.bowTop('red', 45)).toBe(0)
  })
})

describe('sound', () => {
  it('a long ruler end is too slow to hear, a short one is audible', () => {
    expect(s.soundRange(s.rulerFrequency(30))).toBe('infra')
    expect(s.soundRange(s.rulerFrequency(10))).toBe('audible')
    expect(s.soundRange(25000)).toBe('ultra')
  })

  it('is fastest in solids and cannot cross a vacuum', () => {
    expect(s.soundSpeed('air', 0)).toBeCloseTo(331.5, 6)
    expect(s.soundSpeed('iron')).toBeGreaterThan(s.soundSpeed('water'))
    expect(s.travel(100, s.soundSpeed('vacuum'))).toBe(Infinity)
  })

  it('amplitude sets loudness, not pitch', () => {
    expect(s.loudness(100) - s.loudness(10)).toBeCloseTo(20, 6)
    for (const t of s.TIMBRES) expect(s.wave(t, 200, 50, 1 / 200)).toBeCloseTo(s.wave(t, 200, 50, 0), 9)
  })

  it('echo: textbook sea depth and the shortest distance', () => {
    expect(s.echoTime(1500, s.echoSpeed('sea', 0))).toBeCloseTo(2, 9)
    expect(s.heardApart(s.echoTime(10, 343))).toBe(false)
    expect(s.heardApart(s.echoTime(20, 343))).toBe(true)
  })

  it('soft walls absorb more', () => {
    expect(s.remaining('wool', 3)).toBeLessThan(s.remaining('carpet', 3))
    expect(s.remaining('carpet', 3)).toBeLessThan(s.remaining('concrete', 3))
  })
})
