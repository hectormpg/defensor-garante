import type { RuleId } from '../domain/identifiers';

/** One authored causal relation between existing decisions, never a new learner response. */
export interface CrossStageEvaluationRule {
  readonly relationId: string;
  readonly sourceStage: 'SEARCH';
  readonly targetStage: 'RESPONSE';
  readonly primaryRuleId: RuleId;
  readonly propagatedRuleId: RuleId;
  readonly penaltyGroupId: string;
  readonly sourceCondition: { readonly assessment: 'SUFFICIENT' };
  readonly targetCondition: { readonly outcomes: readonly ('RESPOND_DIRECTLY' | 'CONTINUE_TO_MESA2')[] };
}

export const CROSS_STAGE_SEARCH_RESPONSE_CAPABILITY = 'cross-stage-search-response-v1';
