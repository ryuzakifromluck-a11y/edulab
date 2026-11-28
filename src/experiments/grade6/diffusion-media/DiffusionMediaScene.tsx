import { Label3D } from '../../../components/lab/Label3D'
import { Bench, LabLights } from '../../shared/three'

/** Lengths each picture stands for, m: a 1 m stretch of still air, an 8 cm glass of water, 2 mm of lead. */
export const SCALE = { gas: 1, liquid: 0.08, solid: 0.002 } as const

const GAS_X = -1.25
const LIQ_X = 0
const SOL_X = 1.2

/** Three side-by-side pictures. `reach` is how far the particles have got, as a share (0…1) of each picture. */
export function DiffusionMediaScene({ reach, labels }: { reach: { gas: number; liquid: number; solid: number }; labels: { gas: string; liquid: string; solid: string } }) {
  const gasW = 0.06 + reach.gas * 0.88
  const liqH = Math.max(0.02, reach.liquid * 0.62)
  const solD = reach.solid * 0.3
  return (
    <>
      <LabLights />
      <Bench width={4.4} depth={2} />

      {/* Gas: a long glass box of still air with an open bottle of perfume at one end. */}
      <group position={[GAS_X, 0, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.95, 0.6, 0.5]} />
          <meshPhysicalMaterial color="#dfeaf2" transparent opacity={0.18} roughness={0.05} />
        </mesh>
        <mesh position={[-0.4, 0.08, 0]}>
          <cylinderGeometry args={[0.04, 0.05, 0.16, 16]} />
          <meshStandardMaterial color="#c86bd6" transparent opacity={0.8} />
        </mesh>
        {/* The scented air fills the box from the bottle's end. */}
        <mesh position={[-0.47 + gasW / 2, 0.3, 0]}>
          <boxGeometry args={[gasW, 0.58, 0.48]} />
          <meshStandardMaterial color="#c86bd6" transparent opacity={0.18 + 0.1 * (1 - reach.gas)} depthWrite={false} />
        </mesh>
        <Label3D lines={[labels.gas]} position={[0, 0.85, 0]} height={0.14} />
      </group>

      {/* Liquid: a glass of still water coloured from the bottom by permanganate crystals. */}
      <group position={[LIQ_X, 0, 0]}>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.72, 32, 1, true]} />
          <meshPhysicalMaterial color="#e8f2f8" transparent opacity={0.2} side={2} />
        </mesh>
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.64, 32]} />
          <meshStandardMaterial color="#8fc6ef" transparent opacity={0.25} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.02 + liqH / 2, 0]}>
          <cylinderGeometry args={[0.185, 0.185, liqH, 32]} />
          <meshStandardMaterial color="#8e2a8f" transparent opacity={0.6} depthWrite={false} />
        </mesh>
        <Label3D lines={[labels.liquid]} position={[0, 0.95, 0]} height={0.14} />
      </group>

      {/* Solid: a lead plate pressed onto a gold plate (seen greatly enlarged). */}
      <group position={[SOL_X, 0, 0]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.55, 0.3, 0.4]} />
          <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.55, 0.3, 0.4]} />
          <meshStandardMaterial color="#6f7783" metalness={0.5} roughness={0.5} />
        </mesh>
        {solD > 0.001 && (
          <mesh position={[0, 0.3 + solD / 2, 0]}>
            <boxGeometry args={[0.56, solD, 0.41]} />
            <meshStandardMaterial color="#b49a4a" metalness={0.6} roughness={0.4} />
          </mesh>
        )}
        <Label3D lines={[labels.solid]} position={[0, 0.85, 0]} height={0.14} />
      </group>
    </>
  )
}
