import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3 } from 'three';
import type { RoomStationPlacement } from './roomNavigation';

export interface RoomStationTagCoord<Id extends string> {
  readonly pointId: Id;
  readonly xPct: number;
  readonly yPct: number;
  readonly visible: boolean;
}

export interface RoomStationTagDescriptor<Id extends string> {
  readonly id: Id;
  readonly label: string;
  readonly shortLabel: string;
  readonly iconPath: string;
}

export function RoomLabelProjector<Id extends string>({
  enabled,
  stationIds,
  points,
  onPublish,
}: {
  readonly enabled: boolean;
  readonly stationIds: readonly Id[];
  readonly points: Readonly<Record<Id, RoomStationPlacement>>;
  readonly onPublish: (tags: readonly RoomStationTagCoord<Id>[]) => void;
}): null {
  const lastSignature = useRef('');
  const scratchVec = useMemo(() => new Vector3(), []);

  useFrame((state) => {
    if (!enabled) return;
    const projected: RoomStationTagCoord<Id>[] = stationIds.map((pointId) => {
      const placement = points[pointId];
      const [x, y, z] = placement.objectPosition;
      const heightOffset = placement.tagHeightOffset ?? 1.65;
      scratchVec.set(x, y + heightOffset, z);
      scratchVec.project(state.camera);
      const valid = Number.isFinite(scratchVec.x) && Number.isFinite(scratchVec.y) && scratchVec.z >= -1 && scratchVec.z <= 1;
      const rawX = (scratchVec.x * 0.5 + 0.5) * 100;
      const rawY = (-scratchVec.y * 0.5 + 0.5) * 100;
      return {
        pointId,
        xPct: Math.max(7, Math.min(93, Math.round(rawX * 10) / 10)),
        yPct: Math.max(14, Math.min(82, Math.round(rawY * 10) / 10)),
        visible: valid,
      };
    });
    const signature = projected
      .map((t) => `${t.pointId}:${Math.round(t.xPct * 2)}:${Math.round(t.yPct * 2)}:${t.visible ? 1 : 0}`)
      .join('|');
    if (signature !== lastSignature.current) {
      lastSignature.current = signature;
      onPublish(projected);
    }
  });

  return null;
}

export function RoomStationTags<Id extends string>({
  tags,
  stationMetaById,
  activePoint,
  stationStates,
  neutralStatus = false,
  onSelectPoint,
}: {
  readonly tags: readonly RoomStationTagCoord<Id>[];
  readonly stationMetaById: Readonly<Record<Id, RoomStationTagDescriptor<Id>>>;
  readonly activePoint: Id | null;
  readonly stationStates: Readonly<Record<Id, { readonly completed: boolean; readonly unavailableReason: string | null }>>;
  readonly neutralStatus?: boolean;
  readonly onSelectPoint: (pointId: Id) => void;
}): React.JSX.Element {
  return (
    <div className="mesa1-station-tags" data-neutral={neutralStatus ? 'true' : undefined} aria-hidden="true">
      {tags.map((tag) => {
        if (!tag.visible) return null;
        const meta = stationMetaById[tag.pointId];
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
            title={pointState?.unavailableReason ?? (neutralStatus ? `${meta.label} · ${statusWord}` : meta.label)}
            onClick={() => onSelectPoint(tag.pointId)}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={meta.iconPath} />
            </svg>
            <span aria-hidden="true">{meta.shortLabel}</span>
            {isCompleted && <span className="mesa1-station-tag__mark" aria-hidden="true">✓</span>}
          </button>
        );
      })}
    </div>
  );
}
