import type { InteractionPointId } from '../domain/interactionGraph';

export type PresentationVector3 = readonly [number, number, number];

interface OfficeCameraPose {
  readonly position: PresentationVector3;
  readonly target: PresentationVector3;
}

interface OfficePointPresentation {
  readonly objectPosition: PresentationVector3;
  readonly avatarPosition: PresentationVector3;
  readonly avatarFacing: number;
  readonly camera: OfficeCameraPose;
}

export const OFFICE_SCENE_LAYOUT = {
  overview: {
    position: [7, 6.8, 10],
    target: [0, 1, 0],
    fov: 45,
    avatarPosition: [1.8, 0, 2],
  },
  points: {
    INBOX: { objectPosition: [-3.2, 0.02, 2], avatarPosition: [-2.05, 0, 2.15], avatarFacing: 0.4, camera: { position: [-4.5, 2.7, 4.6], target: [-3.2, 0.8, 2] } },
    DESK: { objectPosition: [-0.1, 0.01, 0.35], avatarPosition: [1.8, 0, 2], avatarFacing: 0, camera: { position: [1.15, 2.4, 3.4], target: [-0.1, 1.1, 0.35] } },
    AREA_DIRECTORY: { objectPosition: [0.15, 0.02, -3.25], avatarPosition: [-1.1, 0, -2.25], avatarFacing: Math.PI, camera: { position: [2.4, 3.3, 1.2], target: [0.15, 1.15, -3.25] } },
    ARCHIVE: { objectPosition: [-3.55, 0.02, -1.9], avatarPosition: [-2.25, 0, -1.45], avatarFacing: 0.9, camera: { position: [-1.4, 3.4, 1.7], target: [-3.55, 1.4, -1.9] } },
    LEGAL_LIBRARY: { objectPosition: [3.45, 0.02, -1.9], avatarPosition: [2.15, 0, -1.4], avatarFacing: -0.8, camera: { position: [6, 3.4, 2.5], target: [3.45, 1.45, -1.9] } },
    OUTPUT: { objectPosition: [2.75, 0.02, 1.65], avatarPosition: [1.55, 0, 2.65], avatarFacing: -0.5, camera: { position: [4.1, 2.5, 4.2], target: [2.75, 0.95, 1.65] } },
  },
} as const satisfies {
  readonly overview: OfficeCameraPose & { readonly fov: number; readonly avatarPosition: PresentationVector3 };
  readonly points: Readonly<Record<InteractionPointId, OfficePointPresentation>>;
};

export function getOfficeOverviewCameraPose(): OfficeCameraPose & { readonly fov: number; readonly avatarPosition: PresentationVector3 } {
  return OFFICE_SCENE_LAYOUT.overview;
}

export function getOfficeOverviewAvatarPosition(): PresentationVector3 {
  return OFFICE_SCENE_LAYOUT.overview.avatarPosition;
}

export function getOfficeAvatarPosition(pointId: InteractionPointId): PresentationVector3 {
  return OFFICE_SCENE_LAYOUT.points[pointId].avatarPosition;
}

export function getOfficeObjectPosition(pointId: InteractionPointId): PresentationVector3 {
  return OFFICE_SCENE_LAYOUT.points[pointId].objectPosition;
}

export function getOfficeCameraPose(pointId: InteractionPointId): OfficeCameraPose {
  return OFFICE_SCENE_LAYOUT.points[pointId].camera;
}
