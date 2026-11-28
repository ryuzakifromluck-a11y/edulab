import { useCallback, useMemo, useRef, useState } from 'react'
import { G_MOON, G6 } from '../../../engines/grade6/common'
import { dynamometerById, LOAD_MASS, overloaded, reading, SCALE_LENGTH, SpringMotion, weight, type DynamometerType } from '../../../engines/grade6/dynamometer'
import { useAnimationFrame, useReducedMotion, useTicker } from '../../../lib/hooks'

export const SPEEDS = [0.25, 0.5, 1]
export const MAX_LOADS = 6
export type Place = 'earth' | 'moon'
export const GRAVITY: Record<Place, number> = { earth: G6, moon: G_MOON }

const SAMPLE = 1 / 30
const WINDOW = 6

export interface ForceRecord {
  /** g */
  mass: number
  /** N, as read on the scale */
  force: number
  place: Place
}

export function useDynamometer() {
  const reduced = useReducedMotion()
  const [dynId, setDynState] = useState<DynamometerType['id']>('d4')
  const [loads, setLoadsState] = useState(2)
  const [place, setPlaceState] = useState<Place>('earth')
  const [running, setRunning] = useState(!reduced)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<ForceRecord[]>([])
  const dyn = dynamometerById(dynId)
  const g = GRAVITY[place]
  const massKg = loads * LOAD_MASS

  const spring = useRef<SpringMotion>(null as unknown as SpringMotion)
  if (!spring.current) spring.current = new SpringMotion(massKg, dyn, g)
  const log = useRef<{ t: number; force: number }[]>([{ t: 0, force: 0 }])
  const time = useRef(0)
  const next = useRef(SAMPLE)

  useAnimationFrame((dt) => {
    const s = spring.current
    const step = dt * speed
    s.advance(step)
    time.current += step
    if (time.current >= next.current) {
      next.current += SAMPLE
      log.current.push({ t: time.current, force: s.force })
      if (log.current.length > 2000) log.current.splice(0, 1000)
    }
  }, running)
  useTicker(15, running)

  const restartLog = () => {
    time.current = 0
    next.current = SAMPLE
    log.current = [{ t: 0, force: spring.current.force }]
  }

  const configure = useCallback((m: number, d: DynamometerType, gg: number) => {
    const s = spring.current
    s.massKg = m
    s.dyn = d
    s.g = gg
    restartLog()
  }, [])

  const setLoads = useCallback(
    (n: number) => {
      const v = Math.round(Math.min(MAX_LOADS, Math.max(0, n)))
      setLoadsState(v)
      configure(v * LOAD_MASS, dyn, g)
    },
    [configure, dyn, g],
  )
  const setDyn = useCallback(
    (id: DynamometerType['id']) => {
      setDynState(id)
      spring.current.reset()
      configure(massKg, dynamometerById(id), g)
    },
    [configure, massKg, g],
  )
  const setPlace = useCallback(
    (p: Place) => {
      setPlaceState(p)
      configure(massKg, dyn, GRAVITY[p])
    },
    [configure, massKg, dyn],
  )

  const s = spring.current
  const F = weight(massKg, g)
  const shown = reading(s.force, dyn)
  const settled = Math.abs(s.v) < 0.002 && Math.abs(s.force - Math.min(F, dyn.max * 1.05)) < dyn.division / 2

  const lastT = log.current[log.current.length - 1].t
  const windowData = useMemo(
    () => log.current.filter((p) => p.t >= lastT - WINDOW),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lastT, log.current.length],
  )

  return {
    spring: s,
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      s.reset()
      restartLog()
      setRunning(true)
    },
    speed,
    setSpeed,
    dyn,
    dynId,
    setDyn,
    loads,
    setLoads,
    place,
    setPlace,
    g,
    massKg,
    trueForce: F,
    shown,
    stretchCm: s.x * 100,
    fraction: s.x / SCALE_LENGTH,
    over: overloaded(F, dyn),
    settled,
    windowData,
    records,
    record: () => {
      if (!settled || overloaded(F, dyn)) return
      const mass = Math.round(massKg * 1000)
      setRecords((r) => [...r.filter((x) => x.mass !== mass || x.place !== place), { mass, force: shown, place }].sort((a, b) => a.mass - b.mass))
    },
    clearRecords: () => setRecords([]),
  }
}

export type DynamometerController = ReturnType<typeof useDynamometer>
