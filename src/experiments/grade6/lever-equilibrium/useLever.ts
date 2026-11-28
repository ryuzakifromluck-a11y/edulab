import { useCallback, useRef, useState } from 'react'
import { armLength, isBalanced, LeverMotion, moment, restTilt, sideForce, type LeverSide } from '../../../engines/grade6/lever'
import { useAnimationFrame, useTicker } from '../../../lib/hooks'

export const SPEEDS = [0.5, 1, 2]

export interface LeverRecord {
  left: LeverSide
  right: LeverSide
}

export function useLever() {
  const [left, setLeftState] = useState<LeverSide>({ loads: 2, hole: 3 })
  const [right, setRightState] = useState<LeverSide>({ loads: 1, hole: 4 })
  const [running, setRunning] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [records, setRecords] = useState<LeverRecord[]>([])
  const motion = useRef(new LeverMotion())
  motion.current.set(left, right)

  useAnimationFrame((dt) => motion.current.advance(dt * speed), running)
  useTicker(15, running)

  const setLeft = useCallback((p: Partial<LeverSide>) => setLeftState((s) => ({ ...s, ...p })), [])
  const setRight = useCallback((p: Partial<LeverSide>) => setRightState((s) => ({ ...s, ...p })), [])

  const balanced = isBalanced(left, right)
  const m = motion.current
  const settled = Math.abs(m.tiltDeg - restTilt(left, right)) < 0.3 && Math.abs(m.omega) < 0.02
  const key = (r: LeverRecord) => `${r.left.loads}@${r.left.hole}|${r.right.loads}@${r.right.hole}`

  return {
    motion: m,
    tilt: m.tiltDeg,
    running,
    togglePlay: () => setRunning((r) => !r),
    reset: () => {
      setLeftState({ loads: 2, hole: 3 })
      setRightState({ loads: 1, hole: 4 })
      m.reset()
    },
    speed,
    setSpeed,
    left,
    right,
    setLeft,
    setRight,
    F1: sideForce(left),
    F2: sideForce(right),
    l1: armLength(left.hole),
    l2: armLength(right.hole),
    M1: moment(left),
    M2: moment(right),
    balanced,
    settled,
    rest: restTilt(left, right),
    canRecord: balanced && settled && sideForce(left) > 0,
    records,
    record: () => {
      if (!balanced) return
      const r = { left: { ...left }, right: { ...right } }
      setRecords((rs) => (rs.some((x) => key(x) === key(r)) ? rs : [...rs, r]))
    },
    clearRecords: () => setRecords([]),
  }
}

export type LeverController = ReturnType<typeof useLever>
