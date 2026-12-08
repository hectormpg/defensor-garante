import { getUGCaseByFolio } from '../domain/ugCaseBank';
import type {
  UGCaseFolio,
  UGCaseMesa1Deliverable,
  UGCaseMesa2Deliverable,
  UGCaseMesa3Deliverable,
  UGCaseProgressStatus,
} from '../domain/ugCaseBankTypes';

export interface UGCaseProgressRecord {
  readonly folio: UGCaseFolio;
  readonly status: UGCaseProgressStatus;
  readonly mesa1Completed?: boolean;
  readonly mesa2Completed: boolean;
  readonly mesa3Completed: boolean;
  readonly mesa1Deliverable?: UGCaseMesa1Deliverable | null;
  readonly mesa2Deliverable?: UGCaseMesa2Deliverable | null;
  readonly mesa3Deliverable?: UGCaseMesa3Deliverable | null;
  readonly lastSummary: string | null;
  readonly updatedAt: string | null;
}

export type CaseBankProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface CaseBankProgressStore {
  loadAll(): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>>;
  getCaseProgress(folio: UGCaseFolio): UGCaseProgressRecord;
  markStarted(folio: UGCaseFolio): UGCaseProgressRecord;
  markMesa1Completed(
    folio: UGCaseFolio,
    deliverable: UGCaseMesa1Deliverable,
    summary?: string,
  ): UGCaseProgressRecord;
  markMesa2Completed(
    folio: UGCaseFolio,
    summary: string,
    deliverable?: UGCaseMesa2Deliverable,
  ): UGCaseProgressRecord;
  markMesa3Completed(
    folio: UGCaseFolio,
    summary: string,
    deliverable?: UGCaseMesa3Deliverable,
  ): UGCaseProgressRecord;
  resetCase(folio: UGCaseFolio): void;
}

export const CASEBANK_PROGRESS_STORAGE_KEY = 'defensor-garante:casebank:progress:v1';

const ALL_FOLIOS: readonly UGCaseFolio[] = ['UG-2026-0142', 'UG-2026-0215', 'UG-2026-0308', 'UG-2026-0419'];

function createDefaultRecord(folio: UGCaseFolio): UGCaseProgressRecord {
  return Object.freeze({
    folio,
    status: 'NOT_STARTED',
    mesa1Completed: false,
    mesa2Completed: false,
    mesa3Completed: false,
    mesa1Deliverable: null,
    mesa2Deliverable: null,
    mesa3Deliverable: null,
    lastSummary: null,
    updatedAt: null,
  });
}

function createInitialMap(): Record<UGCaseFolio, UGCaseProgressRecord> {
  return {
    'UG-2026-0142': createDefaultRecord('UG-2026-0142'),
    'UG-2026-0215': createDefaultRecord('UG-2026-0215'),
    'UG-2026-0308': createDefaultRecord('UG-2026-0308'),
    'UG-2026-0419': createDefaultRecord('UG-2026-0419'),
  };
}

function isRecordShape(value: unknown, folio: UGCaseFolio): value is UGCaseProgressRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const r = value as Record<string, unknown>;
  return (
    r.folio === folio &&
    (r.status === 'NOT_STARTED' || r.status === 'IN_PROGRESS' || r.status === 'COMPLETED') &&
    typeof r.mesa2Completed === 'boolean' &&
    typeof r.mesa3Completed === 'boolean'
  );
}

