import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeObjectPosition } from './officePresentation';
import { OfficeDesk } from './OfficeDesk';
import { OfficeInbox, OfficeOutput } from './OfficeDocumentStations';
import { OfficeArchive, OfficeLibrary } from './OfficeStorageStations';
import { OfficeDirectory } from './OfficeDirectory';

const POINT_OBJECTS = { INBOX: OfficeInbox, DESK: OfficeDesk, AREA_DIRECTORY: OfficeDirectory, ARCHIVE: OfficeArchive, LEGAL_LIBRARY: OfficeLibrary, OUTPUT: OfficeOutput } satisfies Record<InteractionPointId, () => React.JSX.Element>;

export function OfficePointObject({ pointId, activePoint }: {
  readonly pointId: InteractionPointId;
  readonly activePoint: InteractionPointId | null;
  readonly available?: boolean;
}): React.JSX.Element {
  const position = getOfficeObjectPosition(pointId);
  const ObjectVisual = POINT_OBJECTS[pointId];
  const markerRadii: [number, number] = pointId === 'DESK' ? [1.18, 1.3] : pointId === 'LEGAL_LIBRARY' || pointId === 'AREA_DIRECTORY' ? [0.92, 1.02] : [0.7, 0.8];
  return <group>
    <ObjectVisual />
    {pointId === activePoint && <mesh name="active-point-marker" position={[0, 0.018 - position[1], 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <ringGeometry args={[...markerRadii, 48]} />
      <meshBasicMaterial color="#b58a38" transparent opacity={0.72} depthWrite={false} />
    </mesh>}
  </group>;
}
