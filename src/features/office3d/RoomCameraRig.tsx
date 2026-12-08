import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3 } from 'three';
import type { RoomCameraPose } from './roomNavigation';

export function RoomCameraRig({ pose }: { readonly pose: RoomCameraPose }): null {
  const settled = useRef(false);
  const target = useMemo(() => new Vector3(...pose.position), [pose.position]);
  const lookAt = useMemo(() => new Vector3(...pose.target), [pose.target]);

  useEffect(() => {
    settled.current = false;
  }, [target, lookAt]);

  useFrame((state, delta) => {
    if (settled.current) return;
    const stepDelta = Math.min(delta, 0.1);
    state.camera.position.lerp(target, 1 - Math.exp(-stepDelta * 5));
    state.camera.lookAt(lookAt);
    if (state.camera.position.distanceTo(target) < 0.01) {
      state.camera.position.copy(target);
      state.camera.lookAt(lookAt);
      settled.current = true;
      return;
    }
    (state as { invalidate?: () => void }).invalidate?.();
  });

  return null;
}
