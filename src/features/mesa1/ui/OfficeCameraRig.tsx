import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { Vector3 } from 'three';
import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeCameraPose, getOfficeOverviewCameraPose } from './officePresentation';

export function OfficeCameraRig({ targetPoint }: { readonly targetPoint: InteractionPointId | null }): null {
  const target = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.position ?? getOfficeOverviewCameraPose().position));
  }, [targetPoint]);
  const lookAt = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.target ?? getOfficeOverviewCameraPose().target));
  }, [targetPoint]);
  useFrame(({ camera }, delta) => {
    camera.position.lerp(target, 1 - Math.exp(-delta * 5));
    camera.lookAt(lookAt);
  });
  return null;
}
