import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import '../styles/mesa1.css';

export interface OfficeNavigationHudProps {
  readonly activePoint: InteractionPointId | null;
  readonly states: Readonly<Record<InteractionPointId, { readonly completed: boolean; readonly unavailableReason: string | null }>>;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
  readonly transition?: boolean;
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

export function OfficeNavigationHud({ activePoint, states, onSelectPoint, onOpenPoint, transition = false }: OfficeNavigationHudProps): React.JSX.Element {
  const active = activePoint ? INTERACTION_POINTS[activePoint] : null;
  const activeState = activePoint ? states[activePoint] : null;
  const activeAvailable = activeState !== null && activeState.unavailableReason === null;
  const activeStatus = activeState?.completed ? 'Registrada' : activeAvailable ? 'Disponible' : 'No disponible';

  return (
    <div className="mesa1-office-hud" data-testid="office-navigation-hud">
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
              data-availability={pointState.completed ? 'registered' : blocked ? 'blocked' : 'available'}
              title={INTERACTION_POINTS[pointId].label}
              onClick={() => { if (!transition) onSelectPoint(pointId); }}
            >
              <svg className="mesa1-office-hud__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d={iconPaths[pointId]} />
              </svg>
              <span>{shortLabels[pointId]}</span>
              <span className="mesa1-office-hud__station-state" aria-hidden="true" />
            </button>
          );
        })}
      </nav>
      {active && activeState && activePoint && (
        <section className="mesa1-office-hud__context" aria-label={'Estación seleccionada: ' + active.label} aria-live="polite">
          <div className="mesa1-office-hud__context-copy">
            <div className="mesa1-office-hud__context-heading">
              <h2>{active.label}</h2>
              <span className={'mesa1-office-hud__status' + (activeAvailable ? ' is-available' : ' is-blocked') + (activeState.completed ? ' is-complete' : '')}>{activeStatus}</span>
            </div>
            <p>{activeState.unavailableReason ?? active.purpose}</p>
          </div>
          <button
            type="button"
            className="mesa1-office-hud__open"
            disabled={!activeAvailable || transition}
            onClick={() => { if (activeAvailable) onOpenPoint(activePoint); }}
          >
            Abrir actividad
          </button>
        </section>
      )}
    </div>
  );
}
