import type { AuditEvent } from '../audit/audit-event';
import type { CaseSnapshot } from '../cases/case-snapshot';
import type { Decision } from '../domain/decisions';
import type { Session } from '../domain/session';
import type { SessionEvaluation } from '../engine/evaluate-session';
import { restoreSession } from '../domain/session';
import { createCaseSnapshot } from '../cases/case-snapshot';
import type { CaseDefinition } from '../cases/case-definition';
import { createDecision } from '../domain/decisions';
import type { KnowledgeBundle } from '../knowledge/bundle';
import { validateAndFreezeKnowledgeBundle, type ValidatedKnowledgeBundle } from '../knowledge/validated-bundle';
import { validateKnowledgeBundle } from '../knowledge/validate-bundle';
import { validateCaseDefinition } from '../cases/validate-case';

export const EVALUATION_RECORD_SCHEMA_VERSION = 2 as const;

export interface EvaluationAccreditationAward {
  readonly policyVersion: string;
  readonly accredited: boolean;
  readonly globalScore: number;
  readonly globalMinimum: number;
  readonly failedCompetencyIds: readonly string[];
  readonly blockingRuleIds: readonly string[];
}

export interface EvaluationRecordInput {
  readonly session: Session;
  readonly snapshot: CaseSnapshot;
  readonly bundle: KnowledgeBundle;
  readonly decisions: readonly Decision[];
  readonly auditTrail: readonly AuditEvent[];
  readonly submittedAt: string;
  readonly evaluatorVersion: string;
  readonly awardedResult: SessionEvaluation;
  readonly accreditationAward?: EvaluationAccreditationAward;
}

export interface EvaluationRecord extends Omit<EvaluationRecordInput, 'bundle'> {
  readonly bundle: ValidatedKnowledgeBundle;
  readonly schemaVersion: typeof EVALUATION_RECORD_SCHEMA_VERSION;
  readonly recordFingerprint: string;
}

function cloneAndFreeze<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(cloneAndFreeze)) as T;
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cloneAndFreeze(item)]))) as T;
  }
  return value;
}

function recordContent(input: EvaluationRecordInput): string {
  return JSON.stringify({
    session: input.session,
    snapshot: input.snapshot,
    bundle: input.bundle,
    decisions: input.decisions,
    auditTrail: input.auditTrail,
    submittedAt: input.submittedAt,
    evaluatorVersion: input.evaluatorVersion,
    awardedResult: input.awardedResult,
    ...(input.accreditationAward === undefined ? {} : { accreditationAward: input.accreditationAward }),
  });
}

function hash(text: string): string {
  let value = 0xcbf29ce484222325n;
  const mask = 0xffff_ffff_ffff_ffffn;
  for (let index = 0; index < text.length; index += 1) {
    value ^= BigInt(text.charCodeAt(index));
    value = (value * 0x100000001b3n) & mask;
  }
  return `fnv1a64:${value.toString(16).padStart(16, '0')}`;
}

function assertRecord(input: EvaluationRecordInput): void {
  if (input.session.mode !== 'EVALUATION' || input.session.attempts.at(-1)?.state !== 'LOCKED') {
    throw new TypeError('Evaluation record requires a locked EVALUATION session');
  }
  if (input.decisions.length === 0) throw new TypeError('Evaluation record must include submitted decisions');
  if (Number.isNaN(Date.parse(input.submittedAt))) throw new TypeError('submittedAt must be valid');
  if (typeof input.evaluatorVersion !== 'string' || input.evaluatorVersion.length === 0) throw new TypeError('Evaluation record must include its evaluator version');
  const awarded = input.awardedResult;
  if (input.evaluatorVersion === 'mesa1-evaluator-v2' && (!Array.isArray(awarded?.rawFindings) || !Array.isArray(awarded?.effectiveFindings) || !Array.isArray(awarded?.causalResolutions) || !Array.isArray(awarded?.rawCompetencyProfile))) {
    throw new TypeError('Evaluator v2 records require raw/effective findings and causal audit data');
  }
  if (!awarded || !Number.isFinite(awarded.globalScore) || awarded.globalScore < 0 || awarded.globalScore > 100 ||
    awarded.caseId !== input.snapshot.caseId || awarded.seed !== input.snapshot.seed ||
    awarded.bundleFingerprint !== input.bundle.fingerprint ||
    awarded.caseVersion.major !== input.snapshot.caseVersion.major || awarded.caseVersion.minor !== input.snapshot.caseVersion.minor || awarded.caseVersion.patch !== input.snapshot.caseVersion.patch ||
    awarded.completedAt !== input.submittedAt || !Array.isArray(awarded.ruleEvaluations) || !Array.isArray(awarded.findings) || !Array.isArray(awarded.trace)) {
    throw new TypeError('Evaluation record awarded result does not match its submitted case, bundle or completion');
  }
  if (input.accreditationAward && (input.accreditationAward.policyVersion.length === 0 ||
    input.accreditationAward.globalScore !== awarded.globalScore ||
    !Number.isFinite(input.accreditationAward.globalMinimum) ||
    typeof input.accreditationAward.accredited !== 'boolean')) {
    throw new TypeError('Evaluation record accreditation award does not match its awarded result');
  }
  if (input.snapshot.caseId !== input.decisions[0]?.caseId) throw new TypeError('Decision case does not match snapshot');
  if (
    input.snapshot.bundleId !== input.bundle.bundleId ||
    input.snapshot.bundleVersion.major !== input.bundle.version.major ||
    input.snapshot.bundleVersion.minor !== input.bundle.version.minor ||
    input.snapshot.bundleVersion.patch !== input.bundle.version.patch ||
    input.snapshot.bundleFingerprint !== input.bundle.fingerprint
  ) throw new TypeError('Evaluation bundle does not match snapshot');
  const bundleValidation = validateKnowledgeBundle(input.bundle);
  if (!bundleValidation.valid) throw new TypeError(`Evaluation bundle is invalid: ${bundleValidation.errors.join('; ')}`);
  const caseValidation = validateCaseDefinition(input.snapshot.caseDefinition, {
    existingCases: [],
    knowledgeBundles: [input.bundle],
  });
  if (!caseValidation.valid) throw new TypeError(`Evaluation case is invalid: ${caseValidation.errors.join('; ')}`);
  for (const decision of input.decisions) {
    if (decision.caseId !== input.snapshot.caseId || !['SUBMITTED', 'LOCKED', 'REVIEW_ONLY', 'COMPLETED'].includes(decision.submissionState)) {
      throw new TypeError('Evaluation record contains an unsubmitted or mismatched decision');
    }
  }
  if (input.auditTrail.some((event) => event.sessionId !== input.session.sessionId)) {
    throw new TypeError('Evaluation audit trail must belong to its session');
  }
  for (const decision of input.decisions) {
    const hasSubmissionEvent = input.auditTrail.some((event) =>
      event.type === 'DECISION_SUBMITTED' && event.payload?.decisionId === decision.decisionId,
    );
    if (!hasSubmissionEvent) throw new TypeError(`Evaluation audit trail is missing decision ${decision.decisionId}`);
  }
}

