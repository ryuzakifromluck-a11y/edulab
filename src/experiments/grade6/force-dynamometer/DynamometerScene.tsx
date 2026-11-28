import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { DynamometerModel, HangingWeight } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import type { DynamometerType, SpringMotion } from '../../../engines/grade6/dynamometer'
import { SCALE_LENGTH } from '../../../engines/grade6/dynamometer'
import { Bench, LabLights } from '../../shared/three'
import { LabStand } from '../shared/Stand'

const S = 1.0
const TOP = 3.2

/** Scale numbers for a dynamometer: every newton on the 4 N one, every 2 N on the 10 N one. */
export const scaleLabels = (d: DynamometerType) => (d.max <= 4 ? ['0', '1', '2', '3', '4'] : ['0', '2', '4', '6', '8', '10'])

export function DynamometerScene({ spring, dyn, loads, label, place }: { spring: SpringMotion; dyn: DynamometerType; loads: number; label: string; place: string }) {
  const [x, setX] = useState(spring.x)
  const last = useRef(spring.x)
  useFrame(() => {
    if (Math.abs(spring.x - last.current) > 1e-5) {
      last.current = spring.x
      setX(spring.x)
    }
  })
  const labels = scaleLabels(dyn)
  const minor = dyn.max / (labels.length - 1) / dyn.division
  return (
    <>
      <LabLights />
      <Bench width={3.6} depth={2} />
      <LabStand height={TOP + 0.15} armY={TOP} />
      <group position={[0, TOP - 0.1 - 0.84 * S, 0]} scale={S}>
        <DynamometerModel fraction={x / SCALE_LENGTH} labels={labels} minor={minor}>
          {loads > 0 && <HangingWeight count={loads} />}
        </DynamometerModel>
      </group>
      <Label3D lines={[place, label]} position={[0.7, TOP - 0.5, 0]} height={0.32} />
    </>
  )
}
