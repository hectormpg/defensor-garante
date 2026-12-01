import {
  advanceMesa1Session,
  createMesa1CaseSnapshot,
  createMesa1Decision,
  createMesa1EvaluationRecord,
  evaluateMesa1Session,
  validateMesa1EvaluationRecord,
  type Mesa1EvaluationRecord,
  type Mesa1SessionEvaluation,
} from '../foundationAdapter';
import { evaluateAccreditation, MESA1_ACCREDITATION_POLICY, MESA1_ACCREDITATION_POLICY_VERSION, type AccreditationDecision } from '../domain/accreditation';
import { createMesa1EvaluationAttemptForBundle } from './goldenEvaluation';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { resolveMesa1EvaluationBundle } from '../content/evaluationBundles';
import { createMesa1Controller, restoreMesa1Controller, serializeMesa1Controller, type Mesa1Controller } from './Mesa1Controller';

export const MESA1_EVALUATOR_V2_VERSION = 'mesa1-evaluator-v2' as const;
export const MESA1_EVALUATOR_V3_VERSION = 'mesa1-evaluator-v3' as const;
/** Existing callers keep the v2 identifier; version selection is based on the frozen Recovery capability. */
export const MESA1_EVALUATOR_VERSION = MESA1_EVALUATOR_V2_VERSION;

export interface Mesa1EvaluationReview {
  readonly record: Mesa1EvaluationRecord;
  readonly evaluation: Mesa1SessionEvaluation;
  readonly accreditation: AccreditationDecision;
  readonly controller: Mesa1Controller;
}

function withoutPresentationSummary(decision: Mesa1EvaluationRecord['decisions'][number]): Mesa1EvaluationRecord['decisions'][number] {
  const selectedValue = decision.selectedValue;
  if (typeof selectedValue !== 'object' || selectedValue === null || Array.isArray(selectedValue)) return decision;
  const { requestSummary: _presentationOnly, ...canonicalValue } = selectedValue as Readonly<Record<string, import('../../../domain/decisions').DecisionValue>>;
  return createMesa1Decision({ ...decision, selectedValue: canonicalValue, submissionState: 'SUBMITTED' });
}

function reviewForRecord(record: Mesa1EvaluationRecord, controller: Mesa1Controller): Mesa1EvaluationReview {
  const evaluation = record.awardedResult;
  const savedAccreditation = record.accreditationAward;
  if (!savedAccreditation) throw new Error('Mesa 1 Evaluation record is missing its awarded accreditation');
  const accreditation: AccreditationDecision = Object.freeze({
    accredited: savedAccreditation.accredited,
    globalScore: savedAccreditation.globalScore,
    globalMinimum: savedAccreditation.globalMinimum,
    failedCompetencyIds: Object.freeze([...savedAccreditation.failedCompetencyIds]) as AccreditationDecision['failedCompetencyIds'],
    blockingRuleIds: Object.freeze([...savedAccreditation.blockingRuleIds]) as AccreditationDecision['blockingRuleIds'],
  });
  if (controller.getSnapshot().attempt.session.attempts.at(-1)?.state === 'LOCKED') controller.completeEvaluationReview();
  return Object.freeze({ record, evaluation, accreditation, controller });
}

