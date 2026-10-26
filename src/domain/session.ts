import { createSessionId, type SessionId } from './identifiers';
import { isPlayerMode, type PlayerMode } from './modes';
import {
  SUBMISSION_STATES,
  transitionSubmission,
  type SubmissionEvent,
  type SubmissionState,
} from './submission-state';

export interface SessionAttempt {
  readonly attemptNumber: number;
  readonly state: SubmissionState;
}

export interface Session {
  readonly sessionId: SessionId;
  readonly mode: PlayerMode;
  readonly attempts: readonly SessionAttempt[];
}

function freezeSession(sessionId: SessionId, mode: PlayerMode, attempts: SessionAttempt[]): Session {
  const frozenAttempts = attempts.map((attempt) =>
    Object.isFrozen(attempt) ? attempt : Object.freeze({ ...attempt }),
  );
  return Object.freeze({ sessionId, mode, attempts: Object.freeze(frozenAttempts) });
}

export function createSession(sessionId: SessionId, mode: PlayerMode): Session {
  return freezeSession(sessionId, mode, [{ attemptNumber: 1, state: 'NOT_STARTED' }]);
}

export function transitionSession(session: Session, event: SubmissionEvent): Session {
  const current = session.attempts.at(-1);
  if (!current) {
    throw new TypeError('Session must contain at least one attempt');
  }

  const nextState = transitionSubmission(current.state, event);
  const attempts = [...session.attempts.slice(0, -1), { ...current, state: nextState }];
  return freezeSession(session.sessionId, session.mode, attempts);
}

export function startNewPracticeAttempt(session: Session): Session {
  if (session.mode !== 'PRACTICE') {
    throw new Error('New attempts are available only in PRACTICE mode');
  }

  const current = session.attempts.at(-1);
  if (!current || !['SUBMITTED', 'LOCKED', 'REVIEW_ONLY', 'COMPLETED'].includes(current.state)) {
    throw new Error('A new practice attempt requires a completed prior attempt');
  }

  return freezeSession(session.sessionId, session.mode, [
    ...session.attempts,
    { attemptNumber: current.attemptNumber + 1, state: 'ACTIVE' },
  ]);
}

export function isCurrentSubmissionEditable(session: Session): boolean {
  const current = session.attempts.at(-1);
  return current !== undefined && (current.state === 'NOT_STARTED' || current.state === 'ACTIVE');
}

export function serializeSession(session: Session): string {
  return JSON.stringify(session);
}

export function restoreSession(serialized: string): Session {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new TypeError('Serialized session is not valid JSON');
  }

  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError('Serialized session must be an object');
  }

  const candidate = parsed as Record<string, unknown>;
  if (!isPlayerMode(candidate.mode) || typeof candidate.sessionId !== 'string' || !Array.isArray(candidate.attempts)) {
    throw new TypeError('Serialized session has an invalid shape');
  }

  const attempts: SessionAttempt[] = candidate.attempts.map((attempt, index) => {
    if (typeof attempt !== 'object' || attempt === null) {
      throw new TypeError(`Serialized attempt ${index + 1} must be an object`);
    }
    const value = attempt as Record<string, unknown>;
    if (
      value.attemptNumber !== index + 1 ||
      typeof value.state !== 'string' ||
      !SUBMISSION_STATES.some((state) => state === value.state)
    ) {
      throw new TypeError(`Serialized attempt ${index + 1} is invalid`);
    }
    return { attemptNumber: value.attemptNumber, state: value.state as SubmissionState };
  });

  if (attempts.length === 0) {
    throw new TypeError('Serialized session must contain at least one attempt');
  }

  const session = freezeSession(createSessionId(candidate.sessionId), candidate.mode, attempts);
  if (session.mode === 'EVALUATION' && session.attempts.length !== 1) {
    throw new TypeError('Evaluation sessions cannot contain multiple attempts');
  }
  return session;
}
