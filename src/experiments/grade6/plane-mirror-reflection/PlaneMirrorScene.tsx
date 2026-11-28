import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { PlaneMirror } from '../../../components/equipment/models/EquipmentModel'
import { Label3D } from '../../../components/lab/Label3D'
import type { Vec2 } from '../../../engines/grade6/planeMirror'
import { Bench, LabLights } from '../../shared/three'

const DISC_R = 1.05
const BEAM_Y = 0.07
const RAY_LEN = 1.0
/** Model units per centimetre in image mode. */
const CM = 0.06
const MIRROR_S = 0.62

/** Engine coordinates (x, y) on the disc → world (x, height, z). */
const w = (p: Vec2, y = BEAM_Y): [number, number, number] => [p[0], y, p[1]]

/** Optical disc: degree marks measured from the starting normal (0°) to the mirror (90°). */
function OpticalDisc() {
  const texture = useMemo(() => {
    const N = 1024
    const canvas = document.createElement('canvas')
    canvas.width = N
    canvas.height = N
    const ctx = canvas.getContext('2d')!
    const c = N / 2
    ctx.fillStyle = '#f4efe0'
    ctx.beginPath()
    ctx.arc(c, c, c - 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#1b2233'
    ctx.fillStyle = '#1b2233'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '600 30px sans-serif'
    for (let a = 0; a < 360; a += 5) {
      const r = (a * Math.PI) / 180
      const big = a % 10 === 0
      const r1 = c - 8
      const r2 = c - (big ? 46 : 28)
      // Angle measured from the +y axis of the engine (towards the viewer).
      const dx = Math.sin(r)
      const dy = Math.cos(r)
      ctx.lineWidth = big ? 4 : 2
      ctx.beginPath()
      ctx.moveTo(c + dx * r1, c + dy * r1)
      ctx.lineTo(c + dx * r2, c + dy * r2)
      ctx.stroke()
      if (big && a % 30 === 0) {
        const label = a <= 90 ? a : a <= 180 ? 180 - a : a <= 270 ? a - 180 : 360 - a
        ctx.fillText(String(label), c + dx * (c - 80), c + dy * (c - 80))
      }
    }
    ctx.lineWidth = 2
    ctx.setLineDash([10, 8])
    ctx.beginPath()
    ctx.moveTo(c, 8)
    ctx.lineTo(c, N - 8)
    ctx.stroke()
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh position={[0, 0.012, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[DISC_R, 96]} />
      <meshStandardMaterial map={texture} roughness={0.85} />
    </mesh>
  )
}

/** A thin glowing beam between two points on the disc (a cylinder laid along the line). */
function Beam({ from, to, color = '#ff3b30', dashed = false, radius = 0.009, overlay = false }: { from: Vec2; to: Vec2; color?: string; dashed?: boolean; radius?: number; overlay?: boolean }) {
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const len = Math.hypot(dx, dz)
  // Turning about y by atan2(dx, dz) points the group's +z along the beam.
  const angle = Math.atan2(dx, dz)
  const n = dashed ? Math.max(1, Math.floor(len / 0.06)) : 1
  return (
    <group position={[from[0], BEAM_Y, from[1]]} rotation-y={angle}>
      {Array.from({ length: n }, (_, i) =>
        !dashed || i % 2 === 0 ? (
          <mesh key={i} position={[0, 0, (len * (i + 0.5)) / n]} rotation-x={Math.PI / 2} renderOrder={overlay ? 10 : 0}>
            <cylinderGeometry args={[dashed ? radius * 0.7 : radius, dashed ? radius * 0.7 : radius, len / n, 8]} />
            <meshBasicMaterial color={color} transparent={dashed || overlay} opacity={dashed ? 0.8 : 1} depthTest={!overlay} />
          </mesh>
        ) : null,
      )}
    </group>
  )
}

function Candle({ at, ghost = false }: { at: Vec2; ghost?: boolean }) {
  return (
    <group position={w(at, 0)}>
      {/* The image is drawn on top of the mirror: it is what the eye sees "inside" the glass. */}
      <mesh position={[0, 0.12, 0]} castShadow={!ghost} renderOrder={ghost ? 10 : 0}>
        <cylinderGeometry args={[0.035, 0.035, 0.24, 20]} />
        <meshStandardMaterial color="#f3ead2" transparent={ghost} opacity={ghost ? 0.45 : 1} depthTest={!ghost} />
      </mesh>
      <mesh position={[0, 0.29, 0]} renderOrder={ghost ? 10 : 0}>
        <coneGeometry args={[0.022, 0.08, 12]} />
        <meshStandardMaterial color="#ffb52e" emissive="#ff8a00" emissiveIntensity={ghost ? 0.5 : 1.2} transparent={ghost} opacity={ghost ? 0.55 : 1} depthTest={!ghost} />
      </mesh>
    </group>
  )
}

export function PlaneMirrorScene({
  mode,
  mirrorTurn,
  toSource,
  reflected,
  normal,
  hits,
  candle,
  image,
  labels,
}: {
  mode: 'ray' | 'image'
  mirrorTurn: number
  toSource: Vec2
  reflected: Vec2
  normal: Vec2
  hits: boolean
  candle: Vec2
  image: Vec2
  labels: { alpha: string; beta: string; d: string; dImage: string }
}) {
  const source: Vec2 = [toSource[0] * RAY_LEN, toSource[1] * RAY_LEN]
  const out: Vec2 = [reflected[0] * RAY_LEN, reflected[1] * RAY_LEN]
  const nTip: Vec2 = [normal[0] * 0.9, normal[1] * 0.9]
  const boxAngle = Math.atan2(-toSource[0], -toSource[1])
  // Image mode: an eye looking at the image; the ray from the candle reflects at R on the mirror.
  const c: Vec2 = [candle[0] * CM, candle[1] * CM]
  const im: Vec2 = [image[0] * CM, image[1] * CM]
  const eye: Vec2 = [normal[0] * 0.75 + normal[1] * 0.55, normal[1] * 0.75 - normal[0] * 0.55]
  // Intersection of eye→image with the mirror line (points p with p·n = 0).
  const de: Vec2 = [im[0] - eye[0], im[1] - eye[1]]
  const s = -(eye[0] * normal[0] + eye[1] * normal[1]) / (de[0] * normal[0] + de[1] * normal[1])
  const R: Vec2 = [eye[0] + de[0] * s, eye[1] + de[1] * s]
  return (
    <>
      <LabLights />
      <Bench width={3.4} depth={2.6} />
      <OpticalDisc />
      <group position={[0, 0.73 * MIRROR_S, 0]} rotation-y={(-mirrorTurn * Math.PI) / 180} scale={MIRROR_S}>
        <PlaneMirror turn={0} />
      </group>
      <Beam from={[-nTip[0], -nTip[1]]} to={nTip} color="#5b6478" dashed radius={0.006} />
      {mode === 'ray' && (
        <>
          <group position={w(source, BEAM_Y)} rotation-y={boxAngle}>
            <mesh>
              <boxGeometry args={[0.12, 0.1, 0.2]} />
              <meshStandardMaterial color="#3a4358" />
            </mesh>
          </group>
          <Beam from={source} to={[0, 0]} />
          {hits && <Beam from={[0, 0]} to={out} />}
          <Label3D lines={[labels.alpha]} position={w([source[0] * 0.55 + 0.08, source[1] * 0.55], 0.25)} height={0.13} />
          {hits && <Label3D lines={[labels.beta]} position={w([out[0] * 0.55 - 0.08, out[1] * 0.55], 0.25)} height={0.13} />}
        </>
      )}
      {mode === 'image' && (
        <>
          <Candle at={c} />
          <Candle at={im} ghost />
          <Beam from={c} to={R} color="#ffb52e" />
          <Beam from={R} to={eye} color="#ffb52e" />
          <Beam from={R} to={im} color="#ffb52e" dashed overlay />
          <Beam from={c} to={im} color="#8a93a8" dashed radius={0.005} overlay />
          <mesh position={w(eye, 0.15)}>
            <sphereGeometry args={[0.06, 20, 14]} />
            <meshStandardMaterial color="#ffffff" />
          </mesh>
          <Label3D lines={[labels.d]} position={w([c[0] - 0.12, c[1]], 0.45)} height={0.13} />
          <Label3D lines={[labels.dImage]} position={w(im, 0.42)} height={0.13} />
        </>
      )}
    </>
  )
}
