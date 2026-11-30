import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { OfficeEnvironment } from './OfficeEnvironment';
import { OfficeHotspots } from './OfficeHotspots';
import { getOfficeAvatarFacing, getOfficeAvatarPosition, getOfficeOverviewAvatarPosition } from './officePresentation';
import { OfficeCameraRig } from './OfficeCameraRig';
import { DefensorAvatarModel } from './DefensorAvatarModel';
import type { AvatarAppearance } from './StylizedAvatar';

export interface OfficeSceneContentProps {
  readonly activePoint?: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly completedPoints?: ReadonlySet<InteractionPointId>;
  readonly onSelectPoint?: (pointId: InteractionPointId) => void;
  readonly onActivatePoint?: (pointId: InteractionPointId) => void;
  readonly avatarAppearance?: AvatarAppearance;
  readonly idleAnimated?: boolean;
}

const DEFAULT_AVATAR_APPEARANCE: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

function shortestAngleDiff(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function AvatarRig({
  targetPoint,
  appearance,
  idleAnimated,
}: {
  readonly targetPoint: InteractionPointId | null;
  readonly appearance: AvatarAppearance;
  readonly idleAnimated: boolean;
}): React.JSX.Element {
  const rig = useRef<Group>(null);
  const motionRig = useRef<Group>(null);
  const walkPhase = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const target = useMemo(() => {
    const position = targetPoint ? getOfficeAvatarPosition(targetPoint) : getOfficeOverviewAvatarPosition();
    return new Vector3(position[0], position[1], position[2]);
  }, [targetPoint]);
  const facing = useMemo(() => targetPoint ? getOfficeAvatarFacing(targetPoint) : 0, [targetPoint]);
  const initialPosition = useRef<[number, number, number]>([target.x, target.y, target.z]);

  useEffect(() => {
    if (!idleAnimated || typeof window === 'undefined') return undefined;
    const timer = window.setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        invalidate();
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [idleAnimated, invalidate]);

  useFrame((state, delta) => {
    if (!rig.current) return;
    const stepDelta = Math.min(delta, 0.1);
    const easing = 1 - Math.exp(-stepDelta * 4.2);
    const dx = target.x - rig.current.position.x;
    const dz = target.z - rig.current.position.z;
    const flatDistance = Math.hypot(dx, dz);
    const desiredYaw = flatDistance > 0.14 ? Math.atan2(dx, dz) : facing;
    const yawDiff = shortestAngleDiff(rig.current.rotation.y, desiredYaw);
    const stationYawDiff = shortestAngleDiff(rig.current.rotation.y, facing);
    const walking = flatDistance > 0.015 || Math.abs(stationYawDiff) > 0.015;

    if (walking) {
      rig.current.position.x += dx * easing;
      rig.current.position.z += dz * easing;
      rig.current.rotation.y += yawDiff * easing;
      walkPhase.current += stepDelta * 10.5;
      if (motionRig.current) {
        if (flatDistance > 0.04) {
          motionRig.current.position.y = Math.abs(Math.sin(walkPhase.current)) * 0.055;
          motionRig.current.rotation.z = Math.sin(walkPhase.current) * 0.045;
          motionRig.current.rotation.x = 0.05;
          motionRig.current.rotation.y = 0;
        } else {
          motionRig.current.position.y += (0 - motionRig.current.position.y) * easing;
          motionRig.current.rotation.z += (0 - motionRig.current.rotation.z) * easing;
          motionRig.current.rotation.x += (0 - motionRig.current.rotation.x) * easing;
          motionRig.current.rotation.y += (0 - motionRig.current.rotation.y) * easing;
        }
        motionRig.current.scale.set(1, 1, 1);
      }
      (state as { invalidate?: () => void }).invalidate?.();
      return;
    }

    rig.current.position.set(target.x, 0, target.z);
    rig.current.rotation.y = facing;
    if (!motionRig.current) return;

    if (!idleAnimated) {
      motionRig.current.position.y = 0;
      motionRig.current.rotation.set(0, 0, 0);
      motionRig.current.scale.set(1, 1, 1);
      return;
    }

    const t = state.clock.elapsedTime;
    const breath = Math.sin(t * 2.1);
    const idleEasing = 1 - Math.exp(-stepDelta * 6);
    motionRig.current.position.y += (breath * 0.006 - motionRig.current.position.y) * idleEasing;
    motionRig.current.rotation.z += (Math.sin(t * 1.15) * 0.014 - motionRig.current.rotation.z) * idleEasing;
    motionRig.current.rotation.y += (Math.sin(t * 0.7) * 0.04 - motionRig.current.rotation.y) * idleEasing;
    motionRig.current.rotation.x += (0 - motionRig.current.rotation.x) * idleEasing;
    motionRig.current.scale.set(1 - breath * 0.004, 1 + breath * 0.009, 1 - breath * 0.004);
  });

  return (
    <group ref={rig} position={initialPosition.current}>
      <group ref={motionRig}>
        <DefensorAvatarModel appearance={appearance} activePoint={targetPoint} />
      </group>
    </group>
  );
}

export function OfficeSceneContent({
  activePoint = null,
  availablePoints = INTERACTION_POINT_IDS,
  completedPoints,
  onSelectPoint = () => undefined,
  onActivatePoint,
  avatarAppearance = DEFAULT_AVATAR_APPEARANCE,
  idleAnimated = true,
}: OfficeSceneContentProps): React.JSX.Element {
  return (
    <>
      <OfficeCameraRig targetPoint={activePoint} />
      <OfficeEnvironment />
      <OfficeHotspots activePoint={activePoint} availablePoints={availablePoints} completedPoints={completedPoints} onSelectPoint={onSelectPoint} onActivatePoint={onActivatePoint} />
      <AvatarRig targetPoint={activePoint} appearance={avatarAppearance} idleAnimated={idleAnimated} />
    </>
  );
}
