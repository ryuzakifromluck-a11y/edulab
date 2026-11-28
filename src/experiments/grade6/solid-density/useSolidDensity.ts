import { useCallback, useRef, useState } from 'react'
import {
  blockVolume,
  closestMaterial,
  cylinderLevel,
  densityOf,
  g6SolidById,
  measuredDensity,
  rulerReadings,
  scaleReading,
  weightsFor,
  type BodyKind,
  type G6Material,
  type G6SolidId,
} from '../../../engines/grade6/solidDensity'
import { useAnimationFrame, useReducedMotion } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]
/** Seconds the body takes to go fully under water at 1×. */
const LOWER_TIME = 4

/** Block: measure with the ruler, then weigh. Odd shape: weigh, then lower into the water. */
export type DensityStep = 'measure' | 'weigh' | 'immerse'

export const STEPS: Record<BodyKind, DensityStep[]> = {
  block: ['measure', 'weigh'],
  irregular: ['weigh', 'immerse'],
}

export interface DensityRecord {
  body: G6SolidId
  mass: number
  volume: number
  rho: number
  material: G6Material
}

/**
 * The textbook's laboratory work (17-mavzu). Part 1, a rectangular block: measure l₁, l₂, l₃
 * with a ruler, then find the mass on the beam balance. Part 2, a body with an odd shape:
 * weigh it, then lower it on a thread into the measuring cylinder. ρ = m / V.
 */
export function useSolidDensity() {
  const reduced = useReducedMotion()
  const [bodyId, setBodyState] = useState<G6SolidId>('woodBlock')
  const [v1, setV1State] = useState(50)
  const [step, setStepState] = useState<DensityStep>('measure')
  const [lowered, setLoweredRaw] = useState(0)
  const loweredRef = useRef(0)
  const setLoweredState = useCallback((v: number) => {
    loweredRef.current = v
    setLoweredRaw(v)
  }, [])
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<DensityRecord[]>([])

  const body = g6SolidById(bodyId)
  const kind = body.kind
  const mass = scaleReading(body)
  const weights = weightsFor(mass)
  const dims = rulerReadings(body)
  const v2 = kind === 'irregular' && step === 'immerse' ? cylinderLevel(v1, body, lowered) : v1

  let volume: number | null = null
  let rho: number | null = null
  if (kind === 'block' && dims) {
    volume = blockVolume(dims)
    if (step === 'weigh') rho = densityOf(mass, volume)
  } else if (step === 'immerse' && lowered >= 1) {
    volume = v2 - v1
    rho = measuredDensity(mass, v1, v2)
  }

  useAnimationFrame(
    (dt) => {
      const next = Math.min(1, loweredRef.current + (dt * speed) / LOWER_TIME)
      setLoweredState(next)
      if (next >= 1) setRunning(false)
    },
    running && step === 'immerse',
  )

  const setBody = useCallback(
    (id: G6SolidId) => {
      setBodyState(id)
      setStepState(STEPS[g6SolidById(id).kind][0])
      setLoweredState(0)
      setRunning(false)
    },
    [setLoweredState],
  )

  const setV1 = useCallback(
    (v: number) => {
      setV1State(Math.round(v))
      setLoweredState(0)
    },
    [setLoweredState],
  )

  const setStep = (s: DensityStep) => {
    if (!STEPS[kind].includes(s)) return
    setStepState(s)
    if (s !== 'immerse') setLoweredState(0)
    setRunning(false)
  }

  const setLowered = (v: number) => {
    if (kind !== 'irregular') return
    setStepState('immerse')
    setLoweredState(Math.min(1, Math.max(0, v)))
  }

  const togglePlay = () => {
    if (running) return setRunning(false)
    if (kind === 'block') {
      // Play moves the block from the ruler to the balance.
      setStepState('weigh')
      return
    }
    if (step === 'weigh') setStepState('immerse')
    if (lowered >= 1) setLoweredState(0)
    setRunning(true)
  }

  const record = () => {
    if (rho === null || volume === null) return
    setRecords((r) => [
      ...r.filter((x) => x.body !== bodyId),
      {
        body: bodyId,
        mass,
        volume: volume!,
        rho: rho!,
        material: closestMaterial(rho!),
      },
    ])
  }

  return {
    bodyId,
    setBody,
    body,
    kind,
    steps: STEPS[kind],
    mass,
    weights,
    dims,
    v1,
    setV1,
    v2,
    volume,
    rho,
    guess: rho !== null ? closestMaterial(rho) : null,
    step,
    setStep,
    lowered,
    setLowered,
    running,
    togglePlay,
    reset: () => {
      setRunning(false)
      setStepState(STEPS[kind][0])
      setLoweredState(0)
    },
    speed,
    setSpeed,
    records,
    record,
    reducedMotion: reduced,
  }
}

export type SolidDensityController = ReturnType<typeof useSolidDensity>