/** Locks the active attempt, records exactly what was submitted, and derives its result from the shared evaluator. */
export function finalizeMesa1Evaluation(controller: Mesa1Controller, completedAt: string): Mesa1EvaluationReview {
  if (!controller.canFinalizeEvaluation()) throw new Error('All four submitted Evaluation stages are required');
  controller.submitEvaluation(completedAt);
  const { attempt, decisions, auditTrail } = controller.getSnapshot();
  const variant = attempt.roster[0];
  if (attempt.mode !== 'EVALUATION' || !variant) throw new Error('A Mesa 1 Evaluation case is required');

  const canonicalDecisions = Object.freeze(decisions.map(withoutPresentationSummary));
  const evaluatorVersion = attempt.bundle.searchRecovery ? MESA1_EVALUATOR_V3_VERSION : MESA1_EVALUATOR_V2_VERSION;
  const snapshot = createMesa1CaseSnapshot({
    caseDefinition: variant.caseDefinition,
    knowledgeBundle: attempt.bundle,
    seed: attempt.seed,
    startedAt: attempt.startedAt,
    syntheticValues: {},
    decisionsSubmitted: canonicalDecisions.map(({ decisionId, selectedValue }) => ({ decisionId, value: selectedValue })),
  });
  const resultSession = advanceMesa1Session(advanceMesa1Session(attempt.session, 'VIEW_RESULTS'), 'COMPLETE');
  const evaluation = evaluateMesa1Session({
    snapshot,
    session: resultSession,
    decisions: canonicalDecisions,
    bundle: attempt.bundle,
    completedAt,
    evaluatorVersion,
  });
  if (!evaluation) throw new Error('Completed Evaluation attempt did not produce a result');
  const accreditation = evaluateAccreditation({
    globalScore: evaluation.globalScore,
    competencyProfile: evaluation.competencyProfile,
    findings: evaluation.findings,
  }, MESA1_ACCREDITATION_POLICY);
  const record = createMesa1EvaluationRecord({
    session: attempt.session,
    snapshot,
    bundle: attempt.bundle,
    decisions: canonicalDecisions,
    auditTrail,
    submittedAt: completedAt,
    evaluatorVersion,
    awardedResult: evaluation,
    accreditationAward: {
      policyVersion: MESA1_ACCREDITATION_POLICY_VERSION,
      ...accreditation,
    },
  });
  return reviewForRecord(record, controller);
}

/** Rebuilds a finished Golden attempt through normal stage submission and checkpoint validation. */
export function restoreMesa1EvaluationReview(value: unknown): Mesa1EvaluationReview {
  const record = validateMesa1EvaluationRecord(value);
  const bundleVersion = `${record.bundle.version.major}.${record.bundle.version.minor}.${record.bundle.version.patch}`;
  const canonicalBundle = resolveMesa1EvaluationBundle(record.bundle.bundleId, bundleVersion);
  if (!canonicalBundle || canonicalBundle.fingerprint !== record.bundle.fingerprint) throw new Error('Stored Mesa 1 Evaluation bundle version is no longer available for review');
  const canonicalVariant = createMesa1CaseVariants(canonicalBundle)
    .find(({ caseDefinition }) => caseDefinition.caseId === record.snapshot.caseId);
  if (!canonicalVariant) throw new Error('Stored Mesa 1 Evaluation case is no longer eligible for review');
  const canonical = createMesa1EvaluationAttemptForBundle(canonicalVariant.variantId, canonicalBundle, record.snapshot.seed, record.snapshot.startedAt);
  if (canonical.attempt.session.sessionId !== record.session.sessionId ||
      canonical.attempt.roster[0]?.caseDefinition.caseId !== record.snapshot.caseId ||
      canonical.attempt.bundleFingerprint !== record.bundle.fingerprint ||
      canonical.attempt.bundleFingerprint !== record.snapshot.bundleFingerprint) {
    throw new Error('Stored Mesa 1 Evaluation does not match its frozen Golden content');
  }

  const activeController = createMesa1Controller(canonical.attempt);
  for (const decision of record.decisions) {
    activeController.submitDecision(createMesa1Decision({ ...decision, submissionState: 'ACTIVE' }), decision.timestamp);
  }
  const validated = restoreMesa1Controller(serializeMesa1Controller(activeController));
  if (!validated.ok) throw new Error(`Stored Mesa 1 Evaluation decisions are invalid: ${validated.reason}`);
  validated.controller.submitEvaluation(record.submittedAt);
  if (validated.controller.getSnapshot().attempt.session.attempts.at(-1)?.state !== 'LOCKED') {
    throw new Error('Stored Mesa 1 Evaluation could not be restored as a locked review');
  }
  return reviewForRecord(record, validated.controller);
}
