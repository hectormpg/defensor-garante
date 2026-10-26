import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../src/cases/fixtures/foundation-golden-case';
import { recordDecisionSubmitted } from '../../src/audit/audit-event';
import { createSessionId } from '../../src/domain/identifiers';
import { createSession, transitionSession } from '../../src/domain/session';
import { evaluateSession } from '../../src/engine/evaluate-session';
import { createBrowserSessionStore } from '../../src/persistence/browser-session-store';
import { createSessionEnvelope } from '../../src/persistence/session-schema';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

describe('immutable Evaluation restoration', () => {
  it('restores a submitted decision locked and reproduces the completed result', async () => {
    const fixture = createFoundationGoldenCase();
    const storage = new MemoryStorage();
    const firstStore = createBrowserSessionStore(storage);
    let session = createSession(createSessionId('golden-evaluation'), 'EVALUATION');
    session = transitionSession(session, 'START');

    const decision = fixture.decisions[1]!;
    let events = recordDecisionSubmitted([], session.sessionId, decision, '2026-10-22T12:02:00.000Z');
    session = transitionSession(session, 'SUBMIT');
    session = transitionSession(session, 'LOCK');
    events = recordDecisionSubmitted(events, session.sessionId, decision, '2026-10-22T12:02:01.000Z');
    await firstStore.save(createSessionEnvelope(session));

    const restartedStore = createBrowserSessionStore(storage);
    const restored = await restartedStore.load(session.sessionId);
    expect(restored?.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(() => transitionSession(restored!.session, 'START')).toThrow(/Invalid submission transition/i);

    const completedSession = transitionSession(restored!.session, 'VIEW_RESULTS');
    const completedSessionFinal = transitionSession(completedSession, 'COMPLETE');
    const originalCompletedSession = transitionSession(
      transitionSession(session, 'VIEW_RESULTS'),
      'COMPLETE',
    );
    const result = evaluateSession({
      snapshot: fixture.snapshot,
      session: completedSessionFinal,
      decisions: [decision],
      bundle: fixture.bundle,
      completedAt: '2026-10-22T12:03:00.000Z',
    });
    const originalResult = evaluateSession({
      snapshot: fixture.snapshot,
      session: originalCompletedSession,
      decisions: [decision],
      bundle: fixture.bundle,
      completedAt: '2026-10-22T12:03:00.000Z',
    });

    expect(restored?.session).toEqual(session);
    expect(events.at(-1)).toMatchObject({
      type: 'DECISION_SUBMITTED',
      payload: { decisionId: decision.decisionId },
    });
    expect(result).toEqual(originalResult);
    expect(result?.globalScore).toBe(0);
    expect(result?.findings).toHaveLength(1);
  });
});
