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
    return Object.freeze({
      eligible: false,
      blockers: Object.freeze([...content.blockers, ...(content.eligible ? ['REQUIRES_SEARCH_RECOVERY_EVALUATOR'] : [])]),
    });
  }
  const readiness = evaluateGoldenEligibility(variant, bundle, seed);
  return Object.freeze({ eligible: readiness.eligible, blockers: readiness.blockers });
}
