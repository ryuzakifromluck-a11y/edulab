import { Label3D } from '../../../components/lab/Label3D'
import { TRAY } from '../../../engines/grade6/moleculeSize'
import { Bench, LabLights } from '../../shared/three'

/** Model units per metre of the tray. */
const S = 5
const W = TRAY * S
const WATER_Y = 0.145

/** Shallow tray of water dusted with powder; the oil pushes the powder aside into a round patch. */
export function MoleculeSizeScene({ diameter, dropY, label }: { diameter: number; dropY: number | null; label: string }) {
  const r = (diameter * S) / 2
  return (
    <>
      <LabLights />
      <Bench width={4} depth={2.6} />
      {/* Tray */}
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[W + 0.12, 0.14, W + 0.12]} />
        <meshStandardMaterial color="#3d4a63" roughness={0.6} />
      </mesh>
      <mesh position={[0, WATER_Y + 0.001, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W, W]} />
        <meshStandardMaterial color="#e8e0c8" roughness={0.95} />
      </mesh>
      {/* The patch of oil: clear water seen through, with a thin rim of pushed-up powder. */}
      {r > 0.002 && (
        <>
          <mesh position={[0, WATER_Y + 0.003, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[r, 64]} />
            <meshStandardMaterial color="#3f86c9" roughness={0.15} metalness={0.1} />
          </mesh>
          <mesh position={[0, WATER_Y + 0.004, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r, r + 0.02, 64]} />
            <meshStandardMaterial color="#d6c9a2" roughness={0.9} />
          </mesh>
        </>
      )}
      {/* Ruler across the patch. */}
      <group position={[0, WATER_Y + 0.012, 0.14]}>
        <mesh>
          <boxGeometry args={[W, 0.01, 0.09]} />
          <meshStandardMaterial color="#f2e2ad" transparent opacity={0.85} />
        </mesh>
        {Array.from({ length: 41 }, (_, i) => (
          <mesh key={i} position={[-W / 2 + (i * W) / 40, 0.006, -0.03 + (i % 5 ? 0.01 : 0)]}>
            <boxGeometry args={[0.004, 0.002, i % 5 ? 0.025 : 0.045]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
      </group>
      {/* Dropper above the middle of the tray, and the falling drop. */}
      <group position={[0, 0.9, 0]}>
        <mesh>
          <cylinderGeometry args={[0.025, 0.012, 0.35, 16]} />
          <meshStandardMaterial color="#dfeaf2" transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <sphereGeometry args={[0.05, 16, 12]} />
          <meshStandardMaterial color="#c0392b" roughness={0.5} />
        </mesh>
      </group>
      {dropY !== null && (
        <mesh position={[0, dropY, 0]}>
          <sphereGeometry args={[0.018, 12, 10]} />
          <meshStandardMaterial color="#d4a83a" />
        </mesh>
      )}
      <Label3D lines={[label]} position={[0.75, 0.75, -0.6]} height={0.16} />
    </>
  )
}
