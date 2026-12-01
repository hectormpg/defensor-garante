import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInteractionTransitionScheduler, MESA1_TRANSITION_DURATION_MS } from './InteractionOverlay';

afterEach(() => vi.useRealTimers());

describe('directed interaction transition', () => {
  it('opens the selected task after the normal transition completes', () => {
    vi.useFakeTimers();
    const scheduler = createInteractionTransitionScheduler(false);
    const openTask = vi.fn();

    expect(scheduler.select('ARCHIVE', openTask)).toBe(true);
    expect(openTask).not.toHaveBeenCalled();
    vi.advanceTimersByTime(MESA1_TRANSITION_DURATION_MS - 1);
    expect(openTask).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(openTask).toHaveBeenCalledExactlyOnceWith('ARCHIVE');
    expect(scheduler.isTransitioning()).toBe(false);
  });

  it('uses a near-immediate transition for reduced motion without changing the destination', () => {
    vi.useFakeTimers();
    const scheduler = createInteractionTransitionScheduler(true);
    const openTask = vi.fn();

    expect(scheduler.select('LEGAL_LIBRARY', openTask)).toBe(true);
    vi.advanceTimersByTime(0);
    expect(openTask).toHaveBeenCalledExactlyOnceWith('LEGAL_LIBRARY');
  });

  it('ignores repeated selection while the current transition is active', () => {
    vi.useFakeTimers();
    const scheduler = createInteractionTransitionScheduler(false);
    const openTask = vi.fn();

    expect(scheduler.select('ARCHIVE', openTask)).toBe(true);
    expect(scheduler.select('OUTPUT', openTask)).toBe(false);
    vi.advanceTimersByTime(MESA1_TRANSITION_DURATION_MS);
    expect(openTask).toHaveBeenCalledExactlyOnceWith('ARCHIVE');
  });

  it('keeps the transition API directed and independent of pathfinding', () => {
    const scheduler = createInteractionTransitionScheduler(false);
    expect(scheduler).not.toHaveProperty('findPath');
    expect(scheduler).not.toHaveProperty('navigate');
  });
});
