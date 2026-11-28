import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { EQUIPMENT_PALETTE as C } from '../palette'
import { Bar, Glass, Metal, Paint, Rod } from './parts'
import { ScalePlate } from './ScalePlate'
import {
  BalanceModel,
  BeakerModel,
  DynamometerModel,
  ElectronicScaleModel,
  LeverModel,
  MeasuringCylinderModel,
} from './Grade6Instruments'

/*
 * Original low-poly models of the equipment, built only from three.js primitives. Each one is
 * centred at the origin, Y-up, and fits a ~1.6 unit box so the shared camera frames them all.
 * There is no environment map, so metals keep a modest metalness to stay lit.
 */

const HALF_PI = Math.PI / 2

function InclinedPlane() {
  const angle = Math.atan2(0.8, 1.4)
  const dir = [Math.cos(angle), Math.sin(angle)] as const
  const normal = [-Math.sin(angle), Math.cos(angle)] as const
  const at = (t: number, lift: number): [number, number, number] => [dir[0] * t + normal[0] * lift, -0.26 + dir[1] * t + normal[1] * lift, 0]
  return (
    <group>
      <mesh position={[0, -0.72, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.55, 0.08, 0.6]} />
        <Paint color={C.base} />
      </mesh>
      <mesh position={[0, -0.26, 0]} rotation-z={angle} castShadow receiveShadow>
        <boxGeometry args={[1.62, 0.05, 0.5]} />
        <Metal />
      </mesh>
      {/* Support post holding the raised end. */}
      <Rod from={[0.68, -0.68, 0]} to={[0.68, 0.12, 0]} radius={0.035}>
        <Metal color={C.steel} />
      </Rod>
      <mesh position={at(0.15, 0.025 + 0.065)} rotation-z={angle} castShadow>
        <boxGeometry args={[0.26, 0.13, 0.22]} />
        <Paint color={C.accent} roughness={0.45} />
      </mesh>
    </group>
  )
}

function Pendulum({ animate }: { animate: boolean }) {
  const arm = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    if (arm.current) arm.current.rotation.z = animate ? 0.3 * Math.sin(clock.elapsedTime * 2.6) : 0.25
  })
  return (
    <group position={[0.1, 0, 0]}>
      <mesh position={[-0.3, -0.77, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.0, 0.06, 0.5]} />
        <Paint color={C.base} />
      </mesh>
      <Rod from={[-0.65, -0.74, 0]} to={[-0.65, 0.76, 0]} radius={0.03}>
        <Metal color={C.steel} />
      </Rod>
      <Rod from={[-0.68, 0.72, 0]} to={[0.32, 0.72, 0]} radius={0.022}>
        <Metal />
      </Rod>
      <group ref={arm} position={[0.25, 0.72, 0]}>
        <Rod from={[0, 0, 0]} to={[0, -1.1, 0]} radius={0.006}>
          <Paint color={C.rope} />
        </Rod>
        <mesh position={[0, -1.18, 0]} castShadow>
          <sphereGeometry args={[0.1, 24, 16]} />
          <Metal color={C.accent} />
        </mesh>
      </group>
    </group>
  )
}

class HelixCurve extends THREE.Curve<THREE.Vector3> {
  radius: number
  turns: number
  top: number
  bottom: number
  constructor(radius: number, turns: number, top: number, bottom: number) {
    super()
    this.radius = radius
    this.turns = turns
    this.top = top
    this.bottom = bottom
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * this.turns * Math.PI * 2
    return target.set(this.radius * Math.cos(a), this.top + (this.bottom - this.top) * t, this.radius * Math.sin(a))
  }
}

