import type { ReactNode } from 'react'
import * as THREE from 'three'
import { EQUIPMENT_PALETTE as C } from '../palette'
import { Glass, Metal, Paint, Rod } from './parts'
import { ScalePlate } from './ScalePlate'

/*
 * School measuring instruments added for the Grade 6 experiments: equal-arm balance, electronic
 * scale, spring dynamometer, lab lever, measuring cylinder and beaker. Like the other equipment
 * models they are built only from three.js primitives, centred at the origin, Y-up, inside a
 * ~1.6 unit box. Each one takes the values an experiment drives (beam tilt, spring stretch,
 * liquid level …) and a slot for whatever the experiment puts on or in it, so the same model
 * serves the Equipment catalogue and the live simulations.
 */

type V3 = [number, number, number]

/* ------------------------------------------------------------------ balance */

/** Geometry of the equal-arm balance, model units. */
export const BALANCE = { pivotY: 0.42, arm: 0.62, hang: 0.78, panR: 0.24 } as const

/** Centre of the top of a pan for a beam tilt (radians, positive = left down). */
export function balancePan(side: 'left' | 'right', tilt: number): V3 {
  const s = side === 'left' ? -1 : 1
  const x = s * BALANCE.arm * Math.cos(tilt)
  const y = BALANCE.pivotY + s * BALANCE.arm * Math.sin(tilt)
  return [x, y - BALANCE.hang, 0]
}

function Pan({ at, children }: { at: V3; children?: ReactNode }) {
  const top: V3 = [at[0], at[1] + BALANCE.hang, at[2]]
  const rim = BALANCE.panR * 0.92
  return (
    <group>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.4
        return (
          <Rod key={i} from={top} to={[at[0] + rim * Math.cos(a), at[1] + 0.02, at[2] + rim * Math.sin(a)]} radius={0.005}>
            <Metal color={C.steel} />
          </Rod>
        )
      })}
      <mesh position={[at[0], at[1] - 0.015, at[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[BALANCE.panR, BALANCE.panR * 0.85, 0.03, 40]} />
        <Metal />
      </mesh>
      <group position={at}>{children}</group>
    </group>
  )
}

/** Equal-arm (lever) balance. `tilt` in radians, positive = left pan down. */
export function BalanceModel({ tilt = 0, left, right }: { tilt?: number; left?: ReactNode; right?: ReactNode }) {
  return (
    <group>
      <mesh position={[0, -0.77, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.5, 0.06, 0.5]} />
        <Paint color={C.base} />
      </mesh>
      <Rod from={[0, -0.74, 0]} to={[0, BALANCE.pivotY - 0.02, 0]} radius={0.035}>
        <Metal color={C.steel} />
      </Rod>
      {/* Pointer scale at the foot of the pillar. */}
      <mesh position={[0, -0.5, 0.045]}>
        <boxGeometry args={[0.36, 0.1, 0.01]} />
        <Paint color={C.plastic} roughness={0.8} />
      </mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[(i - 5) * 0.03, -0.47, 0.052]}>
          <boxGeometry args={[0.006, i === 5 ? 0.06 : 0.035, 0.004]} />
          <Paint color={i === 5 ? C.red : C.ink} />
        </mesh>
      ))}
      <group position={[0, BALANCE.pivotY, 0]} rotation-z={tilt}>
        {/* Beam with a knife edge in the middle and hooks at both ends. */}
        <mesh castShadow>
          <boxGeometry args={[BALANCE.arm * 2 + 0.06, 0.05, 0.05]} />
          <Metal />
        </mesh>
        <mesh position={[0, 0.06, 0]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.07, 0.07, 0.06]} />
          <Metal color={C.steel} />
        </mesh>
        {/* Pointer hanging down to the scale. */}
        <mesh position={[0, -0.47, 0.06]}>
          <boxGeometry args={[0.012, 0.9, 0.01]} />
          <Paint color={C.red} roughness={0.3} />
        </mesh>
      </group>
      <Pan at={balancePan('left', tilt)}>{left}</Pan>
      <Pan at={balancePan('right', tilt)}>{right}</Pan>
    </group>
  )
}

