import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import { INTERACTION_POINTS } from '../content/interactionPoints';
import { getOfficeOverviewCameraPose } from './officePresentation';
import { getInteractionTransitionScheduler, InteractionOverlay } from './InteractionOverlay';
import { OfficeSceneContent } from './OfficeSceneContent';
import type { AvatarAppearance } from './StylizedAvatar';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';
import '../styles/mesa1.css';

export { OfficePointObject } from './OfficeObjects';

export interface OfficeSceneProps {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly stationStates: OfficeNavigationHudProps['states'];
  readonly transition: boolean;
  readonly queuedOpenPoint?: InteractionPointId | null;
  readonly hideHud?: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
  readonly onTransitionChange?: (transitioning: boolean, targetPoint: InteractionPointId) => void;
  readonly avatarAppearance: AvatarAppearance;
  readonly reducedMotion: boolean;
}

function FirstOfficeFrame({ onReady }: { readonly onReady: () => void }): null {
  const announced = useRef(false);
  useFrame(() => {
    if (announced.current) return;
    announced.current = true;
    window.requestAnimationFrame(() => window.requestAnimationFrame(onReady));
  });
  return null;
}

function SceneInvalidator({ activePoint, hideHud, completedCount, availableCount }: {
  readonly activePoint: InteractionPointId | null;
  readonly hideHud: boolean;
  readonly completedCount: number;
  readonly availableCount: number;
}): null {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [activePoint, availableCount, completedCount, hideHud, invalidate]);
  return null;
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const { activePoint, availablePoints, stationStates, transition, queuedOpenPoint = null, hideHud = false, onSelectPoint, onOpenPoint, onTransitionChange, avatarAppearance, reducedMotion } = props;
  const overviewCamera = getOfficeOverviewCameraPose();
  const scheduler = getInteractionTransitionScheduler(onSelectPoint, reducedMotion);
  const completedPoints = new Set(
    (Object.keys(stationStates) as InteractionPointId[]).filter((pointId) => stationStates[pointId]?.completed),
  );
  const handleSelectPoint = (pointId: InteractionPointId): void => {
    if (transition) return;
    if (pointId === activePoint) {
      onSelectPoint(pointId);
      return;
    }
    scheduler.select(pointId, onSelectPoint, onTransitionChange);
  };
  const pointLabel = activePoint ? INTERACTION_POINTS[activePoint].label : 'la oficina';
  return (
    <section className="mesa1-office" data-render-state="loading" aria-label="Oficina de la Unidad de Transparencia" aria-busy={transition}>
      <div className="mesa1-office__stage">
        <Canvas frameloop="demand" camera={{ position: overviewCamera.position, fov: overviewCamera.fov }} shadows="percentage" dpr={[1, 1.5]}>
          <SceneInvalidator
            activePoint={activePoint}
            hideHud={hideHud}
            completedCount={completedPoints.size}
            availableCount={availablePoints?.length ?? 0}
          />
          <FirstOfficeFrame onReady={() => document.querySelector('.mesa1-office[data-render-state="loading"]')?.setAttribute('data-render-state', 'ready')} />
          <OfficeSceneContent
            activePoint={activePoint}
            availablePoints={availablePoints}
            completedPoints={completedPoints}
            onSelectPoint={handleSelectPoint}
            onActivatePoint={hideHud ? undefined : onOpenPoint}
            avatarAppearance={avatarAppearance}
            idleAnimated={!hideHud && !reducedMotion}
          />
        </Canvas>
        {!hideHud && <>
          <div className="mesa1-office__caption" aria-hidden="true">Unidad de Transparencia</div>
          <InteractionOverlay pointLabel={pointLabel} transitioning={transition} />
          <OfficeNavigationHud
            activePoint={activePoint}
            states={stationStates}
            transition={transition || scheduler.isTransitioning()}
            queuedOpenPoint={queuedOpenPoint}
            onSelectPoint={handleSelectPoint}
            onOpenPoint={onOpenPoint}
          />
        </>}
      </div>
    </section>
  );
}
