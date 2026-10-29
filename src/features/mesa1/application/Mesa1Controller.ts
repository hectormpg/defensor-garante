import {
  advanceMesa1Session,
  evaluateMesa1Decision,
  isMesa1SubmissionEditable,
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

const STRUCTURED_EVALUATION_POINTS = Object.freeze([
  'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-response-outcome',
]);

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
    const structuredCase = attempt.mode === 'EVALUATION' && attempt.roster.find((variant) => variant.caseDefinition.caseId === decision.caseId)?.expectedDecisions;
    if (structuredCase) {
      const submitted = decisions.filter((item) => item.caseId === decision.caseId);
      if (decision.decisionPointId !== STRUCTURED_EVALUATION_POINTS[submitted.length]) {
        throw new Error('Evaluation stages must be submitted once in order');
      }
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
    if (this.snapshot.attempt.mode === 'EVALUATION' && this.snapshot.attempt.session.attempts.at(-1)?.state !== 'LOCKED') {
      throw new Error('Evaluation feedback is available only after the attempt is submitted and locked');
    }
    return evaluateMesa1Decision(snapshot, decision, this.snapshot.attempt.bundle, this.snapshot.attempt.mode);
  }

  submitEvaluation(submittedAt: string): void {
    const { attempt, decisions, auditTrail } = this.snapshot;
    if (attempt.mode !== 'EVALUATION') throw new Error('Only an Evaluation attempt can be submitted as an evaluation');
    if (decisions.length === 0) throw new Error('Evaluation requires at least one submitted decision');
    if (attempt.roster.some((variant) => variant.expectedDecisions && STRUCTURED_EVALUATION_POINTS.some((point) => !decisions.some((decision) => decision.caseId === variant.caseDefinition.caseId && decision.decisionPointId === point)))) {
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
