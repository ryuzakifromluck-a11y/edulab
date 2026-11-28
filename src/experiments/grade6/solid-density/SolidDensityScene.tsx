import { CYLINDER, cylinderY, ElectronicScaleModel, MeasuringCylinderModel } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import type { SolidSample } from '../../../engines/densityMeasurement'
import { Bench, LabLights } from '../../shared/three'

/** Model volume (units³) of 1 cm³ in the cylinder: cross-section × height of 1 mL. */
const UNIT_PER_CM3 = Math.PI * CYLINDER.r * CYLINDER.r * CYLINDER.mlHeight
const BODY_R = 0.12
/** Irregular samples (stone, glass) are wider pebbles. */
const PEBBLE_R = 0.15
const CYL_X = 0.45
const CYL_SCALE = 1.3
const SCALE_X = -0.85

/** Height of the body in model units so that its model volume matches its real volume. */
export function bodyHeight(s: SolidSample) {
  const v = s.volume * UNIT_PER_CM3
  if (s.dims) return v / (Math.PI * BODY_R * BODY_R)
  // Irregular samples: a dodecahedron of circumradius PEBBLE_R (volume 2.786 R³) stretched upright.
  return (v / (2.786 * PEBBLE_R ** 3)) * PEBBLE_R * 2
}

function Body({ s }: { s: SolidSample }) {
  const h = bodyHeight(s)
  const metal = s.id === 'aluminium' || s.id === 'steel' || s.id === 'brass'
  if (s.dims) {
    return (
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[BODY_R, BODY_R, h, 32]} />
        <meshStandardMaterial color={s.color} metalness={metal ? 0.6 : 0.05} roughness={metal ? 0.3 : 0.8} />
      </mesh>
    )
  }
  return (
    <mesh position={[0, h / 2, 0]} scale={[1, h / (PEBBLE_R * 2), 1]} castShadow>
      <dodecahedronGeometry args={[PEBBLE_R, 0]} />
      <meshStandardMaterial color={s.color} roughness={s.id === 'glass' ? 0.1 : 0.9} transparent={s.id === 'glass'} opacity={s.id === 'glass' ? 0.75 : 1} flatShading />
    </mesh>
  )
}

export function SolidDensityScene({
  solid,
  step,
  lowered,
  level,
  massLabel,
  levelLabel,
}: {
  solid: SolidSample
  step: 'weigh' | 'immerse'
  lowered: number
  /** Current cylinder reading, mL. */
  level: number
  massLabel: string
  levelLabel: string
}) {
  const h = bodyHeight(solid)
  // In the cylinder: the submerged part of the body equals `lowered`, measured from the water surface.
  const levelY = cylinderY(level)
  const startY = cylinderY(CYLINDER.capacity) + 0.15
  const bottomY = lowered > 0 ? Math.max(CYLINDER.bottomY + 0.005, levelY - lowered * h) : startY
  const threadTop = cylinderY(CYLINDER.capacity) + 0.75
  return (
    <>
      <LabLights />
      <Bench width={4} depth={2.2} />
      <group position={[SCALE_X, 0.77, 0]}>
        <ElectronicScaleModel
          screen={<Label3D lines={[massLabel]} position={[0, -0.47, 0.55]} height={0.11} />}
        >
          {step === 'weigh' && <Body s={solid} />}
        </ElectronicScaleModel>
      </group>
      <group position={[CYL_X, 0.77 * CYL_SCALE, 0]} scale={CYL_SCALE}>
        <MeasuringCylinderModel level={level}>
          {step === 'immerse' && (
            <group position={[0, bottomY - CYLINDER.bottomY, 0]}>
              <Body s={solid} />
            </group>
          )}
        </MeasuringCylinderModel>
        {step === 'immerse' && (
          <mesh position={[0, (threadTop + bottomY + h) / 2, 0]}>
            <cylinderGeometry args={[0.004, 0.004, Math.max(0.01, threadTop - bottomY - h), 6]} />
            <meshStandardMaterial color="#e8e2d0" />
          </mesh>
        )}
        <Label3D lines={[levelLabel]} position={[0.55, levelY, 0]} height={0.12} />
      </group>
    </>
  )
}
