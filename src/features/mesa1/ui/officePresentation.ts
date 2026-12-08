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
    position: [6.7, 7.7, 10.6],
    target: [1.05, 0.72, 0.1],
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

export const OFFICE_WALK_BOUNDS = {
  minX: -4.25,
  maxX: 4.25,
  minZ: -3.75,
  maxZ: 3.75,
} as const;

interface WalkObstacle {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

const OFFICE_WALK_OBSTACLES: readonly WalkObstacle[] = [
  { minX: -3.95, maxX: -2.45, minZ: 1.32, maxZ: 2.65 }, // INBOX
  { minX: -1.35, maxX: 1.15, minZ: -1.25, maxZ: 1.22 }, // DESK + DeskChair
  { minX: -0.82, maxX: 1.12, minZ: -3.95, maxZ: -2.62 }, // AREA_DIRECTORY
  { minX: -4.25, maxX: -2.8, minZ: -2.7, maxZ: -1.36 }, // ARCHIVE
  { minX: 2.65, maxX: 4.25, minZ: -2.7, maxZ: -1.36 }, // LEGAL_LIBRARY
  { minX: 2.08, maxX: 3.45, minZ: 1.0, maxZ: 2.35 }, // OUTPUT
];

function isBlockedPosition(x: number, z: number): boolean {
  return OFFICE_WALK_OBSTACLES.some(
    (box) => x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ,
  );
}

export function resolveWalkablePosition(
  targetX: number,
  targetZ: number,
  currentX: number,
  currentZ: number,
): readonly [number, number] {
  const clampedX = Math.max(OFFICE_WALK_BOUNDS.minX, Math.min(OFFICE_WALK_BOUNDS.maxX, targetX));
  const clampedZ = Math.max(OFFICE_WALK_BOUNDS.minZ, Math.min(OFFICE_WALK_BOUNDS.maxZ, targetZ));
  // If exiting a seated spot inside the desk-chair zone, allow stepping out freely.
  if (isBlockedPosition(currentX, currentZ)) return [clampedX, clampedZ];
  if (!isBlockedPosition(clampedX, clampedZ)) return [clampedX, clampedZ];
  if (!isBlockedPosition(clampedX, currentZ)) return [clampedX, currentZ];
  if (!isBlockedPosition(currentX, clampedZ)) return [currentX, clampedZ];
  return [currentX, currentZ];
}

export function findClosestOfficeStation(x: number, z: number, maxDistance = 1.85): InteractionPointId | null {
  let closestId: InteractionPointId | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const pointId of Object.keys(OFFICE_SCENE_LAYOUT.points) as InteractionPointId[]) {
    const entry = OFFICE_SCENE_LAYOUT.points[pointId];
    const objectDist = Math.hypot(x - entry.objectPosition[0], z - entry.objectPosition[2]);
    const avatarDist = Math.hypot(x - entry.avatarPosition[0], z - entry.avatarPosition[2]);
    const effectiveDist = Math.min(objectDist, avatarDist + 0.35);
    if (effectiveDist <= maxDistance && effectiveDist < bestScore) {
      bestScore = effectiveDist;
      closestId = pointId;
    }
  }

  return closestId;
}

let lastNavigationSource: 'pointer' | 'keyboard' = 'pointer';

export function setOfficeNavigationSource(source: 'pointer' | 'keyboard'): void {
  lastNavigationSource = source;
}

export function getOfficeNavigationSource(): 'pointer' | 'keyboard' {
  return lastNavigationSource;
}

export const COFFEE_MUG_STAND_POINT = {
  position: [-0.28, 0, 1.38] as PresentationVector3,
  facing: Math.PI,
} as const;

export const DESK_CHAIR_SIT_POINT = {
  approach: [1.32, 0, -0.8] as PresentationVector3,
  seat: [-0.1, 0, -0.76] as PresentationVector3,
  facing: 0,
} as const;

type Point2D = readonly [number, number];

