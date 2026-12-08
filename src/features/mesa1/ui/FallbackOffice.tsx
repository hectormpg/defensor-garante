import { INTERACTION_POINTS, INTERACTION_POINT_IDS } from '../content/interactionPoints';
import type { InteractionPointId } from '../domain/interactionGraph';
import { OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';
import '../styles/mesa1.css';

export interface FallbackOfficeProps {
  readonly activePoint: InteractionPointId | null;
  readonly stationStates: OfficeNavigationHudProps['states'];
  readonly transition?: boolean;
  readonly queuedOpenPoint?: InteractionPointId | null;
  readonly hideHud?: boolean;
  readonly neutralStatus?: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
  readonly onOpenPoint: (pointId: InteractionPointId) => void;
}

const zones: Readonly<Record<InteractionPointId, string>> = Object.freeze({
  INBOX: 'mesa1-map__zone--inbox',
  DESK: 'mesa1-map__zone--desk',
  AREA_DIRECTORY: 'mesa1-map__zone--directory',
  ARCHIVE: 'mesa1-map__zone--archive',
  LEGAL_LIBRARY: 'mesa1-map__zone--library',
  OUTPUT: 'mesa1-map__zone--output',
});

export function FallbackOffice({ activePoint, stationStates, transition = false, queuedOpenPoint = null, hideHud = false, neutralStatus = false, onSelectPoint, onOpenPoint }: FallbackOfficeProps): React.JSX.Element {
  return (
    <section className="mesa1-map" aria-label="Plano de la oficina">
      <div className="mesa1-map__room">
        <div className="mesa1-map__window" aria-hidden="true" />
        <div className="mesa1-map__table" aria-hidden="true" />
        {INTERACTION_POINT_IDS.map((pointId) => (
          <div key={pointId} className={'mesa1-map__zone ' + zones[pointId] + (pointId === activePoint ? ' is-active' : '') + (!neutralStatus && stationStates[pointId]?.completed ? ' is-completed' : '')} aria-hidden="true">
            <span>{INTERACTION_POINTS[pointId].label}</span>
          </div>
        ))}
        {!hideHud && (
          <OfficeNavigationHud
            activePoint={activePoint}
            states={stationStates}
            transition={transition}
            queuedOpenPoint={queuedOpenPoint}
            neutralStatus={neutralStatus}
            onSelectPoint={onSelectPoint}
            onOpenPoint={onOpenPoint}
          />
        )}
      </div>
    </section>
  );
}
