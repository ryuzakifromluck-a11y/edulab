import { useCallback, useMemo, useRef, useState } from 'react'
import { divisionValue, outOfRange, reading, ThermometerRun, thermometerById, type ThermometerType } from '../../../engines/grade6/thermometer'
import { useAnimationFrame, useReducedMotion, useTicker } from '../../../lib/hooks'

export const SPEEDS = [1, 2, 5, 10]
export const PRESETS = [
  { id: 'ice', t: 0 },
  { id: 'cold', t: 10 },
  { id: 'room', t: 22 },
  { id: 'warm', t: 40 },
  { id: 'hot', t: 70 },
] as const

const SAMPLE = 0.5
const MAX_LOG = 4000

export function useThermometer() {
  const reduced = useReducedMotion()
  const [thId, setThState] = useState<ThermometerType['id']>('lab')
  const [waterStart, setWaterStartState] = useState(40)
  const [heater, setHeaterState] = useState(false)
  const [inWater, setInWaterState] = useState(true)
  const [running, setRunning] = useState(!reduced)
  const [speed, setSpeed] = useState(2)
  const th = thermometerById(thId)

  const run = useRef<ThermometerRun>(null as unknown as ThermometerRun)
  if (!run.current) run.current = new ThermometerRun(waterStart, th)
  const log = useRef<{ t: number; water: number; reading: number }[]>([{ t: 0, water: waterStart, reading: run.current.theta }])
  const next = useRef(SAMPLE)

  useAnimationFrame((dt) => {
    const r = run.current
    r.advance(dt * speed)
    while (r.time >= next.current) {
      next.current += SAMPLE
      log.current.push({ t: r.time, water: r.water, reading: r.theta })
    }
    if (log.current.length > MAX_LOG) log.current.splice(0, log.current.length - MAX_LOG)
  }, running)
  useTicker(10, running)

  const restart = useCallback((start: number, type: ThermometerType) => {
    run.current.th = type
    run.current.reset(start)
    log.current = [{ t: 0, water: start, reading: run.current.theta }]
    next.current = SAMPLE
  }, [])

  const setWaterStart = useCallback(
    (v: number) => {
      setWaterStartState(v)
      restart(v, th)
    },
    [restart, th],
  )
  const setTh = useCallback(
    (id: ThermometerType['id']) => {
      setThState(id)
      restart(run.current.water, thermometerById(id))
    },
    [restart],
  )
  const setHeater = useCallback((on: boolean) => {
    run.current.heaterOn = on
    setHeaterState(on)
  }, [])
  const setInWater = useCallback((on: boolean) => {
    run.current.inWater = on
    setInWaterState(on)
  }, [])

  const r = run.current
  const lastT = log.current[log.current.length - 1].t
  const series = useMemo(
    () => {
      // Keep the chart light: at most ~400 points.
      const all = log.current
      const stride = Math.max(1, Math.ceil(all.length / 400))
      return all.filter((_, i) => i % stride === 0 || i === all.length - 1)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lastT, log.current.length],
  )

  return {
    run: r,
    th,
    thId,
    setTh,
    waterStart,
    setWaterStart,
    heater,
    setHeater,
    inWater,
    setInWater,
    running,
    togglePlay: () => setRunning((x) => !x),
    reset: () => {
      setHeater(false)
      setInWater(true)
      restart(waterStart, th)
      setRunning(true)
    },
    speed,
    setSpeed,
    time: r.time,
    water: r.water,
    theta: r.theta,
    shown: reading(r.theta, th),
    division: divisionValue(th),
    settled: r.settled,
    over: outOfRange(r.inWater ? r.water : r.theta, th),
    series,
  }
}

export type ThermometerController = ReturnType<typeof useThermometer>
