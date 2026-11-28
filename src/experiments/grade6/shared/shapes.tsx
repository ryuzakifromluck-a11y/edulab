/** Small 3D building blocks for the Grade 6 scenes. */
import * as THREE from 'three'

type V3 = [number, number, number]

export function Block({ at, size, color, metal, opacity = 1 }: { at: V3; size: V3; color: string; metal?: boolean; opacity?: number }) {
  return (
    <mesh position={at} castShadow={opacity === 1}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metal ? 0.4 : 0} roughness={metal ? 0.35 : 0.7} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />
    </mesh>
  )
}

export function Ball({ at, r, color, glow = 0 }: { at: V3; r: number; color: string; glow?: number }) {
  return (
    <mesh position={at} castShadow>
      <sphereGeometry args={[r, 24, 18]} />
      <meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={glow} />
    </mesh>
  )
}

/** A round bar from one point to another. */
export function Bar({ from, to, r = 0.012, color }: { from: V3; to: V3; r?: number; color: string }) {
  const a = new THREE.Vector3(...from)
  const d = new THREE.Vector3(...to).sub(a)
  const length = d.length()
  if (length < 1e-4) return null
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())
  return (
    <mesh position={a.addScaledVector(d, 0.5)} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, length, 14]} />
      <meshStandardMaterial color={color} roughness={0.45} />
    </mesh>
  )
}

/** An open glass cylinder standing on y = base. */
export function Glass({ at, r, height }: { at: V3; r: number; height: number }) {
  return (
    <mesh position={[at[0], at[1] + height / 2, at[2]]}>
      <cylinderGeometry args={[r, r, height, 32, 1, true]} />
      <meshPhysicalMaterial color="#e8f2f8" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
}
