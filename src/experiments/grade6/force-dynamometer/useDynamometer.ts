import { useCallback, useMemo, useRef, useState } from 'react'
import { G_MOON, G6 } from '../../../engines/grade6/common'
import {
  BOARD_LOADS,
  BOARD_MASS,
  dynamometerById,
  frictionForce,
  FrictionPull,
  LOAD_MASS,
  overloaded,
  reading,
  rubberLength,
  rubberStretch,
  SCALE_LENGTH,
  SpringMotion,
  weight,
  type DynamometerType,
} from '../../../engines/grade6/dynamometer'
import { useAnimationFrame, useReducedMotion, useTicker } from '../../../lib/hooks'

export const SPEEDS = [0.25, 0.5, 1]
export const MAX_LOADS = 6
export type Place = 'earth' | 'moon'
/** The three parts of the textbook lab work: weight, friction, elastic force of rubber. */
export type Task = 'weight' | 'friction' | 'rubber'
export const TASKS: Task[] = ['weight', 'friction', 'rubber']
export const MAX_RUBBER_LOADS = 4
export const GRAVITY: Record<Place, number> = { earth: G6, moon: G_MOON }

const SAMPLE = 1 / 30
const WINDOW = 6

export interface FrictionRecord {
  /** Load on the board, kg */
  load: number
  /** N, as read while the board slides steadily */
  force: number
}

export interface RubberRecord {
  /** N */
  force: number
  /** cm */
  stretch: number
  folded: boolean
}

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
  const [task, setTaskState] = useState<Task>('weight')
  const [boardLoad, setBoardLoadState] = useState(0)
  const [folded, setFolded] = useState(false)
  const [frictionRecords, setFrictionRecords] = useState<FrictionRecord[]>([])
  const [rubberRecords, setRubberRecords] = useState<RubberRecord[]>([])
  const dyn = dynamometerById(dynId)
  const g = GRAVITY[place]
  const massKg = loads * LOAD_MASS

  const spring = useRef<SpringMotion>(null as unknown as SpringMotion)
  if (!spring.current) spring.current = new SpringMotion(massKg, dyn, g)
  const pull = useRef<FrictionPull>(null as unknown as FrictionPull)
  if (!pull.current) pull.current = new FrictionPull(boardLoad, dyn, g)
  const log = useRef<{ t: number; force: number }[]>([{ t: 0, force: 0 }])
  const time = useRef(0)
  const next = useRef(SAMPLE)

  useAnimationFrame((dt) => {
    const step = dt * speed
    if (task === 'friction') pull.current.advance(step)
    else spring.current.advance(step)
    time.current += step
    if (time.current >= next.current) {
      next.current += SAMPLE
      log.current.push({ t: time.current, force: task === 'friction' ? pull.current.force : spring.current.force })
      if (log.current.length > 2000) log.current.splice(0, 1000)
    }
  }, running)
  useTicker(15, running)

  const restartLog = () => {
    time.current = 0
    next.current = SAMPLE
    log.current = [{ t: 0, force: task === 'friction' ? pull.current.force : spring.current.force }]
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
      const v = Math.round(Math.min(task === 'rubber' ? MAX_RUBBER_LOADS : MAX_LOADS, Math.max(0, n)))
      setLoadsState(v)
      configure(v * LOAD_MASS, dyn, g)
    },
    [configure, dyn, g, task],
  )
  const setDyn = useCallback(
    (id: DynamometerType['id']) => {
      setDynState(id)
      spring.current.reset()
      pull.current.dyn = dynamometerById(id)
      pull.current.reset()
      configure(massKg, dynamometerById(id), g)
    },
    [configure, massKg, g],
  )
  const setPlace = useCallback(
    (p: Place) => {
      setPlaceState(p)
      pull.current.g = GRAVITY[p]
      configure(massKg, dyn, GRAVITY[p])
    },
    [configure, massKg, dyn],
  )

  const setBoardLoad = useCallback(
    (kg: number) => {
      const v = BOARD_LOADS.reduce((best, x) => (Math.abs(x - kg) < Math.abs(best - kg) ? x : best), BOARD_LOADS[0])
      setBoardLoadState(v)
      pull.current.loadKg = v
      pull.current.reset()
      time.current = 0
      next.current = SAMPLE
      log.current = [{ t: 0, force: 0 }]
      setRunning(true)
    },
    [],
  )

  const setTask = useCallback(
    (t: Task) => {
      setTaskState(t)
      spring.current.reset()
      pull.current.reset()
      if (t === 'rubber' && loads > MAX_RUBBER_LOADS) {
        setLoadsState(MAX_RUBBER_LOADS)
        spring.current.massKg = MAX_RUBBER_LOADS * LOAD_MASS
      }
      // Friction needs the 10 N dynamometer for the heavier loads.
      if (t === 'friction') {
        setDynState('d10')
        pull.current.dyn = dynamometerById('d10')
      }
      time.current = 0
      next.current = SAMPLE
      log.current = [{ t: 0, force: 0 }]
      setRunning(true)
    },
    [loads],
  )

  const s = spring.current
  const p = pull.current
  const F = task === 'friction' ? frictionForce(boardLoad, g) : weight(massKg, g)
  const liveForce = task === 'friction' ? p.force : s.force
  const shown = reading(liveForce, dyn)
  const settled =
    task === 'friction'
      ? p.moving && Math.abs(p.force - F) < dyn.division / 2
      : Math.abs(s.v) < 0.002 && Math.abs(s.force - Math.min(F, dyn.max * 1.05)) < dyn.division / 2
  const stretchM = task === 'friction' ? p.stretch : s.x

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
      p.reset()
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
    stretchCm: stretchM * 100,
    fraction: stretchM / SCALE_LENGTH,
    task,
    setTask,
    pull: p,
    boardLoad,
    setBoardLoad,
    boardMass: BOARD_MASS + boardLoad,
    boardMoving: p.moving,
    folded,
    setFolded,
    rubberLengthCm: rubberLength(s.force, folded) * 100,
    rubberStretchCm: rubberStretch(s.force, folded) * 100,
    frictionRecords,
    rubberRecords,
    over: overloaded(F, dyn),
    settled,
    windowData,
    records,
    record: () => {
      if (!settled || overloaded(F, dyn)) return
      if (task === 'friction') {
        setFrictionRecords((r) => [...r.filter((x) => x.load !== boardLoad), { load: boardLoad, force: shown }].sort((a, b) => a.load - b.load))
        return
      }
      if (task === 'rubber') {
        const stretch = Math.round(rubberStretch(F, folded) * 1000) / 10
        setRubberRecords((r) => [...r.filter((x) => x.force !== shown || x.folded !== folded), { force: shown, stretch, folded }].sort((a, b) => a.force - b.force))
        return
      }
      const mass = Math.round(massKg * 1000)
      setRecords((r) => [...r.filter((x) => x.mass !== mass || x.place !== place), { mass, force: shown, place }].sort((a, b) => a.mass - b.mass))
    },
    clearRecords: () => {
      if (task === 'friction') setFrictionRecords([])
      else if (task === 'rubber') setRubberRecords([])
      else setRecords([])
    },
  }
}

export type DynamometerController = ReturnType<typeof useDynamometer>
