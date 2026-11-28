import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { divisionValue, mixTemperature, outOfRange, reading, ROOM, ThermometerRun, thermometerById, type MixStage, type ThermometerType } from '../../../engines/grade6/thermometer'
import { useAnimationFrame, useReducedMotion, useTicker } from '../../../lib/hooks'

export const SPEEDS = [1, 2, 5, 10]
export const PRESETS = [
  { id: 'ice', t: 0 },
  { id: 'cold', t: 10 },
  { id: 'room', t: 22 },
  { id: 'warm', t: 40 },
  { id: 'hot', t: 70 },
] as const

/** Heating and cooling of one beaker, or the textbook lab work: air, cold, hot, mixed. */
export type ThermoTask = 'heating' | 'mixing'

export interface MixRecord {
  t1: number
  t2: number
  t3: number
}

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
  const [task, setTaskState] = useState<ThermoTask>('heating')
  const [cold, setColdState] = useState(18)
  const [hot, setHotState] = useState(70)
  const [stage, setStageState] = useState<MixStage>('air')
  /** Readings the student has taken in this run of the lab work. */
  const [taken, setTaken] = useState<Partial<Record<MixStage, number>>>({})
  const [mixRecords, setMixRecords] = useState<MixRecord[]>([])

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

  /** Put the thermometer where the current step of the lab work needs it. */
  const goStage = (st: MixStage, coldT: number, hotT: number) => {
    const r = run.current
    r.heaterOn = false
    setHeaterState(false)
    if (st === 'air') {
      r.inWater = false
      r.water = ROOM
      r.theta = ROOM + 3 // the thermometer was in a warm hand / cupboard
    } else if (st === 'cold') {
      r.inWater = true
      r.water = coldT
    } else if (st === 'hot') {
      r.inWater = true
      r.water = hotT
    } else {
      r.inWater = true
      r.water = mixTemperature(coldT, hotT)
    }
    setInWaterState(r.inWater)
    setStageState(st)
    if (st === 'air') setTaken({})
  }

  const setTask = (tk: ThermoTask) => {
    setTaskState(tk)
    if (tk === 'mixing') goStage('air', cold, hot)
    else {
      restart(waterStart, th)
      run.current.inWater = true
      setInWaterState(true)
    }
    setRunning(true)
  }
  const setStage = (st: MixStage) => goStage(st, cold, hot)
  const setCold = (v: number) => {
    setColdState(v)
    if (stage === 'cold' || stage === 'mixed') goStage(stage, v, hot)
  }
  const setHot = (v: number) => {
    setHotState(v)
    if (stage === 'hot' || stage === 'mixed') goStage(stage, cold, v)
  }

  const r = run.current
  const mixSettled = task === 'mixing' && r.settled
  const shownNow = reading(r.theta, th)
  // Write each settled reading into the lab table (t₀ air, t₁, t₂, t₃).
  useEffect(() => {
    if (!mixSettled) return
    setTaken((prev) => (prev[stage] === shownNow ? prev : { ...prev, [stage]: shownNow }))
  }, [mixSettled, stage, shownNow])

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
    task,
    setTask,
    cold,
    setCold,
    hot,
    setHot,
    stage,
    setStage,
    taken,
    mixPredicted: mixTemperature(cold, hot),
    mixRecords,
    recordMix: () => {
      const t1 = taken.cold
      const t2 = taken.hot
      const t3 = taken.mixed
      if (t1 === undefined || t2 === undefined || t3 === undefined) return
      setMixRecords((rs) => [...rs.filter((x) => x.t2 !== t2 || x.t1 !== t1), { t1, t2, t3 }].sort((a, b) => a.t2 - b.t2))
    },
  }
}

export type ThermometerController = ReturnType<typeof useThermometer>
