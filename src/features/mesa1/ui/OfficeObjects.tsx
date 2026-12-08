import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeObjectPosition } from './officePresentation';
import { OfficeDesk } from './OfficeDesk';
import { OfficeInbox, OfficeOutput } from './OfficeDocumentStations';
import { OfficeArchive, OfficeLibrary } from './OfficeStorageStations';
import { OfficeDirectory } from './OfficeDirectory';

const POINT_OBJECTS = { INBOX: OfficeInbox, DESK: OfficeDesk, AREA_DIRECTORY: OfficeDirectory, ARCHIVE: OfficeArchive, LEGAL_LIBRARY: OfficeLibrary, OUTPUT: OfficeOutput } satisfies Record<InteractionPointId, () => React.JSX.Element>;

export function OfficePointObject({ pointId, activePoint, available = true, completed = false, neutralStatus = false }: {
  readonly pointId: InteractionPointId;
  readonly activePoint: InteractionPointId | null;
  readonly available?: boolean;
  readonly completed?: boolean;
  readonly neutralStatus?: boolean;
}): React.JSX.Element {
  const position = getOfficeObjectPosition(pointId);
  const ObjectVisual = POINT_OBJECTS[pointId];
  const markerRadii: [number, number] = pointId === 'DESK' ? [1.22, 1.28] : pointId === 'LEGAL_LIBRARY' || pointId === 'AREA_DIRECTORY' ? [0.98, 1.04] : [0.76, 0.82];
  const haloRadii: [number, number] = [markerRadii[0] - 0.08, markerRadii[1] + 0.05];
  const haloColor = !neutralStatus && completed ? '#49b879' : '#f4c24d';
  const showHalo = available || completed;
  return <group scale={pointId === activePoint ? 1.02 : 1}>
    <ObjectVisual />
    {showHalo && <mesh name="station-halo-ring" position={[0, 0.015 - position[1], 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
      <ringGeometry args={[...haloRadii, 48]} />
      <meshBasicMaterial color={haloColor} transparent opacity={pointId === activePoint ? 0.68 : 0.34} depthWrite={false} />
    </mesh>}
    {pointId === activePoint && <mesh name="active-point-disc" position={[0, 0.014 - position[1], 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0}>
      <circleGeometry args={[haloRadii[0], 48]} />
      <meshBasicMaterial color="#f5cd67" transparent opacity={0.14} depthWrite={false} />
    </mesh>}
    {pointId === activePoint && <mesh name="active-point-marker" position={[0, 0.018 - position[1], 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <ringGeometry args={[...markerRadii, 48]} />
      <meshBasicMaterial color="#ffd56b" transparent opacity={0.78} depthWrite={false} />
    </mesh>}
  </group>;
}
