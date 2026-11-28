import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Label3D } from '../../../components/lab/Label3D'
import { mulberry32 } from '../../../engines/grade6/common'
import { SYRINGE_V0, type Filling, type State } from '../../../engines/grade6/statesOfMatter'
import { Bench, LabLights } from '../../shared/three'

const N = 64
const R = 0.042
const GAP = 0.095
export type Vessel = 'tall' | 'wide'
const VESSELS: Record<Vessel, [number, number, number]> = { tall: [0.5, 1.0, 0.5], wide: [1.1, 0.5, 0.5] }

/** Particles of water in a glass vessel, arranged and moving as ice, water or steam. */
function Particles({ state, vessel }: { state: State; vessel: Vessel }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const [W, H, Dp] = VESSELS[vessel]
  const sim = useMemo(() => {
    const rand = mulberry32(5)
    return Array.from({ length: N }, () => ({ p: new THREE.Vector3(rand() - 0.5, rand(), rand() - 0.5), v: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(), phase: rand() * 10 }))
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  // Liquid: the same number of particles, packed, fills the bottom of the vessel up to this height.
  const liquidH = Math.min(H - R, (N * GAP ** 3 * 1.1) / (W * Dp))

  useFrame(({ clock }, dt) => {
    const m = mesh.current
    if (!m) return
    const t = clock.elapsedTime
    const step = Math.min(dt, 0.05)
    sim.forEach((s, i) => {
      if (state === 'solid') {
        // A block of ice: particles in rows, vibrating in place. It keeps its own shape.
        const x = (i % 4) - 1.5
        const y = Math.floor(i / 16)
        const z = (Math.floor(i / 4) % 4) - 1.5
        const a = 0.006
        s.p.set(x * GAP + a * Math.sin(t * 30 + s.phase), R + y * GAP + a * Math.sin(t * 27 + s.phase * 2), z * GAP + a * Math.sin(t * 33 + s.phase * 3))
      } else {
        const speed = state === 'gas' ? 1.6 : 0.25
        s.v.x += (Math.sin(t * 7 + s.phase) * 0.6) * step
        s.v.z += (Math.cos(t * 5 + s.phase) * 0.6) * step
        s.v.normalize()
        s.p.addScaledVector(s.v, speed * step)
        const top = state === 'gas' ? H - R : liquidH
        const lim = (v: number, lo: number, hi: number, axis: 'x' | 'y' | 'z') => {
          if (v < lo) {
            s.v[axis] = Math.abs(s.v[axis])
            return lo
          }
          if (v > hi) {
            s.v[axis] = -Math.abs(s.v[axis])
            return hi
          }
          return v
        }
        s.p.x = lim(s.p.x, -W / 2 + R, W / 2 - R, 'x')
        s.p.y = lim(s.p.y, R, top, 'y')
        s.p.z = lim(s.p.z, -Dp / 2 + R, Dp / 2 - R, 'z')
      }
      dummy.position.copy(s.p)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N]} castShadow>
      <sphereGeometry args={[R, 12, 10]} />
      <meshStandardMaterial color={state === 'solid' ? '#bfe3ff' : state === 'liquid' ? '#3f86c9' : '#9fb7cc'} roughness={0.35} />
    </instancedMesh>
  )
}

function Syringe({ filling, volume }: { filling: Filling; volume: number }) {
  // Barrel 1.2 units long holds 20 cm³; the piston face sits where the filling ends.
  const L = 1.2
  const len = (volume / SYRINGE_V0) * L
  const x0 = -0.6
  const color = filling === 'air' ? '#dfeaf2' : filling === 'water' ? '#3f86c9' : '#7d8694'
  return (
    <group position={[0, 0.3, 0]}>
      <mesh position={[0, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.13, 0.13, L + 0.05, 32, 1, true]} />
        <meshPhysicalMaterial color="#eef5f9" transparent opacity={0.25} side={2} />
      </mesh>
      {/* Plugged tip. */}
      <mesh position={[x0 - 0.06, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.04, 0.13, 0.1, 24]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      {/* The filling. */}
      <mesh position={[x0 + len / 2, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.122, 0.122, len, 32]} />
        <meshStandardMaterial color={color} transparent opacity={filling === 'air' ? 0.25 : 0.85} />
      </mesh>
      {/* Piston and rod. */}
      <mesh position={[x0 + len + 0.03, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.125, 0.125, 0.06, 32]} />
        <meshStandardMaterial color="#333a46" />
      </mesh>
      <mesh position={[x0 + len + 0.5, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 0.9, 12]} />
        <meshStandardMaterial color="#d9dde4" />
      </mesh>
      <mesh position={[x0 + len + 0.96, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 32]} />
        <meshStandardMaterial color="#d9dde4" />
      </mesh>
    </group>
  )
}

export function StatesScene({ part, state, vessel, filling, volume, label }: { part: 'water' | 'squeeze'; state: State; vessel: Vessel; filling: Filling; volume: number; label: string }) {
  const [W, H, Dp] = VESSELS[vessel]
  return (
    <>
      <LabLights />
      <Bench width={3.4} depth={2} />
      {part === 'water' ? (
        <>
          <mesh position={[0, H / 2, 0]}>
            <boxGeometry args={[W, H, Dp]} />
            <meshPhysicalMaterial color="#e8f2f8" transparent opacity={0.15} roughness={0.05} depthWrite={false} />
          </mesh>
          {/* Lid: steam cannot get out. */}
          <mesh position={[0, H + 0.01, 0]}>
            <boxGeometry args={[W + 0.04, 0.02, Dp + 0.04]} />
            <meshStandardMaterial color="#5b6378" />
          </mesh>
          <Particles key={vessel} state={state} vessel={vessel} />
        </>
      ) : (
        <Syringe filling={filling} volume={volume} />
      )}
      <Label3D lines={[label]} position={[0.75, 1.0, 0]} height={0.16} />
    </>
  )
}
