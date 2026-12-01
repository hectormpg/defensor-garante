import type { AdmissibilityEvaluationResult, AdmissibilityInput } from '../domain/admissibilityEngine';
import type { PublicInterestTestInput, PublicInterestTestResult } from '../domain/publicInterestTestValidator';
import type {
  ComplianceEvaluationInput,
  ComplianceEvaluationResult,
  Mesa3ResolutionEvaluation,
} from '../domain/resolutionAndComplianceEngine';

export interface Mesa3ExpedienteRecord {
  readonly recordVersion: 1;
  readonly resourceFolio: string;
  readonly admissibilityInput: AdmissibilityInput;
  readonly admissibilityResult: AdmissibilityEvaluationResult;
  readonly publicInterestInput: PublicInterestTestInput | null;
  readonly publicInterestResult: PublicInterestTestResult | null;
  readonly resolutionMotivation: string;
  readonly resolutionResult: Mesa3ResolutionEvaluation;
  readonly complianceInput: ComplianceEvaluationInput | null;
  readonly complianceResult: ComplianceEvaluationResult | null;
  readonly updatedAt: string;
}

export type Mesa3Storage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Mesa3ExpedienteStore {
  saveRecord(record: Mesa3ExpedienteRecord): void;
  loadRecord(): Mesa3ExpedienteRecord | null;
  clearRecord(): void;
}

export const MESA3_EXPEDIENTE_STORAGE_KEY = 'defensor-garante:mesa3:expediente:v1';

function isValidRecord(value: unknown): value is Mesa3ExpedienteRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const r = value as Record<string, unknown>;
  return (
    r.recordVersion === 1 &&
    typeof r.resourceFolio === 'string' &&
    typeof r.admissibilityResult === 'object' &&
    r.admissibilityResult !== null &&
    typeof r.resolutionResult === 'object' &&
    r.resolutionResult !== null
  );
}

export function createMesa3ExpedienteStore(
  storage: Mesa3Storage,
  key = MESA3_EXPEDIENTE_STORAGE_KEY,
): Mesa3ExpedienteStore {
  if (!key.trim()) {
    throw new TypeError('Mesa 3 expediente storage key must not be empty');
  }

  return Object.freeze({
    saveRecord(record: Mesa3ExpedienteRecord): void {
      if (!record.resolutionResult.valid) {
        throw new Error('Only validated Mesa 3 resolutions can be persisted');
      }
      storage.setItem(key, JSON.stringify(record));
    },
    loadRecord(): Mesa3ExpedienteRecord | null {
      const raw = storage.getItem(key);
      if (!raw) return null;
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return null;
      }
      return isValidRecord(parsed) ? parsed : null;
    },
    clearRecord(): void {
      storage.removeItem(key);
    },
  });
}

export function createBrowserMesa3ExpedienteStore(
  storage: Storage | undefined = typeof globalThis.localStorage === 'undefined' ? undefined : globalThis.localStorage,
  key = MESA3_EXPEDIENTE_STORAGE_KEY,
): Mesa3ExpedienteStore {
  if (!storage) {
    throw new Error('Browser localStorage is not available');
  }
  return createMesa3ExpedienteStore(storage, key);
}
