import { describe, expect, it } from 'vitest';
import { INTERACTION_POINTS } from '../content/interactionPoints';
import {
  completeInteractionTransition,
  createOfficeInteractionState,
  selectInteractionPoint,
} from './interactionGraph';

describe('directed Mesa 1 office interactions', () => {
  it('defines exactly six semantic points without legal answers or scoring data', () => {
    expect(Object.keys(INTERACTION_POINTS)).toEqual([
      'INBOX',
      'DESK',
      'AREA_DIRECTORY',
      'ARCHIVE',
      'LEGAL_LIBRARY',
      'OUTPUT',
    ]);
    for (const point of Object.values(INTERACTION_POINTS)) {
      expect(point.purpose.length).toBeGreaterThan(0);
      expect(point).not.toHaveProperty('ruleIds');
      expect(point).not.toHaveProperty('expectedAnswer');
      expect(point).not.toHaveProperty('score');
    }
  });

  it('creates a directed transition and activates the point only on completion', () => {
    const initial = createOfficeInteractionState();

    const transitioning = selectInteractionPoint(initial, 'DESK');

    expect(transitioning.transition).toMatchObject({ from: 'INBOX', to: 'DESK' });
    expect(transitioning.activePoint).toBe('INBOX');
    expect(completeInteractionTransition(transitioning)).toMatchObject({
      activePoint: 'DESK',
      transition: null,
    });
  });

  it('is idempotent when selecting the active point', () => {
    const state = createOfficeInteractionState();

    expect(selectInteractionPoint(state, 'INBOX')).toBe(state);
  });

  it('rejects unknown and disabled interaction points', () => {
    const state = createOfficeInteractionState(['INBOX', 'DESK']);

    expect(() => selectInteractionPoint(state, 'UNKNOWN' as never)).toThrow(/unknown/i);
    expect(() => selectInteractionPoint(state, 'ARCHIVE')).toThrow(/disabled/i);
  });

  it('keeps state limited to interaction and presentation concerns', () => {
    const state = createOfficeInteractionState();

    expect(state).toHaveProperty('activePoint');
    expect(state).toHaveProperty('availablePoints');
    expect(state).toHaveProperty('transition', null);
    expect(state).not.toHaveProperty('score');
    expect(state).not.toHaveProperty('expectedAnswer');
  });
});
