import { describe, expect, it, vi } from 'vitest';
import { canOpenMesa1Response, chooseMesa1Presentation, normalizeMesa1PracticeSeed, selectMesa1PracticeCaseIndex } from './Mesa1Experience';
import { createInteractionTransitionScheduler } from './InteractionOverlay';

vi.mock('./OfficeScene', () => ({ OfficeScene: () => null }));
vi.mock('./FallbackOffice', () => ({ FallbackOffice: () => null }));

describe('Mesa1Experience presentation parity', () => {
  it('requires triage, routing and search actions before opening response preparation', () => {
    expect(canOpenMesa1Response(new Set())).toBe(false);
    expect(canOpenMesa1Response(new Set(['INBOX', 'AREA_DIRECTORY']))).toBe(false);
    expect(canOpenMesa1Response(new Set(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE']))).toBe(true);
  });

  it('uses the attempt seed to move practice retries through the available roster', () => {
    expect(selectMesa1PracticeCaseIndex(42, 6)).toBe(0);
    expect(selectMesa1PracticeCaseIndex(43, 6)).toBe(1);
  });

  it('normalizes the default clock seed to the random engine supported range', () => {
    expect(normalizeMesa1PracticeSeed(Number.NaN, 1_798_000_000_000)).toBe(1_798_000_000_000 % 0x1_0000_0000);
    expect(normalizeMesa1PracticeSeed(0x1_0000_0000, 42)).toBe(0);
    expect(normalizeMesa1PracticeSeed(0xffff_ffff, 42)).toBe(0xffff_ffff);
  });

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
