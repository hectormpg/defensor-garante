import {
  evaluateMesa1Decision,
  recordMesa1DecisionSubmitted,
  submitMesa1Decision,
  appendMesa1AuditEvent,
  type Mesa1AuditEvent,
  type Mesa1CaseSnapshot,
  type Mesa1Decision,
  type Mesa1DecisionEvaluation,
} from '../foundationAdapter';
import type { Mesa1Attempt } from './createMesa1Attempt';
import { createMesa1Attempt } from './createMesa1Attempt';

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
    if (!attempt.roster.some((variant) => variant.caseDefinition.caseId === decision.caseId)) {
      throw new Error('Decision case is not part of the frozen Mesa 1 attempt roster');
    }
    if (decisions.some((existing) => existing.decisionId === decision.decisionId)) {
      throw new Error(`Decision ${decision.decisionId} was already submitted`);
    }

    const submitted = submitMesa1Decision(decision, submittedAt);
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
    return evaluateMesa1Decision(snapshot, decision, this.snapshot.attempt.bundle, this.snapshot.attempt.mode);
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
