import { describe, expect, it } from 'vitest';
import { canTransitionSubmission, transitionSubmission } from '../../src/domain/submission-state';

describe('submission state transitions', () => {
  it('moves a submission through its lifecycle', () => {
    expect(transitionSubmission('NOT_STARTED', 'START')).toBe('ACTIVE');
    expect(transitionSubmission('ACTIVE', 'SUBMIT')).toBe('SUBMITTED');
    expect(transitionSubmission('SUBMITTED', 'LOCK')).toBe('LOCKED');
    expect(transitionSubmission('LOCKED', 'VIEW_RESULTS')).toBe('REVIEW_ONLY');
    expect(transitionSubmission('REVIEW_ONLY', 'COMPLETE')).toBe('COMPLETED');
  });

  it('does not allow a submitted attempt to become active again', () => {
    expect(canTransitionSubmission('SUBMITTED', 'START')).toBe(false);
    expect(() => transitionSubmission('SUBMITTED', 'START')).toThrow();
    expect(canTransitionSubmission('LOCKED', 'START')).toBe(false);
    expect(canTransitionSubmission('REVIEW_ONLY', 'START')).toBe(false);
  });
});
