import { BalanceModel, CYLINDER, cylinderY, MeasuringCylinderModel } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import { WEIGHT_SET } from '../../../engines/grade6/balance'
import type { G6Solid } from '../../../engines/grade6/solidDensity'
import { Bench, LabLights } from '../../shared/three'
import { SPOTS, WeightPiece } from '../mass-balance/MassBalanceScene'
import type { DensityStep } from './useSolidDensity'

/** Model volume (units³) of 1 cm³ in the cylinder: cross-section × height of 1 mL. */
const UNIT_PER_CM3 = Math.PI * CYLINDER.r * CYLINDER.r * CYLINDER.mlHeight
/** Odd-shaped bodies are drawn as pebbles of this radius, stretched to their volume. */
const PEBBLE_R = 0.12
/** Blocks: model units per centimetre. */
const CM = 0.05
const BAL_X = -0.8
const BAL_SCALE = 1.15
const RIGHT_X = 0.8
const CYL_SCALE = 1.3

const METALS = new Set(['aluminium', 'steel', 'copper'])

/** Height of an odd-shaped body in the cylinder so that its model volume matches its real volume. */
export function pebbleHeight(s: G6Solid) {
  const v = s.volume * UNIT_PER_CM3
  // A dodecahedron of circumradius R has volume 2.786 R³; stretch it upright.
  return (v / (2.786 * PEBBLE_R ** 3)) * PEBBLE_R * 2
}

function Scissors({ color }: { color: string }) {
  return (
    <group rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} rotation-z={s * 0.18}>
          <mesh position={[0, 0.07, 0]} castShadow>
            <boxGeometry args={[0.022, 0.16, 0.012]} />
            <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[s * 0.03, -0.05, 0]} castShadow>
            <torusGeometry args={[0.03, 0.009, 8, 20]} />
            <meshStandardMaterial color="#2c3a52" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** The body itself. Blocks are true-to-size boxes; odd shapes are pebbles (scissors drawn as scissors on the balance). */
export function Body({ s, inWater = false }: { s: G6Solid; inWater?: boolean }) {
  const metal = METALS.has(s.material)
  if (s.dims) {
    const [l, w, h] = s.dims.map((d) => d * CM)
    return (
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[l, h, w]} />
        <meshStandardMaterial color={s.color} metalness={metal ? 0.6 : 0.05} roughness={metal ? 0.3 : 0.75} />
      </mesh>
    )
  }
  if (s.id === 'scissors' && !inWater) return <Scissors color={s.color} />
  const h = inWater ? pebbleHeight(s) : PEBBLE_R * 1.4
  return (
    <mesh position={[0, h / 2, 0]} scale={[1, h / (PEBBLE_R * 2), 1]} castShadow>
      <dodecahedronGeometry args={[PEBBLE_R * (inWater ? 1 : 0.75), 0]} />
      <meshStandardMaterial
        color={s.color}
        metalness={metal ? 0.6 : 0}
        roughness={s.id === 'glass' ? 0.1 : metal ? 0.35 : 0.9}
        transparent={s.id === 'glass'}
        opacity={s.id === 'glass' ? 0.75 : 1}
        flatShading
      />
    </mesh>
  )
}

/** A wooden ruler with centimetre and millimetre marks, lying on the bench. */
function Ruler({ length = 15 }: { length?: number }) {
  const L = length * CM
  return (
    <group>
      <mesh position={[0, 0.006, 0]} receiveShadow>
        <boxGeometry args={[L + 0.04, 0.012, 0.12]} />
        <meshStandardMaterial color="#e9d29a" roughness={0.7} />
      </mesh>
      {Array.from({ length: length * 2 + 1 }, (_, i) => (
        <mesh key={i} position={[-L / 2 + i * (CM / 2), 0.0125, -0.045 + (i % 2 ? 0.006 : 0.012)]}>
          <boxGeometry args={[0.0025, 0.002, i % 2 ? 0.018 : 0.03]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>
      ))}
    </group>
  )
}

export function SolidDensityScene({
  solid,
  step,
  lowered,
  level,
  weights,
  dims,
  levelLabel,
  massLabel,
}: {
  solid: G6Solid
  step: DensityStep
  lowered: number
  /** Current cylinder reading, mL. */
  level: number
  /** Indices into WEIGHT_SET on the right pan. */
  weights: number[]
  /** Ruler readings of a block, cm. */
  dims: [number, number, number] | null
  levelLabel: string
  massLabel: string
}) {
  const onBalance = step === 'weigh'
  const block = solid.kind === 'block'
  const h = pebbleHeight(solid)
  const levelY = cylinderY(level)
  const startY = cylinderY(CYLINDER.capacity) + 0.15
  const bottomY = lowered > 0 ? Math.max(CYLINDER.bottomY + 0.005, levelY - lowered * h) : startY
  const threadTop = cylinderY(CYLINDER.capacity) + 0.75
  return (
    <>
      <LabLights />
      <Bench width={4.2} depth={2.4} />

      {/* Beam balance: the body on the left pan, the weights on the right (textbook rule). */}
      <group position={[BAL_X, 0.77 * BAL_SCALE, 0]} scale={BAL_SCALE}>
        <BalanceModel
          tilt={0}
          left={onBalance ? <Body s={solid} /> : undefined}
          right={
            onBalance ? (
              <group>
                {weights.map((i, k) => (
                  <group key={i} position={[SPOTS[k][0], 0, SPOTS[k][1]]}>
                    <WeightPiece grams={WEIGHT_SET[i]} />
                  </group>
                ))}
              </group>
            ) : undefined
          }
        />
      </group>
      {onBalance && <Label3D lines={[massLabel]} position={[BAL_X, 1.75, 0]} height={0.14} />}

      {block ? (
        <group position={[RIGHT_X, 0, 0.1]}>
          <Ruler />
          {step === 'measure' && (
            <>
              <group position={[0, 0.012, 0.08]}>
                <Body s={solid} />
              </group>
              {dims && (
                <Label3D lines={[`${dims.map((x) => x.toFixed(1)).join(' × ')} cm`]} position={[0, 0.45, 0.1]} height={0.13} />
              )}
            </>
          )}
        </group>
      ) : (
        <group position={[RIGHT_X, 0.77 * CYL_SCALE, 0]} scale={CYL_SCALE}>
          <MeasuringCylinderModel level={level}>
            {step === 'immerse' && (
              <group position={[0, bottomY - CYLINDER.bottomY, 0]}>
                <Body s={solid} inWater />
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
      )}
    </>
  )
}
