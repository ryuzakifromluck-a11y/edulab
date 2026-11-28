import { useCallback, useRef, useState } from 'react'
import { depthCurve, g6BodyById, g6FluidById, measuredForce, theoryForce } from '../../../engines/grade6/archimedesForce'
import { useAnimationFrame } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]
/** cm per second the clamp is lowered at 1×. */
const LOWER_SPEED = 1.2
/** How far below first contact the body can be lowered, beyond its own height, cm. */
export const EXTRA_DEPTH = 2

export function useArchimedesForce() {
  const [bodyId, setBodyState] = useState('aluminium')
  const [fluidId, setFluidState] = useState('water')
  const [depth, setDepthRaw] = useState(0)
  const depthRef = useRef(0)
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)

  const body = g6BodyById(bodyId)
  const fluid = g6FluidById(fluidId)
  const maxDepth = body.height + EXTRA_DEPTH

  const setDepth = useCallback((v: number) => {
    depthRef.current = v
    setDepthRaw(v)
  }, [])

  useAnimationFrame((dt) => {
    const next = Math.min(maxDepth, depthRef.current + dt * speed * LOWER_SPEED)
    setDepth(next)
    if (next >= maxDepth) setRunning(false)
  }, running)

  const m = measuredForce(body, fluid, depth)
  // Both are a few dozen engine calls: cheap enough to recompute on every render.
  const curve = depthCurve(body, fluid)
  const fluidsFull = ['water', 'saltWater', 'oil'].map((id) => ({ id, ...measuredForce(body, g6FluidById(id), body.height) }))

  return {
    bodyId,
    setBody: (id: string) => {
      setBodyState(id)
      setDepth(0)
      setRunning(false)
    },
    fluidId,
    setFluid: (id: string) => setFluidState(id),
    body,
    fluid,
    depth,
    setDepth: (v: number) => setDepth(Math.min(maxDepth, Math.max(0, v))),
    maxDepth,
    running,
    togglePlay: () => {
      if (!running && depthRef.current >= maxDepth) setDepth(0)
      setRunning((r) => !r)
    },
    reset: () => {
      setRunning(false)
      setDepth(0)
    },
    speed,
    setSpeed,
    reading: m.reading,
    pAir: m.pAir,
    pLiquid: m.pLiquid,
    force: m.force,
    theory: theoryForce(fluid.density, m.reading.displaced),
    curve,
    fluidsFull,
  }
}

export type ArchimedesForceController = ReturnType<typeof useArchimedesForce>
