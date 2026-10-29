import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../src/cases/fixtures/foundation-golden-case';
import { recordDecisionSubmitted } from '../../src/audit/audit-event';
import { createSessionId } from '../../src/domain/identifiers';
import { createSession, transitionSession } from '../../src/domain/session';
import { evaluateSession } from '../../src/engine/evaluate-session';
import { createBrowserSessionStore } from '../../src/persistence/browser-session-store';
import { createEvaluationRecord } from '../../src/persistence/evaluation-record';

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
    const awardedResult = evaluateSession({
      snapshot: fixture.snapshot,
      session: transitionSession(transitionSession(session, 'VIEW_RESULTS'), 'COMPLETE'),
      decisions: [decision],
      bundle: fixture.bundle,
      completedAt: '2026-10-22T12:02:01.000Z',
    });
    if (!awardedResult) throw new Error('Evaluation restore fixture did not produce an award');
    const record = createEvaluationRecord({
      session,
      snapshot: fixture.snapshot,
      bundle: fixture.bundle,
      decisions: [decision],
      auditTrail: events,
      submittedAt: '2026-10-22T12:02:01.000Z',
      evaluatorVersion: 'foundation-evaluator-v1',
      awardedResult,
    });
    await firstStore.saveEvaluation(record);

    const restartedStore = createBrowserSessionStore(storage);
    const restored = await restartedStore.loadEvaluation(session.sessionId);
    expect(restored?.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(() => transitionSession(restored!.session, 'START')).toThrow(/Invalid submission transition/i);

    const completedSession = transitionSession(restored!.session, 'VIEW_RESULTS');
    const completedSessionFinal = transitionSession(completedSession, 'COMPLETE');
    const originalCompletedSession = transitionSession(
      transitionSession(session, 'VIEW_RESULTS'),
      'COMPLETE',
    );
    const result = evaluateSession({
      snapshot: restored!.snapshot,
      session: completedSessionFinal,
      decisions: restored!.decisions,
      bundle: restored!.bundle,
      completedAt: '2026-10-22T12:03:00.000Z',
    });
    const originalResult = evaluateSession({
      snapshot: record.snapshot,
      session: originalCompletedSession,
      decisions: record.decisions,
      bundle: record.bundle,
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
