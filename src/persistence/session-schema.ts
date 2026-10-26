import type { Session } from '../domain/session';
import { restoreSession } from '../domain/session';

export const SESSION_SCHEMA_VERSION = 1 as const;

export interface SessionEnvelope {
  readonly schemaVersion: typeof SESSION_SCHEMA_VERSION;
  readonly session: Session;
}

export function createSessionEnvelope(session: Session): SessionEnvelope {
  return Object.freeze({ schemaVersion: SESSION_SCHEMA_VERSION, session });
}

export function validateSessionEnvelope(value: unknown): SessionEnvelope {
  if (typeof value !== 'object' || value === null) {
    throw new TypeError('Session envelope must be an object');
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.schemaVersion !== SESSION_SCHEMA_VERSION) {
    throw new Error(`Unsupported session schema version: ${String(candidate.schemaVersion)}`);
  }
  if (typeof candidate.session !== 'object' || candidate.session === null) {
    throw new TypeError('Session envelope is missing a session');
  }

  const session = restoreSession(JSON.stringify(candidate.session));
  return createSessionEnvelope(session);
}
