import type { RuleId } from '../domain/identifiers';

/** One authored causal relation between existing decisions, never a new learner response. */
export interface CrossStageEvaluationRule {
  readonly relationId: string;
  readonly sourceStage: 'SEARCH';
  readonly targetStage: 'RESPONSE';
  readonly sourceDecisionPointId?: 'mesa1-search-assessment' | 'mesa1-search-recovery';
  readonly primaryRuleId: RuleId;
  readonly propagatedRuleId: RuleId;
  readonly penaltyGroupId: string;
  readonly sourceCondition: { readonly assessment: 'SUFFICIENT' } | { readonly actionIdNot: string };
  readonly targetCondition: { readonly outcomes: readonly ('RESPOND_DIRECTLY' | 'CONTINUE_TO_MESA2')[] };
  /** A prudent continuation when the primary search decision has a material error. */
  readonly safeTargetCondition?: { readonly outcomes: readonly 'REQUEST_ADDITIONAL_SEARCH'[] };
  readonly safeTargetFeedback?: string;
}

export const CROSS_STAGE_SEARCH_RESPONSE_CAPABILITY = 'cross-stage-search-response-v1';
