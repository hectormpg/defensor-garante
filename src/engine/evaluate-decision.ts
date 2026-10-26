import type { CaseSnapshot } from '../cases/case-snapshot';
import type { Decision } from '../domain/decisions';
import type { PlayerMode } from '../domain/modes';
import type { ValidatedKnowledgeBundle } from '../knowledge/validated-bundle';
import { isValidatedKnowledgeBundle } from '../knowledge/validated-bundle';
import { evaluateRule, type RuleEvaluation } from './rule-evaluator';
import { calculateScore, type DecisionScoreEffect, type ScoreResult } from './scoring';
import { traceDecision, type DecisionTrace } from '../audit/trace-decision';

export interface DecisionFinding {
  readonly decisionId: Decision['decisionId'];
  readonly ruleId: RuleEvaluation['trace']['ruleId'];
  readonly severity: NonNullable<RuleEvaluation['severity']>;
  readonly affectedCompetencies: RuleEvaluation['affectedCompetencies'];
  readonly expectedOutcome: RuleEvaluation['expectedOutcome'];
}

export interface DecisionEvaluation {
  readonly ruleEvaluations: readonly RuleEvaluation[];
  readonly score: ScoreResult;
  readonly scoreEffects: readonly DecisionScoreEffect[];
  readonly findings: readonly DecisionFinding[];
  readonly trace: readonly DecisionTrace[];
}

function versionsMatch(
  left: { major: number; minor: number; patch: number },
  right: { major: number; minor: number; patch: number },
): boolean {
  return left.major === right.major && left.minor === right.minor && left.patch === right.patch;
}

export function evaluateDecision(
  snapshot: CaseSnapshot,
  decision: Decision,
  bundle: ValidatedKnowledgeBundle,
  mode: PlayerMode,
): DecisionEvaluation {
  if (!isValidatedKnowledgeBundle(bundle)) throw new Error('Evaluation requires a validated Knowledge Bundle');
  if (decision.caseId !== snapshot.caseId) {
    throw new Error('Decision caseId does not match the CaseSnapshot');
  }
  if (!['SUBMITTED', 'LOCKED', 'REVIEW_ONLY', 'COMPLETED'].includes(decision.submissionState)) {
    throw new Error('Only a submitted decision can be evaluated');
  }
  if (
    snapshot.bundleId !== bundle.bundleId ||
    !versionsMatch(snapshot.bundleVersion, bundle.version) ||
    snapshot.bundleFingerprint !== bundle.fingerprint
  ) {
    throw new Error('Knowledge Bundle does not match the CaseSnapshot');
  }

  const rulesById = new Map(bundle.rules.map((rule) => [rule.ruleId, rule]));
  const context = {
    ...snapshot.caseDefinition.facts,
    ...snapshot.syntheticValues,
    decisionPointId: decision.decisionPointId,
  };

  const ruleEvaluations = snapshot.caseDefinition.applicableRuleIds.map((ruleId) => {
    const rule = rulesById.get(ruleId);
    if (!rule) {
      throw new Error(`Case ${snapshot.caseId} references missing rule ${ruleId}`);
    }
    return evaluateRule(rule, context, decision, mode);
  });
  const score = calculateScore(ruleEvaluations);
  const findings = ruleEvaluations
    .filter(
      (evaluation): evaluation is RuleEvaluation & { severity: NonNullable<RuleEvaluation['severity']> } =>
        evaluation.outcome === 'INCORRECT' && evaluation.severity !== null,
    )
    .map((evaluation) =>
      Object.freeze({
        decisionId: decision.decisionId,
        ruleId: evaluation.trace.ruleId,
        severity: evaluation.severity,
        affectedCompetencies: evaluation.affectedCompetencies,
        expectedOutcome: evaluation.expectedOutcome,
      }),
    );
  const trace = ruleEvaluations.map((evaluation, index) => {
    const rule = rulesById.get(snapshot.caseDefinition.applicableRuleIds[index]);
    if (!rule) {
      throw new Error(`Case ${snapshot.caseId} references a missing rule while tracing`);
    }
    return traceDecision(decision, rule, bundle, evaluation);
  });

  return Object.freeze({
    ruleEvaluations: Object.freeze(ruleEvaluations),
    score,
    scoreEffects: score.decisionEffects,
    findings: Object.freeze(findings),
    trace: Object.freeze(trace),
  });
}
