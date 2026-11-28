/** Grade 6 work (topic 28), energy and power (29). */
import { G6 } from './common'

export const ACTIONS = ['push', 'carry', 'hold'] as const
export type Action = (typeof ACTIONS)[number]

/** A = F·s when the object moves the way the force acts; otherwise this force does no work. */
export const work = (action: Action, force: number, distance: number) => (action === 'push' ? force * distance : 0)

/** State of a body dropped from height `h` (no air resistance) after `t` seconds. */
export function fall(mass: number, h: number, t: number) {
  const T = Math.sqrt((2 * h) / G6)
  const tt = Math.min(t, T)
  const height = Math.max(0, h - (G6 * tt * tt) / 2)
  const speed = G6 * tt
  const potential = mass * G6 * height
  const kinetic = (mass * speed * speed) / 2
  return { height, speed, potential, kinetic, total: potential + kinetic, fallTime: T }
}

/** How deep the falling block drives a nail, mm (the wood resists with a steady 2000 N). */
export const nailDepth = (mass: number, h: number) => ((mass * G6 * h) / 2000) * 1000

export const liftWork = (mass: number, h: number) => mass * G6 * h
export const power = (A: number, t: number) => A / t
export const HORSEPOWER = 735.5
