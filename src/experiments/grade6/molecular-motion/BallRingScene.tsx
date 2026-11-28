import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BeakerModel } from '../../../components/equipment/models/Grade6Instruments'
import { Label3D } from '../../../components/lab/Label3D'
import { vibration, type BallPlace } from '../../../engines/grade6/ballRing'
import { Bench, LabLights } from '../../shared/three'
import { LabStand } from '../shared/Stand'

const RING_Y = 1.05
const BALL_R = 0.13
/** x positions of the three places the ball can be: over the ring, in the flame, in the water. */
const PLACE_X: Record<BallPlace, number> = { air: 0, flame: -1.35, water: 0.85 }

/** Colour of hot steel: dark grey, then dull red from about 450 °C. */
function steelColor(T: number) {
  const glow = Math.min(1, Math.max(0, (T - 420) / 300))
  return { color: new THREE.Color('#8a93a8').lerp(new THREE.Color('#a8382a'), glow), emissive: glow * 0.8 }
}

/** A little cube of the ball's particles, vibrating more when it is hotter. */
function Particles({ T }: { T: number }) {
  const group = useRef<THREE.Group>(null)
  const base = useMemo(() => {
    const pts: [number, number, number][] = []
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 3; z++) pts.push([(x - 1.5) * 0.09, (y - 1.5) * 0.09, (z - 1) * 0.09])
    return pts
  }, [])
  const amp = 0.008 * vibration(T) ** 2
  const spread = 1 + (T - 20) * 0.0004
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((c, i) => {
      const b = base[i]
      c.position.set(
        b[0] * spread + amp * Math.sin(t * 23 + i * 1.7),
        b[1] * spread + amp * Math.sin(t * 19 + i * 2.3),
        b[2] * spread + amp * Math.sin(t * 29 + i * 0.9),
      )
    })
  })
  return (
    <group ref={group}>
      {base.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial color="#9aa6c2" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
    </group>
  )
}

export function BallRingScene({ T, place, through, label, zoomLabel }: { T: number; place: BallPlace; through: 'idle' | 'passes' | 'stuck'; label: string; zoomLabel: string }) {
  const ballGroup = useRef<THREE.Group>(null)
  const targetX = PLACE_X[place]
  const targetY = place === 'water' ? 0.42 : place === 'flame' ? 0.62 : through === 'passes' ? RING_Y - 0.45 : through === 'stuck' ? RING_Y + BALL_R * 0.55 : RING_Y + 0.4
  useFrame((_, dt) => {
    const g = ballGroup.current
    if (!g) return
    const k = Math.min(1, dt * 4)
    g.position.x += (targetX - g.position.x) * k
    g.position.y += (targetY - g.position.y) * k
  })
  const s = steelColor(T)
  return (
    <>
      <LabLights />
      <Bench width={3.6} depth={2} />
      <LabStand height={1.6} armY={RING_Y} />
      {/* The ring on the stand arm. */}
      <mesh position={[0, RING_Y, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[BALL_R + 0.004, 0.012, 12, 48]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Spirit lamp with a flame. */}
      <group position={[PLACE_X.flame, 0, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.24, 24]} />
          <meshStandardMaterial color="#cfe3ec" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.06, 10]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[0, 0.38, 0]}>
          <coneGeometry args={[0.05, 0.18, 16]} />
          <meshStandardMaterial color="#ffb347" emissive="#ff7a1a" emissiveIntensity={1.2} transparent opacity={0.85} />
        </mesh>
      </group>
      {/* Beaker of cold water. */}
      <group position={[PLACE_X.water, 0.36, 0]} scale={0.5}>
        <BeakerModel level={0.6} liquid="#6fb2ea" liquidOpacity={0.35} />
      </group>
      {/* The ball on a chain (held by tongs in class). */}
      <group ref={ballGroup} position={[0, RING_Y + 0.4, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[BALL_R, 32, 24]} />
          <meshStandardMaterial color={s.color} emissive="#ff4a1a" emissiveIntensity={s.emissive} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.8, 6]} />
          <meshStandardMaterial color="#555" />
        </mesh>
      </group>
      {/* Zoomed-in particles of the steel. */}
      <group position={[1.2, 1.35, -0.2]}>
        <Particles T={T} />
      </group>
      <Label3D lines={[zoomLabel]} position={[1.2, 1.75, -0.2]} height={0.11} />
      <Label3D lines={[label]} position={[-1.2, 1.6, 0]} height={0.16} />
    </>
  )
}
