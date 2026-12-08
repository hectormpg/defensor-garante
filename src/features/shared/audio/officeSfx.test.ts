import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getMasterVolume,
  isOfficeSfxMuted,
  playComplete,
  playPaperClick,
  playSip,
  playStamp,
  playStep,
  setMasterVolume,
  setOfficeSfxMuted,
  toggleOfficeSfxMuted,
} from './officeSfx';

describe('officeSfx', () => {
  afterEach(() => {
    setOfficeSfxMuted(false);
    setMasterVolume(1);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('clamps and persists master volume while respecting mute state', () => {
    expect(setMasterVolume(0.45)).toBe(0.45);
    expect(getMasterVolume()).toBe(0.45);
    expect(setMasterVolume(2.5)).toBe(1);
    expect(setMasterVolume(-0.4)).toBe(0);

    const ctorSpy = vi.fn();
    vi.stubGlobal('AudioContext', ctorSpy);
    setOfficeSfxMuted(false);
    playPaperClick();
    expect(ctorSpy).not.toHaveBeenCalled();

    setMasterVolume(0.5);
    setOfficeSfxMuted(true);
    playStep();
    expect(ctorSpy).not.toHaveBeenCalled();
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
