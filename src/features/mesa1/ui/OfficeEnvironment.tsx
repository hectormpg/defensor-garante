import { DoubleSide, Path, Shape } from 'three';
import { getOfficeObjectPosition } from './officePresentation';

const NAVY = '#0A263D';
const GOLD = '#8C6E39';
const IVORY = '#ded0b9';

export const OFFICE_SCENE_LIGHTING = {
  ambientIntensity: 0.72, ambientColor: '#fff3dc',
  keyPosition: [-3.3, 6, 2] as const, keyIntensity: 2.6, keyColor: '#ffe0ac',
};

function Box({ position, size, color, roughness = 0.8 }: {
  readonly position: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly color: string; readonly roughness?: number;
}): React.JSX.Element {
  return <mesh position={position} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={roughness} /></mesh>;
}

// A genuine opening in the wall, rather than an image covering solid geometry.
const leftWall = new Shape();
leftWall.moveTo(-4.5, 0); leftWall.lineTo(4.5, 0); leftWall.lineTo(4.5, 4.8); leftWall.lineTo(-4.5, 4.8); leftWall.closePath();
const opening = new Path();
opening.moveTo(-1.65, 0.8); opening.lineTo(-1.65, 2.65);
opening.absarc(0, 2.65, 1.65, Math.PI, 0, true);
opening.lineTo(1.65, 0.8); opening.closePath(); leftWall.holes.push(opening);
const windowShape = new Shape();
windowShape.moveTo(-1.65, 0.8); windowShape.lineTo(1.65, 0.8); windowShape.lineTo(1.65, 2.65);
windowShape.absarc(0, 2.65, 1.65, 0, Math.PI, false); windowShape.closePath();

function ArchedWindow(): React.JSX.Element {
  return (
    <group position={[-4.94, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow receiveShadow><extrudeGeometry args={[leftWall, { depth: 0.16, bevelEnabled: false }]} /><meshStandardMaterial color={IVORY} roughness={0.95} side={DoubleSide} /></mesh>
      <mesh position={[0, 0, -0.025]}><shapeGeometry args={[windowShape]} /><meshBasicMaterial color="#b5d0e6" side={DoubleSide} /></mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i + 0.5) * Math.PI / 14;
        return <group key={i} position={[Math.cos(angle) * 1.79, 2.65 + Math.sin(angle) * 1.79, 0.13]} rotation={[0, 0, angle - Math.PI / 2]}><Box position={[0, 0, 0]} size={[0.39, 0.26, 0.24]} color="#cbb89a" /></group>;
      })}
      {[-1.78, 1.78].map(x => <Box key={x} position={[x, 1.73, 0.13]} size={[0.26, 1.85, 0.24]} color="#cbb89a" />)}
      <Box position={[0, 0.78, 0.2]} size={[3.9, 0.18, 0.55]} color="#e9d9bc" />
      {[-1.54, 0, 1.54].map(x => <Box key={x} position={[x, 1.75, 0.18]} size={[0.055, 1.86, 0.07]} color={NAVY} />)}
      <Box position={[0, 2.65, 0.18]} size={[3.25, 0.06, 0.07]} color={NAVY} />
      <mesh position={[0, 2.65, 0.18]}><torusGeometry args={[1.56, 0.035, 8, 48, Math.PI]} /><meshStandardMaterial color={NAVY} /></mesh>
      <Box position={[0, 3.42, 0.18]} size={[0.055, 1.55, 0.07]} color={NAVY} />
    </group>
  );
}

