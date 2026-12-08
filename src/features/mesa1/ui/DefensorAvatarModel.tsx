import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, type MutableRefObject, type ReactNode } from 'react';
import {
  AnimationClip,
  AnimationMixer,
  Bone,
  Box3,
  LoopRepeat,
  Mesh,
  Object3D,
  Quaternion,
  SRGBColorSpace,
  type Group,
  type Material,
  type MeshStandardMaterial,
  Vector3,
} from 'three';
import { clone as cloneSkinnedScene } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { StylizedAvatar, type AvatarJointRefs, type MixamoBoneRefs, type StylizedAvatarProps } from './StylizedAvatar';

export const AVATAR_MODEL_URL = `${import.meta.env.BASE_URL}models/avatar-defensor.glb`;
export const AVATAR_TARGET_HEIGHT = 1.48;
export const AVATAR_MODEL_YAW_OFFSET = 0;

export interface AvatarModelTransform {
  readonly scale: number;
  readonly position: readonly [number, number, number];
}

export function computeObjectBoundingBox(root: Object3D): Box3 {
  root.updateMatrixWorld(true);
  const bounds = new Box3();
  root.traverse((node) => {
    if (node instanceof Mesh || (node as { readonly isMesh?: boolean }).isMesh) {
      const mesh = node as Mesh & {
        readonly isSkinnedMesh?: boolean;
        computeBoundingBox?: () => void;
        boundingBox?: Box3 | null;
      };
      const hasSkinAttrs = Boolean(mesh.geometry?.attributes?.skinIndex && mesh.geometry?.attributes?.skinWeight);
      if (typeof mesh.computeBoundingBox === 'function' && (!mesh.isSkinnedMesh || hasSkinAttrs)) {
        mesh.computeBoundingBox();
      }
      if (mesh.boundingBox && !mesh.boundingBox.isEmpty()) {
        bounds.union(mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
        return;
      }
      mesh.geometry?.computeBoundingBox?.();
      if (mesh.geometry?.boundingBox && !mesh.geometry.boundingBox.isEmpty()) {
        bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
      }
    }
  });
  return bounds.isEmpty() ? new Box3().setFromObject(root) : bounds;
}

export function computeAvatarModelTransform(box: Box3, targetHeight = AVATAR_TARGET_HEIGHT): AvatarModelTransform {
  if (box.isEmpty()) {
    return { scale: 1, position: [0, 0, 0] };
  }
  const size = new Vector3();
  const center = new Vector3();
  box.getSize(size);
  box.getCenter(center);
  const scale = size.y > 0.0001 ? targetHeight / size.y : 1;
  return {
    scale,
    position: [-center.x * scale, -box.min.y * scale, -center.z * scale],
  };
}

const BONE_KEY_MAP: Readonly<Record<string, keyof MixamoBoneRefs>> = {
  hips: 'hips',
  spine: 'spine',
  head: 'head',
  leftupleg: 'leftUpLeg',
  leftleg: 'leftLeg',
  rightupleg: 'rightUpLeg',
  rightleg: 'rightLeg',
  leftarm: 'leftArm',
  leftforearm: 'leftForeArm',
  rightarm: 'rightArm',
  rightforearm: 'rightForeArm',
  righthand: 'rightHand',
};

export function extractMixamoBones(root: Object3D): {
  readonly bones: MixamoBoneRefs;
  readonly restQuaternions: Map<Bone, Quaternion>;
} {
  const bones: MixamoBoneRefs = {
    hips: null,
    spine: null,
    head: null,
    leftUpLeg: null,
    leftLeg: null,
    rightUpLeg: null,
    rightLeg: null,
    leftArm: null,
    leftForeArm: null,
    rightArm: null,
    rightForeArm: null,
    rightHand: null,
  };
  const restQuaternions = new Map<Bone, Quaternion>();

  root.traverse((node) => {
    const isBone = node instanceof Bone || (node as { readonly isBone?: boolean }).isBone;
    if (!isBone) return;
    const bone = node as Bone;
    const normalized = bone.name.toLowerCase().replace(/^mixamorig[:_]?/, '').replace(/[^a-z0-9]/g, '');
    const key = BONE_KEY_MAP[normalized];
    if (key && !bones[key]) {
      bones[key] = bone;
      restQuaternions.set(bone, bone.quaternion.clone());
    }
  });

  return { bones, restQuaternions };
}

interface AvatarModelErrorBoundaryProps {
  readonly fallback: ReactNode;
  readonly children: ReactNode;
}

interface AvatarModelErrorBoundaryState {
  readonly hasError: boolean;
}

export class AvatarModelErrorBoundary extends Component<AvatarModelErrorBoundaryProps, AvatarModelErrorBoundaryState> {
  override state: AvatarModelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AvatarModelErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(): void {
    // Fallback rendering handles GLB load/parse errors without crashing the office scene.
  }

  override render(): ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function normalizeAvatarMaterial(material: Material): Material {
  const copyMaterial = material.clone();
  const std = copyMaterial as MeshStandardMaterial;
  if ('metalness' in std && typeof std.metalness === 'number') {
    std.metalness = 0.06;
  }
  if ('roughness' in std && typeof std.roughness === 'number') {
    std.roughness = 0.82;
  }
  if (std.map) {
    std.map.colorSpace = SRGBColorSpace;
    std.map.flipY = false;
    std.map.needsUpdate = true;
    std.color?.setHex(0xffffff);
  }
  copyMaterial.needsUpdate = true;
  return copyMaterial;
}

function LoadedDefensorAvatar({
  jointRefs,
}: {
  readonly jointRefs?: MutableRefObject<AvatarJointRefs>;
}): React.JSX.Element {
  const gltf = useGLTF(AVATAR_MODEL_URL) as unknown as {
    readonly scene: Object3D;
    readonly animations?: readonly AnimationClip[];
  };
  const invalidate = useThree((state) => state.invalidate);
  const cloned = useMemo(() => {
    const copy = cloneSkinnedScene(gltf.scene);
    copy.traverse((node) => {
      if (node instanceof Mesh || (node as { readonly isMesh?: boolean }).isMesh) {
        const mesh = node as Mesh;
        // Ground contact disc avoids 5k-vertex PCSS shadow passes while keeping floor grounding crisp.
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(normalizeAvatarMaterial);
        } else if (mesh.material) {
          mesh.material = normalizeAvatarMaterial(mesh.material);
        }
      }
    });
    return copy;
  }, [gltf.scene]);

  const { bones, restQuaternions } = useMemo(() => extractMixamoBones(cloned), [cloned]);
  const transform = useMemo(() => computeAvatarModelTransform(computeObjectBoundingBox(cloned)), [cloned]);

  useEffect(() => {
    const clips = gltf.animations ?? [];
    let mixer: AnimationMixer | null = null;
    let idleAction: ReturnType<AnimationMixer['clipAction']> | null = null;

    if (clips.length > 0) {
      const idleClip = clips.find((clip) => /idle/i.test(clip.name)) ?? clips[0];
      mixer = new AnimationMixer(cloned);
      idleAction = mixer.clipAction(idleClip);
      idleAction.setLoop(LoopRepeat, Infinity);
      idleAction.setEffectiveWeight(0.85);
      idleAction.play();
    }

    if (jointRefs) {
      jointRefs.current.mixamoBones = bones;
      jointRefs.current.restQuaternions = restQuaternions;
      jointRefs.current.mixer = mixer;
      jointRefs.current.idleAction = idleAction;
    }

    invalidate();
    return () => {
      mixer?.stopAllAction();
      mixer?.uncacheRoot(cloned);
      if (jointRefs) {
        jointRefs.current.glbMotion = null;
        jointRefs.current.mixamoBones = undefined;
        jointRefs.current.restQuaternions = undefined;
        jointRefs.current.mixer = null;
        jointRefs.current.idleAction = null;
      }
      cloned.traverse((node) => {
        if ((node as { readonly isMesh?: boolean }).isMesh) {
          const mesh = node as Mesh;
          const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
          for (const material of materials) material.dispose();
        }
      });
    };
  }, [bones, cloned, gltf.animations, invalidate, jointRefs, restQuaternions]);

  const bindJoint = (key: 'glbMotion' | 'handCup' | 'steam') => (node: Group | null): void => {
    if (jointRefs) {
      jointRefs.current[key] = node;
    }
  };

  return (
    <group name="defensor-glb-avatar" rotation={[0, AVATAR_MODEL_YAW_OFFSET, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.38, 24]} />
        <meshBasicMaterial color="#18120c" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <group name="defensor-glb-motion" ref={bindJoint('glbMotion')}>
        <primitive object={cloned} position={transform.position} scale={transform.scale} />
        <group name="glb-held-mug" ref={bindJoint('handCup')} position={[0.24, 0.78, 0.14]} visible={false}>
          <mesh castShadow>
            <cylinderGeometry args={[0.046, 0.042, 0.11, 18]} />
            <meshStandardMaterial color="#0e2c48" roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.0475, 0.0475, 0.024, 18]} />
            <meshStandardMaterial color="#c79236" metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.039, 16]} />
            <meshStandardMaterial color="#4e311d" roughness={0.22} />
          </mesh>
          <group name="glb-coffee-steam" ref={bindJoint('steam')} position={[0, 0.08, 0]} visible={false}>
            {[0, 1, 2].map((index) => (
              <mesh key={index} position={[(index - 1) * 0.012, index * 0.045, 0]}>
                <sphereGeometry args={[0.016 - index * 0.002, 8, 8]} />
                <meshBasicMaterial color="#fff8e8" transparent opacity={0.42 - index * 0.1} depthWrite={false} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

export function DefensorAvatarModel({
  appearance,
  activePoint,
  jointRefs,
}: StylizedAvatarProps): React.JSX.Element {
  const fallback = <StylizedAvatar appearance={appearance} activePoint={activePoint} jointRefs={jointRefs} />;
  return (
    <AvatarModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedDefensorAvatar jointRefs={jointRefs} />
      </Suspense>
    </AvatarModelErrorBoundary>
  );
}

if (typeof window !== 'undefined' && typeof (useGLTF as { preload?: (url: string) => void }).preload === 'function') {
  useGLTF.preload(AVATAR_MODEL_URL);
}
