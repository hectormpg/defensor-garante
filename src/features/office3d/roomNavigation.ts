export type RoomVector3 = readonly [number, number, number];
export type RoomPoint2D = readonly [number, number];

export interface RoomCameraPose {
  readonly position: RoomVector3;
  readonly target: RoomVector3;
}

export interface RoomWalkBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface RoomWalkObstacle {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface RoomStationPlacement {
  readonly objectPosition: RoomVector3;
  readonly avatarPosition: RoomVector3;
  readonly avatarFacing: number;
  readonly camera: RoomCameraPose;
  readonly tagHeightOffset?: number;
  readonly haloRadii?: readonly [number, number];
}

export interface RoomChairSitSpot {
  readonly approach: RoomVector3;
  readonly seat: RoomVector3;
  readonly facing: number;
}

export interface RoomCoffeeStandSpot {
  readonly position: RoomVector3;
  readonly facing: number;
}

export interface RoomLayoutConfig<Id extends string> {
  readonly overview: RoomCameraPose & {
    readonly fov: number;
    readonly avatarPosition: RoomVector3;
  };
  readonly bounds: RoomWalkBounds;
  readonly obstacles: readonly RoomWalkObstacle[];
  readonly corridorWaypoints: readonly RoomPoint2D[];
  readonly points: Readonly<Record<Id, RoomStationPlacement>>;
  readonly coffeeStand?: RoomCoffeeStandSpot;
  readonly chairSit?: RoomChairSitSpot;
}

export function isBlockedPositionInRoom(
  x: number,
  z: number,
  obstacles: readonly RoomWalkObstacle[],
): boolean {
  return obstacles.some(
    (box) => x > box.minX && x < box.maxX && z > box.minZ && z < box.maxZ,
  );
}

export function resolveWalkablePositionInRoom(
  targetX: number,
  targetZ: number,
  currentX: number,
  currentZ: number,
  bounds: RoomWalkBounds,
  obstacles: readonly RoomWalkObstacle[],
): RoomPoint2D {
  const clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
  const clampedZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, targetZ));
  if (isBlockedPositionInRoom(currentX, currentZ, obstacles)) return [clampedX, clampedZ];
  if (!isBlockedPositionInRoom(clampedX, clampedZ, obstacles)) return [clampedX, clampedZ];
  if (!isBlockedPositionInRoom(clampedX, currentZ, obstacles)) return [clampedX, currentZ];
  if (!isBlockedPositionInRoom(currentX, clampedZ, obstacles)) return [currentX, clampedZ];
  return [currentX, currentZ];
}

function segmentIntersectsBox(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  box: RoomWalkObstacle,
): boolean {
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

export function isWalkSegmentClearInRoom(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  obstacles: readonly RoomWalkObstacle[],
): boolean {
  return !obstacles.some((box) => segmentIntersectsBox(ax, az, bx, bz, box));
}

export function computeRoomWalkPath(
  startX: number,
  startZ: number,
  goalX: number,
  goalZ: number,
  obstacles: readonly RoomWalkObstacle[],
  corridorWaypoints: readonly RoomPoint2D[],
): readonly RoomPoint2D[] {
  const goal: RoomPoint2D = [goalX, goalZ];
  if (Math.hypot(goalX - startX, goalZ - startZ) < 0.08) return [goal];
  if (isWalkSegmentClearInRoom(startX, startZ, goalX, goalZ, obstacles)) return [goal];

  const nodes: RoomPoint2D[] = [[startX, startZ], ...corridorWaypoints, goal];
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
      if (!isWalkSegmentClearInRoom(ux, uz, vx, vz, obstacles)) continue;
      const alt = dist[bestNode] + Math.hypot(vx - ux, vz - uz);
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = bestNode;
      }
    }
  }

  if (prev[goalIndex] === -1) return [goal];

  const path: RoomPoint2D[] = [];
  for (let cur = goalIndex; cur > 0; cur = prev[cur]) {
    path.push(nodes[cur]);
  }
  path.reverse();
  return path.length > 0 ? path : [goal];
}

export function findClosestRoomStation<Id extends string>(
  x: number,
  z: number,
  points: Readonly<Record<Id, RoomStationPlacement>>,
  maxDistance = 1.85,
): Id | null {
  let closestId: Id | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const pointId of Object.keys(points) as Id[]) {
    const entry = points[pointId];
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

export type RoomPresentationPreference = 'AUTO' | '2D' | '3D';
export type RoomPresentation = '2D' | '3D';

export function chooseRoomPresentation(
  preference: RoomPresentationPreference,
  reducedMotion: boolean,
  webglAvailable: boolean,
): RoomPresentation {
  if (preference === '2D' || reducedMotion || !webglAvailable) return '2D';
  return '3D';
}

export function detectRoomWebGLAvailability(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
