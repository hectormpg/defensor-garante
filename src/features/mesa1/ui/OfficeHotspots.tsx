import { type ThreeEvent } from '@react-three/fiber';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeObjectPosition } from './officePresentation';
import { OfficePointObject } from './OfficeObjects';

export function OfficeHotspots({ activePoint, availablePoints, completedPoints, neutralStatus = false, onSelectPoint, onActivatePoint, onSceneSelectPoint }: {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly completedPoints?: ReadonlySet<InteractionPointId>;
  readonly neutralStatus?: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onActivatePoint?: (pointId: InteractionPointId) => void;
  readonly onSceneSelectPoint?: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
  const handleClick = (pointId: InteractionPointId, available: boolean) => (event: ThreeEvent<MouseEvent>): void => {
    event.stopPropagation();
    if (onSceneSelectPoint) {
      onSceneSelectPoint(pointId);
      return;
    }
    if (pointId === activePoint && available && onActivatePoint) {
      onActivatePoint(pointId);
      return;
    }
    onSelectPoint(pointId);
  };

  const setCursor = (cursor: string): void => {
    if (typeof document !== 'undefined') document.body.style.cursor = cursor;
  };

  return (
    <>
      {INTERACTION_POINT_IDS.map((pointId) => {
        const available = availablePoints === undefined || availablePoints.includes(pointId);
        const completed = completedPoints?.has(pointId) ?? false;
        return (
          <group
            key={pointId}
            name={pointId}
            position={getOfficeObjectPosition(pointId)}
            onClick={handleClick(pointId, available)}
            onPointerOver={(event) => { event.stopPropagation(); setCursor('pointer'); }}
            onPointerOut={(event) => { event.stopPropagation(); setCursor('auto'); }}
          >
            <OfficePointObject pointId={pointId} activePoint={activePoint} available={available} completed={completed} neutralStatus={neutralStatus} />
          </group>
        );
      })}
    </>
  );
}
