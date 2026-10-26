export const CASE_STATES = [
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
] as const;

export type CaseState = (typeof CASE_STATES)[number];

export interface CaseTransitionEvent {
  readonly to: CaseState;
}