/* --------------------------------------------------------- electronic scale */

export const SCALE_TOP_Y = -0.58

/** Electronic scale; the reading is drawn by the experiment as a label. */
export function ElectronicScaleModel({ children, screen }: { children?: ReactNode; screen?: ReactNode }) {
  return (
    <group>
      <mesh position={[0, -0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.2, 0.95]} />
        <Paint color={C.plastic} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.6, -0.05]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.03, 48]} />
        <Metal />
      </mesh>
      {/* Display panel. */}
      <mesh position={[0, -0.69, 0.43]} rotation-x={-0.35}>
        <boxGeometry args={[0.5, 0.13, 0.04]} />
        <Paint color={C.base} />
      </mesh>
      <mesh position={[0, -0.675, 0.452]} rotation-x={-0.35}>
        <planeGeometry args={[0.42, 0.08]} />
        <meshStandardMaterial color="#9fd4a8" emissive="#3b6b45" emissiveIntensity={0.5} />
      </mesh>
      {screen}
      <group position={[0, SCALE_TOP_Y, -0.05]}>{children}</group>
    </group>
  )
}

/* -------------------------------------------------------------- dynamometer */

/** Dynamometer geometry: zero mark and full-scale mark (model units). */
export const DYNAMOMETER = { zeroY: 0.46, fullY: -0.44, hookDrop: 1.0 } as const

/** Height of the hook for a stretch `fraction` (0 = no load, 1 = full scale). */
export const dynamometerHookY = (fraction: number) => DYNAMOMETER.zeroY - fraction * (DYNAMOMETER.zeroY - DYNAMOMETER.fullY) - DYNAMOMETER.hookDrop

