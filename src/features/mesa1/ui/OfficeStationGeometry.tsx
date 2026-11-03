export const STATION_MATERIALS = { navy: '#0A263D', gold: '#b28b45', wood: '#80532e', darkWood: '#50341f', paper: '#f4ead5' };

export function StationBox({ at, size, color, rotation = [0, 0, 0] }: {
  readonly at: readonly [number, number, number]; readonly size: readonly [number, number, number];
  readonly color: string; readonly rotation?: readonly [number, number, number];
}): React.JSX.Element {
  return <mesh position={at} rotation={rotation} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.72} /></mesh>;
}

export function Envelope({ at }: { readonly at: readonly [number, number, number] }): React.JSX.Element {
  const { gold } = STATION_MATERIALS;
  return <group position={at}>
    <StationBox at={[0, 0, 0]} size={[0.43, 0.025, 0.025]} color={gold} />
    <StationBox at={[0, 0.29, 0]} size={[0.43, 0.025, 0.025]} color={gold} />
    {[-0.21, 0.21].map(x => <StationBox key={x} at={[x, 0.145, 0]} size={[0.025, 0.29, 0.025]} color={gold} />)}
    {[-1, 1].map(sign => <StationBox key={sign} at={[sign * 0.105, 0.21, 0.01]} size={[0.26, 0.022, 0.025]} rotation={[0, 0, sign * 0.6]} color={gold} />)}
  </group>;
}
