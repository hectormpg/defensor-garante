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

export interface EvaluateSessionInput {
  readonly snapshot: CaseSnapshot;
  readonly session: Session;
  readonly decisions: readonly Decision[];
  readonly bundle: KnowledgeBundle;
  readonly completedAt: string;
}

export interface SessionEvaluation {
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
  const score = calculateScore(ruleEvaluations);
  const findings = decisionEvaluations.flatMap((result) => result.findings);
  const trace = decisionEvaluations.flatMap((result) => result.trace);

  return Object.freeze({
    globalScore: score.globalScore,
    competencyProfile: score.competencyProfile,
    findings: Object.freeze(findings),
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
