import {
  advanceMesa1Session,
  evaluateMesa1Decision,
  isMesa1SubmissionEditable,
  recordMesa1DecisionSubmitted,
  submitMesa1Decision,
  appendMesa1AuditEvent,
  createMesa1Decision,
  type Mesa1AuditEvent,
  type Mesa1CaseSnapshot,
  type Mesa1Decision,
  type Mesa1DecisionEvaluation,
} from '../foundationAdapter';
import type { Mesa1Attempt } from './createMesa1Attempt';
import { createMesa1Attempt } from './createMesa1Attempt';
import { isDecisionSelectionValid, type DecisionCatalog, type StructuredGameDecision } from '../domain/gameInteraction';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { resolveMesa1EvaluationBundle } from '../content/evaluationBundles';
import type { Mesa1LevelId } from '../domain/mesa1Types';
import type { Mesa1EvaluationProfile } from '../domain/caseRoster';

type CheckpointSchemaVersion = 1 | 2;
const EVALUATION_STAGES = Object.freeze([
  { stageId: 'RECEPTION', decisionPointId: 'mesa1-request-triage' },
  { stageId: 'ROUTING', decisionPointId: 'mesa1-area-routing' },
  { stageId: 'SEARCH', decisionPointId: 'mesa1-search-assessment' },
  { stageId: 'RESPONSE', decisionPointId: 'mesa1-response-outcome' },
] as const);

export type Mesa1CheckpointStage = typeof EVALUATION_STAGES[number]['stageId'] | 'FINALIZE';
export type Mesa1RestoreFailureReason = 'UNSUPPORTED_SCHEMA' | 'UNKNOWN_CASE' | 'INTEGRITY_MISMATCH' | 'INVALID_DECISION' | 'INVALID_PROGRESSION' | 'EVALUATION_NOT_ELIGIBLE';
export type Mesa1ControllerRestoreResult =
  | { readonly ok: true; readonly controller: Mesa1Controller }
  | { readonly ok: false; readonly reason: Mesa1RestoreFailureReason };

