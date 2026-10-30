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
import type { DecisionTrace } from '../audit/trace-decision';
import { isValidatedKnowledgeBundle, validateAndFreezeKnowledgeBundle } from '../knowledge/validated-bundle';
import { resolveCrossStageFindings, type CausalResolution } from './cross-stage-evaluation';

export interface EvaluateSessionInput {
  readonly snapshot: CaseSnapshot;
  readonly session: Session;
  readonly decisions: readonly Decision[];
  readonly bundle: KnowledgeBundle;
  readonly completedAt: string;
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
  const ruleEvaluations = decisionEvaluations.flatMap((result) => result.ruleEvaluations);
  const findings = decisionEvaluations.flatMap((result) => result.findings);
  const resolved = resolveCrossStageFindings(bundle, input.decisions, findings, ruleEvaluations);
  const score = calculateScore(resolved.effectiveEvaluations);
  const trace = decisionEvaluations.flatMap((result) => result.trace);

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
