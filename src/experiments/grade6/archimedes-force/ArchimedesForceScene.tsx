import { BEAKER as BK, BeakerModel, DYNAMOMETER, DynamometerModel, dynamometerHookY } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import type { Body, Fluid, Reading } from '../../../engines/archimedesPrinciple'
import { DYNAMOMETER as DYN } from '../../../engines/grade6/archimedesForce'
import { Bench, LabLights } from '../../shared/three'
import { LabStand } from '../shared/Stand'

/** Model units per centimetre. */
const U = 0.07
const BEAKER_R_CM = 4.5
const BEAKER_H_CM = BK.height / U
const WATER_CM = 9
const S = 1.1
const BEAKER_Y = 0.73

export function ArchimedesForceScene({
  body,
  fluid,
  reading,
  depth,
  label,
}: {
  body: Body
  fluid: Fluid
  reading: Reading
  /** cm the clamp has been lowered below first contact. */
  depth: number
  label: string
}) {
  const h = body.height * U
  const r = Math.sqrt(body.volume / (Math.PI * body.height)) * U
  // The liquid rises by the displaced volume spread over the beaker.
  const riseCm = reading.displaced / (Math.PI * BEAKER_R_CM * BEAKER_R_CM)
  const levelCm = WATER_CM + riseCm
  const surfaceY = BEAKER_Y + BK.bottomY + levelCm * U
  // Where the bottom of the body would be if it followed the clamp; a floating body stops higher.
  const clampBottom = BEAKER_Y + BK.bottomY + (WATER_CM + riseCm) * U - depth * U + 0.0
  const bottom = reading.floating ? surfaceY - reading.submerged * h : clampBottom
  const fraction = reading.apparent / DYN.max
  const THREAD = 0.45
  const hookWorld = clampBottom + h + THREAD // the thread is taut while the dynamometer holds the body
  const dynOrigin = hookWorld - dynamometerHookY(fraction) * S
  const armY = dynOrigin + (DYNAMOMETER.zeroY + 0.38) * S + 0.1
  const slack = reading.floating
  return (
    <>
      <LabLights />
      <Bench width={3.6} depth={2} />
      <LabStand height={3.6} armY={armY} />
      <group position={[0, dynOrigin, 0]} scale={S}>
        <DynamometerModel fraction={fraction} labels={['0', '1', '2', '3', '4']} minor={10} />
      </group>
      {/* String: taut while the dynamometer holds the body, slack once it floats. */}
      <mesh position={[0, (hookWorld + (slack ? hookWorld - THREAD * 0.6 : bottom + h)) / 2, 0]}>
        <cylinderGeometry args={[0.004, 0.004, Math.max(0.01, slack ? THREAD * 0.6 : hookWorld - bottom - h), 6]} />
        <meshStandardMaterial color="#e8e2d0" />
      </mesh>
      <mesh position={[0, bottom + h / 2, 0]} castShadow>
        <cylinderGeometry args={[r, r, h, 32]} />
        <meshStandardMaterial color={body.color} metalness={body.id === 'aluminium' || body.id === 'brass' ? 0.55 : 0.05} roughness={body.id === 'glass' ? 0.1 : 0.45} transparent={body.id === 'glass'} opacity={body.id === 'glass' ? 0.8 : 1} />
      </mesh>
      <group position={[0, BEAKER_Y, 0]}>
        <BeakerModel level={levelCm / BEAKER_H_CM} radius={BEAKER_R_CM * U} liquid={fluid.color} liquidOpacity={0.45} />
      </group>
      <Label3D lines={[label]} position={[0.7, dynOrigin + 0.2, 0]} height={0.16} />
    </>
  )
}
