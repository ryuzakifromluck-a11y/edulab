/** Grade 6 sound phenomena (textbook topics 57–61). */

export const HEARING = { low: 16, high: 20000 }
export type Range = 'infra' | 'audible' | 'ultra'
export const soundRange = (f: number): Range => (f < HEARING.low ? 'infra' : f > HEARING.high ? 'ultra' : 'audible')

/** Frequency of the free end of a 1 mm steel ruler clamped with `lengthCm` sticking out. */
export const rulerFrequency = (lengthCm: number) => 0.815 / (lengthCm / 100) ** 2

export const CARRIERS = ['air', 'water', 'iron', 'vacuum'] as const
export type Carrier = (typeof CARRIERS)[number]
/** Speed of sound, m/s (textbook values; air depends on temperature). */
export function soundSpeed(carrier: Carrier, temperature = 20) {
  if (carrier === 'air') return 331.5 + 0.59 * temperature
  return carrier === 'water' ? 1440 : carrier === 'iron' ? 5850 : 0
}
export const travel = (distance: number, speed: number) => (speed > 0 ? distance / speed : Infinity)

// ── Pitch, loudness and timbre ──────────────────────────────────────────

export const TIMBRES = ['fork', 'string', 'reed'] as const
export type Timbre = (typeof TIMBRES)[number]
/** Strength of the fundamental and of the overtones 2ν, 3ν… */
export const OVERTONES: Record<Timbre, number[]> = { fork: [1], string: [1, 0.5, 0.3, 0.2], reed: [1, 0, 0.45, 0, 0.25] }

/** The shape of the vibration at time `t` seconds, between −amplitude and +amplitude. */
export function wave(timbre: Timbre, frequency: number, amplitude: number, t: number) {
  const parts = OVERTONES[timbre]
  const total = parts.reduce((a, b) => a + b, 0)
  return (amplitude * parts.reduce((sum, a, i) => sum + a * Math.sin(2 * Math.PI * frequency * (i + 1) * t), 0)) / total
}
/** Loudness in decibels for an amplitude of 1–100 % (illustrative: 100 % = 60 dB). */
export const loudness = (amplitude: number) => (amplitude <= 0 ? 0 : 60 + 20 * Math.log10(amplitude / 100))

// ── Echo ────────────────────────────────────────────────────────────────

export const PLACES = ['cliff', 'sea'] as const
export type Place = (typeof PLACES)[number]
export const echoSpeed = (place: Place, temperature: number) => (place === 'sea' ? 1500 : soundSpeed('air', temperature))
export const echoTime = (distance: number, speed: number) => (2 * distance) / speed
/** The ear separates two sounds about a tenth of a second apart. */
export const heardApart = (time: number) => time >= 0.1

// ── Absorption ──────────────────────────────────────────────────────────

export const WALLS = ['concrete', 'brick', 'glass', 'carpet', 'wool'] as const
export type Wall = (typeof WALLS)[number]
/** Share of sound energy absorbed at 500 Hz (textbook table 6). */
export const ABSORB: Record<Wall, number> = { concrete: 0.02, brick: 0.03, glass: 0.03, carpet: 0.21, wool: 0.51 }
export const remaining = (wall: Wall, bounces: number) => (1 - ABSORB[wall]) ** bounces * 100
export const HARMFUL_DB = 80
