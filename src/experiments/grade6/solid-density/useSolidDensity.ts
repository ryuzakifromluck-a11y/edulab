import { useCallback, useRef, useState } from 'react'
import { closestMaterial, cylinderLevel, g6SolidById, measuredDensity, scaleReading, type G6SolidId } from '../../../engines/grade6/solidDensity'
import { useAnimationFrame, useReducedMotion } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]
/** Seconds the body takes to go fully under water at 1×. */
const LOWER_TIME = 4

export type DensityStep = 'weigh' | 'immerse'

export interface DensityRecord {
  material: G6SolidId
  rho: number
}

/**
 * Step 1: weigh the body on the electronic scale. Step 2: lower it on a thread into the
 * measuring cylinder and read how far the water rises. ρ = m / (V₂ − V₁).
 */
export function useSolidDensity() {
  const reduced = useReducedMotion()
  const [material, setMaterialState] = useState<G6SolidId>('aluminium')
  const [v1, setV1State] = useState(50)
  const [step, setStep] = useState<DensityStep>('weigh')
  const [lowered, setLoweredRaw] = useState(0)
  const loweredRef = useRef(0)
  const setLoweredState = useCallback((v: number) => {
    loweredRef.current = v
    setLoweredRaw(v)
  }, [])
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<DensityRecord[]>([])

  const solid = g6SolidById(material)
  const mass = scaleReading(solid)
  const v2 = step === 'immerse' ? cylinderLevel(v1, solid, lowered) : v1
  const rho = step === 'immerse' && lowered >= 1 ? measuredDensity(mass, v1, v2) : null

  useAnimationFrame((dt) => {
    const next = Math.min(1, loweredRef.current + (dt * speed) / LOWER_TIME)
    setLoweredState(next)
    if (next >= 1) setRunning(false)
  }, running && step === 'immerse')

  const setMaterial = useCallback((m: G6SolidId) => {
    setMaterialState(m)
    setStep('weigh')
    setLoweredState(0)
    setRunning(false)
  }, [setLoweredState])

  const setV1 = useCallback(
    (v: number) => {
      setV1State(Math.round(v))
      setLoweredState(0)
    },
    [setLoweredState],
  )

  const setLowered = useCallback(
    (v: number) => {
      setStep('immerse')
      setLoweredState(Math.min(1, Math.max(0, v)))
    },
    [setLoweredState],
  )

  const togglePlay = () => {
    if (running) return setRunning(false)
    if (step === 'weigh') setStep('immerse')
    if (lowered >= 1) setLoweredState(0)
    setRunning(true)
  }

  const record = () => {
    if (rho === null) return
    setRecords((r) => [...r.filter((x) => x.material !== material), { material, rho }])
  }

  return {
    material,
    setMaterial,
    solid,
    mass,
    v1,
    setV1,
    v2,
    volume: v2 - v1,
    rho,
    guess: rho !== null ? closestMaterial(rho) : null,
    step,
    setStep: (s: DensityStep) => {
      setStep(s)
      if (s === 'weigh') setLoweredState(0)
      setRunning(false)
    },
    lowered,
    setLowered,
    running,
    togglePlay,
    reset: () => {
      setRunning(false)
      setStep('weigh')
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
