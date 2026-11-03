import type { InteractionPointId } from '../domain/interactionGraph';
import { getOfficeObjectPosition } from './officePresentation';

const objectColors: Record<InteractionPointId, string> = {
  INBOX: '#a77b51',
  DESK: '#765b43',
  AREA_DIRECTORY: '#456b72',
  ARCHIVE: '#8c795d',
  LEGAL_LIBRARY: '#54745f',
  OUTPUT: '#687f91',
};

export const OFFICE_OBJECT_DIMENSIONS = {
  deskTop: [1.6, 0.12, 1] as const,
  deskLeg: [0.12, 0.86, 0.12] as const,
  storage: [0.9, 1.18, 0.46] as const,
  station: [0.86, 0.58, 0.68] as const,
  inboxTray: [0.48, 0.08, 0.32] as const,
  outputBundle: [0.52, 0.22, 0.4] as const,
};

export function OfficePointObject({ pointId, activePoint, available = true }: {
  readonly pointId: InteractionPointId;
  readonly activePoint: InteractionPointId | null;
  readonly available?: boolean;
}): React.JSX.Element {
  const position = getOfficeObjectPosition(pointId);
  const isDesk = pointId === 'DESK';
  const isStorage = pointId === 'ARCHIVE' || pointId === 'LEGAL_LIBRARY';
  const isActive = pointId === activePoint;
  const color = available ? objectColors[pointId] : '#aaa69c';
  const markerPosition: [number, number, number] = [0, 0.018 - position[1], 0];
  const markerRadii: [number, number] = isDesk ? [0.9, 1.02] : isStorage ? [0.56, 0.66] : [0.6, 0.7];
  return (
    <group>
      {isDesk ? (
        <>
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.deskTop} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          {[-0.62, 0.62].flatMap((legX) => [-0.38, 0.38].map((legZ) => (
            <mesh key={`${legX}:${legZ}`} position={[legX, 0.44, legZ]} castShadow receiveShadow>
              <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.deskLeg} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
          )))}
        </>
      ) : (
        <mesh castShadow receiveShadow>
          {isStorage
            ? <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.storage} />
            : <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.station} />}
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      )}
      {pointId === 'INBOX' && (
        <mesh position={[0, 0.38, 0]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.inboxTray} />
          <meshStandardMaterial color="#e8dfd0" roughness={0.95} />
        </mesh>
      )}
      {pointId === 'OUTPUT' && (
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={OFFICE_OBJECT_DIMENSIONS.outputBundle} />
          <meshStandardMaterial color="#d4d7d5" roughness={0.62} />
        </mesh>
      )}
      {isActive && (
        <mesh
          name="active-point-marker"
          position={markerPosition}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <ringGeometry args={[...markerRadii, 48]} />
          <meshBasicMaterial color="#b58a38" transparent opacity={0.72} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
