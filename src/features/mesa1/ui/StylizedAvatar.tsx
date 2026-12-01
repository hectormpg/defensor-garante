import type { InteractionPointId } from '../domain/interactionGraph';
import { Quaternion, Shape, Vector3 } from 'three';

export interface AvatarAppearance {
  readonly presentation: 'woman' | 'man';
  readonly skinTone: 'light' | 'medium' | 'deep';
  readonly hair: 'short' | 'curly' | 'long';
  readonly outfit: 'navy' | 'charcoal' | 'sand';
}
export interface StylizedAvatarProps {
  readonly appearance: AvatarAppearance;
  readonly activePoint: InteractionPointId | null;
}

const skinColors: Record<AvatarAppearance['skinTone'], string> = {
  light: '#e7c6a4', medium: '#bd8969', deep: '#784c3c',
};
const outfitColors: Record<AvatarAppearance['outfit'], string> = {
  navy: '#17334a', charcoal: '#45484a', sand: '#a18a6a',
};
const pants = '#c9b48e';
const hair = '#302923';

function Ellipsoid({ position, scale, color, roughness = 0.78 }: {
  readonly position: readonly [number, number, number];
  readonly scale: readonly [number, number, number];
  readonly color: string;
  readonly roughness?: number;
}): React.JSX.Element {
  return <mesh position={position} scale={scale} castShadow receiveShadow><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color={color} roughness={roughness} /></mesh>;
}

function AvatarLimb({ from, to, radius, color }: {
  readonly from: readonly [number, number, number]; readonly to: readonly [number, number, number];
  readonly radius: number; readonly color: string;
}): React.JSX.Element {
  const dx = to[0] - from[0]; const dy = to[1] - from[1]; const dz = to[2] - from[2];
  const length = Math.hypot(dx, dy, dz);
  const quaternion = new Quaternion().setFromUnitVectors(
    new Vector3(0, 1, 0), new Vector3(dx / length, dy / length, dz / length),
  );
  return <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]} quaternion={quaternion} castShadow receiveShadow>
    <capsuleGeometry args={[radius, Math.max(length - radius * 2, 0.01), 6, 12]} />
    <meshStandardMaterial color={color} roughness={0.8} />
  </mesh>;
}

export function StylizedAvatar({ appearance }: StylizedAvatarProps): React.JSX.Element {
  const skin = skinColors[appearance.skinTone];
  const jacket = outfitColors[appearance.outfit];
  return <group name="stylized-office-avatar">
    {/* Soft, tailored jacket silhouette */}
    <Ellipsoid position={[0, 1.02, 0]} scale={[0.34, 0.43, 0.24]} color={jacket} />
    <Ellipsoid position={[0, 0.88, 0.025]} scale={[0.29, 0.22, 0.235]} color={jacket} />
    <mesh position={[0, 1.02, 0.224]} castShadow><shapeGeometry args={[new Shape().moveTo(-0.13, 0.34).lineTo(-0.015, 0.18).lineTo(-0.055, -0.02).lineTo(-0.2, 0.24).closePath()]} /><meshStandardMaterial color="#d8d1c3" roughness={0.85} side={2} /></mesh>
    <mesh position={[0, 1.02, 0.228]} castShadow><shapeGeometry args={[new Shape().moveTo(0.13, 0.34).lineTo(0.015, 0.18).lineTo(0.055, -0.02).lineTo(0.2, 0.24).closePath()]} /><meshStandardMaterial color={jacket} roughness={0.85} side={2} /></mesh>
    {/* Separate trouser legs and rounded dark shoes */}
    {[-0.14, 0.14].map((x) => <group key={x}>
      <AvatarLimb from={[x, 0.78, 0]} to={[x * 1.05, 0.2, 0.015]} radius={0.105} color={pants} />
      <Ellipsoid position={[x * 1.05, 0.105, 0.09]} scale={[0.13, 0.085, 0.22]} color="#302820" />
    </group>)}
    {/* Relaxed arms, cuffs and visible hands */}
    {[-1, 1].map((side) => <group key={side}>
      <AvatarLimb from={[side * 0.27, 1.28, 0]} to={[side * 0.4, 0.91, 0.055]} radius={0.105} color={jacket} />
      <AvatarLimb from={[side * 0.4, 0.94, 0.055]} to={[side * 0.43, 0.63, 0.09]} radius={0.075} color={jacket} />
      <Ellipsoid position={[side * 0.43, 0.59, 0.105]} scale={[0.078, 0.09, 0.075]} color={skin} />
    </group>)}
    <Ellipsoid position={[0, 1.42, 0]} scale={[0.23, 0.275, 0.205]} color={skin} roughness={0.9} />
    {/* Soft hair cap and overlapping locks */}
    <Ellipsoid position={[0, 1.61, -0.015]} scale={[0.245, 0.15, 0.22]} color={hair} roughness={0.92} />
    <Ellipsoid position={[-0.18, 1.52, 0.005]} scale={[0.09, 0.16, 0.17]} color={hair} roughness={0.92} />
    <Ellipsoid position={[0.18, 1.53, -0.005]} scale={[0.085, 0.14, 0.16]} color={hair} roughness={0.92} />
    {appearance.hair === 'curly' && [-0.12, 0, 0.12].map((x, i) => <Ellipsoid key={x} position={[x, 1.7 + (i === 1 ? 0.015 : 0), 0]} scale={[0.095, 0.085, 0.1]} color={hair} roughness={0.92} />)}
    {/* Neutral face: small dark eyes, brows and a subtle mouth */}
    {[-0.075, 0.075].map((x) => <Ellipsoid key={x} position={[x, 1.45, 0.196]} scale={[0.022, 0.03, 0.012]} color="#292722" roughness={0.55} />)}
    {[-0.075, 0.075].map((x) => <Ellipsoid key={`brow-${x}`} position={[x, 1.505, 0.192]} scale={[0.034, 0.009, 0.01]} color="#49372c" />)}
    <Ellipsoid position={[0, 1.39, 0.201]} scale={[0.018, 0.025, 0.015]} color="#aa795e" />
    <mesh position={[0, 1.355, 0.197]}><boxGeometry args={[0.065, 0.008, 0.008]} /><meshStandardMaterial color="#71483e" roughness={0.9} /></mesh>
    {/* Collar and understated jacket buttons */}
    <Ellipsoid position={[0, 1.345, 0.025]} scale={[0.105, 0.045, 0.12]} color="#e8dfd0" />
    {[0.98, 0.87].map((y) => <mesh key={y} position={[0.045, y, 0.228]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#b28b45" metalness={0.48} roughness={0.42} /></mesh>)}
  </group>;
}