export function createCaseBankProgressStore(
  storage: CaseBankProgressStorage,
  key = CASEBANK_PROGRESS_STORAGE_KEY,
): CaseBankProgressStore {
  const readMap = (): Record<UGCaseFolio, UGCaseProgressRecord> => {
    const base = createInitialMap();
    const raw = storage.getItem(key);
    if (!raw) return base;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      for (const folio of ALL_FOLIOS) {
        if (isRecordShape(parsed[folio], folio)) {
          base[folio] = parsed[folio];
        }
      }
      return base;
    } catch {
      return base;
    }
  };

  const writeMap = (map: Record<UGCaseFolio, UGCaseProgressRecord>): void => {
    storage.setItem(key, JSON.stringify(map));
  };

  return Object.freeze({
    loadAll(): Readonly<Record<UGCaseFolio, UGCaseProgressRecord>> {
      return Object.freeze(readMap());
    },
    getCaseProgress(folio: UGCaseFolio): UGCaseProgressRecord {
      return readMap()[folio];
    },
    markStarted(folio: UGCaseFolio): UGCaseProgressRecord {
      const map = readMap();
      const existing = map[folio];
      if (existing.status === 'COMPLETED' || existing.status === 'IN_PROGRESS') {
        return existing;
      }
      const next: UGCaseProgressRecord = Object.freeze({
        ...existing,
        status: 'IN_PROGRESS',
        updatedAt: new Date().toISOString(),
      });
      map[folio] = next;
      writeMap(map);
      return next;
    },
    markMesa1Completed(
      folio: UGCaseFolio,
      deliverable: UGCaseMesa1Deliverable,
      summary?: string,
    ): UGCaseProgressRecord {
      const map = readMap();
      const existing = map[folio];
      const next: UGCaseProgressRecord = Object.freeze({
        ...existing,
        folio,
        status: existing.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
        mesa1Completed: true,
        mesa1Deliverable: Object.freeze({
          ...deliverable,
          unidadesTurnadas: Object.freeze([...deliverable.unidadesTurnadas]),
        }),
        lastSummary: summary ?? existing.lastSummary ?? deliverable.dictamen,
        updatedAt: new Date().toISOString(),
      });
      map[folio] = next;
      writeMap(map);
      return next;
    },
    markMesa2Completed(
      folio: UGCaseFolio,
      summary: string,
      deliverable?: UGCaseMesa2Deliverable,
    ): UGCaseProgressRecord {
      const map = readMap();
      const entry = getUGCaseByFolio(folio);
      const completesCase = !entry.mesa2?.continuesToMesa3;
      const existing = map[folio];
      const next: UGCaseProgressRecord = Object.freeze({
        ...existing,
        folio,
        status: completesCase || existing.mesa3Completed ? 'COMPLETED' : 'IN_PROGRESS',
        mesa1Completed: existing.mesa1Completed ?? false,
        mesa2Completed: true,
        mesa3Completed: existing.mesa3Completed,
        mesa2Deliverable: deliverable ? Object.freeze({ ...deliverable }) : existing.mesa2Deliverable ?? null,
        lastSummary: summary,
        updatedAt: new Date().toISOString(),
      });
      map[folio] = next;
      writeMap(map);
      return next;
    },
    markMesa3Completed(
      folio: UGCaseFolio,
      summary: string,
      deliverable?: UGCaseMesa3Deliverable,
    ): UGCaseProgressRecord {
      const map = readMap();
      const existing = map[folio];
      const next: UGCaseProgressRecord = Object.freeze({
        ...existing,
        folio,
        status: 'COMPLETED',
        mesa1Completed: existing.mesa1Completed ?? false,
        mesa2Completed: existing.mesa2Completed,
        mesa3Completed: true,
        mesa3Deliverable: deliverable ? Object.freeze({ ...deliverable }) : existing.mesa3Deliverable ?? null,
        lastSummary: summary,
        updatedAt: new Date().toISOString(),
      });
      map[folio] = next;
      writeMap(map);
      return next;
    },
    resetCase(folio: UGCaseFolio): void {
      const map = readMap();
      map[folio] = createDefaultRecord(folio);
      writeMap(map);
    },
  });
}

export function createBrowserCaseBankProgressStore(
  storage: Storage | undefined = typeof globalThis.localStorage === 'undefined' ? undefined : globalThis.localStorage,
  key = CASEBANK_PROGRESS_STORAGE_KEY,
): CaseBankProgressStore {
  if (!storage) {
    throw new Error('Browser localStorage is not available');
  }
  return createCaseBankProgressStore(storage, key);
}
