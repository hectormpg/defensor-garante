import type { Mesa1CaseWorkflowState } from './ResponseDecisionTask';

export type ExperimentalNominaOutputState =
  | { readonly kind: 'SEARCH_IN_PROGRESS'; readonly caseState: 'SEARCH_IN_PROGRESS' }
  | { readonly kind: 'RESPONSE_READY'; readonly caseState: 'RESPONSE_READY' }
  | { readonly kind: 'CLARIFICATION_PENDING'; readonly caseState: null }
  | { readonly kind: 'UNRESOLVED'; readonly caseState: null };

export function getExperimentalNominaOutputState(
  search: { readonly assessment?: string; readonly requestedAction?: string } | null,
): ExperimentalNominaOutputState {
  if (search?.assessment === 'INSUFFICIENT' && search.requestedAction === 'REQUEST_ADDITIONAL_SEARCH') {
    return Object.freeze({ kind: 'SEARCH_IN_PROGRESS', caseState: 'SEARCH_IN_PROGRESS' satisfies Mesa1CaseWorkflowState });
  }
  if (search?.assessment === 'UNCLEAR' && search.requestedAction === 'CLARIFY_SEARCH_RECORD') {
    return Object.freeze({ kind: 'CLARIFICATION_PENDING', caseState: null });
  }
  if (search?.assessment === 'SUFFICIENT') {
    return Object.freeze({ kind: 'RESPONSE_READY', caseState: 'RESPONSE_READY' satisfies Mesa1CaseWorkflowState });
  }
  return Object.freeze({ kind: 'UNRESOLVED', caseState: null });
}
