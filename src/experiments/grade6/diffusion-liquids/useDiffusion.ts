import { useCallback, useMemo, useRef, useState } from 'react'
import { BEAKER, DyeCloud, diffusionCoefficient, dyeById, mixingTime, rmsDistance, type Dye } from '../../../engines/grade6/diffusion'
import { useAnimationFrame, useReducedMotion, useTicker } from '../../../lib/hooks'

/** Time-lapse: one second on screen is this many seconds of real diffusion (30 min) at speed 1×. */
export const BASE_LAPSE = 1800
export const SPEEDS = [0.5, 1, 2, 4]
export const PARTICLES = 450
const SAMPLE_H = 0.25 // hours between chart samples
const MAX_HOURS = 72

export interface DiffusionSample {
  h: number
  cold: number
  hot: number
  coldTheory: number
  hotTheory: number
}

/**
 * Two beakers side by side, cold and hot water, with the same drop of dye.
 * The random walks run every animation frame; React refreshes the numbers at ~10 Hz.
 */
export function useDiffusion() {
  const reduced = useReducedMotion()
  const [tempCold, setTempColdState] = useState(10)
  const [tempHot, setTempHotState] = useState(70)
  const [dyeId, setDyeState] = useState<Dye['id']>('permanganate')
  const [speed, setSpeed] = useState(1)
  const [running, setRunning] = useState(!reduced)

  const dye = dyeById(dyeId)
  const dCold = diffusionCoefficient(dye, tempCold)
  const dHot = diffusionCoefficient(dye, tempHot)

  const clouds = useRef<{ cold: DyeCloud; hot: DyeCloud } | null>(null)
  if (!clouds.current) clouds.current = { cold: new DyeCloud(dCold, PARTICLES, BEAKER, 11), hot: new DyeCloud(dHot, PARTICLES, BEAKER, 23) }
  const log = useRef<DiffusionSample[]>([{ h: 0, cold: 0, hot: 0, coldTheory: 0, hotTheory: 0 }])
  const [, force] = useState(0)

  const restart = useCallback(() => {
    clouds.current!.cold.reset()
    clouds.current!.hot.reset()
    log.current = [{ h: 0, cold: 0, hot: 0, coldTheory: 0, hotTheory: 0 }]
    force((n) => n + 1)
  }, [])

  const c = clouds.current
  c.cold.D = dCold
  c.hot.D = dHot
  const hours = c.cold.time / 3600
  const allMixed = c.cold.mixedPercent() > 98 && c.hot.mixedPercent() > 98

  useAnimationFrame((dt) => {
    const sim = dt * BASE_LAPSE * speed
    c.cold.advance(sim)
    c.hot.advance(sim)
    const last = log.current[log.current.length - 1]
    const h = c.cold.time / 3600
    if (h - last.h >= SAMPLE_H) {
      log.current.push({
        h,
        cold: c.cold.rms() * 100,
        hot: c.hot.rms() * 100,
        coldTheory: rmsDistance(c.cold.D, c.cold.time) * 100,
        hotTheory: rmsDistance(c.hot.D, c.hot.time) * 100,
      })
    }
    if (h >= MAX_HOURS || (c.cold.mixedPercent() > 99 && c.hot.mixedPercent() > 99)) setRunning(false)
  }, running)
  useTicker(10, running)

  const setTempCold = useCallback(
    (v: number) => {
      setTempColdState(v)
      restart()
    },
    [restart],
  )
  const setTempHot = useCallback(
    (v: number) => {
      setTempHotState(v)
      restart()
    },
    [restart],
  )
  const setDye = useCallback(
    (v: Dye['id']) => {
      setDyeState(v)
      restart()
    },
    [restart],
  )

  const lastH = log.current[log.current.length - 1].h
  const series = useMemo(
    () => [...log.current],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lastH, log.current.length],
  )

  return {
    clouds: c,
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      restart()
      setRunning(true)
    },
    speed,
    setSpeed,
    tempCold,
    setTempCold,
    tempHot,
    setTempHot,
    dyeId,
    setDye,
    dye,
    dCold,
    dHot,
    hours,
    coldSpread: c.cold.rms() * 100,
    hotSpread: c.hot.rms() * 100,
    coldMixed: c.cold.mixedPercent(),
    hotMixed: c.hot.mixedPercent(),
    allMixed,
    mixHoursCold: mixingTime(dCold, BEAKER.radius, BEAKER.height) / 3600,
    mixHoursHot: mixingTime(dHot, BEAKER.radius, BEAKER.height) / 3600,
    series,
  }
}

export type DiffusionController = ReturnType<typeof useDiffusion>
