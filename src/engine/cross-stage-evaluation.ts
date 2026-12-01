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

function hasSemanticValue(decision: Decision, key: string): decision is Decision & { readonly selectedValue: Readonly<Record<string, unknown>> } {
  return typeof decision.selectedValue === 'object' && decision.selectedValue !== null && !Array.isArray(decision.selectedValue) && key in decision.selectedValue;
}

function matchesSourceCondition(decision: Decision, relation: NonNullable<KnowledgeBundle['crossStageRules']>[number]): boolean {
  const point = relation.sourceDecisionPointId ?? 'mesa1-search-assessment';
  if (decision.decisionPointId !== point) return false;
  if ('assessment' in relation.sourceCondition) return hasSemanticValue(decision, 'assessment') && decision.selectedValue.assessment === relation.sourceCondition.assessment;
  return hasSemanticValue(decision, 'actionId') && decision.selectedValue.actionId !== relation.sourceCondition.actionIdNot;
}

export function resolveCrossStageFindings(bundle: KnowledgeBundle, decisions: readonly Decision[], rawFindings: readonly DecisionFinding[], evaluations: readonly RuleEvaluation[]) {
  const resolutions: CausalResolution[] = [];
  const suppressed = new Set<string>();
  const key = (decisionId: string, ruleId: string) => JSON.stringify([decisionId, ruleId]);
  for (const relation of bundle.crossStageRules ?? []) {
    for (const primary of rawFindings.filter(({ ruleId }) => ruleId === relation.primaryRuleId)) {
      const source = decisions.find(({ decisionId }) => decisionId === primary.decisionId);
      if (!source || !matchesSourceCondition(source, relation)) continue;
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

/** Evaluator-v3 applies authored consequence/safe-continuation semantics before causal deduplication. */
export function applyCrossStageEvaluationV3(
  bundle: KnowledgeBundle,
  decisions: readonly Decision[],
  evaluations: readonly RuleEvaluation[],
): readonly RuleEvaluation[] {
  const result = [...evaluations];
  for (const relation of bundle.crossStageRules ?? []) {
    const sourceDecisionPointId = relation.sourceDecisionPointId ?? 'mesa1-search-assessment';
    const failedPrimaries = result.filter(({ trace, outcome }) => trace.ruleId === relation.primaryRuleId && outcome === 'INCORRECT');
    for (const primary of failedPrimaries) {
      const source = decisions.find(({ decisionId }) => decisionId === primary.trace.decisionId);
      if (!source || !matchesSourceCondition(source, relation)) continue;
      const target = decisions.find((decision) => decision.caseId === source.caseId && decision.decisionPointId === 'mesa1-response-outcome' && hasSemanticValue(decision, 'outcome'));
      if (!target || !hasSemanticValue(target, 'outcome')) continue;
      const targetOutcome = target.selectedValue.outcome;
      const shouldPropagate = relation.targetCondition.outcomes.includes(targetOutcome as never);
      const isSafeContinuation = relation.safeTargetCondition?.outcomes.includes(targetOutcome as never) ?? false;
      if (!shouldPropagate && !isSafeContinuation) continue;
      const targetIndex = result.findIndex(({ trace }) => trace.decisionId === target.decisionId && trace.ruleId === relation.propagatedRuleId);
      if (targetIndex < 0) continue;
      const prior = result[targetIndex]!;
      result[targetIndex] = Object.freeze({
        ...prior,
        outcome: isSafeContinuation ? 'CORRECT' : 'INCORRECT',
        ...(isSafeContinuation ? {
          expectedOutcome: target.selectedValue as import('../knowledge/rules').RuleData,
          ...(relation.safeTargetFeedback ? { feedback: relation.safeTargetFeedback } : {}),
        } : {}),
        scoreImpact: isSafeContinuation ? 1 : -1,
        trace: Object.freeze({
          ...prior.trace,
          reason: isSafeContinuation
            ? `Response preserves search continuity after ${sourceDecisionPointId}`
            : `Response propagates the unresolved error from ${sourceDecisionPointId}`,
        }),
      });
    }
  }
  return Object.freeze(result);
}
