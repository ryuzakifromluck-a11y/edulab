import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Label3D } from '../../../components/lab/Label3D'
import { angleOf, prismGeometry, type ColorId, type Glass, type V2 } from '../../../engines/grade6/prism'
import { Bench, LabLights } from '../../shared/three'

/** Height of the beam above the bench, model units. */
const BEAM_Y = 0.42
/** Side of the prism, model units. */
const SIDE = 0.55
const PRISM_H = 0.5
const PROJECTOR_X = -1.75
const SLIT_X = -1.15
/** The colours fan out this many times wider in the picture than in reality, so they are easy to see. */
export const FAN_EXAGGERATION = 6

/** Engine plane (x, y) → world (x, height, z). The light is bent towards −y, away from the viewer, onto the screen. */
const w = (p: V2, y = BEAM_Y): [number, number, number] => [p[0], y, p[1]]
const rot = (v: V2, a: number): V2 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]

function Beam({ from, to, color, radius = 0.008, opacity = 1 }: { from: V2; to: V2; color: string; radius?: number; opacity?: number }) {
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const len = Math.hypot(dx, dz)
  if (len < 1e-4) return null
  return (
    <group position={w(from)} rotation-y={Math.atan2(dx, dz)}>
      <mesh position={[0, 0, len / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[radius, radius, len, 8]} />
        <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} />
      </mesh>
    </group>
  )
}

