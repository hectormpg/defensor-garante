import type { RoomLayoutConfig } from '../../office3d/roomNavigation';

export type Mesa3StationId =
  | 'ADMISIBILIDAD'
  | 'FONDO'
  | 'PRECEDENTES'
  | 'RESOLUCION'
  | 'CUMPLIMIENTO';

export const MESA3_STATION_IDS: readonly Mesa3StationId[] = [
  'ADMISIBILIDAD',
  'FONDO',
  'PRECEDENTES',
  'RESOLUCION',
  'CUMPLIMIENTO',
];

export const MESA3_CHAMBER_LAYOUT: RoomLayoutConfig<Mesa3StationId> = {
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
    { minX: -3.95, maxX: -2.45, minZ: 1.32, maxZ: 2.65 }, // ADMISIBILIDAD
    { minX: -1.45, maxX: 1.25, minZ: -1.25, maxZ: 1.25 }, // FONDO + chair
    { minX: 2.65, maxX: 4.25, minZ: -2.7, maxZ: -1.3 }, // PRECEDENTES
    { minX: -0.9, maxX: 1.2, minZ: -3.95, maxZ: -2.55 }, // RESOLUCION
    { minX: 2.1, maxX: 3.55, minZ: 1.05, maxZ: 2.4 }, // CUMPLIMIENTO
  ],
  corridorWaypoints: [
    [-2.05, -1.75],
    [-2.1, 0.25],
    [-1.95, 2.15],
    [0.1, 2.35],
    [1.7, 1.75],
    [1.85, 0.25],
    [1.75, -1.68],
    [-0.1, -1.86],
  ],
  points: {
    ADMISIBILIDAD: {
      objectPosition: [-3.25, 0.02, 1.95],
      avatarPosition: [-1.95, 0, 2.6],
      avatarFacing: -0.82,
      camera: { position: [-4.95, 3.46, 5.64], target: [-3.25, 0.85, 1.95] },
      tagHeightOffset: 1.48,
      haloRadii: [0.78, 0.84],
    },
    FONDO: {
      objectPosition: [-0.1, 0.01, 0.3],
      avatarPosition: [2.15, 0, 0.35],
      avatarFacing: -1.45,
      camera: { position: [2.1, 3.15, 4.9], target: [-0.1, 1.05, 0.3] },
      tagHeightOffset: 1.72,
      haloRadii: [1.22, 1.28],
    },
    PRECEDENTES: {
      objectPosition: [3.4, 0.02, -1.9],
      avatarPosition: [1.9, 0, -1.2],
      avatarFacing: 0.72,
      camera: { position: [7.06, 4.18, 4.71], target: [3.4, 1.45, -1.9] },
      tagHeightOffset: 2.04,
      haloRadii: [0.92, 0.98],
    },
    RESOLUCION: {
      objectPosition: [0.15, 0.02, -3.2],
      avatarPosition: [-1.75, 0, -2.15],
      avatarFacing: 0.95,
      camera: { position: [3.2, 3.9, 0.85], target: [0.15, 1.2, -3.2] },
      tagHeightOffset: 1.82,
      haloRadii: [0.96, 1.02],
    },
    CUMPLIMIENTO: {
      objectPosition: [2.85, 0.02, 1.75],
      avatarPosition: [1.5, 0, 2.3],
      avatarFacing: 1.05,
      camera: { position: [4.75, 3.25, 5.25], target: [2.85, 0.95, 1.75] },
      tagHeightOffset: 1.56,
      haloRadii: [0.8, 0.86],
    },
  },
  coffeeStand: {
    position: [-0.28, 0, 1.52],
    facing: Math.PI,
  },
  chairSit: {
    approach: [1.45, 0, -0.82],
    seat: [-0.1, 0, -0.82],
    facing: 0,
  },
};