function Coil({ top, bottom, radius = 0.055, turns = 16 }: { top: number; bottom: number; radius?: number; turns?: number }) {
  const length = Math.max(0.02, top - bottom)
  const pitch = length / turns
  return (
    <group position={[0, bottom, 0]}>
      {Array.from({ length: turns }, (_, i) => (
        <mesh key={i} position={[0, (i + 0.5) * pitch, 0]} rotation-x={Math.PI / 2 + 0.12}>
          <torusGeometry args={[radius, 0.008, 6, 20]} />
          <Metal color={C.metal} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * Flat school dynamometer: spring and pointer on a board with a scale in newtons.
 * `fraction` is the stretch as a share of the scale (may slightly exceed 1 at the stop).
 */
export function DynamometerModel({
  fraction = 0.35,
  labels = ['0', '1', '2', '3', '4'],
  minor = 10,
  children,
}: {
  fraction?: number
  labels?: string[]
  minor?: number
  /** Hung from the hook. */
  children?: ReactNode
}) {
  const { zeroY, fullY } = DYNAMOMETER
  const pointerY = zeroY - fraction * (zeroY - fullY)
  const hookY = dynamometerHookY(fraction)
  return (
    <group>
      {/* Ring at the top and the board. */}
      <mesh position={[0, 0.78, 0]}>
        <torusGeometry args={[0.06, 0.012, 8, 24]} />
        <Metal color={C.steel} />
      </mesh>
      {/* Board from the ring down to just below the full-scale mark; the hook rod slides out underneath. */}
      <mesh position={[0, 0.115, -0.03]} castShadow>
        <boxGeometry args={[0.36, 1.27, 0.03]} />
        <Paint color={C.base} />
      </mesh>
      <ScalePlate width={0.15} height={1.04} labels={labels} minor={minor} fromTop pad={(1.04 - (zeroY - fullY)) / 2 / 1.04} position={[0.09, (zeroY + fullY) / 2, -0.012]} />
      <Rod from={[0, 0.72, 0]} to={[0, 0.62, 0]} radius={0.012}>
        <Metal color={C.steel} />
      </Rod>
      <Coil top={0.62} bottom={pointerY + 0.02} />
      {/* Pointer. */}
      <mesh position={[0.03, pointerY, 0]}>
        <boxGeometry args={[0.1, 0.014, 0.014]} />
        <Paint color={C.red} roughness={0.3} />
      </mesh>
      <Rod from={[0, pointerY, 0]} to={[0, hookY + 0.04, 0]} radius={0.01}>
        <Metal color={C.steel} />
      </Rod>
      <mesh position={[0, hookY + 0.02, 0]} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.03, 0.008, 8, 16, Math.PI * 1.4]} />
        <Metal color={C.steel} />
      </mesh>
      <group position={[0, hookY, 0]}>{children}</group>
    </group>
  )
}

/** A slotted 1 N school weight, hanging from its top. */
export function HangingWeight({ count = 1, color = C.accent }: { count?: number; color?: string }) {
  const h = 0.085
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} position={[0, -0.02 - i * (h + 0.012), 0]}>
          <Rod from={[0, 0, 0]} to={[0, -0.012, 0]} radius={0.006}>
            <Metal color={C.steel} />
          </Rod>
          <mesh position={[0, -0.012 - h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, h, 24]} />
            <Metal color={color} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* -------------------------------------------------------------------- lever */

export const LEVER = { axisY: 0.3, spacing: 0.085, holes: 8 } as const

/** Lab lever on a stand. `tilt` radians (positive = left down); loads hang straight down from the holes. */
export function LeverModel({
  tilt = 0,
  left = { loads: 2, hole: 3 },
  right = { loads: 3, hole: 2 },
}: {
  tilt?: number
  left?: { loads: number; hole: number }
  right?: { loads: number; hole: number }
}) {
  const half = LEVER.spacing * (LEVER.holes + 0.6)
  const hole = (side: -1 | 1, n: number): V3 => {
    const d = side * n * LEVER.spacing
    return [d * Math.cos(tilt), LEVER.axisY + d * Math.sin(tilt) - 0.03, 0.04]
  }
  return (
    <group>
      <mesh position={[0, -0.77, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.7, 0.06, 0.45]} />
        <Paint color={C.base} />
      </mesh>
      <Rod from={[0, -0.74, -0.06]} to={[0, LEVER.axisY + 0.05, -0.06]} radius={0.03}>
        <Metal color={C.steel} />
      </Rod>
      <group position={[0, LEVER.axisY, 0]} rotation-z={tilt}>
        <mesh castShadow>
          <boxGeometry args={[half * 2, 0.06, 0.03]} />
          <Paint color={C.plastic} roughness={0.5} />
        </mesh>
        {Array.from({ length: LEVER.holes * 2 }, (_, i) => {
          const n = (i % LEVER.holes) + 1
          const s = i < LEVER.holes ? -1 : 1
          return (
            <mesh key={i} position={[s * n * LEVER.spacing, -0.005, 0.016]}>
              <cylinderGeometry args={[0.011, 0.011, 0.004, 12]} />
              <Paint color={C.ink} />
            </mesh>
          )
        })}
        {/* Axis and balancing nuts. */}
        <mesh position={[0, 0, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.022, 0.16, 16]} />
          <Metal color={C.steel} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (half + 0.03), 0, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.03, 0.03, 0.05, 6]} />
            <Metal color={C.copper} />
          </mesh>
        ))}
      </group>
      {left.loads > 0 && (
        <group position={hole(-1, left.hole)}>
          <HangingWeight count={left.loads} />
        </group>
      )}
      {right.loads > 0 && (
        <group position={hole(1, right.hole)}>
          <HangingWeight count={right.loads} color={C.copper} />
        </group>
      )}
    </group>
  )
}

/* -------------------------------------------------------- measuring cylinder */

export const CYLINDER = { r: 0.17, bottomY: -0.66, mlHeight: 0.0118, capacity: 100 } as const
/** Height of a level in mL. */
export const cylinderY = (ml: number) => CYLINDER.bottomY + ml * CYLINDER.mlHeight