function PrismMesh({ corners, glass }: { corners: [V2, V2, V2]; glass: Glass }) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(corners[0][0], corners[0][1])
    shape.lineTo(corners[1][0], corners[1][1])
    shape.lineTo(corners[2][0], corners[2][1])
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: PRISM_H, bevelEnabled: false })
  }, [corners])
  useEffect(() => () => geometry.dispose(), [geometry])
  // Shape (x, y) laid flat: rotating +90° about x sends y to z and the extrusion depth downwards.
  return (
    <mesh geometry={geometry} rotation-x={Math.PI / 2} position={[0, BEAM_Y + PRISM_H / 2, 0]} castShadow>
      <meshPhysicalMaterial color={glass.color} transparent opacity={0.45} roughness={0.05} transmission={0.6} thickness={0.3} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Projector({ on }: { on: boolean }) {
  return (
    <group>
      <mesh position={[PROJECTOR_X, BEAM_Y, 0]} castShadow>
        <boxGeometry args={[0.5, 0.36, 0.36]} />
        <meshStandardMaterial color="#39435a" roughness={0.6} />
      </mesh>
      <mesh position={[PROJECTOR_X + 0.28, BEAM_Y, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 24]} />
        <meshStandardMaterial color="#1c2230" emissive={on ? '#fff6d6' : '#000'} emissiveIntensity={on ? 0.9 : 0} />
      </mesh>
      <mesh position={[PROJECTOR_X, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.24, 0.08]} />
        <meshStandardMaterial color="#2a3142" />
      </mesh>
      {/* Plate with a narrow slit. */}
      {[0.14, -0.14].map((z) => (
        <mesh key={z} position={[SLIT_X, BEAM_Y, z]}>
          <boxGeometry args={[0.02, 0.4, 0.26]} />
          <meshStandardMaterial color="#20262f" />
        </mesh>
      ))}
      <mesh position={[SLIT_X, 0.11, 0]}>
        <boxGeometry args={[0.05, 0.22, 0.3]} />
        <meshStandardMaterial color="#20262f" />
      </mesh>
    </group>
  )
}

export function PrismScene({
  glass,
  apex,
  incidence,
  screen,
  only,
  secondPrism,
  on,
  widthLabel,
}: {
  glass: Glass
  apex: number
  incidence: number
  /** Distance from the prism to the screen, m. */
  screen: number
  only?: ColorId
  secondPrism: boolean
  on: boolean
  widthLabel: string
}) {
  const geo = useMemo(() => prismGeometry(glass, apex, incidence, SIDE, only), [glass, apex, incidence, only])
  const Lvis = 0.75 + 0.6 * screen
  const rays = geo.rays.filter((r): r is NonNullable<typeof r> => r !== null)
  const mid = rays.length ? rays[Math.floor(rays.length / 2)] : null
  const meanAngle = mid ? angleOf(mid.dir) : 0

  // Second prism, turned upside down against the first: point reflection through the middle of the exit face.
  const exitMid: V2 = mid ? mid.exit : [0, 0]
  const flip = (p: V2): V2 => [2 * exitMid[0] - p[0], 2 * exitMid[1] - p[1]]
  const second: [V2, V2, V2] = [flip(geo.corners[0]), flip(geo.corners[1]), flip(geo.corners[2])]
  const reExit = flip(geo.entry)

  // Screen: perpendicular to the coloured fan, or to the white beam after the second prism.
  const screenDir: V2 = secondPrism ? [1, 0] : [Math.cos((meanAngle * Math.PI) / 180), Math.sin((meanAngle * Math.PI) / 180)]
  const screenCentre: V2 = secondPrism ? [reExit[0] + Lvis, reExit[1]] : [exitMid[0] + screenDir[0] * Lvis, exitMid[1] + screenDir[1] * Lvis]
  const hit = (from: V2, d: V2): V2 => {
    const t = ((screenCentre[0] - from[0]) * screenDir[0] + (screenCentre[1] - from[1]) * screenDir[1]) / (d[0] * screenDir[0] + d[1] * screenDir[1])
    return [from[0] + d[0] * t, from[1] + d[1] * t]
  }
  const fan = rays.map((r) => {
    const a = ((angleOf(r.dir) - meanAngle) * FAN_EXAGGERATION * Math.PI) / 180
    const d = rot(screenDir, a)
    return { ...r, vis: d, end: hit(r.exit, d) }
  })
  // The screen's front (+z of its group) faces back towards the prism.
  const screenYaw = Math.atan2(-screenDir[0], -screenDir[1])
  const blocked = rays.length === 0

  return (
    <>
      <LabLights />
      <Bench width={4.6} depth={2.6} />
      <Projector on={on} />
      <PrismMesh corners={geo.corners} glass={glass} />
      {secondPrism && <PrismMesh corners={second} glass={glass} />}
      {/* Stand under the prism. */}
      <mesh position={[0, (BEAM_Y - PRISM_H / 2) / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.08, BEAM_Y - PRISM_H / 2, 16]} />
        <meshStandardMaterial color="#2a3142" />
      </mesh>

      {on && (
        <>
          <Beam from={[PROJECTOR_X + 0.32, 0]} to={[SLIT_X, 0]} color="#fffbe8" radius={0.04} opacity={0.35} />
          <Beam from={[SLIT_X, 0]} to={geo.entry} color="#ffffff" radius={0.009} />
          {rays.map((r) => (
            <Beam key={`in-${r.id}`} from={geo.entry} to={r.exit} color={only ? r.rgb : '#f4f1ff'} radius={0.006} opacity={0.8} />
          ))}
          {secondPrism ? (
            <>
              {rays.map((r) => (
                <Beam key={`mid-${r.id}`} from={r.exit} to={flip(r.exit)} color={r.rgb} radius={0.005} />
              ))}
              <Beam from={reExit} to={hit(reExit, [1, 0])} color={only ? rays[0]?.rgb ?? '#fff' : '#ffffff'} radius={0.009} />
            </>
          ) : (
            fan.map((r) => <Beam key={`out-${r.id}`} from={r.exit} to={r.end} color={r.rgb} radius={0.007} />)
          )}
        </>
      )}

      {/* Screen. */}
      <group position={w(screenCentre, 0)} rotation-y={screenYaw}>
        <mesh position={[0, BEAM_Y, -0.01]} receiveShadow>
          <boxGeometry args={[1.1, 0.7, 0.02]} />
          <meshStandardMaterial color="#f2f2ee" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.04, -0.01]}>
          <boxGeometry args={[0.5, 0.08, 0.2]} />
          <meshStandardMaterial color="#2a3142" />
        </mesh>
      </group>
      {on &&
        !secondPrism &&
        fan.map((r, i) => {
          // Coloured band on the screen: from this ray's spot halfway to its neighbours.
          const prev = fan[i - 1]?.end ?? r.end
          const next = fan[i + 1]?.end ?? r.end
          const a: V2 = [(prev[0] + r.end[0]) / 2, (prev[1] + r.end[1]) / 2]
          const b: V2 = [(next[0] + r.end[0]) / 2, (next[1] + r.end[1]) / 2]
          const width = Math.max(0.025, Math.hypot(b[0] - a[0], b[1] - a[1]))
          const c: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
          return (
            <group key={`band-${r.id}`} position={w(c)} rotation-y={screenYaw}>
              <mesh position={[0, 0, 0.005]}>
                <planeGeometry args={[width, 0.3]} />
                <meshBasicMaterial color={r.rgb} />
              </mesh>
            </group>
          )
        })}
      {on && secondPrism && (
        <group position={w(screenCentre)} rotation-y={screenYaw}>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.05, 0.3]} />
            <meshBasicMaterial color={only ? rays[0]?.rgb ?? '#fff' : '#ffffff'} />
          </mesh>
        </group>
      )}
      <Label3D lines={[widthLabel]} position={[screenCentre[0], BEAM_Y + 0.6, screenCentre[1]]} height={0.16} />
      {blocked && on && <Label3D lines={['✕']} position={[exitMid[0] + 0.3, BEAM_Y + 0.3, exitMid[1]]} height={0.14} />}
    </>
  )
}
