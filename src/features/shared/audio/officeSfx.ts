const OFFICE_SFX_STORAGE_KEY = 'defensor:office-sfx-muted';
const OFFICE_SFX_VOLUME_STORAGE_KEY = 'defensor:office-sfx-volume';

type AudioContextConstructor = new () => AudioContext;

let sharedContext: AudioContext | null = null;
let cachedMuted: boolean | null = null;
let cachedVolume: number | null = null;

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return 1;
  return Math.min(1, Math.max(0, Math.round(volume * 100) / 100));
}

function readStoredVolume(): number {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 1;
    const raw = window.localStorage.getItem(OFFICE_SFX_VOLUME_STORAGE_KEY);
    if (raw === null) return 1;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? clampVolume(parsed) : 1;
  } catch {
    return 1;
  }
}

function writeStoredVolume(volume: number): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(OFFICE_SFX_VOLUME_STORAGE_KEY, String(volume));
  } catch {
    // Ignore storage write errors in private or sandboxed environments.
  }
}

function readStoredMuted(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(OFFICE_SFX_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredMuted(muted: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(OFFICE_SFX_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage write errors in private or sandboxed environments.
  }
}

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof globalThis === 'undefined') return null;
  const host = globalThis as typeof globalThis & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return host.AudioContext ?? host.webkitAudioContext ?? null;
}

function acquireAudioContext(): AudioContext | null {
  if (isOfficeSfxMuted() || getMasterVolume() <= 0) return null;
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    if (!sharedContext || sharedContext.state === 'closed') {
      sharedContext = new Ctor();
    }
    if (sharedContext.state === 'suspended' && typeof sharedContext.resume === 'function') {
      void sharedContext.resume().catch(() => undefined);
    }
    return sharedContext;
  } catch {
    return null;
  }
}

export function isOfficeSfxMuted(): boolean {
  if (cachedMuted === null) {
    cachedMuted = readStoredMuted();
  }
  return cachedMuted;
}

export function setOfficeSfxMuted(muted: boolean): void {
  cachedMuted = muted;
  writeStoredMuted(muted);
}

export function toggleOfficeSfxMuted(): boolean {
  const next = !isOfficeSfxMuted();
  setOfficeSfxMuted(next);
  return next;
}

export function getMasterVolume(): number {
  if (cachedVolume === null) {
    cachedVolume = readStoredVolume();
  }
  return cachedVolume;
}

export function setMasterVolume(volume: number): number {
  const clamped = clampVolume(volume);
  cachedVolume = clamped;
  writeStoredVolume(clamped);
  return clamped;
}

function scaledGain(baseGain: number): number {
  return Math.max(0.0001, baseGain * getMasterVolume());
}

export function playStep(): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.048);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledGain(0.036), now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {
    // Ignore Web Audio scheduling errors.
  }
}

export function playPaperClick(): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.042);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledGain(0.045), now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  } catch {
    // Ignore Web Audio scheduling errors.
  }
}

export function playStamp(): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(175, now);
    thud.frequency.exponentialRampToValueAtTime(58, now + 0.095);
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.linearRampToValueAtTime(scaledGain(0.09), now + 0.008);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.12);

    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(640, now + 0.015);
    click.frequency.exponentialRampToValueAtTime(320, now + 0.065);
    clickGain.gain.setValueAtTime(0.0001, now + 0.015);
    clickGain.gain.linearRampToValueAtTime(scaledGain(0.032), now + 0.02);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    click.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now + 0.015);
    click.stop(now + 0.08);
  } catch {
    // Ignore Web Audio scheduling errors.
  }
}

export function playSip(): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.19);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledGain(0.028), now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } catch {
    // Ignore Web Audio scheduling errors.
  }
}

export function playComplete(): void {
  const ctx = acquireAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      const start = now + index * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(scaledGain(0.045), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // Ignore Web Audio scheduling errors.
  }
}
