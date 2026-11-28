import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Label3D } from '../../../components/lab/Label3D'
import { FIELD, type GrainField } from '../../../engines/grade6/brownian'
import { mulberry32 } from '../../../engines/grade6/common'
import { Bench, LabLights } from '../../shared/three'

/** The circular field of view, model units across. */
const VIEW = 1.9
const Y = 0.06
const toModel = (m: number) => (m / FIELD - 0.5) * VIEW

/** What you see in the eyepiece: grains of pollen in water, with the paths they have drawn. */
export function BrownianScene({ field, radius, showPaths, showMolecules, label }: { field: GrainField; radius: number; showPaths: boolean; showMolecules: boolean; label: string }) {
  const grains = useRef<THREE.Group>(null)
  const lines = useMemo(() => field.grains.map(() => new THREE.BufferGeometry()), [field])
  const lineObjs = useMemo(
    () => lines.map((geo, i) => new THREE.Line(geo, new THREE.LineBasicMaterial({ color: i === 0 ? '#c0392b' : '#8a7a3a', transparent: true, opacity: i === 0 ? 0.9 : 0.45 }))),
    [lines],
  )
  useEffect(
    () => () => {
      lines.forEach((l) => l.dispose())
      lineObjs.forEach((l) => (l.material as THREE.Material).dispose())
    },
    [lines, lineObjs],
  )
  const molecules = useRef<THREE.InstancedMesh>(null)
  const mol = useMemo(() => {
    const rand = mulberry32(11)
    return Array.from({ length: 300 }, () => [rand() * VIEW - VIEW / 2, rand() * VIEW - VIEW / 2, rand() * 6])
  }, [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ clock }) => {
    const g = grains.current
    if (g) {
      field.grains.forEach((gr, i) => {
        const m = g.children[i]
        if (m) m.position.set(toModel(gr.x), Y, toModel(gr.y))
        if (showPaths) {
          const pts = gr.path.map(([x, y]) => new THREE.Vector3(toModel(x), Y - 0.01, toModel(y)))
          pts.push(new THREE.Vector3(toModel(gr.x), Y - 0.01, toModel(gr.y)))
          lines[i].setFromPoints(pts)
        }
      })
    }
    const im = molecules.current
    if (im && showMolecules) {
      const t = clock.elapsedTime
      mol.forEach((p, i) => {
        dummy.position.set(p[0] + 0.03 * Math.sin(t * 17 + p[2] * 9), Y + 0.02, p[1] + 0.03 * Math.cos(t * 13 + p[2] * 7))
        dummy.updateMatrix()
        im.setMatrixAt(i, dummy.matrix)
      })
      im.instanceMatrix.needsUpdate = true
    }
  })

  // Grain size on screen: 1 µm radius is drawn as 0.035 units so that it is visible.
  const r = 0.035 * (radius / 1e-6) ** 0.5
  return (
    <>
      <LabLights />
      <Bench width={3} depth={3} />
      {/* Eyepiece view: a bright disc with a dark rim. */}
      <mesh position={[0, 0.01, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[VIEW * 0.72, 96]} />
        <meshBasicMaterial color="#e9f2dc" />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[VIEW * 0.72, VIEW * 0.82, 96]} />
        <meshBasicMaterial color="#111418" />
      </mesh>
      <group ref={grains}>
        {field.grains.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[r, 16, 12]} />
            <meshStandardMaterial color={i === 0 ? '#c0392b' : '#c9a24a'} roughness={0.6} />
          </mesh>
        ))}
      </group>
      {showPaths && lineObjs.map((obj, i) => <primitive key={i} object={obj} />)}
      {showMolecules && (
        <instancedMesh ref={molecules} args={[undefined, undefined, mol.length]}>
          <sphereGeometry args={[0.008, 6, 4]} />
          <meshBasicMaterial color="#3f86c9" />
        </instancedMesh>
      )}
      <Label3D lines={[label]} position={[0, 0.5, -1.25]} height={0.14} />
    </>
  )
}
