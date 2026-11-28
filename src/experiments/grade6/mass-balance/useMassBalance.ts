import { useCallback, useRef, useState } from 'react'
import { BalanceBeam, BALANCED_TILT, leaning, objectById, restTilt, sumWeights, WEIGHT_SET, type WeighObject } from '../../../engines/grade6/balance'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]

/** Indices of WEIGHT_SET that make up `total` grams, largest first (exact for this set to 0.1 g). */
export function decompose(total: number): number[] {
  const used: number[] = []
  let left = Math.round(total * 10) / 10
  WEIGHT_SET.forEach((w, i) => {
    if (w <= left + 1e-9) {
      used.push(i)
      left = Math.round((left - w) * 10) / 10
    }
  })
  return used
}

export interface MassRecord {
  object: WeighObject['id']
  mass: number
}

/**
 * Pan balance: the object sits on the left pan, the student puts weights on the right pan.
 * The beam swings with damping every animation frame.
 */
export function useMassBalance() {
  const [objectId, setObjectState] = useState<WeighObject['id']>('eraser')
  const [onPan, setOnPan] = useState<number[]>([])
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<MassRecord[]>([])
  const beam = useRef(new BalanceBeam())

  const object = objectById(objectId)
  const weights = sumWeights(onPan)
  beam.current.setLoads(object.mass, weights)

  useAnimationFrame((dt) => beam.current.advance(dt * speed), running)
  useTicker(15, running)

  const toggleWeight = useCallback((i: number) => {
    setOnPan((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i].sort((a, b) => a - b)))
  }, [])

  const setObject = useCallback((id: WeighObject['id']) => {
    setObjectState(id)
    setOnPan([])
  }, [])

  const setWeights = useCallback((total: number) => setOnPan(decompose(total)), [])

  const rest = restTilt(object.mass, weights)
  const balanced = leaning(object.mass, weights) === 'balanced'
  const settled = Math.abs(beam.current.tiltDeg - rest) < 0.3 && Math.abs(beam.current.omega) < 0.05

  const record = () => {
    if (!balanced) return
    setRecords((r) => [...r.filter((x) => x.object !== objectId), { object: objectId, mass: weights }])
  }

  return {
    beam: beam.current,
    tilt: beam.current.tiltDeg,
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      setOnPan([])
      beam.current.reset()
    },
    speed,
    setSpeed,
    objectId,
    object,
    setObject,
    onPan,
    toggleWeight,
    clearPan: () => setOnPan([]),
    weights,
    setWeights,
    rest,
    lean: leaning(object.mass, weights),
    balanced,
    settled,
    canRecord: balanced && settled,
    record,
    records,
    clearRecords: () => setRecords([]),
    balancedTilt: BALANCED_TILT,
  }
}

export type MassBalanceController = ReturnType<typeof useMassBalance>
