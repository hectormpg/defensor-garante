import type { InteractionPointId } from '../domain/interactionGraph';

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
  light: '#e7c6a4',
  medium: '#bd8969',
  deep: '#784c3c',
};

const outfitColors: Record<AvatarAppearance['outfit'], string> = {
  navy: '#243a50',
  charcoal: '#45484a',
  sand: '#a18a6a',
};

export function StylizedAvatar({ appearance }: StylizedAvatarProps): React.JSX.Element {
  const hairColor = '#302923';
  const hairScale: [number, number, number] = appearance.hair === 'long' ? [0.38, 0.52, 0.36] : [0.34, 0.3, 0.34];
  return (
    <group position={[0, 0, 0]}>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.31, 0.02]} castShadow>
          <capsuleGeometry args={[0.1, 0.42, 4, 8]} />
          <meshStandardMaterial color={outfitColors[appearance.outfit]} roughness={0.86} />
        </mesh>
      ))}
      <mesh position={[0, 0.86, 0]} castShadow>
        <capsuleGeometry args={[0.31, 0.42, 5, 10]} />
        <meshStandardMaterial color={outfitColors[appearance.outfit]} roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.4, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 12]} />
        <meshStandardMaterial color={skinColors[appearance.skinTone]} roughness={0.9} />
      </mesh>
      <mesh position={[0, appearance.hair === 'long' ? 1.49 : 1.55, 0]} scale={hairScale} castShadow>
        {appearance.hair === 'curly' ? <icosahedronGeometry args={[1, 1]} /> : <sphereGeometry args={[1, 12, 8]} />}
        <meshStandardMaterial color={hairColor} roughness={1} />
      </mesh>
      {appearance.presentation === 'woman' && (
        <mesh position={[0, 0.97, 0]} scale={[0.42, 0.35, 0.4]} castShadow>
          <coneGeometry args={[0.7, 0.7, 8]} />
          <meshStandardMaterial color={outfitColors[appearance.outfit]} roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}
