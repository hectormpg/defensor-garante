import { Canvas } from '@react-three/fiber';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3, type Group } from 'three';
import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { StylizedAvatar, type AvatarAppearance } from './StylizedAvatar';
import { getOfficeAvatarPosition, getOfficeCameraPose, getOfficeObjectPosition, getOfficeOverviewCameraPose } from './officePresentation';
import { getInteractionTransitionScheduler, InteractionOverlay } from './InteractionOverlay';
import '../styles/mesa1.css';

export interface OfficeSceneProps {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly transition: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onTransitionChange?: (transitioning: boolean, targetPoint: InteractionPointId) => void;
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

export function OfficePointObject({ pointId, activePoint, available = true, onSelectPoint }: {
  readonly pointId: InteractionPointId;
  readonly activePoint: InteractionPointId | null;
  readonly available?: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
  const handleClick = (event: ThreeEvent<MouseEvent>): void => {
    event.stopPropagation();
    onSelectPoint(pointId);
  };
  const isDesk = pointId === 'DESK';
  const position = getOfficeObjectPosition(pointId);
  const isStorage = pointId === 'ARCHIVE' || pointId === 'LEGAL_LIBRARY';
  const isActive = pointId === activePoint;
  const color = available ? objectColors[pointId] : '#aaa69c';
  const markerPosition: [number, number, number] = [0, 0.018 - position[1], 0];
  const markerRadii: [number, number] = isDesk ? [0.9, 1.02] : isStorage ? [0.56, 0.66] : [0.6, 0.7];
  return (
    <group position={position} onClick={available ? handleClick : undefined}>
      {isDesk ? (
        <>
          <mesh position={[0, 0.92, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.12, 1]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          {[-0.58, 0.58].flatMap((legX) => [-0.38, 0.38].map((legZ) => (
            <mesh key={`${legX}:${legZ}`} position={[legX, 0.44, legZ]} castShadow receiveShadow>
              <boxGeometry args={[0.12, 0.86, 0.12]} />
              <meshStandardMaterial color={color} roughness={0.78} />
            </mesh>
          )))}
        </>
      ) : (
        <mesh castShadow receiveShadow>
          {isStorage ? <boxGeometry args={[0.85, 1.15, 0.42]} /> : <boxGeometry args={[0.9, 0.62, 0.7]} />}
          <meshStandardMaterial color={color} roughness={0.78} />
        </mesh>
      )}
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

function DirectedCamera({ targetPoint }: { readonly targetPoint: InteractionPointId | null }): null {
  const target = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.position ?? getOfficeOverviewCameraPose().position));
  }, [targetPoint]);
  const lookAt = useMemo(() => {
    const camera = targetPoint ? getOfficeCameraPose(targetPoint) : null;
    return new Vector3(...(camera?.target ?? getOfficeOverviewCameraPose().target));
  }, [targetPoint]);
  useFrame(({ camera }, delta) => {
    camera.position.lerp(target, 1 - Math.exp(-delta * 5));
    camera.lookAt(lookAt);
  });
  return null;
}

function AvatarRig({ targetPoint, appearance }: { readonly targetPoint: InteractionPointId | null; readonly appearance: AvatarAppearance }): React.JSX.Element {
  const rig = useRef<Group>(null);
  const target = useMemo(() => {
    const position = targetPoint ? getOfficeAvatarPosition(targetPoint) : [0, 0, 0];
    return new Vector3(position[0], position[1], position[2]);
  }, [targetPoint]);
  useFrame((_, delta) => {
    if (rig.current) rig.current.position.lerp(target, 1 - Math.exp(-delta * 4.2));
  });
  return <group ref={rig}><StylizedAvatar appearance={appearance} activePoint={targetPoint} /></group>;
}

function OfficeRoom({ onSelectPoint, avatarAppearance, activePoint, availablePoints }: Pick<OfficeSceneProps, 'onSelectPoint' | 'avatarAppearance' | 'activePoint' | 'availablePoints'>): React.JSX.Element {
  return (
    <>
      <DirectedCamera targetPoint={activePoint} />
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
        <OfficePointObject key={pointId} pointId={pointId} activePoint={activePoint} available={availablePoints === undefined || availablePoints.includes(pointId)} onSelectPoint={onSelectPoint} />
      ))}
      <AvatarRig targetPoint={activePoint} appearance={avatarAppearance} />
    </>
  );
}

export function OfficeScene(props: OfficeSceneProps): React.JSX.Element {
  const { activePoint, availablePoints, transition, onSelectPoint, onTransitionChange, avatarAppearance, reducedMotion } = props;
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
        <Canvas camera={{ position: getOfficeOverviewCameraPose().position, fov: 37 }} shadows dpr={[1, 1.5]}>
          <OfficeRoom onSelectPoint={handleSelectPoint} avatarAppearance={avatarAppearance} activePoint={activePoint} availablePoints={availablePoints} />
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
