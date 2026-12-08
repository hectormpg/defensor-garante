import type { MutableRefObject } from 'react';
import type { AnimationAction, AnimationMixer, Bone, Group } from 'three';
import { Quaternion, Shape, Vector3 } from 'three';
import type { InteractionPointId } from '../domain/interactionGraph';

export interface AvatarAppearance {
  readonly presentation: 'woman' | 'man';
  readonly skinTone: 'light' | 'medium' | 'deep';
  readonly hair: 'short' | 'curly' | 'long';
  readonly outfit: 'navy' | 'charcoal' | 'sand';
}

export interface MixamoBoneRefs {
  hips: Bone | null;
  spine: Bone | null;
  head: Bone | null;
  leftUpLeg: Bone | null;
  leftLeg: Bone | null;
  rightUpLeg: Bone | null;
  rightLeg: Bone | null;
  leftArm: Bone | null;
  leftForeArm: Bone | null;
  rightArm: Bone | null;
  rightForeArm: Bone | null;
  rightHand: Bone | null;
}

export interface AvatarJointRefs {
  glbMotion?: Group | null;
  mixamoBones?: MixamoBoneRefs;
  restQuaternions?: ReadonlyMap<Bone, Quaternion>;
  mixer?: AnimationMixer | null;
  idleAction?: AnimationAction | null;
  torso: Group | null;
  head: Group | null;
  leftLeg: Group | null;
  rightLeg: Group | null;
  leftArm: Group | null;
  rightArm: Group | null;
  handCup?: Group | null;
  steam?: Group | null;
}

