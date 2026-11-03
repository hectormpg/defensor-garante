import type { InteractionPointId } from '../domain/interactionGraph';

export type PresentationVector3 = readonly [number, number, number];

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

interface OfficePointPresentation {
  readonly avatarPosition: PresentationVector3;
  readonly avatarFacing: number;
  readonly camera: OfficeCameraPose;
}

const OFFICE_POINT_PRESENTATION: Readonly<Record<InteractionPointId, OfficePointPresentation>> = {
  INBOX: { avatarPosition: [-2.8, 0, 1.8], avatarFacing: 0.4, camera: { position: [-4.2, 2.6, 4.6], target: [-2.8, 1.2, 1.8] } },
  DESK: { avatarPosition: [-0.8, 0, 0.4], avatarFacing: 0, camera: { position: [-2.2, 2.4, 3.4], target: [-0.8, 1.1, 0.4] } },
  AREA_DIRECTORY: { avatarPosition: [2.3, 0, 1.5], avatarFacing: -0.5, camera: { position: [4.1, 2.5, 4.2], target: [2.3, 1.2, 1.5] } },
  ARCHIVE: { avatarPosition: [-3.3, 0, -1.8], avatarFacing: 0.9, camera: { position: [-4.8, 2.5, -0.1], target: [-3.3, 1.2, -1.8] } },
  LEGAL_LIBRARY: { avatarPosition: [3.2, 0, -1.7], avatarFacing: -0.8, camera: { position: [4.7, 2.5, 0], target: [3.2, 1.2, -1.7] } },
  OUTPUT: { avatarPosition: [0, 0, -3.2], avatarFacing: Math.PI, camera: { position: [1.6, 2.6, -5.1], target: [0, 1.2, -3.2] } },
};

export function getOfficeAvatarPosition(pointId: InteractionPointId): PresentationVector3 {
  return AVATAR_POSITION_OVERRIDES[pointId] ?? OFFICE_POINT_PRESENTATION[pointId].avatarPosition;
}

export function getOfficeObjectPosition(pointId: InteractionPointId): PresentationVector3 {
  const override = OBJECT_POSITION_OVERRIDES[pointId];
  if (override) return override;
  const [x, , z] = OFFICE_POINT_PRESENTATION[pointId].avatarPosition;
  return [x, 0.58, z];
}

export function getOfficeCameraPose(pointId: InteractionPointId): OfficeCameraPose {
  const override = CAMERA_POSE_OVERRIDES[pointId];
  if (override) return override;
  return OFFICE_POINT_PRESENTATION[pointId].camera;
}
