import type { CaseSnapshot } from '../cases/case-snapshot';
import type { SemanticVersion } from '../domain/version';
import type { Decision } from '../domain/decisions';
import type { Session } from '../domain/session';
import type { KnowledgeBundle } from '../knowledge/bundle';
import type { DecisionFinding } from './evaluate-decision';
import { evaluateDecision } from './evaluate-decision';
import type { RuleEvaluation } from './rule-evaluator';
import type { DecisionScoreEffect, ScoreResult } from './scoring';
import { calculateScore } from './scoring';
import { traceDecision, type DecisionTrace } from '../audit/trace-decision';
import { isValidatedKnowledgeBundle, validateAndFreezeKnowledgeBundle } from '../knowledge/validated-bundle';
import { applyCrossStageEvaluationV3, resolveCrossStageFindings, type CausalResolution } from './cross-stage-evaluation';

export type SessionEvaluatorVersion = 'mesa1-evaluator-v2' | 'mesa1-evaluator-v3';

export interface EvaluateSessionInput {
  readonly snapshot: CaseSnapshot;
  readonly session: Session;
  readonly decisions: readonly Decision[];
  readonly bundle: KnowledgeBundle;
  readonly completedAt: string;
  /** Omitted for historical callers; defaults to v2 semantics. */
  readonly evaluatorVersion?: SessionEvaluatorVersion;
}

export interface SessionEvaluation {
  /** Optional only for historical v1 records. New evaluations always populate these fields. */
  readonly rawFindings?: readonly DecisionFinding[];
  readonly effectiveFindings?: readonly DecisionFinding[];
  readonly causalResolutions?: readonly CausalResolution[];
  readonly rawCompetencyProfile?: ScoreResult['competencyProfile'];
  readonly globalScore: number;
  readonly competencyProfile: ScoreResult['competencyProfile'];
  readonly findings: readonly DecisionFinding[];
  readonly trace: readonly DecisionTrace[];
  readonly ruleEvaluations: readonly RuleEvaluation[];
  readonly scoreEffects: readonly DecisionScoreEffect[];
  readonly scoringVersion: SemanticVersion;
  readonly bundleFingerprint: string;
  readonly caseId: CaseSnapshot['caseId'];
  readonly caseVersion: SemanticVersion;
  readonly seed: number;
  readonly completedAt: string;
}

export function evaluateSession(input: EvaluateSessionInput): SessionEvaluation | null {
  if (input.session.attempts.at(-1)?.state !== 'COMPLETED' || input.decisions.length === 0) {
    return null;
  }
  if (Number.isNaN(Date.parse(input.completedAt))) {
    throw new TypeError('completedAt must be a valid date-time');
  }

  const bundle = isValidatedKnowledgeBundle(input.bundle)
    ? input.bundle
    : validateAndFreezeKnowledgeBundle(input.bundle);

  const decisionEvaluations = input.decisions.map((decision) =>
    evaluateDecision(input.snapshot, decision, bundle, input.session.mode),
  );
  const initialRuleEvaluations = decisionEvaluations.flatMap((result) => result.ruleEvaluations);
  const ruleEvaluations = input.evaluatorVersion === 'mesa1-evaluator-v3'
    ? applyCrossStageEvaluationV3(bundle, input.decisions, initialRuleEvaluations)
    : initialRuleEvaluations;
  const findings = ruleEvaluations
    .filter((evaluation) => evaluation.outcome === 'INCORRECT' && evaluation.severity !== null)
    .map((evaluation) => Object.freeze({
      decisionId: evaluation.trace.decisionId,
      ruleId: evaluation.trace.ruleId,
      severity: evaluation.severity!,
      affectedCompetencies: evaluation.affectedCompetencies,
      expectedOutcome: evaluation.expectedOutcome,
    }));
  const resolved = resolveCrossStageFindings(bundle, input.decisions, findings, ruleEvaluations);
  const score = calculateScore(resolved.effectiveEvaluations);
  const decisionsById = new Map(input.decisions.map((decision) => [decision.decisionId, decision]));
  const rulesById = new Map(bundle.rules.map((rule) => [rule.ruleId, rule]));
  const trace = ruleEvaluations.map((evaluation) => {
    const decision = decisionsById.get(evaluation.trace.decisionId);
    const rule = rulesById.get(evaluation.trace.ruleId);
    if (!decision || !rule) throw new Error('Evaluation trace references a missing decision or Rule');
    return traceDecision(decision, rule, bundle, evaluation);
  });

  return Object.freeze({
    globalScore: score.globalScore,
    competencyProfile: score.competencyProfile,
    findings: resolved.effectiveFindings,
    rawFindings: Object.freeze(findings),
    effectiveFindings: resolved.effectiveFindings,
    causalResolutions: resolved.causalResolutions,
    rawCompetencyProfile: calculateScore(ruleEvaluations).competencyProfile,
    trace: Object.freeze(trace),
    ruleEvaluations: Object.freeze(ruleEvaluations),
    scoreEffects: score.decisionEffects,
    scoringVersion: score.version,
    bundleFingerprint: bundle.fingerprint,
    caseId: input.snapshot.caseId,
    caseVersion: input.snapshot.caseVersion,
    seed: input.snapshot.seed,
    completedAt: input.completedAt,
  });
}
