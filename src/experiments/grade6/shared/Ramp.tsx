/** A tilted board with a load part of the way up it. */
import { Label3D } from '../../../components/lab/Label3D'
import { Block } from './shapes'

export function RampScene({ height, length, progress, color, note }: { height: number; length: number; progress: number; color: string; note: string }) {
  const angle = Math.asin(Math.min(1, height / length))
  // The board is always drawn 2.4 units long.
  const L = 2.4
  const base = L * Math.cos(angle)
  const top = L * Math.sin(angle)
  const along = 0.2 + progress * (L - 0.4)
  return (
    <>
      <group position={[-base / 2, 0.03, 0]} rotation-z={angle}>
        <Block at={[L / 2, 0, 0]} size={[L, 0.05, 0.6]} color={color} />
        <Block at={[along, 0.17, 0]} size={[0.32, 0.28, 0.35]} color="#d9822b" />
      </group>
      {/* The support that holds the high end. */}
      <Block at={[base / 2, top / 2, -0.1]} size={[0.08, Math.max(0.05, top), 0.2]} color="#5b6378" />
      <Label3D lines={[note]} position={[0, Math.max(1.35, top + 0.65), 0]} height={0.14} />
    </>
  )
}
