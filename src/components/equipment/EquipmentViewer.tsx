import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useReducedMotion } from '../../lib/hooks'
import { useUi } from '../../store/ui'
import { EquipmentModel } from './models/EquipmentModel'

/**
 * The page's only WebGL canvas. Lit with key, fill and rim lights and a contact shadow, with no
 * environment map, so nothing is fetched from the network. Switching items swaps the model
 * inside the same canvas instead of creating a new context.
 */
export default function EquipmentViewer({ id }: { id: string }) {
  const dark = useUi((s) => s.theme) === 'dark'
  const reduced = useReducedMotion()
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [2.2, 1.6, 2.6], fov: 40 }} shadows>
      {/* Matches bg-surface for the current theme. */}
      <color attach="background" args={[dark ? '#111725' : '#ffffff']} />
      <ambientLight intensity={dark ? 0.45 : 0.55} />
      <directionalLight position={[3, 4, 3]} intensity={1.6} castShadow />
      <directionalLight position={[-3, 1.5, 2]} intensity={0.55} />
      <directionalLight position={[-1, 2.5, -3.5]} intensity={0.9} color="#c8d3ff" />
      <group key={id}>
        <EquipmentModel id={id} animate={!reduced} />
      </group>
      <ContactShadows position={[0, -0.82, 0]} opacity={dark ? 0.6 : 0.35} scale={4} blur={2.4} far={1.6} resolution={512} />
      <OrbitControls enablePan={false} minDistance={2} maxDistance={6} makeDefault />
    </Canvas>
  )
}
