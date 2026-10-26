import { describe, expect, it } from 'vitest';
import { canTransition, transitionCase } from '../../src/engine/state-machine';
import type { CaseState } from '../../src/domain/case-state';

function followPath(path: CaseState[]): CaseState {
  return path.slice(1).reduce(
    (state, to) => transitionCase(state, { to }),
    path[0],
  );
}

describe('case lifecycle state machine', () => {
  it('allows an ordinary request path to close without review', () => {
    const path: CaseState[] = [
      'REQUEST_RECEIVED',
      'REQUEST_TRIAGE',
      'INTERNAL_PROCESSING',
      'SUBSTANTIVE_ANALYSIS',
      'RESPONSE_PREPARATION',
      'RESPONSE_NOTIFIED',
      'CLOSED',
    ];

    expect(followPath(path)).toBe('CLOSED');
  });

  it('allows a review and compliance path to close', () => {
    const path: CaseState[] = [
      'REQUEST_RECEIVED',
      'REQUEST_TRIAGE',
      'INTERNAL_PROCESSING',
      'SUBSTANTIVE_ANALYSIS',
      'RESPONSE_PREPARATION',
      'RESPONSE_NOTIFIED',
      'REVIEW_FILED',
      'REVIEW_PROCESSING',
      'RESOLUTION',
      'COMPLIANCE',
      'CLOSED',
    ];

    expect(followPath(path)).toBe('CLOSED');
  });

  it('rejects a direct transition from request receipt to resolution', () => {
    expect(canTransition('REQUEST_RECEIVED', 'RESOLUTION')).toBe(false);
    expect(() => transitionCase('REQUEST_RECEIVED', { to: 'RESOLUTION' })).toThrow();
  });

  it('rejects a transition that is not in the lifecycle', () => {
    expect(canTransition('CLOSED', 'REQUEST_TRIAGE')).toBe(false);
    expect(() => transitionCase('CLOSED', { to: 'REQUEST_TRIAGE' })).toThrow();
  });
});