/** Glass measuring cylinder, 100 mL. `level` in mL; `children` sit on the bottom. */
export function MeasuringCylinderModel({ level = 60, liquid = C.water, children }: { level?: number; liquid?: string; children?: ReactNode }) {
  const top = cylinderY(CYLINDER.capacity) + 0.1
  const liquidH = Math.max(0.001, cylinderY(level) - CYLINDER.bottomY)
  return (
    <group>
      <mesh position={[0, -0.76, 0]} rotation-y={Math.PI / 6} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.06, 6]} />
        <Glass opacity={0.55} />
      </mesh>
      <mesh position={[0, -0.7, 0]}>
        <cylinderGeometry args={[CYLINDER.r, CYLINDER.r, 0.08, 32]} />
        <Glass opacity={0.45} />
      </mesh>
      <mesh position={[0, (CYLINDER.bottomY + top) / 2, 0]}>
        <cylinderGeometry args={[CYLINDER.r, CYLINDER.r, top - CYLINDER.bottomY, 40, 1, true]} />
        <Glass opacity={0.3} />
      </mesh>
      <mesh position={[0, CYLINDER.bottomY + liquidH / 2, 0]}>
        <cylinderGeometry args={[CYLINDER.r - 0.008, CYLINDER.r - 0.008, liquidH, 40]} />
        <meshStandardMaterial color={liquid} transparent opacity={0.3} roughness={0.15} depthWrite={false} />
      </mesh>
      {/* Graduations, every 10 mL numbered, 2 mL small marks. */}
      <ScalePlate
        width={0.2}
        height={cylinderY(CYLINDER.capacity) - CYLINDER.bottomY}
        labels={['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100']}
        minor={5}
        pad={0}
        background={null}
        ink="#0e1525"
        position={[0, (cylinderY(CYLINDER.capacity) + CYLINDER.bottomY) / 2, CYLINDER.r + 0.004]}
      />
      <group position={[0, CYLINDER.bottomY, 0]}>{children}</group>
    </group>
  )
}

/* ------------------------------------------------------------------- beaker */

export const BEAKER = { r: 0.42, bottomY: -0.72, height: 1.0 } as const

/** Glass beaker. `level` 0…1 of its height; `children` are placed in the liquid (origin at the bottom centre). */
export function BeakerModel({
  level = 0.65,
  liquid = C.water,
  liquidOpacity = 0.35,
  children,
  radius = BEAKER.r,
}: {
  level?: number
  liquid?: string
  liquidOpacity?: number
  children?: ReactNode
  radius?: number
}) {
  const h = BEAKER.height
  const lh = Math.max(0.001, h * level)
  return (
    <group>
      <mesh position={[0, BEAKER.bottomY + h / 2, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, h, 48, 1, true]} />
        <Glass opacity={0.25} />
      </mesh>
      <mesh position={[0, BEAKER.bottomY - 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.02, 48]} />
        <Glass opacity={0.4} />
      </mesh>
      <mesh position={[0, BEAKER.bottomY + h, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[radius, 0.012, 8, 48]} />
        <Glass opacity={0.5} />
      </mesh>
      {liquidOpacity > 0 && (
        <mesh position={[0, BEAKER.bottomY + lh / 2, 0]}>
          <cylinderGeometry args={[radius - 0.01, radius - 0.01, lh, 48]} />
          <meshStandardMaterial color={liquid} transparent opacity={liquidOpacity} roughness={0.1} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Volume marks. */}
      {[0.25, 0.5, 0.75].map((f) => (
        <mesh key={f} position={[0, BEAKER.bottomY + f * h, radius + 0.002]}>
          <boxGeometry args={[0.12, 0.008, 0.002]} />
          <meshStandardMaterial color="#e8ecf5" />
        </mesh>
      ))}
      <group position={[0, BEAKER.bottomY, 0]}>{children}</group>
    </group>
  )
}
