import type { CaseSnapshot } from '../../cases/case-snapshot';
import type { Decision } from '../../domain/decisions';
import type { KnowledgeBundle } from '../../knowledge/bundle';
import { validateAndFreezeKnowledgeBundle } from '../../knowledge/validated-bundle';
import { evaluateDecision, type DecisionEvaluation } from '../../engine/evaluate-decision';
import { createSeededRandom } from '../../engine/seed';
import type { Mesa1Mode } from './domain/mesa1Types';

export type {
  Mesa1CaseDefinition,
  Mesa1CaseSnapshot,
  Mesa1Decision,
  Mesa1DecisionEvaluation,
  Mesa1EvaluationRecord,
  Mesa1KnowledgeBundle,
  Mesa1LevelId,
  Mesa1Mode,
  Mesa1ScoreResult,
  Mesa1SessionEvaluation,
  Mesa1SessionStore,
  Mesa1ValidatedKnowledgeBundle,
} from './domain/mesa1Types';

export const createMesa1Random = createSeededRandom;

export function validateMesa1KnowledgeBundle(bundle: KnowledgeBundle) {
  return validateAndFreezeKnowledgeBundle(bundle);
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
