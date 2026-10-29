import { INTERACTION_POINTS } from '../content/interactionPoints';
import type { InteractionPointId, PresentationVector3 } from '../domain/interactionGraph';

interface OfficeCameraPose {
  readonly position: PresentationVector3;
  readonly target: PresentationVector3;
}

export function getOfficeOverviewCameraPose(): OfficeCameraPose {
  return {
    position: [7, 6, 9],
    target: [0, 0.35, 0],
  };
}

const AVATAR_POSITION_OVERRIDES: Partial<Record<InteractionPointId, PresentationVector3>> = {
  DESK: [1.2, 0, 0.4],
};

const OBJECT_POSITION_OVERRIDES: Partial<Record<InteractionPointId, PresentationVector3>> = {
  DESK: [-0.8, 0.01, 0.4],
};

const CAMERA_POSE_OVERRIDES: Partial<Record<InteractionPointId, OfficeCameraPose>> = {
  DESK: {
    position: [0.2, 2.4, 3.4],
    target: [0.2, 1.1, 0.4],
  },
};

export function getOfficeAvatarPosition(pointId: InteractionPointId): PresentationVector3 {
  return AVATAR_POSITION_OVERRIDES[pointId] ?? INTERACTION_POINTS[pointId].avatarPosition;
}

export function getOfficeObjectPosition(pointId: InteractionPointId): PresentationVector3 {
  const override = OBJECT_POSITION_OVERRIDES[pointId];
  if (override) return override;
  const [x, , z] = INTERACTION_POINTS[pointId].avatarPosition;
  return [x, 0.58, z];
}

export function getOfficeCameraPose(pointId: InteractionPointId): OfficeCameraPose {
  const override = CAMERA_POSE_OVERRIDES[pointId];
  if (override) return override;
  const point = INTERACTION_POINTS[pointId];
  return { position: point.cameraPosition, target: point.cameraTarget };
}