const FLOOR_CORRIDOR_WAYPOINTS: readonly Point2D[] = [
  [-2.05, -1.75], // NW corridor
  [-2.05, 0.25],  // W corridor
  [-1.95, 2.15],  // SW corridor
  [0.1, 2.3],     // S corridor (in front of desk)
  [1.68, 1.75],   // SE corridor
  [1.85, 0.25],   // E corridor
  [1.75, -1.65],  // NE corridor
  [-0.1, -1.82],  // N corridor (behind desk chair)
];

function segmentIntersectsBox(ax: number, az: number, bx: number, bz: number, box: WalkObstacle): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;
  const checks: ReadonlyArray<readonly [number, number]> = [
    [-dx, ax - box.minX],
    [dx, box.maxX - ax],
    [-dz, az - box.minZ],
    [dz, box.maxZ - az],
  ];
  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
  }
  return t0 <= t1;
}

export function isWalkSegmentClear(ax: number, az: number, bx: number, bz: number): boolean {
  return !OFFICE_WALK_OBSTACLES.some((box) => segmentIntersectsBox(ax, az, bx, bz, box));
}

export function computeOfficeWalkPath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number,
): readonly Point2D[] {
  const goal: Point2D = [goalX, goalZ];
  if (Math.hypot(goalX - startX, goalZ - startZ) < 0.08) return [goal];
  if (isWalkSegmentClear(startX, startZ, goalX, goalZ)) return [goal];

  const nodes: Point2D[] = [[startX, startZ], ...FLOOR_CORRIDOR_WAYPOINTS, goal];
  const n = nodes.length;
  const goalIndex = n - 1;
  const dist = new Array<number>(n).fill(Number.POSITIVE_INFINITY);
  const prev = new Array<number>(n).fill(-1);
  const visited = new Array<boolean>(n).fill(false);
  dist[0] = 0;

  for (let step = 0; step < n; step++) {
    let bestNode = -1;
    let bestDist = Number.POSITIVE_INFINITY;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && dist[i] < bestDist) {
        bestDist = dist[i];
        bestNode = i;
      }
    }
    if (bestNode === -1 || bestNode === goalIndex) break;
    visited[bestNode] = true;

    const [ux, uz] = nodes[bestNode];
    for (let v = 0; v < n; v++) {
      if (visited[v]) continue;
      const [vx, vz] = nodes[v];
      if (!isWalkSegmentClear(ux, uz, vx, vz)) continue;
      const alt = dist[bestNode] + Math.hypot(vx - ux, vz - uz);
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = bestNode;
      }
    }
  }

  if (prev[goalIndex] === -1) return [goal];

  const path: Point2D[] = [];
  for (let cur = goalIndex; cur > 0; cur = prev[cur]) {
    path.push(nodes[cur]);
  }
  path.reverse();
  return path.length > 0 ? path : [goal];
}

type VoidListener = () => void;
type BoolListener = (value: boolean) => void;
type PointListener = (pointId: InteractionPointId) => void;

const coffeeListeners = new Set<VoidListener>();
const mugHeldListeners = new Set<BoolListener>();
const sceneOpenListeners = new Set<PointListener>();
let mugHeldState = false;

export function triggerCoffeeEasterEgg(): void {
  for (const listener of coffeeListeners) listener();
}

export function subscribeCoffeeEasterEgg(listener: VoidListener): () => void {
  coffeeListeners.add(listener);
  return () => { coffeeListeners.delete(listener); };
}

export function setDeskMugHeld(held: boolean): void {
  if (mugHeldState === held) return;
  mugHeldState = held;
  for (const listener of mugHeldListeners) listener(held);
}

export function subscribeDeskMugHeld(listener: BoolListener): () => void {
  mugHeldListeners.add(listener);
  listener(mugHeldState);
  return () => { mugHeldListeners.delete(listener); };
}

export function requestSceneStationArrival(pointId: InteractionPointId): void {
  for (const listener of sceneOpenListeners) listener(pointId);
}

export function subscribeSceneStationArrival(listener: PointListener): () => void {
  sceneOpenListeners.add(listener);
  return () => { sceneOpenListeners.delete(listener); };
}