function Spring() {
  const helix = useMemo(() => new HelixCurve(0.13, 10, 0.6, -0.16), [])
  return (
    <group>
      <mesh position={[0, 0.76, 0]} castShadow>
        <boxGeometry args={[0.9, 0.06, 0.22]} />
        <Metal color={C.steel} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <torusGeometry args={[0.045, 0.012, 8, 20]} />
        <Metal />
      </mesh>
      <mesh castShadow>
        <tubeGeometry args={[helix, 240, 0.014, 8, false]} />
        <Metal />
      </mesh>
      <mesh position={[0, -0.21, 0]}>
        <torusGeometry args={[0.045, 0.012, 8, 20]} />
        <Metal />
      </mesh>
      <mesh position={[0, -0.47, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.36, 32]} />
        <Metal color={C.accent} />
      </mesh>
    </group>
  )
}

function Pulley() {
  return (
    <group>
      <mesh position={[0, 0.76, 0]} castShadow>
        <boxGeometry args={[0.6, 0.06, 0.3]} />
        <Metal color={C.steel} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.53, s * 0.085]} castShadow>
          <boxGeometry args={[0.16, 0.44, 0.02]} />
          <Metal color={C.steel} />
        </mesh>
      ))}
      <group position={[0, 0.3, 0]}>
        <mesh rotation-x={HALF_PI} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.08, 40]} />
          <Metal />
        </mesh>
        {/* Flanges leave a groove for the rope. */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0, s * 0.045]} rotation-x={HALF_PI}>
            <cylinderGeometry args={[0.31, 0.31, 0.015, 40]} />
            <Metal />
          </mesh>
        ))}
        <mesh rotation-x={HALF_PI}>
          <cylinderGeometry args={[0.035, 0.035, 0.2, 16]} />
          <Metal color={C.steel} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.275, 0.014, 8, 40, Math.PI]} />
          <Paint color={C.rope} />
        </mesh>
      </group>
      <Rod from={[-0.275, 0.3, 0]} to={[-0.275, -0.47, 0]} radius={0.014}>
        <Paint color={C.rope} />
      </Rod>
      <Rod from={[0.275, 0.3, 0]} to={[0.275, -0.2, 0]} radius={0.014}>
        <Paint color={C.rope} />
      </Rod>
      <mesh position={[0.275, -0.26, 0]} rotation-z={HALF_PI}>
        <torusGeometry args={[0.055, 0.014, 8, 24, Math.PI * 1.5]} />
        <Metal color={C.steel} />
      </mesh>
      <mesh position={[-0.275, -0.6, 0]} castShadow>
        <boxGeometry args={[0.26, 0.26, 0.26]} />
        <Paint color={C.accent} roughness={0.45} />
      </mesh>
    </group>
  )
}

function Battery() {
  return (
    <group scale={1.2}>
      <mesh position={[0, -0.2, 0]} castShadow>
        <boxGeometry args={[1.1, 0.55, 0.55]} />
        <Paint color={C.base} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[1.12, 0.06, 0.57]} />
        <Paint color={C.steel} />
      </mesh>
      {[
        { x: -0.3, color: C.red },
        { x: 0.3, color: C.metal },
      ].map((p) => (
        <group key={p.x} position={[p.x, 0.13, 0]}>
          <mesh position={[0, 0.07, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.14, 20]} />
            <Metal color={p.color} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.04, 6]} />
            <Metal />
          </mesh>
        </group>
      ))}
      <Bar position={[-0.3, -0.2, 0.28]} size={[0.16, 0.035, 0.01]} color={C.red} />
      <Bar position={[-0.3, -0.2, 0.28]} size={[0.035, 0.16, 0.01]} color={C.red} />
      <Bar position={[0.3, -0.2, 0.28]} size={[0.16, 0.035, 0.01]} color={C.plastic} />
    </group>
  )
}