function DeskChair(): React.JSX.Element {
  const [deskX, , deskZ] = getOfficeObjectPosition('DESK');
  return (
    <group name="desk-chair" position={[deskX, 0, deskZ - 1.15]}>
      <Box position={[0, 0.57, 0]} size={[0.68, 0.16, 0.64]} color={NAVY} roughness={0.65} />
      <Box position={[0, 1.02, -0.27]} size={[0.72, 0.83, 0.12]} color={GOLD} />
      <Box position={[0, 1.03, -0.19]} size={[0.63, 0.72, 0.08]} color={NAVY} roughness={0.65} />
      {[-0.26, 0.26].flatMap(x => [-0.24, 0.24].map(z => <Box key={`${x}:${z}`} position={[x, 0.25, z]} size={[0.07, 0.5, 0.07]} color="#563a27" />))}
    </group>
  );
}

export function OfficeEnvironment(): React.JSX.Element {
  return (
    <>
      <color attach="background" args={['#5c6170']} />
      <ambientLight intensity={OFFICE_SCENE_LIGHTING.ambientIntensity} color={OFFICE_SCENE_LIGHTING.ambientColor} />
      <hemisphereLight args={['#e2edff', '#8e7252', 0.65]} />
      <directionalLight position={[4, 5, 8]} intensity={1.2} color="#fff0dc" />
      <directionalLight position={OFFICE_SCENE_LIGHTING.keyPosition} intensity={OFFICE_SCENE_LIGHTING.keyIntensity} color={OFFICE_SCENE_LIGHTING.keyColor} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-normalBias={0.035} />
      <group name="office-diorama-shell">
        <Box position={[0, -0.17, 0]} size={[10.2, 0.32, 9.2]} color="#b4a18d" />
        {Array.from({ length: 10 }, (_, x) => Array.from({ length: 9 }, (_, z) => <Box key={`${x}:${z}`} position={[x - 4.5, 0, z - 4]} size={[0.985, 0.035, 0.985]} color={(x + z) % 3 === 0 ? '#d5c3a8' : '#e3d4bd'} roughness={0.82} />))}
        <Box position={[0, 2.4, -4.48]} size={[10, 4.8, 0.18]} color={IVORY} />
        <ArchedWindow />
        {[0.25, 1.15, 4.56].map(y => <group key={y}><Box position={[0, y, -4.32]} size={[10, 0.1, 0.13]} color={y > 4 ? GOLD : '#c7b291'} />{y === 1.15 ? [-3.2, 3.2].map(z => <Box key={z} position={[-4.76, y, z]} size={[0.13, 0.1, 2.6]} color="#c7b291" />) : <Box position={[-4.76, y, 0]} size={[0.13, 0.1, 9]} color={y > 4 ? GOLD : '#c7b291'} />}</group>)}
        <Box position={[0, 4.78, -4.43]} size={[10.3, 0.28, 0.48]} color={NAVY} />
        <Box position={[-4.94, 4.78, 0]} size={[0.48, 0.28, 9.3]} color={NAVY} />
        {[-4.65, -0.7, 4.65].map(x => <group key={x}><Box position={[x, 2.35, -4.26]} size={[0.29, 4.5, 0.27]} color="#d2bea0" /><Box position={[x, 4.38, -4.23]} size={[0.5, 0.18, 0.4]} color={GOLD} /></group>)}
        <group name="institutional-rug">
          <Box position={[0, 0.038, 0.7]} size={[4.4, 0.028, 3.25]} color={NAVY} />
          <Box position={[0, 0.055, 0.7]} size={[4.2, 0.008, 3.05]} color={GOLD} />
          <Box position={[0, 0.061, 0.7]} size={[4.12, 0.008, 2.97]} color={NAVY} />
        </group>
        <DeskChair />
        {[-3.8, 3.8].map(x => <group key={x} position={[x, 3.1, -4.12]}><Box position={[0, 0, 0]} size={[0.25, 0.65, 0.22]} color={GOLD} /><mesh position={[0, 0, 0.13]}><boxGeometry args={[0.14, 0.5, 0.03]} /><meshStandardMaterial color="#ffdf97" emissive="#ffc46b" emissiveIntensity={2} /></mesh><pointLight position={[0, 0, 0.35]} color="#ffd69b" intensity={3} distance={3} /></group>)}
      </group>
    </>
  );
}
