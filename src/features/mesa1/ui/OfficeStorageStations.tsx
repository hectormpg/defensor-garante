import { StationBox as Box, STATION_MATERIALS as M } from './OfficeStationGeometry';

export function OfficeArchive(): React.JSX.Element {
  return <group name="document-archive">
    <Box at={[0, 1.1, 0]} size={[1.04, 2.2, 0.72]} color={M.navy} />
    <Box at={[0, 2.22, 0]} size={[1.12, 0.1, 0.8]} color={M.gold} />
    {[0.42, 1.03, 1.64].map(y => <group key={y}>
      <Box at={[0, y, 0.38]} size={[0.88, 0.54, 0.06]} color="#263b50" />
      <Box at={[0, y + 0.08, 0.42]} size={[0.3, 0.14, 0.02]} color={M.gold} />
      <Box at={[0, y + 0.08, 0.438]} size={[0.23, 0.08, 0.015]} color={M.paper} />
      <Box at={[0, y - 0.1, 0.46]} size={[0.26, 0.035, 0.06]} color={M.gold} />
    </group>)}
    {[[-0.22, 2.42, 0.03], [0.25, 2.42, 0.03], [-0.05, 2.69, -0.04]].map((p, i) => <group key={i} position={p as [number, number, number]}>
      <Box at={[0, 0, 0]} size={[0.45, 0.24, 0.58]} color="#d5bd8e" />
      <Box at={[0, 0.115, 0]} size={[0.48, 0.035, 0.61]} color={M.paper} />
      <Box at={[0, 0, 0.295]} size={[0.15, 0.07, 0.012]} color={M.darkWood} />
    </group>)}
    <group name="archive-trailing-foliage" position={[0.42, 2.38, 0.16]}>
      <mesh castShadow><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#4e7d47" roughness={0.78} /></mesh>
      <mesh position={[0.1, -0.15, 0.08]} castShadow><sphereGeometry args={[0.13, 10, 8]} /><meshStandardMaterial color="#5e9053" roughness={0.78} /></mesh>
    </group>
  </group>;
}

export function OfficeLibrary(): React.JSX.Element {
  return <group name="normative-library">
    <Box at={[0, 1.35, -0.29]} size={[1.46, 2.7, 0.11]} color={M.darkWood} />
    {[-0.73, 0.73].map(x => <Box key={x} at={[x, 1.35, 0]} size={[0.13, 2.7, 0.7]} color={M.wood} />)}
    {[0.12, 0.9, 1.68, 2.46].map(y => <Box key={y} at={[0, y, 0]} size={[1.56, 0.1, 0.76]} color={M.wood} />)}
    {[0.23, 1.01, 1.79].flatMap((y, row) => Array.from({ length: 7 }, (_, i) => {
      const height = 0.5 + ((i + row) % 3) * 0.065;
      const palette = ['#7f2f2b', M.navy, '#9c6e2f', '#244763', '#8c5c32'];
      return <group key={`${row}:${i}`} position={[-0.58 + i * 0.19, y, 0.08]}>
        <Box at={[0, height / 2, 0]} size={[0.16, height, 0.42]} color={palette[(i + row) % palette.length]!} />
        {[0.08, height - 0.08].map(band => <Box key={band} at={[0, band, 0.217]} size={[0.13, 0.025, 0.012]} color={M.gold} />)}
      </group>;
    }))}
    <Box at={[0, 2.61, 0]} size={[1.7, 0.17, 0.83]} color={M.wood} />
    <mesh position={[0, 2.73, 0]} scale={[1, 0.43, 1]} castShadow><sphereGeometry args={[0.51, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={M.wood} roughness={0.75} /></mesh>
    <group name="library-scales-crest" position={[0, 2.86, 0.44]}>
      <Box at={[0, 0, 0]} size={[0.3, 0.028, 0.022]} color={M.gold} />
      <Box at={[0, -0.07, 0]} size={[0.026, 0.14, 0.022]} color={M.gold} />
    </group>
  </group>;
}