function Resistor() {
  const bands = [
    { x: -0.2, color: C.copper },
    { x: -0.08, color: C.ink },
    { x: 0.04, color: C.red },
    { x: 0.22, color: '#c8a24a' },
  ]
  return (
    <group position={[0, 0.15, 0]} scale={1.15}>
      <mesh rotation-z={HALF_PI} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.62, 32]} />
        <Paint color={C.beige} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.31, 0, 0]} scale={[0.55, 1, 1]}>
          <sphereGeometry args={[0.165, 24, 16]} />
          <Paint color={C.beige} roughness={0.5} />
        </mesh>
      ))}
      {bands.map((b) => (
        <mesh key={b.x} position={[b.x, 0, 0]} rotation-z={HALF_PI}>
          <cylinderGeometry args={[0.155, 0.155, 0.05, 32]} />
          <Paint color={b.color} roughness={0.4} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Rod from={[s * 0.38, 0, 0]} to={[s * 0.62, 0, 0]} radius={0.012}>
            <Metal />
          </Rod>
          <Rod from={[s * 0.62, 0.012, 0]} to={[s * 0.62, -0.6, 0]} radius={0.012}>
            <Metal />
          </Rod>
        </group>
      ))}
    </group>
  )
}

function Ammeter() {
  const arc = 2.0
  const ticks = Array.from({ length: 11 }, (_, i) => HALF_PI + arc / 2 - (i * arc) / 10)
  return (
    <group position={[0, -0.12, 0]} scale={1.15}>
      <mesh castShadow>
        <boxGeometry args={[1.0, 0.75, 0.4]} />
        <Paint color={C.base} roughness={0.5} />
      </mesh>
      <group position={[0, 0.02, 0.2]}>
        <mesh rotation-x={HALF_PI}>
          <cylinderGeometry args={[0.3, 0.3, 0.02, 48]} />
          <Paint color={C.plastic} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.05, 0.012]} rotation-z={HALF_PI - arc / 2}>
          <torusGeometry args={[0.22, 0.004, 4, 48, arc]} />
          <Paint color={C.steel} />
        </mesh>
        {ticks.map((a, i) => (
          <Bar
            key={a}
            position={[Math.cos(a) * 0.235, -0.05 + Math.sin(a) * 0.235, 0.013]}
            size={[0.006, i % 5 === 0 ? 0.05 : 0.03, 0.004]}
            rotation={a - HALF_PI}
            color={C.steel}
          />
        ))}
        <group position={[0, -0.05, 0.018]} rotation-z={-0.45}>
          <Bar position={[0, 0.12, 0]} size={[0.012, 0.24, 0.006]} color={C.red} />
        </group>
        <mesh position={[0, -0.05, 0.02]} rotation-x={HALF_PI}>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 16]} />
          <Metal color={C.steel} />
        </mesh>
        {/* Glass cover over the dial. */}
        <mesh position={[0, 0, 0.03]} rotation-x={HALF_PI}>
          <cylinderGeometry args={[0.31, 0.31, 0.02, 48]} />
          <Glass opacity={0.18} />
        </mesh>
      </group>
      {[
        { x: -0.3, color: C.red },
        { x: 0.3, color: C.ink },
      ].map((p) => (
        <mesh key={p.x} position={[p.x, 0.43, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.12, 20]} />
          <Paint color={p.color} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

function ConvexLens() {
  return (
    <group rotation-y={0.7}>
      <group position={[0, 0.15, 0]}>
        <mesh scale={[1, 1, 0.22]}>
          <sphereGeometry args={[0.55, 48, 32]} />
          <Glass opacity={0.45} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.55, 0.03, 12, 64]} />
          <Metal color={C.steel} />
        </mesh>
      </group>
      <Rod from={[0, -0.42, 0]} to={[0, -0.74, 0]} radius={0.03}>
        <Metal color={C.steel} />
      </Rod>
      <mesh position={[0, -0.76, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.28, 0.3, 0.06, 32]} />
        <Paint color={C.base} />
      </mesh>
    </group>
  )
}

function GlassPrism() {
  return (
    <group rotation-y={0.5}>
      {/* A three-sided cylinder is a triangular prism; lay its axis along z with the apex up. */}
      <mesh position={[0, -0.12, 0]} rotation-x={-HALF_PI} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.9, 3]} />
        <Glass opacity={0.4} />
      </mesh>
      <mesh position={[0, -0.12, 0]} rotation-x={-HALF_PI}>
        <cylinderGeometry args={[0.62, 0.62, 0.9, 3, 1, true]} />
        <meshStandardMaterial color={C.steel} wireframe />
      </mesh>
      <mesh position={[0, -0.47, 0]} receiveShadow>
        <boxGeometry args={[1.25, 0.04, 1.05]} />
        <Paint color={C.base} />
      </mesh>
    </group>
  )
}

