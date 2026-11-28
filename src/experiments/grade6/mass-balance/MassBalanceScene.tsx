import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { BalanceModel } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import { WEIGHT_SET, type BalanceBeam, type WeighObject } from '../../../engines/grade6/balance'
import { Bench, LabLights } from '../../shared/three'

const SCALE = 1.45

/** A brass weight: size grows with mass; grams below 1 are thin plates. */
export function WeightPiece({ grams }: { grams: number }) {
  if (grams < 1) {
    const w = 0.035 + grams * 0.04
    return (
      <mesh position={[0, 0.004, 0]} castShadow>
        <boxGeometry args={[w, 0.006, w * 0.7]} />
        <meshStandardMaterial color="#d7dbe3" metalness={0.7} roughness={0.3} />
      </mesh>
    )
  }
  const r = 0.018 + 0.042 * Math.cbrt(grams / 100)
  const h = r * 1.9
  return (
    <group>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[r, r, h, 24]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, h + r * 0.3, 0]} castShadow>
        <sphereGeometry args={[r * 0.45, 16, 12]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  )
}

/** Spots on a pan (radius ~0.2) for up to 13 pieces: the middle first, then two rings. */
export const SPOTS: [number, number][] = [
  [0, 0],
  ...Array.from({ length: 5 }, (_, i) => [0.1 * Math.cos((i / 5) * Math.PI * 2), 0.1 * Math.sin((i / 5) * Math.PI * 2)] as [number, number]),
  ...Array.from({ length: 7 }, (_, i) => [0.17 * Math.cos((i / 7) * Math.PI * 2 + 0.3), 0.17 * Math.sin((i / 7) * Math.PI * 2 + 0.3)] as [number, number]),
]

/** The object being weighed, built from simple shapes. */
export function WeighObjectMesh({ id, color }: { id: WeighObject['id']; color: string }) {
  switch (id) {
    case 'eraser':
      return (
        <mesh position={[0, 0.035, 0]} rotation-y={0.4} castShadow>
          <boxGeometry args={[0.16, 0.07, 0.1]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      )
    case 'pencil':
      return (
        <group position={[0, 0.025, 0]} rotation-y={0.5}>
          <mesh rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.34, 6]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
          <mesh position={[0.2, 0, 0]} rotation-z={-Math.PI / 2}>
            <coneGeometry args={[0.022, 0.06, 6]} />
            <meshStandardMaterial color="#e8c9a0" />
          </mesh>
        </group>
      )
    case 'coin':
      return (
        <mesh position={[0, 0.006, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.012, 32]} />
          <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
        </mesh>
      )
    case 'battery':
      return (
        <group position={[0, 0.032, 0]} rotation-y={0.3}>
          <mesh rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.2, 24]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          <mesh position={[0.105, 0, 0]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.012, 0.012, 0.012, 12]} />
            <meshStandardMaterial color="#c0c6d2" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )
    case 'stone':
      return (
        <mesh position={[0, 0.07, 0]} scale={[1.2, 0.8, 1]} castShadow>
          <dodecahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color={color} roughness={0.95} flatShading />
        </mesh>
      )
    case 'apple':
      return (
        <group position={[0, 0.13, 0]}>
          <mesh scale={[1, 0.9, 1]} castShadow>
            <sphereGeometry args={[0.14, 32, 24]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.06, 8]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
        </group>
      )
    case 'cube':
      return (
        <mesh position={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[0.12, 0.12, 0.12]} />
          <meshStandardMaterial color={color} metalness={0.5} roughness={0.35} />
        </mesh>
      )
  }
}

export function MassBalanceScene({
  beam,
  object,
  onPan,
  labels,
}: {
  beam: BalanceBeam
  object: WeighObject
  onPan: number[]
  labels: { pointer: string; weights: string }
}) {
  // The beam angle comes from the simulation every frame; re-render the balance when it moves visibly.
  const [tilt, setTilt] = useState(beam.theta)
  const last = useRef(beam.theta)
  useFrame(() => {
    if (Math.abs(beam.theta - last.current) > 0.0005) {
      last.current = beam.theta
      setTilt(beam.theta)
    }
  })
  const box = WEIGHT_SET.map((g, i) => ({ g, i })).filter((w) => !onPan.includes(w.i))
  return (
    <>
      <LabLights />
      <Bench width={4.2} depth={2.4} />
      <group position={[0, 0.77 * SCALE + 0.0, 0]} scale={SCALE}>
        <BalanceModel
          tilt={tilt}
          left={<WeighObjectMesh id={object.id} color={object.color} />}
          right={
            <group>
              {onPan.map((i, k) => (
                <group key={i} position={[SPOTS[k][0], 0, SPOTS[k][1]]}>
                  <WeightPiece grams={WEIGHT_SET[i]} />
                </group>
              ))}
            </group>
          }
        />
      </group>
      <Label3D lines={[labels.pointer]} position={[0.62, 0.42, 0.42]} height={0.15} />
      {/* The open box of weights in front of the balance; pieces leave it when put on the pan. */}
      <group position={[0, 0.02, 0.95]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[1.5, 0.04, 0.32]} />
          <meshStandardMaterial color="#8a5a32" roughness={0.8} />
        </mesh>
        {box.map((w) => (
          <group key={w.i} position={[-0.66 + w.i * 0.11, 0.04, 0]}>
            <WeightPiece grams={w.g} />
          </group>
        ))}
        <Label3D lines={[labels.weights]} position={[0.85, 0.12, 0]} height={0.13} color="#e8ecf3" background="rgba(0,0,0,0.55)" border="rgba(0,0,0,0)" font="600 34px Inter Variable, sans-serif" />
      </group>
    </>
  )
}
