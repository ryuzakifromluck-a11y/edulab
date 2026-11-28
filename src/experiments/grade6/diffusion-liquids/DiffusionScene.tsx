import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BEAKER as BEAKER_MODEL, BeakerModel } from '../../../components/equipment/models/Grade6Instruments'
import { Thermometer } from '../../../components/equipment/models/EquipmentModel'
import { Label3D } from '../../../components/lab/Label3D'
import { BEAKER, type DyeCloud } from '../../../engines/grade6/diffusion'
import { columnFraction, thermometerById } from '../../../engines/grade6/thermometer'
import { Bench, LabLights } from '../../shared/three'

/** Model units per metre: the 3.2 cm beaker radius becomes 0.32. */
const U = 10
const WATER_LEVEL = (BEAKER.height * U) / BEAKER_MODEL.height
const LAB = thermometerById('lab')

/** Dye particles of one beaker as one instanced mesh, copied from the random walk every frame. */
function DyeParticles({ cloud, color }: { cloud: DyeCloud; color: string }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const tmp = useMemo(() => new THREE.Object3D(), [])
  const centreY = BEAKER_MODEL.bottomY + (BEAKER.height * U) / 2
  const update = () => {
    const m = mesh.current
    if (!m) return
    const p = cloud.positions
    for (let i = 0; i < cloud.count; i++) {
      tmp.position.set(p[i * 3] * U, centreY + p[i * 3 + 1] * U, p[i * 3 + 2] * U)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(update)
  useFrame(update)
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, cloud.count]} frustumCulled={false}>
      <sphereGeometry args={[0.014, 6, 4]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} transparent opacity={0.7} depthWrite={false} />
    </instancedMesh>
  )
}

function BeakerWithDye({ x, cloud, temp, color, label, tint }: { x: number; cloud: DyeCloud; temp: number; color: string; label: string; tint: string }) {
  return (
    <group position={[x, 0.75, 0]}>
      <BeakerModel level={WATER_LEVEL} radius={BEAKER.radius * U + 0.012} liquid={tint} liquidOpacity={0.18}>
        <group position={[0, -BEAKER_MODEL.bottomY, 0]}>
          <DyeParticles cloud={cloud} color={color} />
        </group>
      </BeakerModel>
      {/* A thermometer standing in each beaker shows its water temperature. */}
      <group position={[BEAKER.radius * U * 0.62, 0.05, -0.1]} scale={0.62}>
        <Thermometer fraction={columnFraction(temp, LAB)} turn={-0.4} />
      </group>
      <Label3D lines={[label, `${Math.round(temp)} °C`]} position={[0, 0.72, 0]} height={0.26} />
    </group>
  )
}

export function DiffusionScene({
  cold,
  hot,
  tempCold,
  tempHot,
  dyeColor,
  labels,
}: {
  cold: DyeCloud
  hot: DyeCloud
  tempCold: number
  tempHot: number
  dyeColor: string
  labels: { cold: string; hot: string }
}) {
  return (
    <>
      <LabLights />
      <Bench width={4.2} depth={2.2} />
      <BeakerWithDye x={-0.75} cloud={cold} temp={tempCold} color={dyeColor} label={labels.cold} tint="#8ec5ff" />
      <BeakerWithDye x={0.75} cloud={hot} temp={tempHot} color={dyeColor} label={labels.hot} tint="#ffb38a" />
      {/* Hot plate under the hot beaker. */}
      <mesh position={[0.75, 0.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.05, 0.95]} />
        <meshStandardMaterial color="#3a4358" />
      </mesh>
      <mesh position={[0.75, 0.027, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.01, 40]} />
        <meshStandardMaterial color="#c2410c" emissive="#c2410c" emissiveIntensity={Math.min(0.8, Math.max(0, (tempHot - 30) / 80))} />
      </mesh>
    </>
  )
}
