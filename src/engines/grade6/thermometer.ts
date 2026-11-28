/**
 * Measuring temperature with a liquid thermometer
 * (6-sinf: "Termometr yordamida temperaturani o‘lchash").
 *
 * Model
 * -----
 * 1. Water in a beaker on a hot plate. With the plate on, heat P raises the
 *    temperature: dT/dt = P / (m · c). The water also gives heat to the room
 *    (Newton's law of cooling): dT/dt = −k · (T − T_room). Water does not get
 *    hotter than 100 °C; it boils instead.
 * 2. The thermometer does not show the new temperature at once: its liquid
 *    has to warm up first. Its reading θ follows dθ/dt = (T − θ) / τ, with a
 *    time constant τ of a few seconds. That is why we wait until the column
 *    stops moving before reading.
 * 3. The liquid column grows in proportion to the temperature (thermal
 *    expansion of the alcohol), so the scale marks are evenly spaced.
 * 4. Value of one division: (t₂ − t₁) / n, where t₁ and t₂ are two numbered
 *    marks and n the number of divisions between them.
 */

import { clamp, readScale } from './common'

export interface ThermometerType {
  id: 'lab' | 'room'
  min: number
  max: number
  /** Numbered marks every `labelStep` degrees. */
  labelStep: number
  /** Divisions between two numbered marks. */
  divisionsPerLabel: number
  /** Time constant of the reading, s. */
  tau: number
}

export const THERMOMETERS: ThermometerType[] = [
  { id: 'lab', min: -10, max: 110, labelStep: 10, divisionsPerLabel: 10, tau: 6 },
  { id: 'room', min: -30, max: 50, labelStep: 10, divisionsPerLabel: 5, tau: 10 },
]

export const thermometerById = (id: ThermometerType['id']) => THERMOMETERS.find((t) => t.id === id) ?? THERMOMETERS[0]

/** Value of one scale division, °C: (t₂ − t₁) / n. */
export const divisionValue = (th: ThermometerType) => th.labelStep / th.divisionsPerLabel

/** Room temperature, °C. */
export const ROOM = 22
/** 0.3 kg of water, specific heat 4200 J/(kg·°C). */
export const WATER_MASS = 0.3
export const WATER_C = 4200
/** Hot plate power reaching the water, W. */
export const HEATER_POWER = 500
/** Cooling constant of the uncovered beaker, 1/s. */
export const COOLING = 0.0015
export const BOILING = 100

/** Rate of change of the water temperature, °C/s. */
export function waterRate(T: number, heaterOn: boolean): number {
  const heat = heaterOn ? HEATER_POWER / (WATER_MASS * WATER_C) : 0
  return heat - COOLING * (T - ROOM)
}

/** Fraction (0…1) of the tube filled by the column at temperature θ. */
export const columnFraction = (theta: number, th: ThermometerType) => clamp((theta - th.min) / (th.max - th.min), 0, 1)

/** Temperature is outside the scale: the reading cannot be trusted (and a thermometer can break above it). */
export const outOfRange = (T: number, th: ThermometerType) => T < th.min || T > th.max

/** What a careful student reads: the column top rounded to the nearest division. */
export const reading = (theta: number, th: ThermometerType) => readScale(clamp(theta, th.min, th.max), divisionValue(th))

/**
 * Reading after `t` seconds in water at a steady temperature T, starting from
 * θ₀: θ = T + (θ₀ − T)·e^(−t/τ).
 */
export const readingAfter = (T: number, theta0: number, t: number, th: ThermometerType) => T + (theta0 - T) * Math.exp(-t / th.tau)

export class ThermometerRun {
  water: number
  theta: number
  time = 0
  heaterOn = false
  inWater = true
  private acc = 0
  readonly dt = 1 / 60

  constructor(
    waterStart: number,
    public th: ThermometerType,
  ) {
    this.water = waterStart
    this.theta = ROOM
  }

  reset(waterStart: number) {
    this.water = waterStart
    this.theta = ROOM
    this.time = 0
    this.acc = 0
  }

  advance(elapsed: number) {
    this.acc += Math.min(elapsed, 2)
    while (this.acc >= this.dt) {
      const dT = waterRate(this.water, this.heaterOn) * this.dt
      this.water = Math.min(BOILING, this.water + dT)
      const surround = this.inWater ? this.water : ROOM
      // Exact update of dθ/dt = (T − θ)/τ over one step.
      this.theta = surround + (this.theta - surround) * Math.exp(-this.dt / this.th.tau)
      this.time += this.dt
      this.acc -= this.dt
    }
  }

  /** The column has (almost) stopped: within half a division of the water temperature. */
  get settled() {
    const surround = this.inWater ? this.water : ROOM
    return Math.abs(surround - this.theta) < divisionValue(this.th) / 2
  }
}

/* ------------------------------------------------------------------------------------------
 * Textbook lab work (42-mavzu): air, cold water t₁, hot water t₂, and the two mixed, t₃.
 * ---------------------------------------------------------------------------------------- */

/** The textbook measures out 100 mL of cold water and 100 mL of hot water. */
export const MIX_VOLUME = 100
/** Heat capacity of the small bowl the hot water is poured into, J/°C (it starts at t₁). */
export const BOWL_HEAT_CAPACITY = 150

/** Steps of the lab work. */
export type MixStage = 'air' | 'cold' | 'hot' | 'mixed'
export const MIX_STAGES: MixStage[] = ['air', 'cold', 'hot', 'mixed']

/**
 * Temperature after pouring hot water (v₂ mL at t₂) into cold water (v₁ mL at t₁) in a bowl.
 * Heat given by the hot water = heat taken by the cold water and the bowl:
 *     t₃ = (c·m₁·t₁ + C_bowl·t₁ + c·m₂·t₂) / (c·m₁ + C_bowl + c·m₂)
 * Without the bowl and with equal amounts this is simply the average (t₁ + t₂) / 2.
 */
export function mixTemperature(t1: number, t2: number, v1 = MIX_VOLUME, v2 = MIX_VOLUME, bowl = BOWL_HEAT_CAPACITY): number {
  const c1 = (v1 / 1000) * WATER_C
  const c2 = (v2 / 1000) * WATER_C
  return (c1 * t1 + bowl * t1 + c2 * t2) / (c1 + bowl + c2)
}
