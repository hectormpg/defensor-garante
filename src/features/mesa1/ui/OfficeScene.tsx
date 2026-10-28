import { Canvas } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { StylizedAvatar, type AvatarAppearance } from './StylizedAvatar';
import '../styles/mesa1.css';

export interface OfficeSceneProps {
  readonly activePoint: InteractionPointId | null;
  readonly transition: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly avatarAppearance: AvatarAppearance;
  readonly reducedMotion: boolean;
}

const objectColors: Record<InteractionPointId, string> = {
  INBOX: '#a77b51',
  DESK: '#765b43',
  AREA_DIRECTORY: '#456b72',
  ARCHIVE: '#8c795d',
  LEGAL_LIBRARY: '#54745f',
  OUTPUT: '#687f91',
};

function PointObject({ pointId, onSelectPoint }: {
  readonly pointId: InteractionPointId;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
  const point = INTERACTION_POINTS[pointId];
  const handleClick = (event: ThreeEvent<MouseEvent>): void => {
    event.stopPropagation();
    onSelectPoint(pointId);
  };
  const [x, , z] = point.avatarPosition;
  const position: [number, number, number] = [x, 0.58, z];
  const isStorage = pointId === 'ARCHIVE' || pointId === 'LEGAL_LIBRARY';
  return (
    <group position={position} onClick={handleClick}>
      <mesh castShadow receiveShadow>
        {isStorage ? <boxGeometry args={[0.85, 1.15, 0.42]} /> : <boxGeometry args={[0.9, 0.62, 0.7]} />}
        <meshStandardMaterial color={objectColors[pointId]} roughness={0.78} />
      </mesh>
      {pointId === 'INBOX' && (
        <mesh position={[0, 0.38, 0]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.08, 0.32]} />
          <meshStandardMaterial color="#e8dfd0" roughness={0.95} />
        </mesh>
      )}
      {pointId === 'OUTPUT' && (
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.52, 0.22, 0.4]} />
          <meshStandardMaterial color="#d4d7d5" roughness={0.62} />
        </mesh>
      )}
    </group>
  );
}

function OfficeRoom({ onSelectPoint, avatarAppearance, activePoint }: Pick<OfficeSceneProps, 'onSelectPoint' | 'avatarAppearance' | 'activePoint'>): React.JSX.Element {
  return (
    <>
      <color attach="background" args={['#e9e5dc']} />
      <ambientLight intensity={1.35} />
      <directionalLight position={[-4, 7, 5]} intensity={2.2} castShadow />
      <group>
        <mesh position={[0, -0.08, 0]} receiveShadow>
          <boxGeometry args={[10, 0.16, 9]} />
          <meshStandardMaterial color="#d7d1c5" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.35, -4.48]} receiveShadow>
          <boxGeometry args={[10, 4.8, 0.12]} />
          <meshStandardMaterial color="#f3f0e8" roughness={1} />
        </mesh>
        <mesh position={[-4.95, 2.35, 0]} receiveShadow>
          <boxGeometry args={[0.12, 4.8, 9]} />
          <meshStandardMaterial color="#ece8df" roughness={1} />
        </mesh>
        <mesh position={[4.95, 2.35, 0]} receiveShadow>
          <boxGeometry args={[0.12, 4.8, 9]} />
          <meshStandardMaterial color="#ece8df" roughness={1} />
        </mesh>
        <mesh position={[0, 1.42, -4.39]}>
          <boxGeometry args={[2.5, 1.55, 0.03]} />
          <meshStandardMaterial color="#d5e2e0" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[3.3, 0.03, 2.2]} />
          <meshStandardMaterial color="#b7a58c" roughness={1} />
        </mesh>
      </group>
      {INTERACTION_POINT_IDS.map((pointId) => (
        <PointObject key={pointId} pointId={pointId} onSelectPoint={onSelectPoint} />
      ))}
      <group position={[activePoint ? INTERACTION_POINTS[activePoint].avatarPosition[0] : 0, 0, activePoint ? INTERACTION_POINTS[activePoint].avatarPosition[2] : 0]}>
        <StylizedAvatar appearance={avatarAppearance} activePoint={activePoint} />
      </group>
    </>
  );
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const { activePoint, transition, onSelectPoint, avatarAppearance, reducedMotion } = props;
  return (
    <section className="mesa1-office" aria-label="Oficina de la Unidad de Transparencia" aria-busy={transition}>
      <div className="mesa1-office__stage">
        <Canvas camera={{ position: [8, 7, 10], fov: 37 }} shadows dpr={[1, 1.5]}>
          <OfficeRoom onSelectPoint={onSelectPoint} avatarAppearance={avatarAppearance} activePoint={activePoint} />
        </Canvas>
        <div className="mesa1-office__caption" aria-hidden="true">Unidad de Transparencia</div>
      </div>
      <nav className="mesa1-office__points" aria-label="Puntos de interacción">
        {INTERACTION_POINT_IDS.map((pointId) => {
          const point = INTERACTION_POINTS[pointId];
          const active = pointId === activePoint;
          return (
            <button
              key={pointId}
              type="button"
              className="mesa1-office__point"
              aria-label={point.label}
              aria-pressed={active}
              onClick={() => onSelectPoint(pointId)}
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
