import { Envelope, StationBox as Box, STATION_MATERIALS as M } from './OfficeStationGeometry';

export function OfficeInbox(): React.JSX.Element {
  return <group name="requests-inbox">
    <Box at={[0, 0.39, 0]} size={[1.1, 0.76, 0.88]} color={M.wood} />
    <Box at={[0, 0.08, 0]} size={[1.16, 0.12, 0.94]} color={M.darkWood} />
    <Box at={[0, 0.42, 0.451]} size={[0.65, 0.49, 0.025]} color={M.navy} />
    <Envelope at={[0, 0.28, 0.48]} />
    <Box at={[0, 0.79, 0]} size={[0.98, 0.07, 0.76]} color={M.gold} />
    {[-0.45, 0.45].map(x => <Box key={x} at={[x, 0.94, 0]} size={[0.07, 0.25, 0.75]} color={M.wood} />)}
    <Box at={[0, 0.94, -0.34]} size={[0.94, 0.25, 0.07]} color={M.wood} />
    {Array.from({ length: 5 }, (_, i) => <group key={i} position={[0, 1.05 + i * 0.025, -0.23 + i * 0.12]} rotation={[-0.25, 0, 0]}>
      <Box at={[0, 0.02, 0]} size={[0.7, 0.4, 0.025]} color={i % 2 ? M.paper : '#dbc49b'} />
    </group>)}
  </group>;
}

export function OfficeOutput(): React.JSX.Element {
  return <group name="notification-printer">
    <Box at={[0, 0.39, 0]} size={[1.2, 0.72, 0.94]} color={M.wood} />
    <Box at={[0, 0.76, 0]} size={[1.3, 0.1, 1.02]} color={M.gold} />
    <Box at={[0, 0.39, 0.48]} size={[0.74, 0.46, 0.03]} color={M.navy} />
    <Envelope at={[0, 0.25, 0.51]} />
    <Box at={[0, 1.02, 0]} size={[0.98, 0.45, 0.74]} color={M.navy} />
    <Box at={[0, 1.17, 0.06]} size={[0.68, 0.13, 0.65]} color="#d6d1bf" />
    <Box at={[0, 0.92, 0.41]} size={[0.65, 0.055, 0.22]} color="#233c50" />
    <Box at={[0, 0.97, 0.44]} size={[0.49, 0.018, 0.26]} color={M.paper} />
    <group position={[0, 1.36, -0.16]} rotation={[-0.3, 0, 0]}>
      <Box at={[0, 0, 0]} size={[0.55, 0.53, 0.025]} color={M.paper} />
      {[0.1, 0, -0.1].map(y => <Box key={y} at={[0, y, 0.018]} size={[0.35, 0.022, 0.012]} color="#879c91" />)}
      <Box at={[0, 0.17, 0.02]} size={[0.14, 0.032, 0.012]} color="#4e9b6e" />
    </group>
    <mesh position={[0.36, 1.25, 0.15]} castShadow>
      <boxGeometry args={[0.075, 0.028, 0.075]} />
      <meshStandardMaterial color="#58b97c" emissive="#42a866" emissiveIntensity={0.9} roughness={0.3} />
    </mesh>
  </group>;
}