/** Plane mirror on a stand. `turn` is the rotation about the vertical axis, radians. */
export function PlaneMirror({ turn = 0.6 }: { turn?: number }) {
  return (
    <group rotation-y={turn}>
      <group position={[0, 0.15, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.0, 1.1, 0.06]} />
          <Metal color={C.steel} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <boxGeometry args={[0.92, 1.02, 0.01]} />
          <meshStandardMaterial color="#dfe8f5" metalness={0.35} roughness={0.08} />
        </mesh>
      </group>
      <Rod from={[0, -0.4, 0]} to={[0, -0.7, 0]} radius={0.035}>
        <Metal color={C.steel} />
      </Rod>
      <mesh position={[0, -0.73, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.7, 0.06, 0.4]} />
        <Paint color={C.base} />
      </mesh>
    </group>
  )
}

function Calorimeter() {
  return (
    <group>
      <mesh position={[0, -0.32, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.42, 0.86, 48, 1, true]} />
        <meshStandardMaterial color={C.metal} metalness={0.55} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.02, 48]} />
        <Metal />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.6, 40]} />
        <meshStandardMaterial color={C.water} transparent opacity={0.75} roughness={0.2} />
      </mesh>
      {/* Lid, lifted a little so the water and inner parts show. */}
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.05, 48]} />
        <Paint color={C.base} />
      </mesh>
      <Rod from={[-0.17, -0.6, 0]} to={[-0.17, 0.52, 0]} radius={0.015}>
        <Metal color={C.steel} />
      </Rod>
      <mesh position={[-0.17, -0.6, 0]} rotation-x={HALF_PI}>
        <torusGeometry args={[0.13, 0.012, 8, 32]} />
        <Metal color={C.steel} />
      </mesh>
      <mesh position={[-0.17, 0.55, 0]} rotation-x={HALF_PI}>
        <torusGeometry args={[0.06, 0.014, 8, 24]} />
        <Metal color={C.steel} />
      </mesh>
      <group position={[0.18, 0, 0.05]}>
        <Rod from={[0, -0.5, 0]} to={[0, 0.82, 0]} radius={0.03}>
          <Glass opacity={0.5} />
        </Rod>
        <Rod from={[0, -0.5, 0]} to={[0, 0.35, 0]} radius={0.012}>
          <Paint color={C.red} roughness={0.3} />
        </Rod>
        <mesh position={[0, -0.52, 0]}>
          <sphereGeometry args={[0.045, 16, 12]} />
          <Paint color={C.red} roughness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

/** Thermometer geometry: bottom and top of the column, model units. */
export const THERMOMETER = { columnBottom: -0.58, columnTop: 0.66 } as const

/**
 * Liquid thermometer. `fraction` (0…1) is how far up the scale the coloured column reaches;
 * with `labels` a numbered scale is drawn (from the bottom), otherwise plain ticks.
 */
