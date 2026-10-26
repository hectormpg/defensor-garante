import { describe, expect, it } from 'vitest';
import { createSessionId } from '../../src/domain/identifiers';
import { createSession, transitionSession } from '../../src/domain/session';
import { createBrowserSessionStore } from '../../src/persistence/browser-session-store';
import { createSessionEnvelope } from '../../src/persistence/session-schema';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, String(value));
  }
}

describe('browser session store', () => {
  it('saves and restores a session', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    let session = createSession(createSessionId('browser-practice'), 'PRACTICE');
    session = transitionSession(session, 'START');
    const envelope = createSessionEnvelope(session);

    await store.save(envelope);

    expect(await store.load(session.sessionId)).toEqual(envelope);
  });

  it('preserves an Evaluation lock after restoration', async () => {
    const store = createBrowserSessionStore(new MemoryStorage());
    let session = createSession(createSessionId('browser-evaluation'), 'EVALUATION');
    session = transitionSession(session, 'START');
    session = transitionSession(session, 'SUBMIT');
    session = transitionSession(session, 'LOCK');
    await store.save(createSessionEnvelope(session));

    const restored = await store.load(session.sessionId);

    expect(restored?.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(() => transitionSession(restored!.session, 'START')).toThrow();
  });

  it('rejects a corrupted payload without fabricating a session', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const sessionId = createSessionId('corrupt-session');
    storage.setItem(`defensor-garante:session:${sessionId}`, '{not-json');

    await expect(store.load(sessionId)).rejects.toThrow(/corrupt|invalid|json/i);
  });

  it('rejects a payload with an incompatible schema version', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const sessionId = createSessionId('old-schema-session');
    storage.setItem(
      `defensor-garante:session:${sessionId}`,
      JSON.stringify({ schemaVersion: 99, session: { sessionId, mode: 'EVALUATION', attempts: [] } }),
    );

    await expect(store.load(sessionId)).rejects.toThrow(/schema/i);
  });
});
