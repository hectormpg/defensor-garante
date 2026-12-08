import type { RoomLayoutConfig } from '../../office3d/roomNavigation';

export type Mesa2StationId =
  | 'CONVOCATORIA'
  | 'MESA_PRESIDENCIAL'
  | 'ANALISIS'
  | 'VOTACION'
  | 'ACTA';

export const MESA2_STATION_IDS: readonly Mesa2StationId[] = [
  'CONVOCATORIA',
  'MESA_PRESIDENCIAL',
  'ANALISIS',
  'VOTACION',
  'ACTA',
];

export const MESA2_CHAMBER_LAYOUT: RoomLayoutConfig<Mesa2StationId> = {
  overview: {
    position: [6.7, 7.7, 10.6],
    target: [0.85, 0.72, 0.05],
    fov: 45,
    avatarPosition: [1.85, 0, 2.15],
  },
  bounds: {
    minX: -4.25,
    maxX: 4.25,
    minZ: -3.75,
    maxZ: 3.75,
  },
  obstacles: [
    { minX: -3.95, maxX: -2.45, minZ: 1.32, maxZ: 2.65 }, // CONVOCATORIA
    { minX: -1.55, maxX: 1.35, minZ: -1.25, maxZ: 1.32 }, // MESA_PRESIDENCIAL + chairs
    { minX: -4.25, maxX: -2.7, minZ: -2.7, maxZ: -1.3 }, // ANALISIS
    { minX: -0.95, maxX: 1.25, minZ: -3.95, maxZ: -2.55 }, // VOTACION
    { minX: 2.2, maxX: 3.65, minZ: 1.05, maxZ: 2.45 }, // ACTA
  ],
  corridorWaypoints: [
    [-2.05, -1.75],
    [-2.15, 0.25],
    [-1.95, 2.15],
    [0.1, 2.35],
    [1.75, 1.8],
    [1.95, 0.25],
    [1.8, -1.7],
    [-0.1, -1.88],
  ],
  points: {
    CONVOCATORIA: {
      objectPosition: [-3.25, 0.02, 2.05],
      avatarPosition: [-1.95, 0, 2.65],
      avatarFacing: -0.82,
      camera: { position: [-4.95, 3.46, 5.64], target: [-3.25, 0.85, 2.05] },
      tagHeightOffset: 1.5,
      haloRadii: [0.76, 0.82],
    },
    MESA_PRESIDENCIAL: {
      objectPosition: [-0.1, 0.01, 0.3],
      avatarPosition: [2.2, 0, 0.35],
      avatarFacing: -1.45,
      camera: { position: [2.3, 3.35, 5.1], target: [-0.1, 1.0, 0.3] },
      tagHeightOffset: 1.68,
      haloRadii: [1.32, 1.38],
    },
    ANALISIS: {
      objectPosition: [-3.45, 0.02, -1.95],
      avatarPosition: [-2.15, 0, -1.2],
      avatarFacing: -0.85,
      camera: { position: [-0.85, 4.1, 2.2], target: [-3.45, 1.2, -1.95] },
      tagHeightOffset: 1.75,
      haloRadii: [0.88, 0.94],
    },
    VOTACION: {
      objectPosition: [0.15, 0.02, -3.2],
      avatarPosition: [-1.65, 0, -2.1],
      avatarFacing: 0.95,
      camera: { position: [3.2, 3.9, 0.85], target: [0.15, 1.3, -3.2] },
      tagHeightOffset: 1.95,
      haloRadii: [0.98, 1.04],
    },
    ACTA: {
      objectPosition: [2.95, 0.02, 1.75],
      avatarPosition: [1.55, 0, 2.35],
      avatarFacing: 1.05,
      camera: { position: [4.85, 3.3, 5.35], target: [2.95, 0.95, 1.75] },
      tagHeightOffset: 1.56,
      haloRadii: [0.82, 0.88],
    },
  },
  coffeeStand: {
    position: [-0.25, 0, 1.65],
    facing: Math.PI,
  },
  chairSit: {
    approach: [1.55, 0, -0.85],
    seat: [-0.1, 0, -0.92],
    facing: 0,
  },
};
