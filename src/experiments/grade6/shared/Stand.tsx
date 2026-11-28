/** A lab stand (base, rod and a clamp arm reaching to x = 0) used to hang instruments. */
export function LabStand({ height, armY, rodX = -0.75 }: { height: number; armY: number; rodX?: number }) {
  const metal = <meshStandardMaterial color="#c0c6d2" metalness={0.8} roughness={0.25} />
  return (
    <group>
      <mesh position={[rodX + 0.1, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.05, 0.55]} />
        <meshStandardMaterial color="#3a4256" />
      </mesh>
      <mesh position={[rodX, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, height, 16]} />
        {metal}
      </mesh>
      <mesh position={[rodX / 2, armY, 0]} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.022, 0.022, Math.abs(rodX) + 0.05, 12]} />
        {metal}
      </mesh>
      <mesh position={[rodX, armY, 0]}>
        <boxGeometry args={[0.1, 0.08, 0.08]} />
        <meshStandardMaterial color="#444b5c" />
      </mesh>
      {/* Hook at the end of the arm. */}
      <mesh position={[0, armY - 0.05, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.1, 8]} />
        {metal}
      </mesh>
    </group>
  )
}
