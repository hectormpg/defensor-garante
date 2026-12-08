import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { OfficeCameraMode } from '../mesa1/ui/OfficeSceneContent';
import { OfficeAudioControl } from '../mesa1/ui/OfficeNavigationHud';
import type { AvatarAppearance } from '../mesa1/ui/StylizedAvatar';
import { getInteractionTransitionScheduler } from '../mesa1/ui/InteractionOverlay';
import {
  getMasterVolume,
  isOfficeSfxMuted,
  playPaperClick,
  setMasterVolume,
  toggleOfficeSfxMuted,
} from '../shared/audio/officeSfx';
import { RoomAvatarRig } from './RoomAvatarRig';
import { RoomCameraRig } from './RoomCameraRig';
import {
  RoomLabelProjector,
  RoomStationTags,
  type RoomStationTagCoord,
  type RoomStationTagDescriptor,
} from './RoomStationTags';
import {
  chooseRoomPresentation,
  detectRoomWebGLAvailability,
  type RoomLayoutConfig,
  type RoomStationPlacement,
} from './roomNavigation';
import '../mesa1/styles/mesa1.css';

export type RoomPracticeMode = 'PRACTICE' | 'EVALUATION';

export interface RoomStationState {
  readonly completed: boolean;
  readonly unavailableReason: string | null;
}

export interface RoomStationDefinition<Id extends string> extends RoomStationTagDescriptor<Id> {
  readonly stageLabel: string;
  readonly purpose: string;
  readonly placement: RoomStationPlacement;
  readonly renderVisual: () => ReactNode;
}

export interface RoomSceneShellProps<Id extends string> {
  readonly roomTestId: string;
  readonly roomAriaLabel: string;
  readonly roomCaption: string;
  readonly roomEyebrow: string;
  readonly roomTitle: string;
  readonly caseFolio: string;
  readonly mode: RoomPracticeMode;
  readonly onModeChange?: (mode: RoomPracticeMode) => void;
  readonly stations: readonly RoomStationDefinition<Id>[];
  readonly layout: RoomLayoutConfig<Id>;
  readonly stationStates: Readonly<Record<Id, RoomStationState>>;
  readonly activePoint: Id | null;
  readonly onSelectPoint: (pointId: Id | null) => void;
  readonly onOpenPoint: (pointId: Id) => void;
  readonly onBack: () => void;
  readonly backLabel: string;
  readonly instructionText: string;
  readonly missionTitle: string;
  readonly missionObjective: string;
  readonly completedCount: number;
  readonly totalStages: number;
  readonly celebrateTargetCount?: number;
  readonly nextStageId?: Id | null;
  readonly nextStageLabel?: string | null;
  readonly onOpenDeskMode?: () => void;
  readonly deskModeLabel?: string;
  readonly extraTopActions?: ReactNode;
  readonly evaluationSummaryCta?: { readonly label: string; readonly onClick: () => void } | null;
  readonly avatarAppearance?: AvatarAppearance;
  readonly renderEnvironment: (props: {
    readonly animated: boolean;
    readonly mugHeld: boolean;
  }) => ReactNode;
  readonly overlayContent?: ReactNode;
  readonly modalNotice?: string;
  readonly onDismissNotice?: () => void;
}

const DEFAULT_APPEARANCE: AvatarAppearance = {
  presentation: 'woman',
  skinTone: 'medium',
  hair: 'curly',
  outfit: 'navy',
};

function FirstRoomFrame({ onReady }: { readonly onReady: () => void }): null {
  const announced = useRef(false);
  useFrame(() => {
    if (announced.current) return;
    announced.current = true;
    window.requestAnimationFrame(() => window.requestAnimationFrame(onReady));
  });
  return null;
}

