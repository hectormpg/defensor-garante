export function OfficeEnvironment(): React.JSX.Element {
  return (
    <>
      <color attach="background" args={['#e9e5dc']} />
      <ambientLight intensity={1.35} />
      <directionalLight position={[-4, 7, 5]} intensity={2.2} castShadow />
      <group>
        <mesh position={[0, -0.08, 0]} receiveShadow>
          <boxGeometry args={[10, 0.16, 9]} />
          <meshStandardMaterial color="#d7d1c5" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.35, -4.48]} receiveShadow>
          <boxGeometry args={[10, 4.8, 0.12]} />
          <meshStandardMaterial color="#f3f0e8" roughness={1} />
        </mesh>
        <mesh position={[-4.95, 2.35, 0]} receiveShadow>
          <boxGeometry args={[0.12, 4.8, 9]} />
          <meshStandardMaterial color="#ece8df" roughness={1} />
        </mesh>
        <mesh position={[4.95, 2.35, 0]} receiveShadow>
          <boxGeometry args={[0.12, 4.8, 9]} />
          <meshStandardMaterial color="#ece8df" roughness={1} />
        </mesh>
        <mesh position={[0, 1.42, -4.39]}>
          <boxGeometry args={[2.5, 1.55, 0.03]} />
          <meshStandardMaterial color="#d5e2e0" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[3.3, 0.03, 2.2]} />
          <meshStandardMaterial color="#b7a58c" roughness={1} />
        </mesh>
      </group>
    </>
  );
}
