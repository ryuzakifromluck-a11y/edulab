/**
 * The ball and the ring (6-sinf, 10-mavzu: "Molekulalarning o'zaro ta'siri va harakati").
 *
 * The textbook's experiment: a metal ball just passes through a wire ring. After the ball is
 * heated it no longer passes: its particles move (vibrate) faster and push each other a little
 * further apart, so the ball has grown. When it cools down it passes again.
 *
 * Model
 * -----
 *  - Linear thermal expansion of steel: D(T) = D₀ · (1 + α · (T − T₀)), α = 1.2·10⁻⁵ 1/°C.
 *  - The ring stays at room temperature; the ball passes if D(T) < D_ring.
 *  - Heating by a spirit lamp and cooling in air (Newton's law): dT/dt = P/(m·c) − k·(T − T_room);
 *    dipping the ball into cold water cools it much faster.
 *  - The particles of the ball vibrate about their places; the size of the vibration grows with
 *    temperature (it is proportional to √T in kelvin).
 */

export const ROOM = 20
/** Steel: expansion coefficient (1/°C), density (kg/m³), specific heat (J/(kg·°C)). */
export const ALPHA = 1.2e-5
export const STEEL_DENSITY = 7800
export const STEEL_C = 460
/** Ball diameter at room temperature, mm, and the inner diameter of the ring, mm. */
export const BALL_D0 = 25.4
export const RING_D = 25.43
/** Heat from the spirit-lamp flame reaching the ball, W. */
export const FLAME_POWER = 60
/** Cooling constants in air and in cold water, 1/s. */
export const K_AIR = 0.0026
export const K_WATER = 0.2
export const WATER_T = 15

/** Mass of the ball, kg. */
export const ballMass = () => STEEL_DENSITY * (4 / 3) * Math.PI * (BALL_D0 / 2000) ** 3

/** Diameter of the ball at temperature T (°C), mm. */
export const ballDiameter = (T: number) => BALL_D0 * (1 + ALPHA * (T - ROOM))

/** The ball fits through the ring. */
export const passes = (T: number) => ballDiameter(T) < RING_D

/** Temperature above which the ball no longer passes, °C. */
export const stuckAbove = () => ROOM + (RING_D / BALL_D0 - 1) / ALPHA

/** Size of the particles' vibration compared with room temperature. */
export const vibration = (T: number) => Math.sqrt((T + 273.15) / (ROOM + 273.15))

export type BallPlace = 'flame' | 'air' | 'water'

/** Rate of change of the ball's temperature, °C/s. */
export function ballRate(T: number, place: BallPlace): number {
  const mc = ballMass() * STEEL_C
  if (place === 'flame') return FLAME_POWER / mc - K_AIR * (T - ROOM)
  if (place === 'water') return -K_WATER * (T - WATER_T)
  return -K_AIR * (T - ROOM)
}

/** Advance the temperature by `dt` seconds (small fixed steps). */
export function stepBall(T: number, place: BallPlace, dt: number): number {
  let t = T
  const h = 0.05
  for (let left = dt; left > 0; left -= h) t += ballRate(t, place) * Math.min(h, left)
  return t
}
