import type { Decision } from '../domain/decisions';
import type { CaseId, SessionId } from '../domain/identifiers';

export type AuditEventType =
  | 'SESSION_STARTED'
  | 'CASE_LOADED'
  | 'DECISION_SUBMITTED'
  | 'STATE_TRANSITIONED'
  | 'EVALUATION_COMPLETED'
  | 'SESSION_RESTORED';

export type AuditValue =
  | null
  | boolean
  | number
  | string
  | readonly AuditValue[]
  | { readonly [key: string]: AuditValue };

export interface AuditEventInput {
  readonly sessionId: SessionId;
  readonly type: AuditEventType;
  readonly occurredAt: string;
  readonly payload?: { readonly [key: string]: AuditValue };
}

export interface AuditEvent extends AuditEventInput {
  readonly eventId: string;
  readonly sequence: number;
}

function freezePayload(value: AuditValue): AuditValue {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => freezePayload(item)));
  }
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(
      Object.fromEntries(Object.entries(value).map(([key, item]) => [key, freezePayload(item)])),
    );
  }
  return value;
}

export function appendAuditEvent(
  events: readonly AuditEvent[],
  input: AuditEventInput,
): readonly AuditEvent[] {
  if (events.some((event) => event.sessionId !== input.sessionId)) {
    throw new Error('An audit trail can contain events from only one session');
  }
  if (Number.isNaN(Date.parse(input.occurredAt))) {
    throw new TypeError('Audit event timestamp must be valid');
  }

  const sequence = events.length + 1;
  const eventId = `${input.sessionId}:event:${String(sequence).padStart(6, '0')}`;
  if (events.some((event) => event.eventId === eventId)) {
    throw new Error(`Duplicate audit event ID ${eventId}`);
  }

  const payload = input.payload === undefined ? undefined : freezePayload(input.payload) as AuditEvent['payload'];
  const event: AuditEvent = Object.freeze({
    ...input,
    eventId,
    sequence,
    ...(payload === undefined ? {} : { payload }),
  });
  return Object.freeze([...events, event]);
}

export function recordDecisionSubmitted(
  events: readonly AuditEvent[],
  sessionId: SessionId,
  decision: Decision,
  occurredAt: string,
): readonly AuditEvent[] {
  if (!['SUBMITTED', 'LOCKED', 'REVIEW_ONLY', 'COMPLETED'].includes(decision.submissionState)) {
    throw new Error('Only a submitted decision can be added to the audit trail');
  }

  return appendAuditEvent(events, {
    sessionId,
    type: 'DECISION_SUBMITTED',
    occurredAt,
    payload: {
      decisionId: decision.decisionId,
      caseId: decision.caseId as CaseId,
      decisionPointId: decision.decisionPointId,
    },
  });
}
