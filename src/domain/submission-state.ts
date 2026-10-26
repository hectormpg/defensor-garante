export const SUBMISSION_STATES = [
  'NOT_STARTED',
  'ACTIVE',
  'SUBMITTED',
  'LOCKED',
  'REVIEW_ONLY',
  'COMPLETED',
] as const;

export type SubmissionState = (typeof SUBMISSION_STATES)[number];

export type SubmissionEvent = 'START' | 'SUBMIT' | 'LOCK' | 'VIEW_RESULTS' | 'COMPLETE';

const allowedTransitions: Partial<Record<SubmissionState, Partial<Record<SubmissionEvent, SubmissionState>>>> = {
  NOT_STARTED: { START: 'ACTIVE' },
  ACTIVE: { SUBMIT: 'SUBMITTED' },
  SUBMITTED: { LOCK: 'LOCKED' },
  LOCKED: { VIEW_RESULTS: 'REVIEW_ONLY' },
  REVIEW_ONLY: { COMPLETE: 'COMPLETED' },
};

export function canTransitionSubmission(state: SubmissionState, event: SubmissionEvent): boolean {
  return allowedTransitions[state]?.[event] !== undefined;
}

export function transitionSubmission(state: SubmissionState, event: SubmissionEvent): SubmissionState {
  const nextState = allowedTransitions[state]?.[event];
  if (nextState === undefined) {
    throw new Error(`Invalid submission transition from ${state} via ${event}`);
  }

  return nextState;
}