function RoomInvalidator<Id extends string>({
  activePoint,
  hideHud,
  completedCount,
  cameraMode,
}: {
  readonly activePoint: Id | null;
  readonly hideHud: boolean;
  readonly completedCount: number;
  readonly cameraMode: OfficeCameraMode;
}): null {
  const invalidate = useThree((state) => (state as { invalidate?: () => void }).invalidate);
  useEffect(() => {
    invalidate?.();
  }, [activePoint, cameraMode, completedCount, hideHud, invalidate]);
  return null;
}

class RoomCanvasErrorBoundary extends Component<
  { readonly fallback: ReactNode; readonly children: ReactNode },
  { readonly failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError(): { readonly failed: boolean } {
    return { failed: true };
  }
  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function RoomHudRail<Id extends string>({
  activePoint,
  stations,
  stationStates,
  transition,
  queuedOpenPoint,
  neutralStatus,
  onSelectPoint,
  onOpenPoint,
}: {
  readonly activePoint: Id | null;
  readonly stations: readonly RoomStationDefinition<Id>[];
  readonly stationStates: Readonly<Record<Id, RoomStationState>>;
  readonly transition: boolean;
  readonly queuedOpenPoint: Id | null;
  readonly neutralStatus: boolean;
  readonly onSelectPoint: (pointId: Id) => void;
  readonly onOpenPoint: (pointId: Id) => void;
}): React.JSX.Element {
  const stationsRef = useRef<HTMLElement>(null);
  const stationsId = useId();
  const [overflow, setOverflow] = useState({ before: false, after: false });

  useEffect(() => {
    const row = stationsRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return undefined;
    const updateOverflow = (): void => {
      const scrollable = row.scrollWidth > row.clientWidth + 2;
      const before = scrollable && row.scrollLeft > 1;
      const after = scrollable && row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
      setOverflow((prev) => (prev.before === before && prev.after === after ? prev : { before, after }));
    };
    const observer = new ResizeObserver(updateOverflow);
    observer.observe(row);
    row.addEventListener('scroll', updateOverflow, { passive: true });
    updateOverflow();
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', updateOverflow);
    };
  }, [activePoint, stations.length]);

  const active = activePoint ? stations.find((s) => s.id === activePoint) ?? null : null;
  const activeState = activePoint ? stationStates[activePoint] : null;
  const activeAvailable = activeState !== null && activeState.unavailableReason === null;
  const isQueued = Boolean(activePoint && queuedOpenPoint === activePoint && activeAvailable);
  const activeStatus = neutralStatus
    ? activeState?.completed
      ? 'Registrada ✓'
      : 'Pendiente'
    : activeState?.completed
      ? 'Registrada'
      : activeAvailable
        ? 'Disponible'
        : 'No disponible';

  return (
    <div
      className="mesa1-office-hud"
      data-testid="room-navigation-hud"
      data-neutral={neutralStatus ? 'true' : undefined}
    >
      {active && activeState && activePoint && (
        <details
          key={activePoint}
          open
          className="mesa1-office-hud__context"
          aria-label={`Estación seleccionada: ${active.label}`}
        >
          <summary className="mesa1-office-hud__context-summary">
            <span className="mesa1-office-hud__context-label">Estación seleccionada</span>
            <span className="mesa1-office-hud__context-heading" aria-live="polite">
              <span className="mesa1-office-hud__context-title">{active.label}</span>
              <span
                className={
                  'mesa1-office-hud__status' +
                  (activeAvailable ? ' is-available' : ' is-blocked') +
                  (activeState.completed ? ' is-complete' : '')
                }
              >
                {activeStatus}
              </span>
            </span>
            <svg className="mesa1-office-hud__disclosure" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="mesa1-office-hud__context-body">
            <p>{activeState.unavailableReason ?? active.purpose}</p>
            <button
              type="button"
              className="mesa1-office-hud__open"
              data-queued={isQueued ? 'true' : undefined}
              disabled={!activeAvailable || transition}
              onClick={() => {
                if (activeAvailable && !transition) onOpenPoint(activePoint);
              }}
            >
              {isQueued ? 'Abrir actividad · al llegar…' : 'Abrir actividad'}
            </button>
          </div>
        </details>
      )}
      <div className="mesa1-office-hud__rail" data-overflow={overflow.before || overflow.after}>
        <button
          type="button"
          className="mesa1-office-hud__scroll"
          aria-label="Ver estaciones anteriores"
          aria-controls={stationsId}
          hidden={!overflow.before && !overflow.after}
          disabled={!overflow.before}
          onClick={() => stationsRef.current?.scrollBy({ left: -240, behavior: 'instant' })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14 6-6 6 6 6" />
          </svg>
        </button>
        <nav
          id={stationsId}
          ref={stationsRef}
          className="mesa1-office-hud__stations"
          aria-label="Estaciones de la sala"
        >
          {stations.map((station) => {
            const pointState = stationStates[station.id];
            const blocked = pointState.unavailableReason !== null;
            return (
              <button
                key={station.id}
                type="button"
                className="mesa1-office-hud__station"
                data-point-id={station.id}
                aria-label={station.label}
                aria-pressed={activePoint === station.id}
                aria-disabled={transition}
                data-availability={
                  pointState.completed
                    ? 'registered'
                    : blocked
                      ? 'blocked'
                      : neutralStatus
                        ? 'pending'
                        : 'available'
                }
                aria-description={
                  pointState.unavailableReason ??
                  (pointState.completed
                    ? 'Actuación registrada'
                    : neutralStatus
                      ? 'Pendiente'
                      : 'Actividad disponible')
                }
                title={station.label}
                onClick={() => {
                  if (!transition) onSelectPoint(station.id);
                }}
              >
                <svg className="mesa1-office-hud__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d={station.iconPath} />
                </svg>
                <span>{station.shortLabel}</span>
                <span className="mesa1-office-hud__station-state">
                  {blocked ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3" />
                    </svg>
                  ) : pointState.completed ? (
                    '✓'
                  ) : null}
                </span>
              </button>
            );
          })}
        </nav>
        <button
          type="button"
          className="mesa1-office-hud__scroll"
          aria-label="Ver más estaciones"
          aria-controls={stationsId}
          hidden={!overflow.before && !overflow.after}
          disabled={!overflow.after}
          onClick={() => stationsRef.current?.scrollBy({ left: 240, behavior: 'instant' })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m10 6 6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function RoomHotspots<Id extends string>({
  stations,
  stationStates,
  activePoint,
  neutralStatus,
  onSceneSelectPoint,
}: {
  readonly stations: readonly RoomStationDefinition<Id>[];
  readonly stationStates: Readonly<Record<Id, RoomStationState>>;
  readonly activePoint: Id | null;
  readonly neutralStatus: boolean;
  readonly onSceneSelectPoint: (pointId: Id) => void;
}): React.JSX.Element {
  const setCursor = (cursor: string): void => {
    if (typeof document !== 'undefined') document.body.style.cursor = cursor;
  };

  return (
    <>
      {stations.map((station) => {
        const state = stationStates[station.id];
        const available = state.unavailableReason === null;
        const completed = state.completed;
        const position = station.placement.objectPosition;
        const markerRadii = station.placement.haloRadii ?? [0.85, 0.91];
        const haloRadii: [number, number] = [markerRadii[0] - 0.08, markerRadii[1] + 0.05];
        const haloColor = !neutralStatus && completed ? '#49b879' : '#f4c24d';
        const showHalo = available || completed;
        const isActive = activePoint === station.id;
        return (
          <group
            key={station.id}
            name={station.id}
            position={position}
            onClick={(event: ThreeEvent<MouseEvent>) => {
              event.stopPropagation();
              onSceneSelectPoint(station.id);
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              setCursor('pointer');
            }}
            onPointerOut={(event) => {
              event.stopPropagation();
              setCursor('auto');
            }}
          >
            <group scale={isActive ? 1.02 : 1}>
              {station.renderVisual()}
              {showHalo && (
                <mesh
                  name="station-halo-ring"
                  position={[0, 0.015 - position[1], 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  renderOrder={0}
                >
                  <ringGeometry args={[...haloRadii, 48]} />
                  <meshBasicMaterial
                    color={haloColor}
                    transparent
                    opacity={isActive ? 0.68 : 0.34}
                    depthWrite={false}
                  />
                </mesh>
              )}
              {isActive && (
                <mesh
                  name="active-point-disc"
                  position={[0, 0.014 - position[1], 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  renderOrder={0}
                >
                  <circleGeometry args={[haloRadii[0], 48]} />
                  <meshBasicMaterial color="#f5cd67" transparent opacity={0.14} depthWrite={false} />
                </mesh>
              )}
              {isActive && (
                <mesh
                  name="active-point-marker"
                  position={[0, 0.018 - position[1], 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                  renderOrder={1}
                >
                  <ringGeometry args={[...markerRadii, 48]} />
                  <meshBasicMaterial color="#ffd56b" transparent opacity={0.78} depthWrite={false} />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
    </>
  );
}

function RoomFallback2D<Id extends string>({
  roomCaption,
  stations,
  stationStates,
  activePoint,
  neutralStatus,
  transition,
  queuedOpenPoint,
  onSelectPoint,
  onOpenPoint,
}: {
  readonly roomCaption: string;
  readonly stations: readonly RoomStationDefinition<Id>[];
  readonly stationStates: Readonly<Record<Id, RoomStationState>>;
  readonly activePoint: Id | null;
  readonly neutralStatus: boolean;
  readonly transition: boolean;
  readonly queuedOpenPoint: Id | null;
  readonly onSelectPoint: (pointId: Id) => void;
  readonly onOpenPoint: (pointId: Id) => void;
}): React.JSX.Element {
  return (
    <section className="mesa1-office" data-render-state="ready" data-testid="room-2d-fallback" aria-label={roomCaption}>
      <div className="mesa1-office__stage">
        <div className="mesa1-map" role="group" aria-label={`Plano de ${roomCaption}`}>
          {stations.map((station) => {
            const pointState = stationStates[station.id];
            const active = activePoint === station.id;
            const completed = pointState.completed;
            const available = pointState.unavailableReason === null;
            return (
              <button
                key={station.id}
                type="button"
                className={
                  'mesa1-map__zone' +
                  (active ? ' is-active' : '') +
                  (completed ? ' is-complete' : '') +
                  (!available ? ' is-blocked' : '')
                }
                aria-pressed={active}
                onClick={() => onSelectPoint(station.id)}
              >
                <span className="mesa1-map__badge">{station.shortLabel}</span>
                <strong>{station.label}</strong>
                <small>
                  {neutralStatus
                    ? completed
                      ? 'Registrada ✓'
                      : 'Pendiente'
                    : completed
                      ? 'Registrada'
                      : pointState.unavailableReason ?? 'Disponible'}
                </small>
              </button>
            );
          })}
        </div>
        <RoomHudRail
          activePoint={activePoint}
          stations={stations}
          stationStates={stationStates}
          transition={transition}
          queuedOpenPoint={queuedOpenPoint}
          neutralStatus={neutralStatus}
          onSelectPoint={onSelectPoint}
          onOpenPoint={onOpenPoint}
        />
      </div>
    </section>
  );
}

export function RoomSceneShell<Id extends string>({
  roomTestId,
  roomAriaLabel,
  roomCaption,
  roomEyebrow,
  roomTitle,
  caseFolio,
  mode,
  onModeChange,
  stations,
  layout,
  stationStates,
  activePoint,
  onSelectPoint,
  onOpenPoint,
  onBack,
  backLabel,
  instructionText,
  missionTitle,
  missionObjective,
  completedCount,
  totalStages,
  celebrateTargetCount = 2,
  nextStageId = null,
  nextStageLabel = null,
  onOpenDeskMode,
  deskModeLabel = 'Vista documental 2D',
  extraTopActions,
  evaluationSummaryCta = null,
  avatarAppearance = DEFAULT_APPEARANCE,
  renderEnvironment,
  overlayContent,
  modalNotice = '',
  onDismissNotice,
}: RoomSceneShellProps<Id>): React.JSX.Element {
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const selectedPresentation = chooseRoomPresentation(
    'AUTO',
    reducedMotion,
    detectRoomWebGLAvailability(),
  );
  const [cameraMode, setCameraMode] = useState<OfficeCameraMode>('OVERVIEW');
  const [transitioning, setTransitioning] = useState(false);
  const [queuedOpenPoint, setQueuedOpenPoint] = useState<Id | null>(null);
  const [arrivalRequest, setArrivalRequest] = useState<{ readonly pointId: Id; readonly seq: number } | null>(null);
  const [coffeeRequestSeq, setCoffeeRequestSeq] = useState(0);
  const [mugHeld, setMugHeld] = useState(false);
  const [projectedTags, setProjectedTags] = useState<readonly RoomStationTagCoord<Id>[]>([]);
  const [sfxMuted, setSfxMuted] = useState<boolean>(() => isOfficeSfxMuted());
  const [sfxVolume, setSfxVolume] = useState<number>(() => getMasterVolume());
  const arrivalSeqRef = useRef(0);
  const scheduler = getInteractionTransitionScheduler<Id>(
    (id) => onSelectPoint(id),
    reducedMotion,
  );
  const isEvaluation = mode === 'EVALUATION';
  const hasOverlay = Boolean(overlayContent);

  const stationMetaById = Object.fromEntries(stations.map((s) => [s.id, s])) as Record<
    Id,
    RoomStationDefinition<Id>
  >;
  const stationIds = stations.map((s) => s.id);

  const handleOpenStation = useCallback(
    (pointId: Id): void => {
      playPaperClick();
      const state = stationStates[pointId];
      if (!state || state.unavailableReason !== null) return;
      onOpenPoint(pointId);
    },
    [onOpenPoint, stationStates],
  );

  const handleSelectStation = useCallback(
    (pointId: Id): void => {
      if (transitioning) return;
      playPaperClick();
      if (pointId === activePoint) {
        onSelectPoint(pointId);
        return;
      }
      setQueuedOpenPoint(null);
      scheduler.select(pointId, (id) => onSelectPoint(id), (active) => setTransitioning(active));
    },
    [activePoint, onSelectPoint, scheduler, transitioning],
  );

  const handleSceneSelectStation = useCallback(
    (pointId: Id): void => {
      if (transitioning) return;
      playPaperClick();
      onSelectPoint(pointId);
      const available = stationStates[pointId]?.unavailableReason === null;
      if (!hasOverlay && available) {
        arrivalSeqRef.current += 1;
        setQueuedOpenPoint(pointId);
        setArrivalRequest({ pointId, seq: arrivalSeqRef.current });
      }
    },
    [hasOverlay, onSelectPoint, stationStates, transitioning],
  );

  const handleHudOpenStation = useCallback(
    (pointId: Id): void => {
      const available = stationStates[pointId]?.unavailableReason === null;
      if (!available) return;
      if (selectedPresentation === '2D' || reducedMotion) {
        handleOpenStation(pointId);
        return;
      }
      arrivalSeqRef.current += 1;
      setQueuedOpenPoint(pointId);
      setArrivalRequest({ pointId, seq: arrivalSeqRef.current });
    },
    [handleOpenStation, reducedMotion, selectedPresentation, stationStates],
  );

  const handleAvatarArrive = useCallback(
    (pointId: Id): void => {
      setQueuedOpenPoint(null);
      handleOpenStation(pointId);
    },
    [handleOpenStation],
  );

  const currentStation = activePoint ? stationMetaById[activePoint] ?? null : null;
  const cameraPose =
    cameraMode === 'FOCUS' && activePoint
      ? layout.points[activePoint].camera
      : { position: layout.overview.position, target: layout.overview.target };

  return (
    <div className="mesa1-game-viewport mesa1-game-viewport--chamber" data-testid={roomTestId} data-mode={mode}>
      <div
        className={`mesa1-game-office-layer${!hasOverlay ? ' mesa1-experience__office' : ''}`}
        aria-hidden={hasOverlay}
        inert={hasOverlay}
      >
        {selectedPresentation === '3D' ? (
          <RoomCanvasErrorBoundary
            fallback={
              <RoomFallback2D
                roomCaption={roomCaption}
                stations={stations}
                stationStates={stationStates}
                activePoint={activePoint}
                neutralStatus={isEvaluation}
                transition={transitioning}
                queuedOpenPoint={queuedOpenPoint}
                onSelectPoint={handleSelectStation}
                onOpenPoint={handleOpenStation}
              />
            }
          >
            <Suspense
              fallback={
                <RoomFallback2D
                  roomCaption={roomCaption}
                  stations={stations}
                  stationStates={stationStates}
                  activePoint={activePoint}
                  neutralStatus={isEvaluation}
                  transition={transitioning}
                  queuedOpenPoint={queuedOpenPoint}
                  onSelectPoint={handleSelectStation}
                  onOpenPoint={handleOpenStation}
                />
              }
            >
              <section className="mesa1-office" data-render-state="loading" aria-label={roomAriaLabel}>
                <div className="mesa1-office__stage">
                  <Canvas
                    frameloop="demand"
                    camera={{ position: layout.overview.position, fov: layout.overview.fov }}
                    shadows="percentage"
                    dpr={[1, 1.5]}
                  >
                    <RoomInvalidator
                      activePoint={activePoint}
                      hideHud={hasOverlay}
                      completedCount={completedCount}
                      cameraMode={cameraMode}
                    />
                    <FirstRoomFrame
                      onReady={() => {
                        const host = document.querySelector(`[data-testid="${roomTestId}"] .mesa1-office[data-render-state="loading"]`);
                        host?.setAttribute('data-render-state', 'ready');
                      }}
                    />
                    <RoomCameraRig pose={cameraPose} />
                    <RoomLabelProjector
                      enabled={!hasOverlay}
                      stationIds={stationIds}
                      points={layout.points}
                      onPublish={setProjectedTags}
                    />
                    {renderEnvironment({ animated: !hasOverlay && !reducedMotion, mugHeld })}
                    <RoomHotspots
                      stations={stations}
                      stationStates={stationStates}
                      activePoint={activePoint}
                      neutralStatus={isEvaluation}
                      onSceneSelectPoint={handleSceneSelectStation}
                    />
                    <RoomAvatarRig
                      layout={layout}
                      targetPoint={activePoint}
                      completedCount={completedCount}
                      celebrateTargetCount={celebrateTargetCount}
                      arrivalRequest={arrivalRequest}
                      coffeeRequestSeq={coffeeRequestSeq}
                      appearance={avatarAppearance}
                      idleAnimated={!hasOverlay && !reducedMotion}
                      keyboardEnabled={!hasOverlay}
                      reducedMotion={reducedMotion}
                      onMugHeldChange={setMugHeld}
                      onProximityPoint={(id) => onSelectPoint(id)}
                      onActivatePoint={handleAvatarArrive}
                    />
                  </Canvas>
                  {!hasOverlay && (
                    <>
                      <div className="mesa1-office__caption" aria-hidden="true">
                        {roomCaption}
                      </div>
                      <RoomStationTags
                        tags={projectedTags}
                        stationMetaById={stationMetaById}
                        activePoint={activePoint}
                        stationStates={stationStates}
                        neutralStatus={isEvaluation}
                        onSelectPoint={handleSceneSelectStation}
                      />
                      <RoomHudRail
                        activePoint={activePoint}
                        stations={stations}
                        stationStates={stationStates}
                        transition={transitioning}
                        queuedOpenPoint={queuedOpenPoint}
                        neutralStatus={isEvaluation}
                        onSelectPoint={handleSelectStation}
                        onOpenPoint={handleHudOpenStation}
                      />
                    </>
                  )}
                </div>
              </section>
            </Suspense>
          </RoomCanvasErrorBoundary>
        ) : (
          <RoomFallback2D
            roomCaption={roomCaption}
            stations={stations}
            stationStates={stationStates}
            activePoint={activePoint}
            neutralStatus={isEvaluation}
            transition={transitioning}
            queuedOpenPoint={queuedOpenPoint}
            onSelectPoint={handleSelectStation}
            onOpenPoint={handleOpenStation}
          />
        )}
      </div>

      {!hasOverlay && (
        <div className="mesa1-game-hud-top">
          <header className="mesa1-experience__topbar mesa1-game-topbar">
            <span className="mesa1-game-topbar__badge" aria-label={roomEyebrow}>
              <span className="mesa1-game-topbar__shield" aria-hidden="true">DG</span>
              <span>{roomEyebrow.replace(/^Defensor Garante\s*·\s*/i, '')}</span>
            </span>
            <div className="mesa1-game-topbar__center">
              <strong className="mesa1-game-topbar__title">{roomTitle}</strong>
              <span className="mesa1-game-topbar__subtitle">{roomCaption}</span>
            </div>
            <div className="mesa1-experience__office-actions">
              <span className="mesa1-mode-pill" aria-label={`Modo actual: ${isEvaluation ? 'Evaluación' : 'Práctica'}`}>
                <small>Modo</small>
                <strong>{isEvaluation ? 'Evaluación' : 'Práctica'}</strong>
              </span>
              {onModeChange && (
                <button
                  type="button"
                  className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
                  data-testid="room-mode-toggle"
                  onClick={() => {
                    playPaperClick();
                    onModeChange(isEvaluation ? 'PRACTICE' : 'EVALUATION');
                  }}
                >
                  {isEvaluation ? 'Cambiar a Práctica' : 'Modo Evaluación'}
                </button>
              )}
              {selectedPresentation === '3D' && (
                <>
                  <button
                    type="button"
                    className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn mesa1-office-toggle-btn--camera"
                    data-testid="room-camera-toggle"
                    aria-pressed={cameraMode === 'FOCUS'}
                    onClick={() => {
                      playPaperClick();
                      setCameraMode((prev) => (prev === 'OVERVIEW' ? 'FOCUS' : 'OVERVIEW'));
                    }}
                  >
                    {cameraMode === 'OVERVIEW' ? 'Enfocar estación' : 'Vista general'}
                  </button>
                  {layout.coffeeStand && (
                    <button
                      type="button"
                      className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
                      title="Atajo de teclado: tecla C"
                      onClick={() => setCoffeeRequestSeq((seq) => seq + 1)}
                    >
                      Café (C)
                    </button>
                  )}
                </>
              )}
              <OfficeAudioControl
                muted={sfxMuted}
                volume={sfxVolume}
                onToggleMute={() => {
                  const nextMuted = toggleOfficeSfxMuted();
                  setSfxMuted(nextMuted);
                  if (!nextMuted) playPaperClick();
                }}
                onVolumeChange={(nextVolume) => setSfxVolume(setMasterVolume(nextVolume))}
              />
              {onOpenDeskMode && (
                <button
                  type="button"
                  className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
                  data-testid="room-desk-mode-btn"
                  onClick={onOpenDeskMode}
                >
                  {deskModeLabel}
                </button>
              )}
              {extraTopActions}
              <button type="button" className="mesa1-button mesa1-button--quiet" onClick={onBack}>
                {backLabel}
              </button>
            </div>
          </header>

          <div className={`mesa1-mission-ribbon${stations.length >= 5 ? ' mesa1-mission-ribbon--five' : ''}`}>
            <div className="mesa1-experience__case-heading scene-shell__heading">
              <div className="mesa1-game-topbar__title-row">
                <span className="mesa1-mission-ribbon__kicker">{missionTitle}</span>
                <h1>{caseFolio}</h1>
                <p className="mesa1-experience__case-meta">
                  {isEvaluation ? 'Evaluación' : 'Práctica'}
                </p>
              </div>
              <p className="scene-shell__instruction" aria-live="polite">
                {instructionText}
              </p>
            </div>
            <nav aria-label="Etapas del procedimiento">
              <ol
                className={`mesa1-progress${stations.length >= 5 ? ' mesa1-progress--five' : ''}${
                  isEvaluation ? ' is-neutral' : ''
                }`}
              >
                {stations.map((station) => {
                  const state = stationStates[station.id];
                  const isCurrent = !isEvaluation && nextStageId === station.id && !state.completed;
                  return (
                    <li
                      key={station.id}
                      className={`mesa1-progress__step${state.completed ? ' is-complete' : ''}${isCurrent ? ' is-current' : ''}`}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <span className="mesa1-progress__marker" aria-hidden="true">
                        {state.completed ? '✓' : '·'}
                      </span>
                      <span className="mesa1-progress__copy">
                        <span className="mesa1-progress__label">{station.stageLabel}</span>
                        <span className="mesa1-progress__state">
                          {isEvaluation
                            ? state.completed
                              ? 'Registrada ✓'
                              : 'Pendiente'
                            : state.completed
                              ? 'Registrada'
                              : 'Pendiente'}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        </div>
      )}

      {!hasOverlay && (
        <aside className="mesa1-mission-card mesa1-mission-card--chamber" aria-label={missionTitle}>
          <header className="mesa1-mission-card__header">
            <span>{isEvaluation ? 'Evaluación en sala 3D' : missionTitle}</span>
            <span> · {caseFolio}</span>
          </header>
          <div className="mesa1-mission-card__body">
            <div className="mesa1-mission-card__block">
              <span className="mesa1-mission-card__label">
                {isEvaluation ? 'Estación seleccionada' : 'Qué estás haciendo ahora'}
              </span>
              <strong>{currentStation ? currentStation.label : `Explora ${roomTitle}`}</strong>
              <p>
                {currentStation
                  ? currentStation.purpose
                  : 'Camina con WASD/flechas o haz clic en una estación para abrir su módulo.'}
              </p>
            </div>
            {isEvaluation ? (
              <div className="mesa1-mission-card__block">
                <span className="mesa1-mission-card__label">Estado de la evaluación</span>
                <p>
                  {completedCount} de {totalStages} actuaciones registradas. Exploración libre sin pistas.
                </p>
                {evaluationSummaryCta && (
                  <button
                    type="button"
                    className="mesa1-mission-card__cta"
                    onClick={() => {
                      playPaperClick();
                      evaluationSummaryCta.onClick();
                    }}
                  >
                    <span>{evaluationSummaryCta.label}</span>
                    <span aria-hidden="true"> →</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="mesa1-mission-card__block">
                <span className="mesa1-mission-card__label">Siguiente paso</span>
                <p>{nextStageLabel ? `Continuar en ${nextStageLabel}` : 'Todas las actuaciones fueron registradas.'}</p>
                {nextStageId && (
                  <button
                    type="button"
                    className="mesa1-mission-card__cta"
                    onClick={() => {
                      playPaperClick();
                      handleSelectStation(nextStageId);
                      handleOpenStation(nextStageId);
                    }}
                  >
                    <span>Abrir {nextStageLabel}</span>
                    <span aria-hidden="true"> →</span>
                  </button>
                )}
              </div>
            )}
            <div className="mesa1-mission-card__objective">
              <span className="mesa1-mission-card__label">Objetivo de la sala</span>
              <p>{missionObjective}</p>
            </div>
          </div>
        </aside>
      )}

      {overlayContent}

      {hasOverlay && isEvaluation && modalNotice && (
        <div className="mesa1-eval-task-alert" role="alert">
          <span>{modalNotice}</span>
          {onDismissNotice && (
            <button type="button" onClick={onDismissNotice}>
              Entendido
            </button>
          )}
        </div>
      )}
    </div>
  );
}