export function Thermometer({ fraction = 0.6, labels, minor = 5, turn = 0.6 }: { fraction?: number; labels?: string[]; minor?: number; turn?: number }) {
  const marks = Array.from({ length: 13 }, (_, i) => -0.48 + i * 0.1)
  const { columnBottom, columnTop } = THERMOMETER
  const top = columnBottom + Math.min(1, Math.max(0, fraction)) * (columnTop - columnBottom)
  return (
    <group rotation-y={turn} scale={1.05}>
      <mesh position={[0, 0.06, -0.075]}>
        <boxGeometry args={[0.32, 1.32, 0.02]} />
        <Paint color={C.plastic} roughness={0.8} />
      </mesh>
      <Rod from={[0, -0.6, 0]} to={[0, 0.72, 0]} radius={0.055}>
        <Glass opacity={0.4} />
      </Rod>
      <mesh position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.055, 16, 8, 0, Math.PI * 2, 0, HALF_PI]} />
        <Glass opacity={0.4} />
      </mesh>
      <Rod from={[0, -0.62, 0]} to={[0, Math.max(-0.6, top), 0]} radius={0.022}>
        <Paint color={C.red} roughness={0.3} />
      </Rod>
      <mesh position={[0, -0.68, 0]} castShadow>
        <sphereGeometry args={[0.11, 24, 16]} />
        <meshStandardMaterial color={C.red} roughness={0.2} transparent opacity={0.9} />
      </mesh>
      {labels ? (
        <ScalePlate width={0.2} height={columnTop - columnBottom} labels={labels} minor={minor} pad={0} background={null} ink="#1b2233" position={[0.1, (columnTop + columnBottom) / 2, -0.064]} />
      ) : (
        marks.map((y, i) => <Bar key={y} position={[0.1, y, -0.06]} size={[i % 5 === 0 ? 0.09 : 0.05, 0.008, 0.005]} color={C.steel} />)
      )}
    </group>
  )
}

export function EquipmentModel({ id, animate = true }: { id: string; animate?: boolean }) {
  switch (id) {
    case 'inclined-plane':
      return <InclinedPlane />
    case 'pendulum':
      return <Pendulum animate={animate} />
    case 'spring':
      return <Spring />
    case 'pulley':
      return <Pulley />
    case 'battery':
      return <Battery />
    case 'resistor':
      return <Resistor />
    case 'ammeter':
      return <Ammeter />
    case 'convex-lens':
      return <ConvexLens />
    case 'glass-prism':
      return <GlassPrism />
    case 'plane-mirror':
      return <PlaneMirror />
    case 'calorimeter':
      return <Calorimeter />
    case 'thermometer':
      return <Thermometer />
    case 'balance':
      return <BalanceModel tilt={animate ? 0.05 : 0.08} left={<WeighSample />} right={<StackedWeights />} />
    case 'electronic-scale':
      return <ElectronicScaleModel>{<WeighSample />}</ElectronicScaleModel>
    case 'dynamometer':
      return (
        <group position={[0, 0.25, 0]} scale={0.8}>
          <DynamometerModel fraction={0.3}>{<SampleLoad />}</DynamometerModel>
        </group>
      )
    case 'lever':
      return <LeverModel />
    case 'measuring-cylinder':
      return <MeasuringCylinderModel level={64} />
    case 'beaker':
      return <BeakerModel level={0.6} />
    default:
      return null
  }
}

/* Small props that show what the new instruments are for in the catalogue. */
function WeighSample() {
  return (
    <mesh position={[0, 0.08, 0]} castShadow>
      <boxGeometry args={[0.16, 0.16, 0.16]} />
      <Metal />
    </mesh>
  )
}
function StackedWeights() {
  return (
    <group>
      {[0.07, 0.05, 0.035].map((r, i) => (
        <mesh key={r} position={[(i - 1) * 0.12, r * 1.2, 0]} castShadow>
          <cylinderGeometry args={[r, r, r * 2.4, 20]} />
          <Metal color={C.copper} />
        </mesh>
      ))}
    </group>
  )
}
function SampleLoad() {
  return (
    <mesh position={[0, -0.06, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 0.1, 20]} />
      <Metal color={C.accent} />
    </mesh>
  )
}
