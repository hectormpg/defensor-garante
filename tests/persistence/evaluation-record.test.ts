import { describe, expect, it } from 'vitest';
import { recordDecisionSubmitted } from '../../src/audit/audit-event';
import { createFoundationGoldenCase } from '../../src/cases/fixtures/foundation-golden-case';
import { createSessionId } from '../../src/domain/identifiers';
import { createSession, transitionSession } from '../../src/domain/session';
import { evaluateSession } from '../../src/engine/evaluate-session';
import { createBrowserSessionStore } from '../../src/persistence/browser-session-store';
import { createEvaluationRecord, validateEvaluationRecord } from '../../src/persistence/evaluation-record';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, String(value)); }
}

function record() {
  const fixture = createFoundationGoldenCase();
  let session = createSession(createSessionId('evaluation-record'), 'EVALUATION');
  session = transitionSession(session, 'START');
  session = transitionSession(session, 'SUBMIT');
  session = transitionSession(session, 'LOCK');
  const decision = fixture.decisions[1]!;
  const auditTrail = recordDecisionSubmitted([], session.sessionId, decision, '2026-10-22T12:02:01.000Z');
  const completedSession = transitionSession(transitionSession(session, 'VIEW_RESULTS'), 'COMPLETE');
  const awardedResult = evaluateSession({ snapshot: fixture.snapshot, session: completedSession, decisions: [decision], bundle: fixture.bundle, completedAt: '2026-10-22T12:02:01.000Z' });
  if (!awardedResult) throw new Error('Evaluation test fixture did not produce an award');
  return createEvaluationRecord({
    session,
    snapshot: fixture.snapshot,
    bundle: fixture.bundle,
    decisions: [decision],
    auditTrail,
    submittedAt: '2026-10-22T12:02:01.000Z',
    evaluatorVersion: 'foundation-evaluator-v1',
    awardedResult,
  });
}

describe('atomic Evaluation record', () => {
  it('round-trips the complete submission as one record', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const original = record();
    await store.saveEvaluation(original);
    expect(await store.loadEvaluation(original.session.sessionId)).toEqual(original);
  });

  it.each([
    ['decision', (value: Record<string, unknown>) => { value.decisions = []; }],
    ['snapshot', (value: Record<string, unknown>) => { delete value.snapshot; }],
    ['bundle', (value: Record<string, unknown>) => { delete value.bundle; }],
  ])('rejects a record missing its %s', (_label, alter) => {
    const value = JSON.parse(JSON.stringify(record())) as Record<string, unknown>;
    alter(value);
    expect(() => validateEvaluationRecord(value)).toThrow();
  });

  it('rejects legacy schema 1 records instead of presenting them as newly versioned awards', () => {
    const value = JSON.parse(JSON.stringify(record())) as Record<string, unknown>;
    value.schemaVersion = 1;

    expect(() => validateEvaluationRecord(value)).toThrow(/unsupported evaluation record schema/i);
  });

  it('restores a locked session with its exact submitted decision', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const original = record();
    await store.saveEvaluation(original);
    const restored = await store.loadEvaluation(original.session.sessionId);
    expect(restored?.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(restored?.decisions).toEqual(original.decisions);
    expect(() => transitionSession(restored!.session, 'START')).toThrow();
  });

  it('replays the exact decision from the restored record', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const original = record();
    await store.saveEvaluation(original);
    const restored = await store.loadEvaluation(original.session.sessionId);
    const completed = transitionSession(transitionSession(restored!.session, 'VIEW_RESULTS'), 'COMPLETE');
    const result = evaluateSession({
      snapshot: restored!.snapshot,
      session: completed,
      decisions: restored!.decisions,
      bundle: restored!.bundle,
      completedAt: '2026-10-22T12:03:00.000Z',
    });
    expect(result?.globalScore).toBe(0);
    expect(result?.findings).toHaveLength(1);
  });

  it('does not replace an Evaluation record through the store API', async () => {
    const storage = new MemoryStorage();
    const store = createBrowserSessionStore(storage);
    const original = record();
    await store.saveEvaluation(original);
    const changedDecision = Object.freeze({ ...original.decisions[0]!, selectedValue: 'ALLOW' });
    const changedAudit = recordDecisionSubmitted([], original.session.sessionId, changedDecision, '2026-10-22T12:04:00.000Z');
    const replacement = createEvaluationRecord({ ...original, decisions: [changedDecision], auditTrail: changedAudit });
    await expect(store.saveEvaluation(replacement)).rejects.toThrow(/immutable|already exists/i);
    expect(await store.loadEvaluation(original.session.sessionId)).toEqual(original);
  });
});
