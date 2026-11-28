import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BEAKER as BK, BeakerModel } from '../../../components/equipment/models/Grade6Instruments'
import { Thermometer } from '../../../components/equipment/models/EquipmentModel'
import { Label3D } from '../../../components/lab/Label3D'
import { BOILING, columnFraction, type ThermometerRun, type ThermometerType } from '../../../engines/grade6/thermometer'
import { Bench, LabLights } from '../../shared/three'
import { LabStand } from '../shared/Stand'

const LEVEL = 0.62
const BEAKER_Y = 0.83
const ARM_Y = 2.62
const TH_SCALE = 1.15

/** Numbered marks for a thermometer scale, from the bottom. */
export function thermoLabels(th: ThermometerType) {
  const n = Math.round((th.max - th.min) / th.labelStep)
  return Array.from({ length: n + 1 }, (_, i) => String(th.min + i * th.labelStep))
}

/** Bubbles rising when the water boils. */
function Bubbles({ active }: { active: boolean }) {
  const group = useRef<THREE.Group>(null)
  const seeds = useMemo(() => Array.from({ length: 24 }, (_, i) => ({ x: Math.sin(i * 12.9) * 0.3, z: Math.cos(i * 7.3) * 0.3, o: (i * 0.37) % 1 })), [])
  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    g.visible = active
    if (!active) return
    g.children.forEach((c, i) => {
      const s = seeds[i]
      const f = (clock.elapsedTime * 0.8 + s.o) % 1
      c.position.set(s.x, BK.bottomY + 0.05 + f * (LEVEL * BK.height - 0.08), s.z)
    })
  })
  return (
    <group ref={group}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

export function ThermometerScene({ run, th, heater, inWater, label }: { run: ThermometerRun; th: ThermometerType; heater: boolean; inWater: boolean; label: string }) {
  const labels = useMemo(() => thermoLabels(th), [th])
  const thermoGroup = useRef<THREE.Group>(null)
  const plate = useRef<THREE.MeshStandardMaterial>(null)
  // The thermometer is redrawn by React at ~10 Hz with the latest reading.
  const fraction = columnFraction(run.theta, th)
  const thermoY = inWater ? BEAKER_Y + 0.34 : BEAKER_Y + 1.25
  const threadLen = Math.max(0.05, (ARM_Y - thermoY) / TH_SCALE - 0.76)
  useFrame((_, dt) => {
    if (thermoGroup.current) thermoGroup.current.position.y += (thermoY - thermoGroup.current.position.y) * Math.min(1, dt * 4)
    if (plate.current) plate.current.emissiveIntensity = heater ? 0.9 : 0
  })
  const iceCubes = run.water < 2
  return (
    <>
      <LabLights />
      <Bench width={3.6} depth={2} />
      {/* Hot plate. */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.1, 1.1]} />
        <meshStandardMaterial color="#3a4358" />
      </mesh>
      <mesh position={[0, 0.103, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.01, 40]} />
        <meshStandardMaterial ref={plate} color="#5b2a12" emissive="#ff5a1f" emissiveIntensity={0} />
      </mesh>
      <mesh position={[0.4, 0.05, 0.56]}>
        <boxGeometry args={[0.12, 0.06, 0.02]} />
        <meshStandardMaterial color={heater ? '#e5484d' : '#2a3142'} emissive={heater ? '#e5484d' : '#000'} emissiveIntensity={heater ? 0.6 : 0} />
      </mesh>
      <group position={[0, BEAKER_Y, 0]}>
        <BeakerModel level={LEVEL} liquid="#7fb8f0" liquidOpacity={0.3}>
          <group position={[0, -BK.bottomY, 0]}>
            <Bubbles active={run.water >= BOILING - 0.5 && heater} />
          </group>
          {iceCubes &&
            [0, 1, 2].map((i) => (
              <mesh key={i} position={[Math.cos(i * 2.1) * 0.2, LEVEL * BK.height - 0.04, Math.sin(i * 2.1) * 0.2]} rotation={[0.2 * i, i, 0.1]}>
                <boxGeometry args={[0.12, 0.1, 0.12]} />
                <meshStandardMaterial color="#e6f4ff" transparent opacity={0.75} roughness={0.1} />
              </mesh>
            ))}
        </BeakerModel>
      </group>
      <LabStand height={2.8} armY={ARM_Y} rodX={-0.85} />
      <group ref={thermoGroup} position={[0, thermoY, 0.05]} scale={TH_SCALE}>
        <Thermometer fraction={fraction} labels={labels} minor={th.divisionsPerLabel} turn={0} />
        {/* Thread from the stand arm. */}
        <mesh position={[0, 0.76 + threadLen / 2, 0]}>
          <cylinderGeometry args={[0.004, 0.004, threadLen, 6]} />
          <meshStandardMaterial color="#e8e2d0" />
        </mesh>
      </group>
      <Label3D lines={[label]} position={[0.85, 1.9, 0]} height={0.18} />
    </>
  )
}
