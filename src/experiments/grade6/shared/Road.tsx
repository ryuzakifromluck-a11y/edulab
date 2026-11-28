import { Label3D } from '../../../components/lab/Label3D'

/** Scene length of the road; positions along it are given as fractions 0–1. */
export const ROAD = 3.6
export const roadX = (fraction: number) => -ROAD / 2 + fraction * ROAD

/** A straight road with five distance posts and a finish line. */
export function Road({ distance, unit = 'm' }: { distance: number; unit?: string }) {
  return (
    <group>
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[ROAD + 0.4, 0.02, 0.5]} />
        <meshStandardMaterial color="#4a4f5c" />
      </mesh>
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => (
        <group key={f} position={[roadX(f), 0, -0.32]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
            <meshStandardMaterial color={f === 1 ? '#e5534b' : '#d9dde4'} />
          </mesh>
          <Label3D lines={[`${Math.round(distance * f)} ${unit}`]} position={[0, 0.27, 0]} height={0.1} />
        </group>
      ))}
    </group>
  )
}

/** A small car whose front bumper marks the position. */
export function Car({ fraction, color = '#3f86c9', z = 0 }: { fraction: number; color?: string; z?: number }) {
  return (
    <group position={[roadX(fraction) - 0.17, 0.02, z]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.34, 0.1, 0.18]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-0.02, 0.19, 0]} castShadow>
        <boxGeometry args={[0.18, 0.09, 0.17]} />
        <meshStandardMaterial color="#dfeaf2" />
      </mesh>
      {[-0.11, 0.11].flatMap((x) =>
        [-0.095, 0.095].map((zz) => (
          <mesh key={`${x}${zz}`} position={[x, 0.05, zz]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.05, 0.05, 0.03, 16]} />
            <meshStandardMaterial color="#1c212b" />
          </mesh>
        )),
      )}
    </group>
  )
}
