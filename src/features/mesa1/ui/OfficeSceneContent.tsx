import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { OfficeEnvironment } from './OfficeEnvironment';
import { OfficeHotspots } from './OfficeHotspots';
import { getOfficeAvatarFacing, getOfficeAvatarPosition, getOfficeOverviewAvatarPosition } from './officePresentation';
import { OfficeCameraRig } from './OfficeCameraRig';
import { StylizedAvatar, type AvatarAppearance } from './StylizedAvatar';

export interface OfficeSceneContentProps {
  readonly activePoint?: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly onSelectPoint?: (pointId: InteractionPointId) => void;
  readonly avatarAppearance?: AvatarAppearance;
}

const DEFAULT_AVATAR_APPEARANCE: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

function AvatarRig({ targetPoint, appearance }: { readonly targetPoint: InteractionPointId | null; readonly appearance: AvatarAppearance }): React.JSX.Element {
  const rig = useRef<Group>(null);
  const target = useMemo(() => {
    const position = targetPoint ? getOfficeAvatarPosition(targetPoint) : getOfficeOverviewAvatarPosition();
    return new Vector3(position[0], position[1], position[2]);
  }, [targetPoint]);
  const facing = useMemo(() => targetPoint ? getOfficeAvatarFacing(targetPoint) : 0, [targetPoint]);
  useFrame((_, delta) => {
    if (rig.current) {
      const easing = 1 - Math.exp(-delta * 4.2);
      rig.current.position.lerp(target, easing);
      const difference = Math.atan2(Math.sin(facing - rig.current.rotation.y), Math.cos(facing - rig.current.rotation.y));
      rig.current.rotation.y += difference * easing;
    }
  });
  return <group ref={rig}><StylizedAvatar appearance={appearance} activePoint={targetPoint} /></group>;
}

export function OfficeSceneContent({
  activePoint = null,
  availablePoints = INTERACTION_POINT_IDS,
  onSelectPoint = () => undefined,
  avatarAppearance = DEFAULT_AVATAR_APPEARANCE,
}: OfficeSceneContentProps): React.JSX.Element {
  return (
    <>
      <OfficeCameraRig targetPoint={activePoint} />
      <OfficeEnvironment />
      <OfficeHotspots activePoint={activePoint} availablePoints={availablePoints} onSelectPoint={onSelectPoint} />
      <AvatarRig targetPoint={activePoint} appearance={avatarAppearance} />
    </>
  );
}
