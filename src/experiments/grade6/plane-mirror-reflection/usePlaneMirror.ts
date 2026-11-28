import { useCallback, useRef, useState } from 'react'
import { distanceToMirror, imagePoint, traceRay, unit, type Vec2 } from '../../../engines/grade6/planeMirror'
import { useAnimationFrame } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]
export type MirrorMode = 'ray' | 'image'
/** Degrees per second the light box sweeps when playing. */
const SWEEP = 8

export interface AngleRecord {
  alpha: number
  beta: number
}

export function usePlaneMirror() {
  const [incidence, setIncidenceRaw] = useState(35)
  const inc = useRef(35)
  const dir = useRef(1)
  const [mirrorTurn, setMirrorTurn] = useState(0)
  const [mode, setMode] = useState<MirrorMode>('ray')
  const [objectDist, setObjectDist] = useState(8)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<AngleRecord[]>([])

  const setIncidence = useCallback((v: number) => {
    inc.current = v
    setIncidenceRaw(v)
  }, [])

  // Play sweeps the light box back and forth between 5° and 75°.
  useAnimationFrame((dt) => {
    let v = inc.current + dir.current * dt * speed * SWEEP
    if (v > 75) {
      v = 75
      dir.current = -1
    } else if (v < 5) {
      v = 5
      dir.current = 1
    }
    setIncidence(v)
  }, running)

  const ray = traceRay({ incidence, mirrorTurn })
  // Image mode: a candle `objectDist` cm in front of the mirror, a little to the left.
  const normal = unit(90 + mirrorTurn)
  const along: Vec2 = [normal[1], -normal[0]]
  const candle: Vec2 = [along[0] * -3 + normal[0] * objectDist, along[1] * -3 + normal[1] * objectDist]
  const image = imagePoint(candle, normal)

  return {
    incidence,
    setIncidence: (v: number) => setIncidence(Math.round(v)),
    mirrorTurn,
    setMirrorTurn,
    mode,
    setMode,
    objectDist,
    setObjectDist,
    running,
    togglePlay: () => {
      setMode('ray')
      setRunning((r) => !r)
    },
    reset: () => {
      setRunning(false)
      setIncidence(35)
      setMirrorTurn(0)
    },
    speed,
    setSpeed,
    ray,
    normal,
    candle,
    image,
    objectToMirror: distanceToMirror(candle, normal),
    imageToMirror: distanceToMirror(image, normal),
    records,
    record: () => {
      const a = Math.round(ray.alpha)
      setRecords((r) => [...r.filter((x) => Math.round(x.alpha) !== a), { alpha: ray.alpha, beta: ray.beta }].sort((x, y) => x.alpha - y.alpha))
    },
    clearRecords: () => setRecords([]),
  }
}

export type PlaneMirrorController = ReturnType<typeof usePlaneMirror>