interface Mesa1ControllerCheckpoint {
  readonly schemaVersion: CheckpointSchemaVersion;
  readonly attemptId: string;
  readonly mode: 'EVALUATION';
  readonly caseId: string;
  readonly caseVersion: string;
  readonly caseFingerprint: string;
  readonly bundleId: string;
  readonly bundleVersion: string;
  readonly bundleFingerprint: string;
  readonly seed: number;
  readonly lifecycle: string;
  readonly unlockedStage: Mesa1CheckpointStage;
  readonly levelId: Mesa1LevelId;
  readonly startedAt: string;
  readonly profile: Mesa1EvaluationProfile;
  readonly variantId: string;
  readonly decisions: readonly Mesa1Decision[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function semanticVersion(value: { readonly major: number; readonly minor: number; readonly patch: number }): string {
  return `${value.major}.${value.minor}.${value.patch}`;
}

function caseFingerprint(variant: Mesa1CaseVariant): string {
  const source = JSON.stringify(variant);
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= BigInt(source.charCodeAt(index));
    hash = (hash * 0x100000001b3n) & 0xffff_ffff_ffff_ffffn;
  }
  return `fnv1a64:${hash.toString(16).padStart(16, '0')}`;
}

function canonicalDecisionForCheckpoint(decision: Mesa1Decision): Mesa1Decision {
  if (!isRecord(decision.selectedValue)) return decision;
  const { requestSummary: _presentationOnly, ...selectedValue } = decision.selectedValue;
  return createMesa1Decision({ ...decision, selectedValue, submissionState: 'SUBMITTED' });
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

function multi(stageId: StructuredGameDecision['stageId'], groupId: string, selectedIds: unknown, allowedIds: readonly string[], allowEmpty = false): boolean {
  if (!Array.isArray(selectedIds) || selectedIds.some((id) => typeof id !== 'string')) return false;
  if (allowEmpty && selectedIds.length === 0) return true;
  return isDecisionSelectionValid(
    { stageId, groupId, kind: 'MULTI', allowedIds } satisfies DecisionCatalog,
    { stageId, groupId, kind: 'MULTI', selectedIds: selectedIds as string[] },
  );
}

function single(stageId: StructuredGameDecision['stageId'], groupId: string, selectedId: unknown, allowedIds: readonly string[]): boolean {
  return typeof selectedId === 'string' && isDecisionSelectionValid(
    { stageId, groupId, kind: 'SINGLE', allowedIds } satisfies DecisionCatalog,
    { stageId, groupId, kind: 'SINGLE', selectedId },
  );
}

function validateStructuredEvaluationDecision(decision: Mesa1Decision, variant: Mesa1CaseVariant, expectedPoint: string): boolean {
  if (decision.caseId !== variant.caseDefinition.caseId || decision.decisionPointId !== expectedPoint || decision.submissionState !== 'SUBMITTED' || Number.isNaN(Date.parse(decision.timestamp)) || !isRecord(decision.selectedValue)) return false;
  const value = decision.selectedValue;
  if (expectedPoint === 'mesa1-search-recovery') {
    const allowedActionIds = variant.options.searchRecoveryActions?.map(({ id }) => id);
    return decision.decisionType === 'CLASSIFICATION' && hasExactKeys(value, ['actionId']) &&
      typeof value.actionId === 'string' && Array.isArray(allowedActionIds) && allowedActionIds.length > 0 &&
      allowedActionIds.includes(value.actionId);
  }
  const stage = EVALUATION_STAGES.find(({ decisionPointId }) => decisionPointId === expectedPoint)?.stageId;
  if (stage === 'RECEPTION') {
    if (decision.decisionType !== 'CLASSIFICATION' || !hasExactKeys(value, ['requestedInformationIds', 'clarificationAssessment', 'clarificationNeeded', 'competence', 'alreadyPublic'])) return false;
    const clarificationIds = variant.options.clarification.map(({ id }) => id);
    return multi('RECEPTION', 'requested-information', value.requestedInformationIds, variant.requestedInformationOptions.map(({ id }) => id)) &&
      single('RECEPTION', 'clarification', value.clarificationAssessment, clarificationIds) &&
      single('RECEPTION', 'competence', value.competence, variant.options.competence.map(({ id }) => id)) &&
      single('RECEPTION', 'publication', value.alreadyPublic, variant.options.publication.map(({ id }) => id)) &&
      value.clarificationNeeded === (value.clarificationAssessment === 'CLARIFICATION_NEEDED');
  }
  if (stage === 'ROUTING') {
    return decision.decisionType === 'ROUTING' && hasExactKeys(value, ['selectedAreaIds']) &&
      multi('ROUTING', 'custodial-areas', value.selectedAreaIds, variant.options.areas.map(({ id }) => id));
  }
  if (stage === 'SEARCH') {
    if (decision.decisionType !== 'CLASSIFICATION' || !hasExactKeys(value, ['assessment', 'searchGapIds', 'requestedAction']) || !Array.isArray(value.searchGapIds) || typeof value.requestedAction !== 'string') return false;
    const assessmentValid = single('SEARCH', 'search-assessment', value.assessment, variant.options.searchAssessments.map(({ id }) => id));
    const gapsValid = multi('SEARCH', 'search-gaps', value.searchGapIds, variant.options.searchGaps.map(({ id }) => id), value.assessment === 'SUFFICIENT');
    return assessmentValid && gapsValid &&
      (value.requestedAction === '' || value.requestedAction === 'REQUEST_ADDITIONAL_SEARCH' || value.requestedAction === 'CLARIFY_SEARCH_RECORD') &&
      (value.assessment === 'SUFFICIENT' ? value.searchGapIds.length === 0 && value.requestedAction === '' : value.searchGapIds.length > 0 && value.requestedAction !== '');
  }
  if (stage === 'RESPONSE') {
    return decision.decisionType === 'RESOLUTION' && hasExactKeys(value, ['outcome', 'targetLevel']) &&
      single('RESPONSE', 'response-outcome', value.outcome, variant.options.responseOutcomes.map(({ id }) => id)) &&
      value.targetLevel === (value.outcome === 'CONTINUE_TO_MESA2' ? 'MESA2' : 'MESA1');
  }
  return false;
}

function decisionPointsFor(variant: Mesa1CaseVariant, decisions: readonly Mesa1Decision[]): readonly string[] {
  const search = decisions.find(({ decisionPointId }) => decisionPointId === 'mesa1-search-assessment');
  const searchValue = search && isRecord(search.selectedValue) ? search.selectedValue : undefined;
  const requiresRecovery = (variant.options.searchRecoveryActions?.length ?? 0) > 0 && searchValue?.assessment === 'INSUFFICIENT';
  return Object.freeze([
    'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment',
    ...(requiresRecovery ? ['mesa1-search-recovery'] : []),
    'mesa1-response-outcome',
  ]);
}

function checkpointSchemaVersion(variant: Mesa1CaseVariant): CheckpointSchemaVersion {
  return (variant.options.searchRecoveryActions?.length ?? 0) > 0 ? 2 : 1;
}

function nextStageFor(variant: Mesa1CaseVariant, decisions: readonly Mesa1Decision[]): Mesa1CheckpointStage {
  const point = decisionPointsFor(variant, decisions)[decisions.length];
  if (point === 'mesa1-request-triage') return 'RECEPTION';
  if (point === 'mesa1-area-routing') return 'ROUTING';
  if (point === 'mesa1-search-assessment' || point === 'mesa1-search-recovery') return 'SEARCH';
  if (point === 'mesa1-response-outcome') return 'RESPONSE';
  return 'FINALIZE';
}

function structuredDecisionSequenceIsValid(variant: Mesa1CaseVariant, decisions: readonly Mesa1Decision[], requireComplete: boolean): boolean {
  const points = decisionPointsFor(variant, decisions);
  if (decisions.length > points.length || (requireComplete && decisions.length !== points.length)) return false;
  return decisions.every((decision, index) => {
    const expectedPoint = points[index];
    return expectedPoint !== undefined && validateStructuredEvaluationDecision(decision, variant, expectedPoint);
  });
}

function structuredEvaluationDecisionsAreValid(attempt: Mesa1Attempt, decisions: readonly Mesa1Decision[]): boolean {
  const structuredVariants = attempt.roster.filter((variant) => variant.expectedDecisions !== undefined);
  if (structuredVariants.length === 0) return true;
  if (decisions.some(({ caseId }) => !structuredVariants.some((variant) => variant.caseDefinition.caseId === caseId))) return false;
  return structuredVariants.every((variant) => {
    const caseDecisions = decisions.filter(({ caseId }) => caseId === variant.caseDefinition.caseId);
    return structuredDecisionSequenceIsValid(variant, caseDecisions, true);
  });
}

export interface Mesa1ControllerSnapshot {
  readonly attempt: Mesa1Attempt;
  readonly decisions: readonly Mesa1Decision[];
  readonly auditTrail: readonly Mesa1AuditEvent[];
}

export class Mesa1Controller {
  private snapshot: Mesa1ControllerSnapshot;

  constructor(attempt: Mesa1Attempt) {
    const auditTrail = appendMesa1AuditEvent([], {
      sessionId: attempt.session.sessionId,
      type: 'SESSION_STARTED',
      occurredAt: attempt.startedAt,
      payload: { levelId: attempt.levelId, seed: attempt.seed },
    });
    this.snapshot = Object.freeze({
      attempt,
      decisions: Object.freeze([]),
      auditTrail,
    });
  }

  getSnapshot(): Mesa1ControllerSnapshot {
    return this.snapshot;
  }

  submitDecision(decision: Mesa1Decision, submittedAt: string): Mesa1Decision {
    const { attempt, decisions, auditTrail } = this.snapshot;
    if (!isMesa1SubmissionEditable(attempt.session)) {
      throw new Error(`Mesa 1 attempt is not editable while its session is ${attempt.session.attempts.at(-1)?.state}`);
    }
    if (!attempt.roster.some((variant) => variant.caseDefinition.caseId === decision.caseId)) {
      throw new Error('Decision case is not part of the frozen Mesa 1 attempt roster');
    }
    const variant = attempt.roster.find((item) => item.caseDefinition.caseId === decision.caseId)!;
    const structuredCase = attempt.mode === 'EVALUATION' && variant.expectedDecisions !== undefined;
    let expectedPoint: string | undefined;
    if (structuredCase) {
      const submitted = decisions.filter((item) => item.caseId === decision.caseId);
      if (!structuredDecisionSequenceIsValid(variant, submitted, false)) {
        throw new Error('Existing Evaluation decisions do not match the structured case catalog');
      }
      const expectedPoints = decisionPointsFor(variant, submitted);
      if (!submitted.every((existing, index) => {
        const point = expectedPoints[index];
        return point !== undefined && validateStructuredEvaluationDecision(existing, variant, point);
      })) {
        throw new Error('Existing Evaluation decisions do not match the structured case catalog');
      }
      expectedPoint = expectedPoints[submitted.length];
      if (decision.decisionPointId !== expectedPoint) {
        throw new Error('Evaluation stages must be submitted once in order');
      }
    }
    if (decisions.some((existing) => existing.decisionId === decision.decisionId)) {
      throw new Error(`Decision ${decision.decisionId} was already submitted`);
    }

    const rawSubmitted = submitMesa1Decision(decision, submittedAt);
    const submitted = structuredCase ? canonicalDecisionForCheckpoint(rawSubmitted) : rawSubmitted;
    if (structuredCase && (!expectedPoint || !validateStructuredEvaluationDecision(submitted, variant, expectedPoint))) {
      throw new Error('Evaluation decision does not match the structured case catalog');
    }
    this.snapshot = Object.freeze({
      attempt,
      decisions: Object.freeze([...decisions, submitted]),
      auditTrail: recordMesa1DecisionSubmitted(auditTrail, attempt.session.sessionId, submitted, submittedAt),
    });
    return submitted;
  }

  evaluateDecision(snapshot: Mesa1CaseSnapshot, decision: Mesa1Decision): Mesa1DecisionEvaluation {
    if (!this.snapshot.decisions.some((submitted) => submitted.decisionId === decision.decisionId)) {
      throw new Error('Mesa 1 decisions must be submitted before evaluation');
    }
    if (this.snapshot.attempt.mode === 'EVALUATION' && this.snapshot.attempt.session.attempts.at(-1)?.state !== 'LOCKED') {
      throw new Error('Evaluation feedback is available only after the attempt is submitted and locked');
    }
    return evaluateMesa1Decision(snapshot, decision, this.snapshot.attempt.bundle, this.snapshot.attempt.mode);
  }

  canFinalizeEvaluation(): boolean {
    const { attempt, decisions } = this.snapshot;
    return attempt.mode === 'EVALUATION' && isMesa1SubmissionEditable(attempt.session) && decisions.length > 0 &&
      structuredEvaluationDecisionsAreValid(attempt, decisions) &&
      !attempt.roster.some((variant) => variant.expectedDecisions && decisionPointsFor(variant, decisions.filter(({ caseId }) => caseId === variant.caseDefinition.caseId)).some((point) => !decisions.some((decision) => decision.caseId === variant.caseDefinition.caseId && decision.decisionPointId === point)));
  }

  submitEvaluation(submittedAt: string): void {
    const { attempt, decisions, auditTrail } = this.snapshot;
    if (attempt.mode !== 'EVALUATION') throw new Error('Only an Evaluation attempt can be submitted as an evaluation');
    if (decisions.length === 0) throw new Error('Evaluation requires at least one submitted decision');
    if (!this.canFinalizeEvaluation()) {
      throw new Error('Evaluation requires all structured stages before final submission');
    }
    const submitted = advanceMesa1Session(attempt.session, 'SUBMIT');
    const locked = advanceMesa1Session(submitted, 'LOCK');
    const completedAuditTrail = appendMesa1AuditEvent(auditTrail, {
      sessionId: attempt.session.sessionId,
      type: 'EVALUATION_COMPLETED',
      occurredAt: submittedAt,
      payload: { decisionCount: decisions.length },
    });
    this.snapshot = Object.freeze({
      attempt: Object.freeze({ ...attempt, session: locked }),
      decisions,
      auditTrail: completedAuditTrail,
    });
  }

  completeEvaluationReview(): void {
    const { attempt } = this.snapshot;
    if (attempt.mode !== 'EVALUATION' || attempt.session.attempts.at(-1)?.state !== 'LOCKED') {
      throw new Error('Only a locked Evaluation can enter completed review');
    }
    const reviewOnly = advanceMesa1Session(attempt.session, 'VIEW_RESULTS');
    const completed = advanceMesa1Session(reviewOnly, 'COMPLETE');
    this.snapshot = Object.freeze({
      ...this.snapshot,
      attempt: Object.freeze({ ...attempt, session: completed }),
    });
  }

  requestEquivalentPracticeAttempt(seed: number, startedAt?: string): Mesa1Attempt {
    const { attempt } = this.snapshot;
    if (attempt.mode !== 'PRACTICE') throw new Error('Evaluation roster is immutable after the attempt starts');
    return createMesa1Attempt({
      mode: 'PRACTICE',
      levelId: attempt.levelId,
      seed,
      bundle: attempt.bundle,
      profile: attempt.profile,
      caseVariants: attempt.caseCatalog,
      ...(startedAt === undefined ? {} : { startedAt }),
    });
  }
}

export function createMesa1Controller(attempt: Mesa1Attempt): Mesa1Controller {
  return new Mesa1Controller(attempt);
}

/** Active checkpoint only; the immutable final Evaluation record remains separate. */
export function serializeMesa1Controller(controller: Mesa1Controller): string {
  const { attempt, decisions } = controller.getSnapshot();
  if (attempt.mode !== 'EVALUATION' || attempt.session.attempts.at(-1)?.state !== 'ACTIVE') throw new Error('Only active Evaluation attempts may be checkpointed');
  if (attempt.roster.length !== 1) throw new Error('Only one structured case can be checkpointed in this Mesa 1 Evaluation');
  const variant = attempt.roster[0];
  const normalizedDecisions = decisions.map(canonicalDecisionForCheckpoint);
  if (!structuredDecisionSequenceIsValid(variant, normalizedDecisions, false)) throw new Error('Cannot checkpoint an invalid or out-of-order submitted decision');
  const checkpoint: Mesa1ControllerCheckpoint = {
    schemaVersion: checkpointSchemaVersion(variant),
    attemptId: attempt.attemptId,
    mode: 'EVALUATION',
    caseId: variant.caseDefinition.caseId,
    caseVersion: semanticVersion(variant.caseDefinition.version),
    caseFingerprint: caseFingerprint(variant),
    bundleId: attempt.bundle.bundleId,
    bundleVersion: semanticVersion(attempt.bundle.version),
    bundleFingerprint: attempt.bundleFingerprint,
    seed: attempt.seed,
    lifecycle: attempt.session.attempts.at(-1)!.state,
    unlockedStage: nextStageFor(variant, normalizedDecisions),
    levelId: attempt.levelId,
    startedAt: attempt.startedAt,
    profile: attempt.profile,
    variantId: variant.variantId,
    decisions: normalizedDecisions,
  };
  return JSON.stringify(checkpoint);
}

export function restoreMesa1Controller(serialized: string): Mesa1ControllerRestoreResult {
  let value: unknown;
  try { value = JSON.parse(serialized); } catch { return { ok: false, reason: 'INTEGRITY_MISMATCH' }; }
  if (!isRecord(value)) return { ok: false, reason: 'INTEGRITY_MISMATCH' };
  if (value.schemaVersion !== 1 && value.schemaVersion !== 2) return { ok: false, reason: 'UNSUPPORTED_SCHEMA' };
  if (!hasExactKeys(value, ['schemaVersion', 'attemptId', 'mode', 'caseId', 'caseVersion', 'caseFingerprint', 'bundleId', 'bundleVersion', 'bundleFingerprint', 'seed', 'lifecycle', 'unlockedStage', 'levelId', 'startedAt', 'profile', 'variantId', 'decisions']) ||
      !Array.isArray(value.decisions) || value.mode !== 'EVALUATION' || typeof value.caseId !== 'string' || typeof value.attemptId !== 'string' || typeof value.caseVersion !== 'string' || typeof value.caseFingerprint !== 'string' || typeof value.bundleId !== 'string' || typeof value.bundleVersion !== 'string' || typeof value.bundleFingerprint !== 'string' || !Number.isSafeInteger(value.seed) || value.lifecycle !== 'ACTIVE' || !['UT_FOUNDATIONS', 'UT_APPLICATION'].includes(String(value.levelId)) || typeof value.startedAt !== 'string' || typeof value.variantId !== 'string' || !isRecord(value.profile)) {
    return { ok: false, reason: 'INTEGRITY_MISMATCH' };
  }

  const bundle = resolveMesa1EvaluationBundle(value.bundleId, value.bundleVersion);
  if (!bundle) return { ok: false, reason: 'EVALUATION_NOT_ELIGIBLE' };
  if (bundle.fingerprint !== value.bundleFingerprint) return { ok: false, reason: 'INTEGRITY_MISMATCH' };
  const canonicalVariants = createMesa1CaseVariants(bundle);
  const variant = canonicalVariants.find(({ variantId, caseDefinition }) => variantId === value.variantId && caseDefinition.caseId === value.caseId);
  if (!variant) return { ok: false, reason: 'UNKNOWN_CASE' };
  if (semanticVersion(variant.caseDefinition.version) !== value.caseVersion || caseFingerprint(variant) !== value.caseFingerprint) return { ok: false, reason: 'INTEGRITY_MISMATCH' };
  if (value.schemaVersion !== checkpointSchemaVersion(variant)) return { ok: false, reason: 'UNSUPPORTED_SCHEMA' };
  let attempt: Mesa1Attempt;
  try {
    attempt = createMesa1Attempt({
      mode: 'EVALUATION', levelId: value.levelId as Mesa1LevelId, seed: value.seed as number, bundle,
      profile: value.profile as unknown as Mesa1EvaluationProfile, caseVariants: canonicalVariants, startedAt: value.startedAt,
    });
  } catch { return { ok: false, reason: 'EVALUATION_NOT_ELIGIBLE' }; }
  if (attempt.attemptId !== value.attemptId || attempt.roster.length !== 1 || attempt.roster[0].variantId !== variant.variantId || attempt.session.attempts.at(-1)?.state !== value.lifecycle) return { ok: false, reason: 'INTEGRITY_MISMATCH' };
  const eligibility = evaluateMesa1CaseEvaluationEligibility(variant, bundle, attempt.seed);
  if (!eligibility.eligible) return { ok: false, reason: 'EVALUATION_NOT_ELIGIBLE' };
  const expectedPoints = decisionPointsFor(variant, value.decisions as Mesa1Decision[]);
  if (value.decisions.length > expectedPoints.length || value.unlockedStage !== nextStageFor(variant, value.decisions as Mesa1Decision[])) return { ok: false, reason: 'INVALID_PROGRESSION' };

  const controller = createMesa1Controller(attempt);
  const decisionIds = new Set<string>();
  for (const [index, saved] of value.decisions.entries()) {
    const expectedPoint = expectedPoints[index];
    if (!expectedPoint || !isRecord(saved) || !hasExactKeys(saved, ['decisionId', 'caseId', 'decisionPointId', 'decisionType', 'selectedValue', 'timestamp', 'submissionState']) || saved.submissionState !== 'SUBMITTED' || typeof saved.timestamp !== 'string' || typeof saved.decisionId !== 'string' || decisionIds.has(saved.decisionId)) return { ok: false, reason: 'INVALID_PROGRESSION' };
    let decision: Mesa1Decision;
    try { decision = createMesa1Decision(saved as unknown as Parameters<typeof createMesa1Decision>[0]); } catch { return { ok: false, reason: 'INVALID_DECISION' }; }
    if (!validateStructuredEvaluationDecision(decision, variant, expectedPoint)) return { ok: false, reason: 'INVALID_DECISION' };
    decisionIds.add(decision.decisionId);
    try { controller.submitDecision(createMesa1Decision({ ...decision, submissionState: 'ACTIVE' }), decision.timestamp); }
    catch { return { ok: false, reason: 'INVALID_PROGRESSION' }; }
  }
  return { ok: true, controller };
}