export interface StylizedAvatarProps {
  readonly appearance: AvatarAppearance;
  readonly activePoint: InteractionPointId | null;
  readonly jointRefs?: MutableRefObject<AvatarJointRefs>;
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

export function StylizedAvatar({ appearance, jointRefs }: StylizedAvatarProps): React.JSX.Element {
  const skin = skinColors[appearance.skinTone];
  const jacket = outfitColors[appearance.outfit];
  const bindJoint = (key: 'glbMotion' | 'torso' | 'head' | 'leftLeg' | 'rightLeg' | 'leftArm' | 'rightArm' | 'handCup' | 'steam') => (node: Group | null): void => {
    if (jointRefs) {
      jointRefs.current[key] = node;
    }
  };

  return <group name="stylized-office-avatar">
    {/* Ground contact disc keeps floor footing crisp under walking motion */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <circleGeometry args={[0.36, 24]} />
      <meshBasicMaterial color="#18120c" transparent opacity={0.22} depthWrite={false} />
    </mesh>

    {/* Hip-pivoted trouser legs and rounded dark shoes */}
    {([-1, 1] as const).map((side) => {
      const hipX = side * 0.14;
      const jointKey = side < 0 ? 'leftLeg' : 'rightLeg';
      const pivotName = side < 0 ? 'left-leg-pivot' : 'right-leg-pivot';
      return (
        <group key={side} name={pivotName} ref={bindJoint(jointKey)} position={[hipX, 0.78, 0]}>
          <AvatarLimb from={[0, 0, 0]} to={[side * 0.007, -0.58, 0.015]} radius={0.105} color={pants} />
          <Ellipsoid position={[side * 0.007, -0.675, 0.09]} scale={[0.13, 0.085, 0.22]} color="#302820" />
        </group>
      );
    })}

    {/* Upper body group for vertical stride bounce, lean, and breathing */}
    <group name="torso-pivot" ref={bindJoint('torso')}>
      {/* Soft, tailored jacket silhouette */}
      <Ellipsoid position={[0, 1.02, 0]} scale={[0.34, 0.43, 0.24]} color={jacket} />
      <Ellipsoid position={[0, 0.88, 0.025]} scale={[0.29, 0.22, 0.235]} color={jacket} />
      <mesh position={[0, 1.02, 0.224]} castShadow><shapeGeometry args={[new Shape().moveTo(-0.13, 0.34).lineTo(-0.015, 0.18).lineTo(-0.055, -0.02).lineTo(-0.2, 0.24).closePath()]} /><meshStandardMaterial color="#d8d1c3" roughness={0.85} side={2} /></mesh>
      <mesh position={[0, 1.02, 0.228]} castShadow><shapeGeometry args={[new Shape().moveTo(0.13, 0.34).lineTo(0.015, 0.18).lineTo(0.055, -0.02).lineTo(0.2, 0.24).closePath()]} /><meshStandardMaterial color={jacket} roughness={0.85} side={2} /></mesh>

      {/* Collar and understated jacket buttons */}
      <Ellipsoid position={[0, 1.345, 0.025]} scale={[0.105, 0.045, 0.12]} color="#e8dfd0" />
      {[0.98, 0.87].map((y) => <mesh key={y} position={[0.045, y, 0.228]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#b28b45" metalness={0.48} roughness={0.42} /></mesh>)}

      {/* Shoulder-pivoted arms, cuffs and visible hands */}
      {([-1, 1] as const).map((side) => {
        const jointKey = side < 0 ? 'leftArm' : 'rightArm';
        const pivotName = side < 0 ? 'left-arm-pivot' : 'right-arm-pivot';
        return (
          <group key={side} name={pivotName} ref={bindJoint(jointKey)} position={[side * 0.27, 1.28, 0]}>
            <AvatarLimb from={[0, 0, 0]} to={[side * 0.13, -0.37, 0.055]} radius={0.105} color={jacket} />
            <AvatarLimb from={[side * 0.13, -0.34, 0.055]} to={[side * 0.16, -0.65, 0.09]} radius={0.075} color={jacket} />
            <Ellipsoid position={[side * 0.16, -0.69, 0.105]} scale={[0.078, 0.09, 0.075]} color={skin} />
            {side > 0 && (
              <group name="avatar-held-mug" ref={bindJoint('handCup')} position={[0.14, -0.66, 0.16]} rotation={[0.35, 0, 0.12]} visible={false}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.046, 0.042, 0.11, 18]} />
                  <meshStandardMaterial color="#0e2c48" roughness={0.28} />
                </mesh>
                <mesh position={[0, 0.01, 0]}>
                  <cylinderGeometry args={[0.0475, 0.0475, 0.024, 18]} />
                  <meshStandardMaterial color="#c79236" metalness={0.55} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.039, 16]} />
                  <meshStandardMaterial color="#4e311d" roughness={0.22} />
                </mesh>
                <group name="avatar-coffee-steam" ref={bindJoint('steam')} position={[0, 0.08, 0]} visible={false}>
                  {[0, 1, 2].map((index) => (
                    <mesh key={index} position={[(index - 1) * 0.012, index * 0.045, 0]}>
                      <sphereGeometry args={[0.016 - index * 0.002, 8, 8]} />
                      <meshBasicMaterial color="#fff8e8" transparent opacity={0.42 - index * 0.1} depthWrite={false} />
                    </mesh>
                  ))}
                </group>
              </group>
            )}
          </group>
        );
      })}

      {/* Head pivot */}
      <group name="head-pivot" ref={bindJoint('head')} position={[0, 1.42, 0]}>
        <Ellipsoid position={[0, 0, 0]} scale={[0.23, 0.275, 0.205]} color={skin} roughness={0.9} />
        {/* Soft hair cap and overlapping locks */}
        <Ellipsoid position={[0, 0.19, -0.015]} scale={[0.245, 0.15, 0.22]} color={hair} roughness={0.92} />
        <Ellipsoid position={[-0.18, 0.1, 0.005]} scale={[0.09, 0.16, 0.17]} color={hair} roughness={0.92} />
        <Ellipsoid position={[0.18, 0.11, -0.005]} scale={[0.085, 0.14, 0.16]} color={hair} roughness={0.92} />
        {appearance.hair === 'curly' && [-0.12, 0, 0.12].map((x, i) => <Ellipsoid key={x} position={[x, 0.28 + (i === 1 ? 0.015 : 0), 0]} scale={[0.095, 0.085, 0.1]} color={hair} roughness={0.92} />)}
        {/* Neutral face: small dark eyes, brows and a subtle mouth */}
        {[-0.075, 0.075].map((x) => <Ellipsoid key={x} position={[x, 0.03, 0.196]} scale={[0.022, 0.03, 0.012]} color="#292722" roughness={0.55} />)}
        {[-0.075, 0.075].map((x) => <Ellipsoid key={`brow-${x}`} position={[x, 0.085, 0.192]} scale={[0.034, 0.009, 0.01]} color="#49372c" />)}
        <Ellipsoid position={[0, -0.03, 0.201]} scale={[0.018, 0.025, 0.015]} color="#aa795e" />
        <mesh position={[0, -0.065, 0.197]}><boxGeometry args={[0.065, 0.008, 0.008]} /><meshStandardMaterial color="#71483e" roughness={0.9} /></mesh>
      </group>
    </group>
  </group>;
}
