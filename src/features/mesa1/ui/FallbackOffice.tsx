import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import '../styles/mesa1.css';

export interface FallbackOfficeProps {
  readonly activePoint: InteractionPointId | null;
  readonly availablePoints?: readonly InteractionPointId[];
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
}

const zones: Readonly<Record<InteractionPointId, string>> = Object.freeze({
  INBOX: 'mesa1-map__zone--inbox',
  DESK: 'mesa1-map__zone--desk',
  AREA_DIRECTORY: 'mesa1-map__zone--directory',
  ARCHIVE: 'mesa1-map__zone--archive',
  LEGAL_LIBRARY: 'mesa1-map__zone--library',
  OUTPUT: 'mesa1-map__zone--output',
});

export function FallbackOffice({ activePoint, availablePoints, onSelectPoint }: FallbackOfficeProps): React.JSX.Element {
  const active = activePoint ? INTERACTION_POINTS[activePoint] : null;
  return (
    <section className="mesa1-map" aria-label="Plano de la oficina">
      <div className="mesa1-map__room" aria-hidden="true">
        <div className="mesa1-map__window" />
        <div className="mesa1-map__table" />
        {INTERACTION_POINT_IDS.map((pointId) => (
          <div key={pointId} className={`mesa1-map__zone ${zones[pointId]}${pointId === activePoint ? ' is-active' : ''}`}>
            <span>{INTERACTION_POINTS[pointId].label}</span>
          </div>
        ))}
      </div>
      <nav className="mesa1-office__points" aria-label="Puntos de interacción de la oficina">
        {INTERACTION_POINT_IDS.map((pointId) => {
          const point = INTERACTION_POINTS[pointId];
          const available = availablePoints === undefined || availablePoints.includes(pointId);
          return (
            <button
              key={pointId}
              type="button"
              className="mesa1-office__point"
              data-point-id={pointId}
              aria-label={point.label}
              aria-pressed={activePoint === pointId}
              aria-disabled={!available}
              disabled={!available}
              onClick={() => { if (available) onSelectPoint(pointId); }}
            >
              <span className="mesa1-office__point-dot" aria-hidden="true" />
              <span>{point.label}</span>
            </button>
          );
        })}
      </nav>
      {active && <p className="mesa1-map__purpose" role="status">{active.purpose}</p>}
    </section>
  );
}
