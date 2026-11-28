import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { DYNAMOMETER, DynamometerModel, HangingWeight } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import type { DynamometerType, FrictionPull, SpringMotion } from '../../../engines/grade6/dynamometer'
import { rubberLength, SCALE_LENGTH } from '../../../engines/grade6/dynamometer'
import { Bench, LabLights } from '../../shared/three'
import { LabStand } from '../shared/Stand'
import type { Task } from './useDynamometer'

const S = 1.0
const TOP = 3.2
/** Friction: model units per metre the board moves along the table. */
const TRAVEL_SCALE = 3
const BOARD = { l: 0.7, h: 0.06, w: 0.32 }
const BOARD_START = -1.45
const HOOK_HEIGHT = 0.22
/** Rubber band: model units per metre of its length. */
const RUBBER_SCALE = 2.4

/** Scale numbers for a dynamometer: every newton on the 4 N one, every 2 N on the 10 N one. */
export const scaleLabels = (d: DynamometerType) => (d.max <= 4 ? ['0', '1', '2', '3', '4'] : ['0', '2', '4', '6', '8', '10'])

/** Re-render when a value read from a simulation object changes visibly. */
function useFrameValue(read: () => number, eps = 1e-5) {
  const [v, setV] = useState(read)
  const last = useRef(v)
  useFrame(() => {
    const x = read()
    if (Math.abs(x - last.current) > eps) {
      last.current = x
      setV(x)
    }
  })
  return v
}

function Weights({ count }: { count: number }) {
  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} position={[0, 0.045 + i * 0.075, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.07, 28]} />
          <meshStandardMaterial color="#5b6378" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
    </group>
  )
}

function FrictionView({ pull, dyn, labels, minor, boardLoad, label }: { pull: FrictionPull; dyn: DynamometerType; labels: string[]; minor: number; boardLoad: number; label: string[] }) {
  const board = useFrameValue(() => pull.board)
  const stretch = useFrameValue(() => pull.stretch)
  const fraction = stretch / SCALE_LENGTH
  const front = BOARD_START + board * TRAVEL_SCALE + BOARD.l / 2
  // The dynamometer lies on its side, hook towards the board: its hook sits at `front`.
  const hookY = DYNAMOMETER.zeroY - fraction * (DYNAMOMETER.zeroY - DYNAMOMETER.fullY) - DYNAMOMETER.hookDrop
  const dynX = front + 0.08 - hookY * S
  const ringX = dynX + 0.84 * S
  void dyn
  return (
    <>
      <group position={[BOARD_START + board * TRAVEL_SCALE, 0, 0]}>
        <mesh position={[0, BOARD.h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[BOARD.l, BOARD.h, BOARD.w]} />
          <meshStandardMaterial color="#c69a5f" roughness={0.75} />
        </mesh>
        {/* Post with the hook at the front of the board. */}
        <mesh position={[BOARD.l / 2 + 0.03, HOOK_HEIGHT / 2, 0]} castShadow>
          <boxGeometry args={[0.04, HOOK_HEIGHT, 0.04]} />
          <meshStandardMaterial color="#8d6a3f" roughness={0.7} />
        </mesh>
        <group position={[0, BOARD.h, 0]}>
          <Weights count={Math.round(boardLoad / 0.5)} />
        </group>
      </group>
      <mesh position={[(front + 0.03 + front + 0.1) / 2, HOOK_HEIGHT, 0]}>
        <boxGeometry args={[0.08, 0.008, 0.008]} />
        <meshStandardMaterial color="#e8e2d0" />
      </mesh>
      <group position={[dynX, HOOK_HEIGHT, 0]} rotation-z={-Math.PI / 2} scale={S}>
        <DynamometerModel fraction={fraction} labels={labels} minor={minor} />
      </group>
      {/* The hand pulling the ring. */}
      <mesh position={[ringX + 0.12, HOOK_HEIGHT, 0]} castShadow>
        <sphereGeometry args={[0.09, 20, 16]} />
        <meshStandardMaterial color="#e0b08a" roughness={0.8} />
      </mesh>
      <Label3D lines={label} position={[0.2, 1.05, 0]} height={0.3} />
    </>
  )
}

export function DynamometerScene({
  spring,
  pull,
  dyn,
  loads,
  label,
  place,
  task,
  boardLoad,
  folded,
}: {
  spring: SpringMotion
  pull: FrictionPull
  dyn: DynamometerType
  loads: number
  label: string
  place: string
  task: Task
  boardLoad: number
  folded: boolean
}) {
  const x = useFrameValue(() => spring.x)
  const labels = scaleLabels(dyn)
  const minor = dyn.max / (labels.length - 1) / dyn.division
  if (task === 'friction') {
    return (
      <>
        <LabLights />
        <Bench width={4.2} depth={2} />
        <FrictionView pull={pull} dyn={dyn} labels={labels} minor={minor} boardLoad={boardLoad} label={[place, label]} />
      </>
    )
  }
  const rubber = task === 'rubber' ? rubberLength(spring.force, folded) * RUBBER_SCALE : 0
  return (
    <>
      <LabLights />
      <Bench width={3.6} depth={2} />
      <LabStand height={TOP + 0.15} armY={TOP} />
      <group position={[0, TOP - 0.1 - 0.84 * S, 0]} scale={S}>
        <DynamometerModel fraction={x / SCALE_LENGTH} labels={labels} minor={minor}>
          {task === 'rubber' ? (
            <group>
              {(folded ? [-0.012, 0.012] : [0]).map((dx) => (
                <mesh key={dx} position={[dx, -rubber / 2, 0]}>
                  <cylinderGeometry args={[0.009, 0.009, rubber, 8]} />
                  <meshStandardMaterial color="#c0392b" roughness={0.6} />
                </mesh>
              ))}
              <group position={[0, -rubber, 0]}>{loads > 0 && <HangingWeight count={loads} />}</group>
            </group>
          ) : (
            loads > 0 && <HangingWeight count={loads} />
          )}
        </DynamometerModel>
      </group>
      <Label3D lines={[place, label]} position={[0.7, TOP - 0.5, 0]} height={0.32} />
    </>
  )
}
