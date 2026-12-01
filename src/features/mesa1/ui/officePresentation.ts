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
    INBOX: { objectPosition: [-3.2, 0.02, 2], avatarPosition: [-1.9, 0, 2.75], avatarFacing: -0.82, camera: { position: [-5.02, 3.46, 5.64], target: [-3.2, 0.8, 2] } },
    DESK: { objectPosition: [-0.1, 0.01, 0.35], avatarPosition: [3.8, 0, 0.35], avatarFacing: -0.41, camera: { position: [1.9, 2.98, 4.78], target: [-0.1, 1.1, 0.35] } },
    AREA_DIRECTORY: { objectPosition: [0.15, 0.02, -3.25], avatarPosition: [-1.85, 0, -2.2], avatarFacing: 1.0, camera: { position: [3.3, 3.9, 0.75], target: [0.15, 1.15, -3.25] } },
    ARCHIVE: { objectPosition: [-3.55, 0.02, -1.9], avatarPosition: [-4.06, 0, -0.95], avatarFacing: 0.81, camera: { position: [-0.97, 4.2, 2.18], target: [-3.55, 1.4, -1.9] } },
    LEGAL_LIBRARY: { objectPosition: [3.45, 0.02, -1.9], avatarPosition: [1.9, 0, -1.2], avatarFacing: 0.72, camera: { position: [7.06, 4.18, 4.71], target: [3.45, 1.45, -1.9] } },
    OUTPUT: { objectPosition: [2.75, 0.02, 1.65], avatarPosition: [-1.3, 0, 2.7], avatarFacing: 1.17, camera: { position: [4.64, 3.15, 5.22], target: [2.75, 0.95, 1.65] } },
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

export function getOfficeAvatarFacing(pointId: InteractionPointId): number {
  return OFFICE_SCENE_LAYOUT.points[pointId].avatarFacing;
}

export function getOfficeObjectPosition(pointId: InteractionPointId): PresentationVector3 {
  return OFFICE_SCENE_LAYOUT.points[pointId].objectPosition;
}

export function getOfficeCameraPose(pointId: InteractionPointId): OfficeCameraPose {
  return OFFICE_SCENE_LAYOUT.points[pointId].camera;
}
