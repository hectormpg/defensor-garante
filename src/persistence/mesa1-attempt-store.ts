export interface ActiveMesa1AttemptStore {
  saveActive(serializedCheckpoint: string): void;
  loadActive(): string | null;
  clearActive(): void;
}

export type Mesa1AttemptStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const DEFAULT_KEY = 'defensor-garante:mesa1:active-attempt:v1';

function validateCheckpointEnvelope(serializedCheckpoint: string): void {
  let value: unknown;
  try { value = JSON.parse(serializedCheckpoint); } catch (cause) { throw new TypeError('Mesa 1 checkpoint is not valid JSON', { cause }); }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new TypeError('Mesa 1 checkpoint must be an object');
  const checkpoint = value as Record<string, unknown>;
  if ((checkpoint.schemaVersion !== 1 && checkpoint.schemaVersion !== 2) || typeof checkpoint.attemptId !== 'string' || checkpoint.mode !== 'EVALUATION' || typeof checkpoint.caseId !== 'string' || typeof checkpoint.bundleFingerprint !== 'string' || !Array.isArray(checkpoint.decisions)) {
    throw new TypeError('Mesa 1 checkpoint has an unsupported or incomplete envelope');
  }
}

/** Stores one active checkpoint separately from immutable Evaluation result records. */
export function createMesa1AttemptStore(storage: Mesa1AttemptStorage, key = DEFAULT_KEY): ActiveMesa1AttemptStore {
  if (!key.trim()) throw new TypeError('Mesa 1 active attempt storage key must not be empty');
  return Object.freeze({
    saveActive(serializedCheckpoint: string): void {
      validateCheckpointEnvelope(serializedCheckpoint);
      storage.setItem(key, serializedCheckpoint);
    },
    loadActive(): string | null { return storage.getItem(key); },
    clearActive(): void { storage.removeItem(key); },
  });
}

export function createBrowserMesa1AttemptStore(
  storage: Storage = globalThis.localStorage,
  key = DEFAULT_KEY,
): ActiveMesa1AttemptStore {
  if (!storage) throw new Error('Browser localStorage is not available');
  return createMesa1AttemptStore(storage, key);
}
