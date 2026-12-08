import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import { INTERACTION_POINTS } from '../content/interactionPoints';
import { playPaperClick } from '../../shared/audio/officeSfx';
import {
  getOfficeOverviewCameraPose,
  requestSceneStationArrival,
  setOfficeNavigationSource,
} from './officePresentation';
import { getInteractionTransitionScheduler, InteractionOverlay } from './InteractionOverlay';
import { OfficeSceneContent, type OfficeCameraMode } from './OfficeSceneContent';
import type { AvatarAppearance } from './StylizedAvatar';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';
import { OfficeStationTags } from './OfficeStationTags';
import '../styles/mesa1.css';

export { OfficePointObject } from './OfficeObjects';
export type { OfficeCameraMode } from './OfficeSceneContent';

export interface OfficeSceneProps {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly stationStates: OfficeNavigationHudProps['states'];
  readonly transition: boolean;
  readonly queuedOpenPoint?: InteractionPointId | null;
  readonly hideHud?: boolean;
  readonly neutralStatus?: boolean;
  readonly cameraMode?: OfficeCameraMode;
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

function SceneInvalidator({ activePoint, hideHud, completedCount, availableCount, cameraMode }: {
  readonly activePoint: InteractionPointId | null;
  readonly hideHud: boolean;
  readonly completedCount: number;
  readonly availableCount: number;
  readonly cameraMode: OfficeCameraMode;
}): null {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [activePoint, availableCount, cameraMode, completedCount, hideHud, invalidate]);
  return null;
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const {
    activePoint,
    availablePoints,
    stationStates,
    transition,
    queuedOpenPoint = null,
    hideHud = false,
    neutralStatus = false,
    cameraMode = 'OVERVIEW',
    onSelectPoint,
    onOpenPoint,
    onTransitionChange,
    avatarAppearance,
    reducedMotion,
  } = props;
  const overviewCamera = getOfficeOverviewCameraPose();
  const scheduler = getInteractionTransitionScheduler(onSelectPoint, reducedMotion);
  const completedPoints = new Set(
    (Object.keys(stationStates) as InteractionPointId[]).filter((pointId) => stationStates[pointId]?.completed),
  );
  const handleSelectPoint = (pointId: InteractionPointId): void => {
    if (transition) return;
    setOfficeNavigationSource('pointer');
    playPaperClick();
    if (pointId === activePoint) {
      onSelectPoint(pointId);
      return;
    }
    scheduler.select(pointId, onSelectPoint, onTransitionChange);
  };
  const handleSceneSelectPoint = (pointId: InteractionPointId): void => {
    if (transition) return;
    setOfficeNavigationSource('pointer');
    playPaperClick();
    onSelectPoint(pointId);
    const pointAvailable = stationStates[pointId]?.unavailableReason === null;
    if (!hideHud && pointAvailable) {
      requestSceneStationArrival(pointId);
    }
  };
  const handleProximityPoint = (pointId: InteractionPointId): void => {
    setOfficeNavigationSource('keyboard');
    onSelectPoint(pointId);
  };
  const handleOpenStation = (pointId: InteractionPointId): void => {
    playPaperClick();
    onOpenPoint(pointId);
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
            cameraMode={cameraMode}
          />
          <FirstOfficeFrame onReady={() => document.querySelector('.mesa1-office[data-render-state="loading"]')?.setAttribute('data-render-state', 'ready')} />
          <OfficeSceneContent
            activePoint={activePoint}
            availablePoints={availablePoints}
            completedPoints={completedPoints}
            neutralStatus={neutralStatus}
            onSelectPoint={handleSelectPoint}
            onSceneSelectPoint={hideHud ? undefined : handleSceneSelectPoint}
            onProximityPoint={handleProximityPoint}
            onActivatePoint={hideHud ? undefined : handleOpenStation}
            avatarAppearance={avatarAppearance}
            idleAnimated={!hideHud && !reducedMotion}
            cameraMode={cameraMode}
            keyboardEnabled={!hideHud}
            projectTags={!hideHud}
            reducedMotion={reducedMotion}
          />
        </Canvas>
        {!hideHud && <>
          <div className="mesa1-office__caption" aria-hidden="true">Unidad de Transparencia</div>
          <OfficeStationTags
            activePoint={activePoint}
            stationStates={stationStates}
            neutralStatus={neutralStatus}
            onSelectPoint={handleSceneSelectPoint}
          />
          <InteractionOverlay pointLabel={pointLabel} transitioning={transition} />
          <OfficeNavigationHud
            activePoint={activePoint}
            states={stationStates}
            transition={transition || scheduler.isTransitioning()}
            queuedOpenPoint={queuedOpenPoint}
            neutralStatus={neutralStatus}
            onSelectPoint={handleSelectPoint}
            onOpenPoint={handleOpenStation}
          />
        </>}
      </div>
    </section>
  );
}
