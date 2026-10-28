import type { CaseDefinition } from '../../cases/case-definition';
import { validateCaseDefinition, type CaseValidationResult } from '../../cases/validate-case';
import type { CaseSnapshot } from '../../cases/case-snapshot';
import type { CaseId, CompetencyId, KnowledgeBundleId, RuleId, SessionId, SourceId } from '../../domain/identifiers';
import { createCaseId, createCompetencyId, createRuleId } from '../../domain/identifiers';
import type { Decision } from '../../domain/decisions';
import type { PlayerMode } from '../../domain/modes';
import type { SemanticVersion } from '../../domain/version';
import { createSemanticVersion } from '../../domain/version';
import { evaluateDecision, type DecisionEvaluation } from '../../engine/evaluate-decision';
import type { SessionEvaluation } from '../../engine/evaluate-session';
import { createSeededRandom, type SeededRandom } from '../../engine/seed';
import type { ScoreResult } from '../../engine/scoring';
import type { KnowledgeBundle } from '../../knowledge/bundle';
import { calculateBundleFingerprint } from '../../knowledge/bundle';
import { validateAndFreezeKnowledgeBundle, type ValidatedKnowledgeBundle } from '../../knowledge/validated-bundle';
import type { EvaluationRecord } from '../../persistence/evaluation-record';
import type { SessionStore } from '../../persistence/session-store';

export type Mesa1CaseId = CaseId;
export type Mesa1CaseValidationResult = CaseValidationResult;
export type Mesa1CompetencyId = CompetencyId;
export type Mesa1KnowledgeBundleId = KnowledgeBundleId;
export type Mesa1RuleId = RuleId;
export type Mesa1SessionId = SessionId;
export type Mesa1SourceId = SourceId;
export type Mesa1Mode = PlayerMode;
export type Mesa1CaseDefinition = CaseDefinition;
export type Mesa1CaseSnapshot = CaseSnapshot;
export type Mesa1Decision = Decision;
export type Mesa1KnowledgeBundle = KnowledgeBundle;
export type Mesa1ValidatedKnowledgeBundle = ValidatedKnowledgeBundle;
export type Mesa1DecisionEvaluation = DecisionEvaluation;
export type Mesa1SessionEvaluation = SessionEvaluation;
export type Mesa1ScoreResult = ScoreResult;
export type Mesa1EvaluationRecord = EvaluationRecord;
export type Mesa1SessionStore = SessionStore;
export type Mesa1SeededRandom = SeededRandom;
export type Mesa1SemanticVersion = SemanticVersion;

export const createMesa1CompetencyId = createCompetencyId;
export const createMesa1CaseId = createCaseId;
export const createMesa1SemanticVersion = createSemanticVersion;
export const createMesa1RuleId = createRuleId;
export const createMesa1Random = createSeededRandom;
export const calculateMesa1BundleFingerprint = calculateBundleFingerprint;

export function validateMesa1KnowledgeBundle(bundle: KnowledgeBundle): ValidatedKnowledgeBundle {
  return validateAndFreezeKnowledgeBundle(bundle);
}

export function validateMesa1CaseDefinition(
  definition: CaseDefinition,
  bundle: KnowledgeBundle,
  existingCases: readonly CaseDefinition[] = [],
): CaseValidationResult {
  return validateCaseDefinition(definition, { existingCases, knowledgeBundles: [bundle] });
}

export function evaluateMesa1Decision(
  snapshot: CaseSnapshot,
  decision: Decision,
  bundle: KnowledgeBundle,
  mode: Mesa1Mode,
): DecisionEvaluation {
  return evaluateDecision(snapshot, decision, validateMesa1KnowledgeBundle(bundle), mode);
}

export { evaluateSession as evaluateMesa1Session } from '../../engine/evaluate-session';
export { createEvaluationRecord as createMesa1EvaluationRecord, validateEvaluationRecord as validateMesa1EvaluationRecord } from '../../persistence/evaluation-record';
export { createBrowserSessionStore as createMesa1SessionStore } from '../../persistence/browser-session-store';
