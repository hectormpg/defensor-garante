import type { Decision } from '../domain/decisions';
import type { KnowledgeBundle } from '../knowledge/bundle';
import type { DecisionFinding } from './evaluate-decision';
import type { RuleEvaluation } from './rule-evaluator';
export { CROSS_STAGE_SEARCH_RESPONSE_CAPABILITY } from '../knowledge/cross-stage-rules';

/** Called only after bundle validation; no readiness inferred from case identity or purpose. */
export function supportsCrossStageSearchResponse(bundle: KnowledgeBundle, applicableRuleIds: readonly string[]): boolean {
  return bundle.crossStageRules?.some((relation) => relation.sourceStage === 'SEARCH' && relation.targetStage === 'RESPONSE' &&
    applicableRuleIds.includes(relation.primaryRuleId) && applicableRuleIds.includes(relation.propagatedRuleId)) ?? false;
}

export interface CausalResolution {
  readonly relationId: string;
  readonly penaltyGroupId: string;
  readonly primaryRuleId: string;
  readonly propagatedRuleId: string;
  readonly primaryDecisionId: string;
  readonly propagatedDecisionId: string;
  readonly primaryRole: 'PRIMARY';
  readonly propagatedRole: 'PROPAGATED';
}

export function resolveCrossStageFindings(bundle: KnowledgeBundle, decisions: readonly Decision[], rawFindings: readonly DecisionFinding[], evaluations: readonly RuleEvaluation[]) {
  const resolutions: CausalResolution[] = [];
  const suppressed = new Set<string>();
  const key = (decisionId: string, ruleId: string) => JSON.stringify([decisionId, ruleId]);
  for (const relation of bundle.crossStageRules ?? []) {
    for (const primary of rawFindings.filter(({ ruleId }) => ruleId === relation.primaryRuleId)) {
      const source = decisions.find(({ decisionId }) => decisionId === primary.decisionId);
      if (!source || typeof source.selectedValue !== 'object' || source.selectedValue === null || Array.isArray(source.selectedValue) || !('assessment' in source.selectedValue) || source.selectedValue.assessment !== relation.sourceCondition.assessment) continue;
      for (const propagated of rawFindings.filter(({ ruleId }) => ruleId === relation.propagatedRuleId)) {
        const target = decisions.find((decision) => decision.decisionId === propagated.decisionId && decision.caseId === source.caseId);
        if (!target || typeof target.selectedValue !== 'object' || target.selectedValue === null || Array.isArray(target.selectedValue) || !('outcome' in target.selectedValue) || !relation.targetCondition.outcomes.includes(target.selectedValue.outcome as never)) continue;
        suppressed.add(key(target.decisionId, propagated.ruleId));
        resolutions.push(Object.freeze({ relationId: relation.relationId, penaltyGroupId: relation.penaltyGroupId, primaryRuleId: primary.ruleId, propagatedRuleId: propagated.ruleId, primaryDecisionId: primary.decisionId, propagatedDecisionId: propagated.decisionId, primaryRole: 'PRIMARY', propagatedRole: 'PROPAGATED' }));
      }
    }
  }
  return Object.freeze({
    effectiveFindings: Object.freeze(rawFindings.filter(({ decisionId, ruleId }) => !suppressed.has(key(decisionId, ruleId)))),
    effectiveEvaluations: Object.freeze(evaluations.filter((evaluation) => !suppressed.has(key(evaluation.trace.decisionId, evaluation.trace.ruleId)))),
    causalResolutions: Object.freeze(resolutions),
  });
}
