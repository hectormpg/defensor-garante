import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three';
import { OfficeCameraRig } from './OfficeCameraRig';

const frame = vi.hoisted(() => ({ callback: undefined as ((state: { camera: unknown }, delta: number) => void) | undefined }));

vi.mock('@react-three/fiber', () => ({
  useFrame: (callback: (state: { camera: unknown }, delta: number) => void) => { frame.callback = callback; },
}));

afterEach(() => { frame.callback = undefined; });

describe('OfficeCameraRig', () => {
  it('keeps the directed camera target and interpolation', () => {
    renderToStaticMarkup(createElement(OfficeCameraRig, { targetPoint: 'DESK' }));
    const position = new Vector3();
    const camera = { position, lookAt: vi.fn() };
    const lerp = vi.spyOn(position, 'lerp');

    frame.callback?.({ camera }, 0.1);

    expect(lerp).toHaveBeenCalledWith(new Vector3(0.2, 2.4, 3.4), 1 - Math.exp(-0.5));
    expect(camera.lookAt).toHaveBeenCalledWith(new Vector3(-1.05, 1.1, 0.35));
  });
});
