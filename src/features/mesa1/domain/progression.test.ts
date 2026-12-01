import { describe, expect, it } from 'vitest';
import { getMesa1ProgressionStatus, MESA1_PROGRESSION } from './progression';

describe('Mesa 1 progression', () => {
  it('exposes only the first two progression blocks as playable', () => {
    expect(MESA1_PROGRESSION.map(({ id, playable }) => [id, playable])).toEqual([
      ['UT_FOUNDATIONS', true],
      ['UT_APPLICATION', true],
      ['PUBLIC_VERSION', false],
      ['COMMITTEE', false],
      ['INTEGRATION', false],
      ['GUARANTEE_AUTHORITY', false],
    ]);
  });

  it('keeps Guarantee Authority locked until every prior block is accredited', () => {
    const blocks = Object.fromEntries(MESA1_PROGRESSION.slice(0, -1).map(({ id }) => [id, true]));
    expect(getMesa1ProgressionStatus('GUARANTEE_AUTHORITY', blocks).unlocked).toBe(true);
    expect(getMesa1ProgressionStatus('GUARANTEE_AUTHORITY', { ...blocks, COMMITTEE: false }).unlocked).toBe(false);
    expect(getMesa1ProgressionStatus('GUARANTEE_AUTHORITY', {}).unlocked).toBe(false);
  });
});
