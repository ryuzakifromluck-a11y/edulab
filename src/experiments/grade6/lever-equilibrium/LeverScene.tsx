import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { LEVER, LeverModel } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import type { LeverMotion, LeverSide } from '../../../engines/grade6/lever'
import { Bench, LabLights } from '../../shared/three'

const S = 1.6
const HOLE_TAGS = [2, 4, 6, 8]

export function LeverScene({ motion, left, right, labels }: { motion: LeverMotion; left: LeverSide; right: LeverSide; labels: { left: string; right: string } }) {
  const [theta, setTheta] = useState(motion.theta)
  const last = useRef(motion.theta)
  useFrame(() => {
    if (Math.abs(motion.theta - last.current) > 0.0003) {
      last.current = motion.theta
      setTheta(motion.theta)
    }
  })
  const axisY = 0.77 * S + LEVER.axisY * S
  const tag = (side: -1 | 1, n: number): [number, number, number] => {
    const d = side * n * LEVER.spacing * S
    return [d * Math.cos(theta), axisY + d * Math.sin(theta) + 0.12, 0.08]
  }
  return (
    <>
      <LabLights />
      <Bench width={4} depth={2} />
      <group position={[0, 0.77 * S, 0]} scale={S}>
        <LeverModel tilt={theta} left={left} right={right} />
      </group>
      {HOLE_TAGS.flatMap((n) =>
        ([-1, 1] as const).map((s) => (
          <Label3D key={`${s}${n}`} lines={[String(n)]} position={tag(s, n)} height={0.07} color="#e8ecf3" background="rgba(0,0,0,0.45)" border="rgba(0,0,0,0)" font="600 34px Inter Variable, sans-serif" />
        )),
      )}
      <Label3D lines={[labels.left]} position={[-0.95, axisY + 0.55, 0]} height={0.2} />
      <Label3D lines={[labels.right]} position={[0.95, axisY + 0.55, 0]} height={0.2} />
    </>
  )
}
