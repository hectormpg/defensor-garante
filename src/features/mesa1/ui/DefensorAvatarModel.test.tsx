import { createElement, Suspense } from 'react';
import { Bone, Box3, BufferGeometry, Float32BufferAttribute, Group, MeshStandardMaterial, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3 } from 'three';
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
  computeObjectBoundingBox,
  extractMixamoBones,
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

  it('normalizes an FBX/Mixamo SkinnedMesh exported with 0.01/100 scale to 1.48 height grounded at (0, 0, 0)', () => {
    expect(AVATAR_TARGET_HEIGHT).toBe(1.48);
    const root = new Group();
    const armature = new Group();
    armature.scale.set(0.01, 0.01, 0.01);
    const hipsBone = new Bone();
    hipsBone.position.set(0, 100, 0);
    armature.add(hipsBone);

    const geometry = new BufferGeometry();
    // Raw vertices in Mixamo cm space [-25..25] x [-50..150] x [-15..25] -> height 200.
    geometry.setAttribute('position', new Float32BufferAttribute([
      -25, -50, -15,
      25, -50, 25,
      0, 150, 5,
    ], 3));
    geometry.setAttribute('skinIndex', new Uint16BufferAttribute([
      0, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 0,
    ], 4));
    geometry.setAttribute('skinWeight', new Float32BufferAttribute([
      1, 0, 0, 0,
      1, 0, 0, 0,
      1, 0, 0, 0,
    ], 4));
    const mesh = new SkinnedMesh(geometry, new MeshStandardMaterial());
    mesh.scale.set(100, 100, 100);
    armature.add(mesh);
    root.add(armature);
    root.updateMatrixWorld(true);
    mesh.bind(new Skeleton([hipsBone]), mesh.matrixWorld.clone());

    const bounds = computeObjectBoundingBox(root);
    const transform = computeAvatarModelTransform(bounds, AVATAR_TARGET_HEIGHT);

    const normalizedMinY = bounds.min.y * transform.scale + transform.position[1];
    const normalizedMaxY = bounds.max.y * transform.scale + transform.position[1];
    const normalizedCenterX = ((bounds.min.x + bounds.max.x) / 2) * transform.scale + transform.position[0];
    const normalizedCenterZ = ((bounds.min.z + bounds.max.z) / 2) * transform.scale + transform.position[2];

    expect(normalizedMinY).toBeCloseTo(0, 5);
    expect(normalizedMaxY).toBeCloseTo(1.48, 4);
    expect(normalizedCenterX).toBeCloseTo(0, 5);
    expect(normalizedCenterZ).toBeCloseTo(0, 5);
  });

  it('extracts Mixamo skeleton bones tolerating colon and underscore naming variants', () => {
    const root = new Group();
    const hips = new Bone(); hips.name = 'mixamorig:Hips';
    const spine = new Bone(); spine.name = 'mixamorig_Spine';
    const head = new Bone(); head.name = 'mixamorigHead';
    const leftArm = new Bone(); leftArm.name = 'mixamorig:LeftArm';
    const rightForeArm = new Bone(); rightForeArm.name = 'mixamorigRightForeArm';
    root.add(hips, spine, head, leftArm, rightForeArm);

    const { bones, restQuaternions } = extractMixamoBones(root);
    expect(bones.hips).toBe(hips);
    expect(bones.spine).toBe(spine);
    expect(bones.head).toBe(head);
    expect(bones.leftArm).toBe(leftArm);
    expect(bones.rightForeArm).toBe(rightForeArm);
    expect(restQuaternions.size).toBe(5);
  });
});
