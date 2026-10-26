import { describe, expect, it } from 'vitest';
import { createCaseId, createSessionId } from '../../src/domain/identifiers';
import { createDecision } from '../../src/domain/decisions';
import { appendAuditEvent, recordDecisionSubmitted } from '../../src/audit/audit-event';

describe('session audit events', () => {
  it('keeps event order and sequence stable', () => {
    const sessionId = createSessionId('audit-session');
    const first = appendAuditEvent([], {
      sessionId,
      type: 'SESSION_STARTED',
      occurredAt: '2026-10-26T12:00:00.000Z',
    });
    const second = appendAuditEvent(first, {
      sessionId,
      type: 'CASE_LOADED',
      occurredAt: '2026-10-26T12:00:01.000Z',
      payload: { caseId: 'case-audit' },
    });

    expect(second.map(({ sequence, type }) => [sequence, type])).toEqual([
      [1, 'SESSION_STARTED'],
      [2, 'CASE_LOADED'],
    ]);
  });

  it('creates unique deterministic event IDs', () => {
    const sessionId = createSessionId('audit-ids');
    const trail = appendAuditEvent(
      appendAuditEvent([], { sessionId, type: 'SESSION_STARTED', occurredAt: '2026-10-26T12:00:00.000Z' }),
      { sessionId, type: 'SESSION_RESTORED', occurredAt: '2026-10-26T12:01:00.000Z' },
    );
    const repeated = appendAuditEvent(
      appendAuditEvent([], { sessionId, type: 'SESSION_STARTED', occurredAt: '2026-10-26T12:00:00.000Z' }),
      { sessionId, type: 'SESSION_RESTORED', occurredAt: '2026-10-26T12:01:00.000Z' },
    );

    expect(new Set(trail.map(({ eventId }) => eventId)).size).toBe(2);
    expect(trail.map(({ eventId }) => eventId)).toEqual(repeated.map(({ eventId }) => eventId));
  });

  it('records an event when a submitted decision is audited', () => {
    const sessionId = createSessionId('audit-submission');
    const decision = createDecision({
      decisionId: 'decision-audit',
      caseId: createCaseId('case-audit'),
      decisionPointId: 'routing-1',
      decisionType: 'ROUTING',
      selectedValue: { area: 'records' },
      timestamp: '2026-10-26T12:05:00.000Z',
      submissionState: 'SUBMITTED',
    });
    const trail = recordDecisionSubmitted([], sessionId, decision, '2026-10-26T12:05:00.000Z');

    expect(trail).toHaveLength(1);
    expect(trail[0].type).toBe('DECISION_SUBMITTED');
    expect(trail[0].payload).toEqual({
      decisionId: 'decision-audit',
      caseId: 'case-audit',
      decisionPointId: 'routing-1',
    });
  });
});
