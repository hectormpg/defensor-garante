import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { evaluateFoundationalScholarshipEligibility } from './foundationalScholarshipEligibility';
import { evaluateGoldenEligibility } from './goldenEligibility';

export interface Mesa1CaseEvaluationEligibility {
  readonly eligible: boolean;
  readonly blockers: readonly string[];
}

/** Dispatches to the validator required by the authored readiness capabilities, never by case ID or UI copy. */
export function evaluateMesa1CaseEvaluationEligibility(
  variant: Mesa1CaseVariant,
  bundle: Mesa1KnowledgeBundle,
  seed: number,
): Mesa1CaseEvaluationEligibility {
  if (variant.evaluationReadinessRequirements?.includes('CROSS_STAGE_SEARCH_RESPONSE')) {
    const readiness = evaluateFoundationalScholarshipEligibility(variant, bundle, seed);
    return Object.freeze({ eligible: readiness.evaluationReady, blockers: readiness.evaluationBlockers });
  }
  if (variant.evaluationReadinessRequirements?.includes('SEARCH_RECOVERY_CAUSALITY')) {
    const content = evaluateGoldenEligibility(variant, bundle, seed);
    const relations = bundle.crossStageRules ?? [];
    const hasAssessmentRelation = relations.some(({ sourceDecisionPointId, primaryRuleId, propagatedRuleId }) =>
      (sourceDecisionPointId ?? 'mesa1-search-assessment') === 'mesa1-search-assessment' && variant.ruleIds.includes(primaryRuleId) && variant.ruleIds.includes(propagatedRuleId));
    const hasRecoveryRelation = relations.some(({ sourceDecisionPointId, primaryRuleId, propagatedRuleId }) =>
      sourceDecisionPointId === 'mesa1-search-recovery' && variant.ruleIds.includes(primaryRuleId) && variant.ruleIds.includes(propagatedRuleId));
    const blockers = [...content.blockers];
    if (!hasAssessmentRelation || !hasRecoveryRelation) blockers.push('REQUIRES_SEARCH_RECOVERY_EVALUATOR');
    return Object.freeze({ eligible: blockers.length === 0, blockers: Object.freeze(blockers) });
  }
  const readiness = evaluateGoldenEligibility(variant, bundle, seed);
  return Object.freeze({ eligible: readiness.eligible, blockers: readiness.blockers });
}
