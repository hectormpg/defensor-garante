import { useEffect, useState } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import { INTERACTION_POINTS } from '../content/interactionPoints';
import type { OfficeNavigationHudProps } from './OfficeNavigationHud';
import '../styles/mesa1.css';

export interface StationTagCoord {
  readonly pointId: InteractionPointId;
  readonly xPct: number;
  readonly yPct: number;
  readonly visible: boolean;
}

type StationTagsListener = (tags: readonly StationTagCoord[]) => void;

const tagListeners = new Set<StationTagsListener>();
let latestTags: readonly StationTagCoord[] = [];

export function publishOfficeStationTags(tags: readonly StationTagCoord[]): void {
  latestTags = tags;
  for (const listener of tagListeners) {
    listener(tags);
  }
}

const TAG_LABELS: Readonly<Record<InteractionPointId, string>> = {
  INBOX: 'Recepción',
  DESK: 'Mesa',
  AREA_DIRECTORY: 'Turnado',
  ARCHIVE: 'Archivo',
  LEGAL_LIBRARY: 'Biblioteca',
  OUTPUT: 'Salida',
};

const TAG_ICONS: Readonly<Record<InteractionPointId, string>> = {
  INBOX: 'M4 5h16v14H4z M4 8l8 5 8-5',
  DESK: 'M3 9h18v10H3z M7 9V5h10v4',
  AREA_DIRECTORY: 'M4 5h7v6H4z M13 5h7v6h-7z M8 13v3h8v-3',
  ARCHIVE: 'M4 4h16v5H4z M6 9v11h12V9 M9 13h6',
  LEGAL_LIBRARY: 'M4 5h7v14H4z M13 5h7v14h-7z',
  OUTPUT: 'M4 5h16v14H4z M8 12h8 M13 9l3 3-3 3',
};

export function OfficeStationTags({
  activePoint,
  stationStates,
  neutralStatus = false,
  onSelectPoint,
}: {
  readonly activePoint: InteractionPointId | null;
  readonly stationStates: OfficeNavigationHudProps['states'];
  readonly neutralStatus?: boolean;
  readonly onSelectPoint: (pointId: InteractionPointId) => void;
}): React.JSX.Element {
  const [tags, setTags] = useState<readonly StationTagCoord[]>(() => latestTags);

  useEffect(() => {
    setTags(latestTags);
    const listener: StationTagsListener = (nextTags) => setTags(nextTags);
    tagListeners.add(listener);
    return () => {
      tagListeners.delete(listener);
    };
  }, []);

  return (
    <div className="mesa1-station-tags" data-neutral={neutralStatus ? 'true' : undefined} aria-hidden="true">
      {tags.map((tag) => {
        if (!tag.visible) return null;
        const pointState = stationStates[tag.pointId];
        const isActive = activePoint === tag.pointId;
        const isCompleted = Boolean(pointState?.completed);
        const isBlocked = pointState?.unavailableReason !== null;
        const statusWord = isCompleted ? 'Registrada ✓' : 'Pendiente';
        return (
          <button
            key={tag.pointId}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={
              'mesa1-station-tag' +
              (isActive ? ' is-active' : '') +
              (isCompleted ? ' is-complete' : '') +
              (isBlocked ? ' is-blocked' : '') +
              (neutralStatus ? ' is-neutral' : '')
            }
            data-station-tag={tag.pointId}
            style={{ left: `${tag.xPct}%`, top: `${tag.yPct}%` }}
            title={pointState?.unavailableReason ?? (neutralStatus ? `${INTERACTION_POINTS[tag.pointId].label} · ${statusWord}` : INTERACTION_POINTS[tag.pointId].label)}
            onClick={() => onSelectPoint(tag.pointId)}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={TAG_ICONS[tag.pointId]} />
            </svg>
            <span aria-hidden="true">{TAG_LABELS[tag.pointId]}</span>
            {isCompleted && <span className="mesa1-station-tag__mark" aria-hidden="true">✓</span>}
          </button>
        );
      })}
    </div>
  );
}