export function createEvaluationRecord(input: EvaluationRecordInput): EvaluationRecord {
  assertRecord(input);
  const frozen = cloneAndFreeze({ ...input, bundle: validateAndFreezeKnowledgeBundle(input.bundle) });
  return Object.freeze({
    ...frozen,
    schemaVersion: EVALUATION_RECORD_SCHEMA_VERSION,
    recordFingerprint: hash(recordContent(frozen)),
  });
}

export function validateEvaluationRecord(value: unknown): EvaluationRecord {
  if (typeof value !== 'object' || value === null) throw new TypeError('Evaluation record must be an object');
  const candidate = value as Record<string, unknown>;
  if (candidate.schemaVersion !== EVALUATION_RECORD_SCHEMA_VERSION) {
    throw new Error(`Unsupported evaluation record schema: ${String(candidate.schemaVersion)}`);
  }
  for (const key of ['session', 'snapshot', 'bundle', 'decisions', 'auditTrail', 'evaluatorVersion', 'awardedResult'] as const) {
    if (candidate[key] === undefined || candidate[key] === null) throw new TypeError(`Evaluation record is missing ${key}`);
  }
  if (!Array.isArray(candidate.decisions) || candidate.decisions.length === 0) {
    throw new TypeError('Evaluation record must include submitted decisions');
  }
  if (!Array.isArray(candidate.auditTrail)) throw new TypeError('Evaluation record auditTrail must be an array');
  const bundle = validateAndFreezeKnowledgeBundle(candidate.bundle as KnowledgeBundle);
  const snapshotValue = candidate.snapshot as CaseSnapshot;
  const snapshot = createCaseSnapshot({
    caseDefinition: snapshotValue.caseDefinition as CaseDefinition,
    knowledgeBundle: bundle,
    seed: snapshotValue.seed,
    startedAt: snapshotValue.startedAt,
    syntheticValues: snapshotValue.syntheticValues,
    ...(snapshotValue.optionOrder === undefined ? {} : { optionOrder: snapshotValue.optionOrder }),
    decisionsSubmitted: snapshotValue.decisionsSubmitted,
  });
  const input = {
    session: restoreSession(JSON.stringify(candidate.session)),
    snapshot,
    bundle,
    decisions: (candidate.decisions as Decision[]).map((decision) => createDecision(decision as never)),
    auditTrail: candidate.auditTrail as AuditEvent[],
    submittedAt: candidate.submittedAt as string,
    evaluatorVersion: candidate.evaluatorVersion as string,
    awardedResult: candidate.awardedResult as SessionEvaluation,
    ...(candidate.accreditationAward === undefined ? {} : { accreditationAward: candidate.accreditationAward as EvaluationAccreditationAward }),
  };
  const record = createEvaluationRecord(input);
  if (candidate.recordFingerprint !== record.recordFingerprint) throw new Error('Evaluation record fingerprint mismatch');
  return record;
}

export function calculateEvaluationRecordFingerprint(record: EvaluationRecordInput): string {
  return hash(recordContent(record));
}
