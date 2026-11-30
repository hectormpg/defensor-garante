import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3 } from 'three';
import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeCameraPose, getOfficeOverviewCameraPose } from './officePresentation';

export function OfficeCameraRig({ targetPoint }: { readonly targetPoint: InteractionPointId | null }): null {
  const settled = useRef(false);
  const target = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.position ?? getOfficeOverviewCameraPose().position));
  }, [targetPoint]);
  const lookAt = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.target ?? getOfficeOverviewCameraPose().target));
  }, [targetPoint]);
  useEffect(() => {
    settled.current = false;
  }, [targetPoint]);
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
