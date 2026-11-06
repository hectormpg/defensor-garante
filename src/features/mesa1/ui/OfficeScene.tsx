import { Canvas } from '@react-three/fiber';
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
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
  readonly onTransitionChange?: (transitioning: boolean, targetPoint: InteractionPointId) => void;
  readonly avatarAppearance: AvatarAppearance;
  readonly reducedMotion: boolean;
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const { activePoint, availablePoints, stationStates, transition, onSelectPoint, onOpenPoint, onTransitionChange, avatarAppearance, reducedMotion } = props;
  const overviewCamera = getOfficeOverviewCameraPose();
  const scheduler = getInteractionTransitionScheduler(onSelectPoint, reducedMotion);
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
    <section className="mesa1-office" aria-label="Oficina de la Unidad de Transparencia" aria-busy={transition}>
      <div className="mesa1-office__stage">
        <Canvas camera={{ position: overviewCamera.position, fov: overviewCamera.fov }} shadows="percentage" dpr={[1, 1.5]}>
          <OfficeSceneContent
            activePoint={activePoint}
            availablePoints={availablePoints}
            onSelectPoint={handleSelectPoint}
            avatarAppearance={avatarAppearance}
          />
        </Canvas>
        <div className="mesa1-office__caption" aria-hidden="true">Unidad de Transparencia</div>
        <InteractionOverlay pointLabel={pointLabel} transitioning={transition} />
        <OfficeNavigationHud
          activePoint={activePoint}
          states={stationStates}
          transition={transition || scheduler.isTransitioning()}
          onSelectPoint={handleSelectPoint}
          onOpenPoint={onOpenPoint}
        />
      </div>
    </section>
  );
}
