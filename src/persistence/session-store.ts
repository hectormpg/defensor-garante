import type { SessionId } from '../domain/identifiers';
import type { PlayerMode } from '../domain/modes';
import type { SessionEnvelope } from './session-schema';
import type { EvaluationRecord } from './evaluation-record';

export interface SessionListItem {
  readonly sessionId: SessionId;
  readonly mode: PlayerMode;
}

export interface SessionStore {
  save(record: SessionEnvelope): Promise<void>;
  load(sessionId: SessionId): Promise<SessionEnvelope | null>;
  list(): Promise<readonly SessionListItem[]>;
  /** Delete/reset is permitted for PRACTICE only; EVALUATION records are retained. */
  delete(sessionId: SessionId): Promise<void>;
  saveEvaluation(record: EvaluationRecord): Promise<void>;
  loadEvaluation(sessionId: SessionId): Promise<EvaluationRecord | null>;
}
