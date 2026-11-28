import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { EQUIPMENT_PALETTE as C } from '../palette'

/* Shared materials and parts for the equipment models (EquipmentModel and the Grade 6 instruments). */

export function Metal({ color = C.metal }: { color?: string }) {
  return <meshStandardMaterial color={color} metalness={0.55} roughness={0.35} />
}

export function Paint({ color, roughness = 0.6 }: { color: string; roughness?: number }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={0.05} />
}

export function Glass({ color = C.glass, opacity = 0.35 }: { color?: string; opacity?: number }) {
  return (
    <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.05} metalness={0.1} depthWrite={false} side={THREE.DoubleSide} />
  )
}

/** A rod between two points, for strings, wires and stand parts. */
export function Rod({ from, to, radius, children }: { from: [number, number, number]; to: [number, number, number]; radius: number; children: ReactNode }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    }
  }, [from, to])
  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, 12]} />
      {children}
    </mesh>
  )
}

/** A thin box used for + and − marks and dial ticks. */
export function Bar({ position, size, rotation = 0, color }: { position: [number, number, number]; size: [number, number, number]; rotation?: number; color: string }) {
  return (
    <mesh position={position} rotation-z={rotation}>
      <boxGeometry args={size} />
      <Paint color={color} roughness={0.4} />
    </mesh>
  )
}
