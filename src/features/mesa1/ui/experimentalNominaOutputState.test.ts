import { describe, expect, it } from 'vitest';
import { getExperimentalNominaOutputState } from './experimentalNominaOutputState';

describe('getExperimentalNominaOutputState', () => {
  it('keeps an additional-search request in the existing search-in-progress state', () => {
    expect(getExperimentalNominaOutputState({ assessment: 'INSUFFICIENT', requestedAction: 'REQUEST_ADDITIONAL_SEARCH' }))
      .toEqual({ kind: 'SEARCH_IN_PROGRESS', caseState: 'SEARCH_IN_PROGRESS' });
  });

  it('keeps clarification pending without offering a response workflow', () => {
    expect(getExperimentalNominaOutputState({ assessment: 'UNCLEAR', requestedAction: 'CLARIFY_SEARCH_RECORD' }))
      .toEqual({ kind: 'CLARIFICATION_PENDING', caseState: null });
  });

  it('does not infer readiness from mismatched or missing search decisions', () => {
    expect(getExperimentalNominaOutputState({ assessment: 'INSUFFICIENT', requestedAction: 'CLARIFY_SEARCH_RECORD' }))
      .toEqual({ kind: 'UNRESOLVED', caseState: null });
    expect(getExperimentalNominaOutputState(null)).toEqual({ kind: 'UNRESOLVED', caseState: null });
  });

  it('treats a registered sufficient assessment as ready for the existing response choices', () => {
    expect(getExperimentalNominaOutputState({ assessment: 'SUFFICIENT', requestedAction: 'CONTINUE' }))
      .toEqual({ kind: 'RESPONSE_READY', caseState: 'RESPONSE_READY' });
  });
});
