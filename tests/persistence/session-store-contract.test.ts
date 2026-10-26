import { describe, expect, it } from 'vitest';
import { createSessionId } from '../../src/domain/identifiers';
import { createSession, type Session } from '../../src/domain/session';
import type { SessionStore } from '../../src/persistence/session-store';
import type { EvaluationRecord } from '../../src/persistence/evaluation-record';
import {
  createSessionEnvelope,
  SESSION_SCHEMA_VERSION,
  validateSessionEnvelope,
} from '../../src/persistence/session-schema';

class MemorySessionStore implements SessionStore {
  private readonly records = new Map<string, ReturnType<typeof createSessionEnvelope>>();

  async save(record: ReturnType<typeof createSessionEnvelope>): Promise<void> {
    this.records.set(record.session.sessionId, validateSessionEnvelope(record));
  }

  async load(sessionId: ReturnType<typeof createSessionId>) {
    return this.records.get(sessionId) ?? null;
  }

  async list() {
    return [...this.records.values()].map(({ session }) => ({
      sessionId: session.sessionId,
      mode: session.mode,
    }));
  }

  async delete(sessionId: ReturnType<typeof createSessionId>): Promise<void> {
    const record = this.records.get(sessionId);
    if (record?.session.mode === 'EVALUATION') {
      throw new Error('Evaluation sessions cannot be deleted');
    }
    this.records.delete(sessionId);
  }

  async saveEvaluation(record: EvaluationRecord): Promise<void> {
    if (this.records.has(record.session.sessionId)) throw new Error('Evaluation record is immutable and already exists');
    throw new Error('Not used by Practice-only contract fixture');
  }

  async loadEvaluation() { return null; }
}

function session(id: string, mode: 'PRACTICE' | 'EVALUATION' = 'PRACTICE'): Session {
  return createSession(createSessionId(id), mode);
}

describe('SessionStore contract', () => {
  it('saves, loads, and lists a session round-trip', async () => {
    const store = new MemorySessionStore();
    const current = session('practice-session');
    const envelope = createSessionEnvelope(current);

    await store.save(envelope);

    expect(await store.load(current.sessionId)).toEqual(envelope);
    expect(await store.list()).toEqual([{ sessionId: current.sessionId, mode: 'PRACTICE' }]);
  });

  it('returns null for a session that does not exist', async () => {
    const store = new MemorySessionStore();

    expect(await store.load(createSessionId('missing-session'))).toBeNull();
  });

  it('accepts the current schema and rejects an incompatible version', () => {
    const envelope = createSessionEnvelope(session('schema-session'));

    expect(envelope.schemaVersion).toBe(SESSION_SCHEMA_VERSION);
    expect(validateSessionEnvelope(envelope).session.sessionId).toBe('schema-session');
    expect(() => validateSessionEnvelope({ ...envelope, schemaVersion: SESSION_SCHEMA_VERSION + 1 })).toThrow(
      /schema/i,
    );
  });

  it('allows practice deletion and protects evaluation records', async () => {
    const store = new MemorySessionStore();
    const practice = session('deletable-practice');
    const evaluation = session('protected-evaluation', 'EVALUATION');
    await store.save(createSessionEnvelope(practice));
    await store.save(createSessionEnvelope(evaluation));

    await store.delete(practice.sessionId);
    await expect(store.delete(evaluation.sessionId)).rejects.toThrow(/cannot be deleted/i);
    expect(await store.load(practice.sessionId)).toBeNull();
    expect(await store.load(evaluation.sessionId)).not.toBeNull();
  });
});
