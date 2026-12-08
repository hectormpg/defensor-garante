import { describe, expect, it } from 'vitest';
import {
  chooseRoomPresentation,
  computeRoomWalkPath,
  findClosestRoomStation,
  isBlockedPositionInRoom,
  isWalkSegmentClearInRoom,
  resolveWalkablePositionInRoom,
} from '../../src/features/office3d/roomNavigation';
import { MESA2_CHAMBER_LAYOUT, MESA2_STATION_IDS } from '../../src/features/mesa2/ui/mesa2RoomConfig';
import { MESA3_CHAMBER_LAYOUT, MESA3_STATION_IDS } from '../../src/features/mesa3/ui/mesa3RoomConfig';

describe('office3d roomNavigation', () => {
  it('routes Mesa 2 Comité avatar around the central presidential table instead of crossing it', () => {
    const start = MESA2_CHAMBER_LAYOUT.points.ANALISIS.avatarPosition;
    const goal = MESA2_CHAMBER_LAYOUT.points.ACTA.avatarPosition;
    const path = computeRoomWalkPath(
      start[0],
      start[2],
      goal[0],
      goal[2],
      MESA2_CHAMBER_LAYOUT.obstacles,
      MESA2_CHAMBER_LAYOUT.corridorWaypoints,
    );

    expect(path.length).toBeGreaterThan(1);
    let prev: readonly [number, number] = [start[0], start[2]];
    for (const waypoint of path) {
      expect(
        isWalkSegmentClearInRoom(prev[0], prev[1], waypoint[0], waypoint[1], MESA2_CHAMBER_LAYOUT.obstacles),
      ).toBe(true);
      prev = waypoint;
    }
  });

  it('keeps every Mesa 2 and Mesa 3 station landing point walkable and outside obstacles', () => {
    for (const id of MESA2_STATION_IDS) {
      const point = MESA2_CHAMBER_LAYOUT.points[id];
      expect(isBlockedPositionInRoom(point.avatarPosition[0], point.avatarPosition[2], MESA2_CHAMBER_LAYOUT.obstacles), id).toBe(false);
      expect(findClosestRoomStation(point.avatarPosition[0], point.avatarPosition[2], MESA2_CHAMBER_LAYOUT.points), id).toBe(id);
    }

    for (const id of MESA3_STATION_IDS) {
      const point = MESA3_CHAMBER_LAYOUT.points[id];
      expect(isBlockedPositionInRoom(point.avatarPosition[0], point.avatarPosition[2], MESA3_CHAMBER_LAYOUT.obstacles), id).toBe(false);
      expect(findClosestRoomStation(point.avatarPosition[0], point.avatarPosition[2], MESA3_CHAMBER_LAYOUT.points), id).toBe(id);
    }
  });

  it('clamps avatar movement inside room bounds and avoids obstacles cleanly', () => {
    const [cx, cz] = resolveWalkablePositionInRoom(
      12,
      -12,
      MESA3_CHAMBER_LAYOUT.overview.avatarPosition[0],
      MESA3_CHAMBER_LAYOUT.overview.avatarPosition[2],
      MESA3_CHAMBER_LAYOUT.bounds,
      MESA3_CHAMBER_LAYOUT.obstacles,
    );
    expect(cx).toBeLessThanOrEqual(MESA3_CHAMBER_LAYOUT.bounds.maxX);
    expect(cz).toBeGreaterThanOrEqual(MESA3_CHAMBER_LAYOUT.bounds.minZ);
    expect(isBlockedPositionInRoom(cx, cz, MESA3_CHAMBER_LAYOUT.obstacles)).toBe(false);
  });

  it('falls back to 2D whenever reduced motion or missing WebGL applies', () => {
    expect(chooseRoomPresentation('AUTO', false, true)).toBe('3D');
    expect(chooseRoomPresentation('AUTO', true, true)).toBe('2D');
    expect(chooseRoomPresentation('AUTO', false, false)).toBe('2D');
    expect(chooseRoomPresentation('2D', false, true)).toBe('2D');
  });
});
