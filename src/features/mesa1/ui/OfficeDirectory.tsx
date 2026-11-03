import { StationBox as Box, STATION_MATERIALS as M } from './OfficeStationGeometry';

export function OfficeDirectory(): React.JSX.Element {
  return <group name="routing-directory">
    <Box at={[0, 0.46, 0]} size={[1.7, 0.86, 0.8]} color={M.navy} />
    <Box at={[0, 0.93, 0]} size={[1.85, 0.15, 0.94]} color={M.paper} />
    <Box at={[0, 0.49, 0.414]} size={[0.75, 0.55, 0.025]} color={M.gold} />
    <Box at={[0, 0.49, 0.434]} size={[0.7, 0.5, 0.02]} color={M.navy} />
    {[-0.58, 0.58].map(x => <Box key={x} at={[x, 1.1, -0.05]} size={[0.12, 0.25, 0.2]} color="#657787" />)}
    <mesh position={[0, 1.7, -0.06]} castShadow><boxGeometry args={[1.75, 1.18, 0.065]} /><meshStandardMaterial color="#9ecbdf" transparent opacity={0.64} metalness={0.15} roughness={0.25} emissive="#4e7a9a" emissiveIntensity={0.18} /></mesh>
    <group position={[0, 1.7, -0.01]}>
      <Box at={[0, 0.25, 0]} size={[0.25, 0.29, 0.03]} color={M.paper} />
      <Box at={[0, -0.03, 0]} size={[0.025, 0.25, 0.025]} color={M.paper} />
      <Box at={[0, -0.13, 0]} size={[1.08, 0.025, 0.025]} color={M.paper} />
      {[-0.52, 0, 0.52].map(x => <group key={x}>
        <Box at={[x, -0.22, 0]} size={[0.025, 0.18, 0.025]} color={M.paper} />
        <Box at={[x, -0.36, 0]} size={[0.26, 0.2, 0.035]} color={M.paper} />
        <Box at={[x, -0.36, 0.023]} size={[0.19, 0.13, 0.015]} color="#678d9e" />
      </group>)}
    </group>
  </group>;
}
