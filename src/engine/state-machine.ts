import type { CaseState, CaseTransitionEvent } from '../domain/case-state';

const allowedTransitions: Record<CaseState, readonly CaseState[]> = {
  REQUEST_RECEIVED: ['REQUEST_TRIAGE'],
  REQUEST_TRIAGE: ['INTERNAL_PROCESSING'],
  INTERNAL_PROCESSING: ['SUBSTANTIVE_ANALYSIS'],
  SUBSTANTIVE_ANALYSIS: ['RESPONSE_PREPARATION'],
  RESPONSE_PREPARATION: ['RESPONSE_NOTIFIED'],
  RESPONSE_NOTIFIED: ['REVIEW_FILED', 'CLOSED'],
  REVIEW_FILED: ['REVIEW_PROCESSING'],
  REVIEW_PROCESSING: ['RESOLUTION'],
  RESOLUTION: ['COMPLIANCE', 'CLOSED'],
  COMPLIANCE: ['CLOSED'],
  CLOSED: [],
};

export function canTransition(from: CaseState, to: CaseState): boolean {
  return allowedTransitions[from]?.includes(to) ?? false;
}

export function transitionCase(state: CaseState, event: CaseTransitionEvent): CaseState {
  if (!canTransition(state, event.to)) {
    throw new Error(`Invalid case transition from ${state} to ${event.to}`);
  }

  return event.to;
}
