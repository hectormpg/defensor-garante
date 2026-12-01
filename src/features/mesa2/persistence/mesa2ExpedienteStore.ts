import type { Mesa2ToMesa3Handoff } from '../domain/longitudinalCase';

export type Mesa2Storage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface Mesa2ExpedienteStore {
  saveHandoff(handoff: Mesa2ToMesa3Handoff): void;
  loadHandoff(): Mesa2ToMesa3Handoff | null;
  clearHandoff(): void;
}

export const MESA2_EXPEDIENTE_STORAGE_KEY = 'defensor-garante:mesa2:expediente:v1';

function isValidEnvelope(value: unknown): value is Mesa2ToMesa3Handoff {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    record.handoffVersion === 1 &&
    typeof record.expedienteFolio === 'string' &&
    typeof record.documentId === 'string' &&
    Array.isArray(record.lockedMarks) &&
    typeof record.redactionResult === 'object' &&
    record.redactionResult !== null &&
    typeof record.comiteResult === 'object' &&
    record.comiteResult !== null &&
    typeof record.persistedErrorsForMesa3 === 'object' &&
    record.persistedErrorsForMesa3 !== null
  );
}

export function createMesa2ExpedienteStore(
  storage: Mesa2Storage,
  key = MESA2_EXPEDIENTE_STORAGE_KEY,
): Mesa2ExpedienteStore {
  if (!key.trim()) {
    throw new TypeError('Mesa 2 expediente storage key must not be empty');
  }

  return Object.freeze({
    saveHandoff(handoff: Mesa2ToMesa3Handoff): void {
      if (!handoff.comiteResult.valid) {
        throw new Error('Only validated Mesa 2 resolutions can be persisted for Mesa 3');
      }
      storage.setItem(key, JSON.stringify(handoff));
    },
    loadHandoff(): Mesa2ToMesa3Handoff | null {
      const raw = storage.getItem(key);
      if (!raw) return null;
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return null;
      }
      if (!isValidEnvelope(parsed)) return null;
      return parsed;
    },
    clearHandoff(): void {
      storage.removeItem(key);
    },
  });
}

export function createBrowserMesa2ExpedienteStore(
  storage: Storage | undefined = typeof globalThis.localStorage === 'undefined' ? undefined : globalThis.localStorage,
  key = MESA2_EXPEDIENTE_STORAGE_KEY,
): Mesa2ExpedienteStore {
  if (!storage) {
    throw new Error('Browser localStorage is not available');
  }
  return createMesa2ExpedienteStore(storage, key);
}
