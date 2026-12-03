import type { UGCaseFolio } from '../../casebank/domain/ugCaseBankTypes';
import {
  isValidSixDigitNue,
  isValidUgtoEmail,
  type EnlaceTrainingProfile,
  type TrainingCaseMeritRecord,
} from '../domain/trainingProfile';

export type TrainingStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const TRAINING_PROFILE_STORAGE_KEY = 'defensor-garante:training:profile:v1';
export const TRAINING_MERITS_STORAGE_KEY = 'defensor-garante:training:merits:v1';

export interface TrainingStore {
  loadProfile(): EnlaceTrainingProfile | null;
  saveProfile(profile: EnlaceTrainingProfile): void;
  clearProfile(): void;
  loadMerits(): Readonly<Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>>>;
  recordCaseMerit(merit: TrainingCaseMeritRecord): void;
  clearCaseMerit(folio: UGCaseFolio): void;
}

const VALID_FOLIOS: ReadonlySet<string> = new Set([
  'UG-2026-0142',
  'UG-2026-0215',
  'UG-2026-0308',
  'UG-2026-0419',
]);

function isProfileShape(value: unknown): value is EnlaceTrainingProfile {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.fullName === 'string' &&
    r.fullName.trim().length >= 5 &&
    typeof r.email === 'string' &&
    isValidUgtoEmail(r.email) &&
    typeof r.nue === 'string' &&
    isValidSixDigitNue(r.nue) &&
    typeof r.areaOrDivision === 'string' &&
    r.areaOrDivision.trim().length >= 3 &&
    typeof r.registeredAt === 'string'
  );
}

function isMeritShape(value: unknown, folio: string): value is TrainingCaseMeritRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const r = value as Record<string, unknown>;
  return (
    r.folio === folio &&
    typeof r.scorePercent === 'number' &&
    typeof r.meritLabel === 'string' &&
    typeof r.resolutionSummary === 'string' &&
    typeof r.impactHeadline === 'string' &&
    typeof r.impactText === 'string' &&
    typeof r.completedAt === 'string'
  );
}

export function createTrainingStore(
  storage: TrainingStorage,
  profileKey = TRAINING_PROFILE_STORAGE_KEY,
  meritsKey = TRAINING_MERITS_STORAGE_KEY,
): TrainingStore {
  const readMeritsMap = (): Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>> => {
    const raw = storage.getItem(meritsKey);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const result: Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>> = {};
      for (const folio of VALID_FOLIOS) {
        if (isMeritShape(parsed[folio], folio)) {
          result[folio as UGCaseFolio] = parsed[folio];
        }
      }
      return result;
    } catch {
      return {};
    }
  };

  return Object.freeze({
    loadProfile(): EnlaceTrainingProfile | null {
      const raw = storage.getItem(profileKey);
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw) as unknown;
        return isProfileShape(parsed) ? Object.freeze(parsed) : null;
      } catch {
        return null;
      }
    },
    saveProfile(profile: EnlaceTrainingProfile): void {
      storage.setItem(profileKey, JSON.stringify(profile));
    },
    clearProfile(): void {
      storage.removeItem(profileKey);
    },
    loadMerits(): Readonly<Partial<Record<UGCaseFolio, TrainingCaseMeritRecord>>> {
      return Object.freeze(readMeritsMap());
    },
    recordCaseMerit(merit: TrainingCaseMeritRecord): void {
      const current = readMeritsMap();
      current[merit.folio] = Object.freeze(merit);
      storage.setItem(meritsKey, JSON.stringify(current));
    },
    clearCaseMerit(folio: UGCaseFolio): void {
      const current = readMeritsMap();
      delete current[folio];
      storage.setItem(meritsKey, JSON.stringify(current));
    },
  });
}

export function createBrowserTrainingStore(
  storage: Storage | undefined = typeof globalThis.localStorage === 'undefined' ? undefined : globalThis.localStorage,
): TrainingStore {
  if (!storage) {
    throw new Error('Browser localStorage is not available');
  }
  return createTrainingStore(storage);
}
