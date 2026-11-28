/**
 * Brownian motion (6-sinf, 10-mavzu: "Broun harakati").
 *
 * In 1827 Robert Brown saw tiny grains from pollen in water jiggling non-stop under a
 * microscope. The grains are pushed from all sides by the invisible water molecules; the pushes
 * do not cancel exactly, so each grain moves in a random zig-zag.
 *
 * Model
 * -----
 * Each grain does a random walk. Its diffusion coefficient follows Einstein and Stokes:
 *
 *     D = k_B · T / (6 · π · η · r),
 *
 * with η the viscosity of water at that temperature and r the radius of the grain. In a time t
 * a grain moves on average √(4 · D · t) in the picture (two directions). Smaller grains and
 * warmer water give livelier motion.
 */

import { waterViscosity } from './diffusion'
import { gaussian, mulberry32 } from './common'

export const K_B = 1.380649e-23
/** The microscope field of view is this wide, m. */
export const FIELD = 40e-6

/** Diffusion coefficient of a grain of radius r (m) in water at T (°C), m²/s. */
export const grainD = (radius: number, tempC: number) => (K_B * (tempC + 273.15)) / (6 * Math.PI * waterViscosity(tempC) * radius)

/** Expected distance (root-mean-square, in the picture) after t seconds, m. */
export const rmsStep2D = (D: number, t: number) => Math.sqrt(4 * D * Math.max(0, t))

export interface Grain {
  x: number
  y: number
  /** Path of the grain, sampled. */
  path: [number, number][]
}

/** A field of grains doing random walks. Positions in metres, the field is FIELD × FIELD. */
export class GrainField {
  grains: Grain[] = []
  time = 0
  private rand: () => number
  private sampleAcc = 0

  constructor(
    public count: number,
    public radius: number,
    public tempC: number,
    seed = 7,
  ) {
    this.rand = mulberry32(seed)
    this.reset()
  }

  reset() {
    this.time = 0
    this.grains = Array.from({ length: this.count }, () => {
      const x = (0.15 + 0.7 * this.rand()) * FIELD
      const y = (0.15 + 0.7 * this.rand()) * FIELD
      return { x, y, path: [[x, y]] as [number, number][] }
    })
  }

  /** Move every grain for `dt` seconds, in small random steps. */
  advance(dt: number) {
    const D = grainD(this.radius, this.tempC)
    const h = 0.02
    for (let left = Math.min(dt, 0.5); left > 1e-9; left -= h) {
      const step = Math.min(h, left)
      const s = Math.sqrt(2 * D * step)
      for (const g of this.grains) {
        g.x += s * gaussian(this.rand)
        g.y += s * gaussian(this.rand)
        // The grains stay in view: they bounce off the edges of the picture.
        if (g.x < 0) g.x = -g.x
        if (g.y < 0) g.y = -g.y
        if (g.x > FIELD) g.x = 2 * FIELD - g.x
        if (g.y > FIELD) g.y = 2 * FIELD - g.y
      }
      this.time += step
      this.sampleAcc += step
      if (this.sampleAcc >= 0.1) {
        this.sampleAcc = 0
        for (const g of this.grains) {
          g.path.push([g.x, g.y])
          if (g.path.length > 600) g.path.shift()
        }
      }
    }
  }

  /** Mean squared distance of the grains from where they started, m² (from the first path point). */
  meanSquare(): number {
    if (!this.grains.length) return 0
    let sum = 0
    for (const g of this.grains) {
      const [x0, y0] = g.path[0]
      sum += (g.x - x0) ** 2 + (g.y - y0) ** 2
    }
    return sum / this.grains.length
  }
}
