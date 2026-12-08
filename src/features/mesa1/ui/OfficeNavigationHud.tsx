import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type Ref } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import '../styles/mesa1.css';

export interface OfficeAudioControlProps {
  readonly muted: boolean;
  readonly volume: number;
  readonly onToggleMute: () => void;
  readonly onVolumeChange: (volume: number) => void;
}

export function OfficeAudioControl({
  muted,
  volume,
  onToggleMute,
  onVolumeChange,
}: OfficeAudioControlProps): React.JSX.Element {
  const percent = Math.round(Math.min(1, Math.max(0, volume)) * 100);
  return (
    <div className="mesa1-audio-control" role="group" aria-label="Control de audio">
      <button
        type="button"
        className="mesa1-button mesa1-button--quiet mesa1-office-toggle-btn"
        data-testid="office-audio-toggle"
        aria-pressed={!muted}
        aria-label={muted ? 'Audio silenciado, activar sonido' : 'Audio activo, silenciar sonido'}
        onClick={onToggleMute}
      >
        {muted ? 'Audio: Silencio' : 'Audio: Activo'}
      </button>
      <label className="mesa1-audio-control__volume" title={`Volumen: ${percent}%`}>
        <span className="sr-only">Volumen de efectos</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          disabled={muted}
          data-testid="office-audio-volume"
          aria-label="Volumen de efectos"
          aria-valuetext={`${percent}%`}
          onChange={(event) => onVolumeChange(Number(event.currentTarget.value) / 100)}
        />
        <span className="mesa1-audio-control__pct" aria-hidden="true">{percent}%</span>
      </label>
    </div>
  );
}

export interface OfficeNavigationHudProps {
  readonly activePoint: InteractionPointId | null;
  readonly states: Readonly<Record<InteractionPointId, { readonly completed: boolean; readonly unavailableReason: string | null }>>;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
  readonly transition?: boolean;
  readonly queuedOpenPoint?: InteractionPointId | null;
  readonly neutralStatus?: boolean;
}

const shortLabels: Readonly<Record<InteractionPointId, string>> = Object.freeze({
  INBOX: 'Recepción',
  DESK: 'Mesa',
  AREA_DIRECTORY: 'Turnado',
  ARCHIVE: 'Archivo',
  LEGAL_LIBRARY: 'Biblioteca',
  OUTPUT: 'Salida',
});

const iconPaths: Readonly<Record<InteractionPointId, string>> = Object.freeze({
  INBOX: 'M4 5h16v14H4z M4 8l8 5 8-5',
  DESK: 'M3 9h18v10H3z M7 9V5h10v4 M8 13h8',
  AREA_DIRECTORY: 'M4 5h7v6H4z M13 5h7v6h-7z M8 13v3h8v-3 M12 16v3',
  ARCHIVE: 'M4 4h16v5H4z M6 9v11h12V9 M9 13h6 M9 16h6',
  LEGAL_LIBRARY: 'M4 5h7v14H4z M13 5h7v14h-7z M6 8h3 M15 8h3 M6 11h3 M15 11h3',
  OUTPUT: 'M4 5h16v14H4z M8 12h8 M13 9l3 3-3 3',
});

