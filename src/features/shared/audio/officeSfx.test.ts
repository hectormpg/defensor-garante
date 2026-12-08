import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  isOfficeSfxMuted,
  playComplete,
  playPaperClick,
  playSip,
  playStamp,
  playStep,
  setOfficeSfxMuted,
  toggleOfficeSfxMuted,
} from './officeSfx';

describe('officeSfx', () => {
  afterEach(() => {
    setOfficeSfxMuted(false);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('toggles mute state cleanly and skips playback when muted', () => {
    setOfficeSfxMuted(false);
    expect(isOfficeSfxMuted()).toBe(false);

    expect(toggleOfficeSfxMuted()).toBe(true);
    expect(isOfficeSfxMuted()).toBe(true);

    const ctorSpy = vi.fn();
    vi.stubGlobal('AudioContext', ctorSpy);

    playStep();
    playPaperClick();
    playSip();
    playStamp();
    playComplete();

    expect(ctorSpy).not.toHaveBeenCalled();
  });

  it('fails safely without throwing when AudioContext is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', undefined);
    setOfficeSfxMuted(false);

    expect(() => {
      playStep();
      playPaperClick();
      playSip();
      playStamp();
      playComplete();
    }).not.toThrow();
  });
});
