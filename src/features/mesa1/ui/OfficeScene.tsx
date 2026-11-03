import { Canvas } from '@react-three/fiber';
import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeOverviewCameraPose } from './officePresentation';
import { getInteractionTransitionScheduler, InteractionOverlay } from './InteractionOverlay';
import { OfficeSceneContent } from './OfficeSceneContent';
import type { AvatarAppearance } from './StylizedAvatar';
import '../styles/mesa1.css';

export { OfficePointObject } from './OfficeObjects';

export interface OfficeSceneProps {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly transition: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onTransitionChange?: (transitioning: boolean, targetPoint: InteractionPointId) => void;
  readonly avatarAppearance: AvatarAppearance;
  readonly reducedMotion: boolean;
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const { activePoint, availablePoints, transition, onSelectPoint, onTransitionChange, avatarAppearance, reducedMotion } = props;
  const overviewCamera = getOfficeOverviewCameraPose();
  const scheduler = getInteractionTransitionScheduler(onSelectPoint, reducedMotion);
  const handleSelectPoint = (pointId: InteractionPointId): void => {
    if (availablePoints !== undefined && !availablePoints.includes(pointId)) return;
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
      </div>
      <nav className="mesa1-office__points" aria-label="Puntos de interacción">
        {INTERACTION_POINT_IDS.map((pointId) => {
          const point = INTERACTION_POINTS[pointId];
          const active = pointId === activePoint;
          const available = availablePoints === undefined || availablePoints.includes(pointId);
          return (
            <button
              key={pointId}
              type="button"
              className="mesa1-office__point"
              aria-label={point.label}
              aria-pressed={active}
              disabled={transition || scheduler.isTransitioning() || !available}
              aria-disabled={!available}
              onClick={() => handleSelectPoint(pointId)}
              data-reduced-motion={reducedMotion}
            >
              <span className="mesa1-office__point-dot" aria-hidden="true" />
              <span>{point.label}</span>
            </button>
          );
        })}
      </nav>
    </section>
  );
}
