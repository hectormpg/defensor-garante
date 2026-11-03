import { type ThreeEvent } from '@react-three/fiber';
import { INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeObjectPosition } from './officePresentation';
import { OfficePointObject } from './OfficeObjects';

export function OfficeHotspots({ activePoint, availablePoints, onSelectPoint }: {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
  const handleClick = (pointId: InteractionPointId) => (event: ThreeEvent<MouseEvent>): void => {
    event.stopPropagation();
    onSelectPoint(pointId);
  };

  return (
    <>
      {INTERACTION_POINT_IDS.map((pointId) => {
        const available = availablePoints === undefined || availablePoints.includes(pointId);
        return (
          <group key={pointId} name={pointId} position={getOfficeObjectPosition(pointId)} onClick={available ? handleClick(pointId) : undefined}>
            <OfficePointObject pointId={pointId} activePoint={activePoint} available={available} />
          </group>
        );
      })}
    </>
  );
}
