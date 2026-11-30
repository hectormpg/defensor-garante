import { createElement, Suspense } from 'react';
import { Box3, Group, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';

const gltfMock = vi.hoisted(() => ({
  shouldThrow: false,
  scene: null as Group | null,
}));

vi.mock('@react-three/drei', () => ({
  useGLTF: Object.assign(
    () => {
      if (gltfMock.shouldThrow) {
        throw new Error('GLB failed to load');
      }
      if (!gltfMock.scene) {
        gltfMock.scene = new Group();
      }
      return { scene: gltfMock.scene };
    },
    { preload: vi.fn() },
  ),
}));

vi.mock('@react-three/fiber', () => ({
  useThree: () => () => undefined,
}));

import {
  AVATAR_MODEL_URL,
  AVATAR_TARGET_HEIGHT,
  AvatarModelErrorBoundary,
  DefensorAvatarModel,
  computeAvatarModelTransform,
} from './DefensorAvatarModel';
import { StylizedAvatar, type AvatarAppearance } from './StylizedAvatar';

const appearance: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

afterEach(() => {
  gltfMock.shouldThrow = false;
  gltfMock.scene = null;
});

describe('DefensorAvatarModel', () => {
  it('points to the public avatar-defensor.glb asset', () => {
    expect(AVATAR_MODEL_URL).toMatch(/models\/avatar-defensor\.glb$/);
  });

  it('scales and grounds the glTF bounding box flush onto y = 0', () => {
    const box = new Box3(
      new Vector3(-0.2942, -0.5, -0.1443),
      new Vector3(0.2946, 0.5, 0.131),
    );
    const transform = computeAvatarModelTransform(box, AVATAR_TARGET_HEIGHT);
    expect(transform.scale).toBeCloseTo(AVATAR_TARGET_HEIGHT, 4);
    expect(box.min.y * transform.scale + transform.position[1]).toBeCloseTo(0, 5);
    expect(transform.position[0]).toBeCloseTo(-0.0002 * AVATAR_TARGET_HEIGHT, 3);
  });

  it('wires StylizedAvatar as both Suspense and ErrorBoundary fallback when GLB loading fails', () => {
    gltfMock.shouldThrow = true;
    const fallback = createElement(StylizedAvatar, { appearance, activePoint: 'INBOX' });
    const tree = DefensorAvatarModel({ appearance, activePoint: 'INBOX' });
    expect(tree.type).toBe(AvatarModelErrorBoundary);
    expect((tree.props as { readonly children: React.ReactElement }).children.type).toBe(Suspense);

    const child = createElement('group', { name: 'broken' });
    const boundary = new AvatarModelErrorBoundary({
      fallback,
      children: child,
    });
    expect(boundary.render()).toBe(child);

    boundary.state = AvatarModelErrorBoundary.getDerivedStateFromError();
    const renderedFallback = boundary.render();
    expect(renderedFallback).toBe(fallback);
    expect((renderedFallback as React.ReactElement).type).toBe(StylizedAvatar);
  });
});
