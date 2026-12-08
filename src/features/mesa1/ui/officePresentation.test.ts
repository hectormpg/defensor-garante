import { describe, expect, it } from 'vitest';
import {
  COFFEE_MUG_STAND_POINT,
  DESK_CHAIR_SIT_POINT,
  computeOfficeWalkPath,
  getOfficeAvatarPosition,
  isWalkSegmentClear,
} from './officePresentation';

describe('officePresentation pathfinding', () => {
  it('routes around the central desk when walking between opposite stations', () => {
    const [sx, , sz] = getOfficeAvatarPosition('INBOX');
    const [gx, , gz] = getOfficeAvatarPosition('LEGAL_LIBRARY');

    expect(isWalkSegmentClear(sx, sz, gx, gz)).toBe(false);

    const path = computeOfficeWalkPath(sx, sz, gx, gz);
    expect(path.length).toBeGreaterThan(1);
    expect(path[path.length - 1]).toEqual([gx, gz]);

    let prev: readonly [number, number] = [sx, sz];
    for (const waypoint of path) {
      expect(isWalkSegmentClear(prev[0], prev[1], waypoint[0], waypoint[1])).toBe(true);
      prev = waypoint;
    }
  });

  it('routes cleanly from the overview spot to the front coffee mug spot without clipping the desk', () => {
    const path = computeOfficeWalkPath(1.8, 2.0, COFFEE_MUG_STAND_POINT.position[0], COFFEE_MUG_STAND_POINT.position[2]);
    let prev: readonly [number, number] = [1.8, 2.0];
    for (const waypoint of path) {
      expect(isWalkSegmentClear(prev[0], prev[1], waypoint[0], waypoint[1])).toBe(true);
      prev = waypoint;
    }
  });

  it('routes cleanly to the desk chair approach point without clipping furniture', () => {
    const [sx, , sz] = getOfficeAvatarPosition('INBOX');
    const [ax, , az] = DESK_CHAIR_SIT_POINT.approach;
    const path = computeOfficeWalkPath(sx, sz, ax, az);
    let prev: readonly [number, number] = [sx, sz];
    for (const waypoint of path) {
      expect(isWalkSegmentClear(prev[0], prev[1], waypoint[0], waypoint[1])).toBe(true);
      prev = waypoint;
    }
  });
});