function OfficeHudScroll({ activePoint, children }: { readonly activePoint: InteractionPointId | null; readonly children: ReactElement<{ id?: string; ref?: Ref<HTMLElement> }> }): React.JSX.Element {
  const stationsRef = useRef<HTMLElement>(null);
  const stationsId = useId();
  const [overflow, setOverflow] = useState({ before: false, after: false });
  const revealStation = (button: HTMLElement): void => {
    const row = stationsRef.current;
    if (!row) return;
    const bounds = button.getBoundingClientRect();
    const viewport = row.getBoundingClientRect();
    const offset = bounds.left < viewport.left + 8 ? bounds.left - viewport.left - 8
      : bounds.right > viewport.right - 8 ? bounds.right - viewport.right + 8 : 0;
    if (offset) row.scrollTo({ left: row.scrollLeft + offset, behavior: 'instant' });
  };

  useEffect(() => {
    const row = stationsRef.current;
    if (!row) return;
    const updateOverflow = (): void => {
      // Measure the space without arrows so their footprint cannot sustain overflow after a resize.
      const controlsWidth = Array.from(row.parentElement?.querySelectorAll('.mesa1-office-hud__scroll') ?? [])
        .reduce((width, control) => width + control.getBoundingClientRect().width, 0);
      const scrollable = row.scrollWidth > row.clientWidth + controlsWidth + 1;
      const before = scrollable && row.scrollLeft > 1;
      const after = scrollable && row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
      setOverflow((previous) => previous.before === before && previous.after === after ? previous : { before, after });
    };
    const revealSelected = (): void => {
      const selected = row.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (selected) revealStation(selected);
      updateOverflow();
    };
    const observer = new ResizeObserver(revealSelected);
    observer.observe(row);
    for (const button of row.children) observer.observe(button);
    row.addEventListener('scroll', updateOverflow, { passive: true });
    revealSelected();
    return () => { observer.disconnect(); row.removeEventListener('scroll', updateOverflow); };
  }, [activePoint]);

  const scrollStations = (direction: number): void => {
    const row = stationsRef.current;
    if (row) row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: 'instant' });
  };
  const hasOverflow = overflow.before || overflow.after;
  return (
    <div className="mesa1-office-hud__rail" data-overflow={hasOverflow} onFocusCapture={(event) => {
      if (event.target instanceof HTMLElement && event.target.matches('[data-point-id]')) revealStation(event.target);
    }}>
      <button type="button" className="mesa1-office-hud__scroll" aria-label="Ver estaciones anteriores" aria-controls={stationsId} hidden={!hasOverflow} disabled={!overflow.before} onClick={() => scrollStations(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
      </button>
      {cloneElement(children, { id: stationsId, ref: stationsRef })}
      <button type="button" className="mesa1-office-hud__scroll" aria-label="Ver más estaciones" aria-controls={stationsId} hidden={!hasOverflow} disabled={!overflow.after} onClick={() => scrollStations(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
      </button>
    </div>
  );
}

export function OfficeNavigationHud({ activePoint, states, onSelectPoint, onOpenPoint, transition = false, queuedOpenPoint = null, neutralStatus = false }: OfficeNavigationHudProps): React.JSX.Element {
  const active = activePoint ? INTERACTION_POINTS[activePoint] : null;
  const activeState = activePoint ? states[activePoint] : null;
  const activeAvailable = activeState !== null && activeState.unavailableReason === null;
  const isComingSoon = Boolean(activeState?.unavailableReason?.startsWith('Próximamente'));
  const isQueued = Boolean(activePoint && queuedOpenPoint === activePoint && activeAvailable);
  const activeStatus = neutralStatus
    ? (activeState?.completed ? 'Registrada ✓' : 'Pendiente')
    : activeState?.completed ? 'Registrada' : activeAvailable ? 'Disponible' : isComingSoon ? 'Próximamente' : 'No disponible';

  return (
    <div className="mesa1-office-hud" data-testid="office-navigation-hud" data-neutral={neutralStatus ? 'true' : undefined}>
      {active && activeState && activePoint && (
        <details key={activePoint} open className="mesa1-office-hud__context" aria-label={'Estación seleccionada: ' + active.label}>
          <summary className="mesa1-office-hud__context-summary">
            <span className="mesa1-office-hud__context-label">Estación seleccionada</span>
            <span className="mesa1-office-hud__context-heading" aria-live="polite">
              <span className="mesa1-office-hud__context-title">{active.label}</span>
              <span className={'mesa1-office-hud__status' + (activeAvailable ? ' is-available' : ' is-blocked') + (isComingSoon ? ' is-coming-soon' : '') + (activeState.completed ? ' is-complete' : '')}>{activeStatus}</span>
            </span>
            <svg className="mesa1-office-hud__disclosure" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <div className="mesa1-office-hud__context-body">
            <p>{activeState.unavailableReason ?? active.purpose}</p>
            <button
              type="button"
              className="mesa1-office-hud__open"
              data-queued={isQueued ? 'true' : undefined}
              disabled={!activeAvailable}
              onClick={() => { if (activeAvailable) onOpenPoint(activePoint); }}
            >
              {isQueued ? 'Abrir actividad · al llegar…' : 'Abrir actividad'}
            </button>
          </div>
        </details>
      )}
      <OfficeHudScroll activePoint={activePoint}>
        <nav className="mesa1-office-hud__stations" aria-label="Estaciones de la oficina">
          {INTERACTION_POINT_IDS.map((pointId) => {
            const pointState = states[pointId];
            const blocked = pointState.unavailableReason !== null;
            return (
              <button
                key={pointId}
                type="button"
                className="mesa1-office-hud__station"
                data-point-id={pointId}
                aria-label={INTERACTION_POINTS[pointId].label}
                aria-pressed={activePoint === pointId}
                aria-disabled={transition}
                data-availability={pointState.completed ? 'registered' : blocked ? 'blocked' : neutralStatus ? 'pending' : 'available'}
                aria-description={pointState.unavailableReason ?? (pointState.completed ? 'Actuación registrada' : neutralStatus ? 'Pendiente' : 'Actividad disponible')}
                title={INTERACTION_POINTS[pointId].label}
                onClick={() => { if (!transition) onSelectPoint(pointId); }}
              >
                <svg className="mesa1-office-hud__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d={iconPaths[pointId]} />
                </svg>
                <span>{shortLabels[pointId]}</span>
                <span className="mesa1-office-hud__station-state">
                  {blocked ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3" /></svg> : pointState.completed ? '✓' : null}
                </span>
              </button>
            );
          })}
        </nav>
      </OfficeHudScroll>
    </div>
  );
}
