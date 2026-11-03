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
    position: [4.5, 6.8, 10.5],
    target: [0, 0.45, 0],
    fov: 39,
    avatarPosition: [1, 0, 0.6],
  },
  points: {
    INBOX: { objectPosition: [-3.2, 0.58, 2], avatarPosition: [-2.05, 0, 2.15], avatarFacing: 0.4, camera: { position: [-4.5, 2.7, 4.6], target: [-3.2, 1.05, 2] } },
    DESK: { objectPosition: [-1.05, 0.01, 0.35], avatarPosition: [1.2, 0, 0.35], avatarFacing: 0, camera: { position: [0.2, 2.4, 3.4], target: [-1.05, 1.1, 0.35] } },
    AREA_DIRECTORY: { objectPosition: [2.75, 0.58, 1.65], avatarPosition: [1.55, 0, 2.25], avatarFacing: -0.5, camera: { position: [4.1, 2.5, 4.2], target: [2.75, 1.05, 1.65] } },
    ARCHIVE: { objectPosition: [-3.55, 0.58, -1.9], avatarPosition: [-2.25, 0, -1.45], avatarFacing: 0.9, camera: { position: [-4.8, 2.5, -0.1], target: [-3.55, 1.05, -1.9] } },
    LEGAL_LIBRARY: { objectPosition: [3.45, 0.58, -1.9], avatarPosition: [2.15, 0, -1.4], avatarFacing: -0.8, camera: { position: [4.7, 2.5, 0], target: [3.45, 1.05, -1.9] } },
    OUTPUT: { objectPosition: [0.15, 0.58, -3.25], avatarPosition: [0.5, 0, -2], avatarFacing: Math.PI, camera: { position: [1.6, 2.6, -5.1], target: [0.15, 1.05, -3.25] } },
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
