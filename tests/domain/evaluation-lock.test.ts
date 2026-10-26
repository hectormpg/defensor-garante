import { describe, expect, it } from 'vitest';
import { createSessionId } from '../../src/domain/identifiers';
import {
  createSession,
  isCurrentSubmissionEditable,
  restoreSession,
  serializeSession,
  startNewPracticeAttempt,
  transitionSession,
} from '../../src/domain/session';

describe('evaluation submission lock', () => {
  it('preserves an evaluation lock across serialization and restoration', () => {
    const submitted = transitionSession(
      transitionSession(createSession(createSessionId('evaluation-1'), 'EVALUATION'), 'START'),
      'SUBMIT',
    );
    const locked = transitionSession(submitted, 'LOCK');
    const restored = restoreSession(serializeSession(locked));

    expect(restored.attempts.at(-1)?.state).toBe('LOCKED');
    expect(isCurrentSubmissionEditable(restored)).toBe(false);
    expect(() => transitionSession(restored, 'START')).toThrow();
  });

  it('starts a fresh practice attempt without changing the submitted attempt', () => {
    const submitted = transitionSession(
      transitionSession(createSession(createSessionId('practice-1'), 'PRACTICE'), 'START'),
      'SUBMIT',
    );
    const nextAttempt = startNewPracticeAttempt(submitted);

    expect(submitted.attempts).toHaveLength(1);
    expect(submitted.attempts[0].state).toBe('SUBMITTED');
    expect(nextAttempt.attempts).toHaveLength(2);
    expect(nextAttempt.attempts[0]).toBe(submitted.attempts[0]);
    expect(nextAttempt.attempts[1]).toEqual({ attemptNumber: 2, state: 'ACTIVE' });
    expect(isCurrentSubmissionEditable(submitted)).toBe(false);
    expect(isCurrentSubmissionEditable(nextAttempt)).toBe(true);
  });

  it('does not allow evaluation sessions to create another attempt', () => {
    const submitted = transitionSession(
      transitionSession(createSession(createSessionId('evaluation-2'), 'EVALUATION'), 'START'),
      'SUBMIT',
    );

    expect(() => startNewPracticeAttempt(submitted)).toThrow();
  });
});
