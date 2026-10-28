import { describe, expect, it, vi } from 'vitest';
import { chooseMesa1Presentation } from './Mesa1Experience';
import { createInteractionTransitionScheduler } from './InteractionOverlay';

vi.mock('./OfficeScene', () => ({ OfficeScene: () => null }));
vi.mock('./FallbackOffice', () => ({ FallbackOffice: () => null }));

describe('Mesa1Experience presentation parity', () => {
  it('switches to the 2D office when WebGL is unavailable or initialization fails', () => {
    expect(chooseMesa1Presentation('AUTO', false, false)).toBe('2D');
    expect(chooseMesa1Presentation('3D', false, false)).toBe('2D');
  });

  it('uses the fallback for reduced motion without changing the selected point command', () => {
    expect(chooseMesa1Presentation('AUTO', true, true)).toBe('2D');
    vi.useFakeTimers();
    const selected: string[] = [];
    const scheduler = createInteractionTransitionScheduler(true);
    scheduler.select('AREA_DIRECTORY', (pointId) => selected.push(pointId));
    vi.advanceTimersByTime(0);
    expect(selected).toEqual(['AREA_DIRECTORY']);
    vi.useRealTimers();
  });

  it('keeps 3D when requested and WebGL is available', () => {
    expect(chooseMesa1Presentation('3D', false, true)).toBe('3D');
  });
});
