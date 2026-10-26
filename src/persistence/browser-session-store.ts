import { createSessionId, type SessionId } from '../domain/identifiers';
import type { SessionStore, SessionListItem } from './session-store';
import { validateSessionEnvelope, type SessionEnvelope } from './session-schema';
import { validateEvaluationRecord, type EvaluationRecord } from './evaluation-record';

const DEFAULT_PREFIX = 'defensor-garante:session:';

export function createBrowserSessionStore(
  storage: Storage = globalThis.localStorage,
  prefix = DEFAULT_PREFIX,
): SessionStore {
  if (!storage) {
    throw new Error('Browser localStorage is not available');
  }
  if (prefix.length === 0) {
    throw new TypeError('Session storage prefix must not be empty');
  }

  const keyFor = (sessionId: SessionId): string => `${prefix}${sessionId}`;

  const load = async (sessionId: SessionId): Promise<SessionEnvelope | null> => {
    const key = keyFor(sessionId);
    const serialized = storage.getItem(key);
    if (serialized === null) return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(serialized);
    } catch (cause) {
      throw new Error(`Stored session ${sessionId} contains corrupt JSON`, { cause });
    }

    const envelope = validateSessionEnvelope(parsed);
    if (envelope.session.sessionId !== sessionId) {
      throw new Error(`Stored session ID does not match storage key ${sessionId}`);
    }
    return envelope;
  };

  return Object.freeze({
    async save(record: SessionEnvelope): Promise<void> {
      const validated = validateSessionEnvelope(record);
      if (validated.session.mode === 'EVALUATION') {
        throw new Error('EVALUATION sessions must be saved as an atomic Evaluation record');
      }
      storage.setItem(keyFor(validated.session.sessionId), JSON.stringify(validated));
    },

    async saveEvaluation(record: EvaluationRecord): Promise<void> {
      const validated = validateEvaluationRecord(record);
      const key = keyFor(validated.session.sessionId);
      if (storage.getItem(key) !== null) throw new Error('Evaluation record is immutable and already exists');
      storage.setItem(key, JSON.stringify(validated));
    },

    async loadEvaluation(sessionId: SessionId): Promise<EvaluationRecord | null> {
      const serialized = storage.getItem(keyFor(sessionId));
      if (serialized === null) return null;
      let parsed: unknown;
      try { parsed = JSON.parse(serialized); }
      catch (cause) { throw new Error(`Stored evaluation ${sessionId} contains corrupt JSON`, { cause }); }
      const record = validateEvaluationRecord(parsed);
      if (record.session.sessionId !== sessionId) throw new Error(`Stored evaluation ID does not match ${sessionId}`);
      return record;
    },

    load,

    async list(): Promise<readonly SessionListItem[]> {
      const sessions: SessionListItem[] = [];
      for (let index = 0; index < storage.length; index += 1) {
        const key = storage.key(index);
        if (!key?.startsWith(prefix)) continue;
        const sessionId = createSessionId(key.slice(prefix.length));
        const serialized = storage.getItem(key);
        if (serialized === null) continue;
        let parsed: unknown;
        try { parsed = JSON.parse(serialized); } catch (cause) { throw new Error(`Stored session ${sessionId} contains corrupt JSON`, { cause }); }
        if (typeof parsed === 'object' && parsed !== null && 'recordFingerprint' in parsed) {
          const record = validateEvaluationRecord(parsed);
          sessions.push({ sessionId, mode: record.session.mode });
        } else {
          const envelope = validateSessionEnvelope(parsed);
          sessions.push({ sessionId, mode: envelope.session.mode });
        }
      }
      return sessions.sort((left, right) => left.sessionId.localeCompare(right.sessionId));
    },

    async delete(sessionId: SessionId): Promise<void> {
      const serialized = storage.getItem(keyFor(sessionId));
      if (serialized !== null) {
        let parsed: unknown;
        try { parsed = JSON.parse(serialized); } catch (cause) { throw new Error(`Stored session ${sessionId} contains corrupt JSON`, { cause }); }
        if (typeof parsed === 'object' && parsed !== null && 'recordFingerprint' in parsed) {
          throw new Error('Evaluation records cannot be deleted');
        }
        const record = validateSessionEnvelope(parsed);
        if (record.session.mode === 'EVALUATION') {
        throw new Error('Evaluation sessions cannot be deleted');
        }
      }
      storage.removeItem(keyFor(sessionId));
    },
  });
}
