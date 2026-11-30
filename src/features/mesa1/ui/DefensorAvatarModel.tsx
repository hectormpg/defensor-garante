import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, type ReactNode } from 'react';
import { Box3, Mesh, type Material, type MeshStandardMaterial, Vector3 } from 'three';
import { StylizedAvatar, type StylizedAvatarProps } from './StylizedAvatar';

export const AVATAR_MODEL_URL = `${import.meta.env.BASE_URL}models/avatar-defensor.glb`;
export const AVATAR_TARGET_HEIGHT = 1.78;
export const AVATAR_MODEL_YAW_OFFSET = 0;

export interface AvatarModelTransform {
  readonly scale: number;
  readonly position: readonly [number, number, number];
}

export function computeAvatarModelTransform(box: Box3, targetHeight = AVATAR_TARGET_HEIGHT): AvatarModelTransform {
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
  if ('metalness' in copyMaterial && typeof (copyMaterial as MeshStandardMaterial).metalness === 'number') {
    (copyMaterial as MeshStandardMaterial).metalness = 0.06;
  }
  if ('roughness' in copyMaterial && typeof (copyMaterial as MeshStandardMaterial).roughness === 'number') {
    (copyMaterial as MeshStandardMaterial).roughness = 0.82;
  }
  copyMaterial.needsUpdate = true;
  return copyMaterial;
}

function LoadedDefensorAvatar(): React.JSX.Element {
  const { scene } = useGLTF(AVATAR_MODEL_URL);
  const invalidate = useThree((state) => state.invalidate);
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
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
  }, [scene]);
  const transform = useMemo(() => computeAvatarModelTransform(new Box3().setFromObject(cloned)), [cloned]);

  useEffect(() => {
    invalidate();
    return () => {
      cloned.traverse((node) => {
        if ((node as { readonly isMesh?: boolean }).isMesh) {
          const mesh = node as Mesh;
          const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
          for (const material of materials) material.dispose();
        }
      });
    };
  }, [cloned, invalidate]);

  return (
    <group name="defensor-glb-avatar" rotation={[0, AVATAR_MODEL_YAW_OFFSET, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.38, 24]} />
        <meshBasicMaterial color="#18120c" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <primitive object={cloned} position={transform.position} scale={transform.scale} />
    </group>
  );
}

export function DefensorAvatarModel({ appearance, activePoint }: StylizedAvatarProps): React.JSX.Element {
  const fallback = <StylizedAvatar appearance={appearance} activePoint={activePoint} />;
  return (
    <AvatarModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedDefensorAvatar />
      </Suspense>
    </AvatarModelErrorBoundary>
  );
}

if (typeof window !== 'undefined' && typeof (useGLTF as { preload?: (url: string) => void }).preload === 'function') {
  useGLTF.preload(AVATAR_MODEL_URL);
}
