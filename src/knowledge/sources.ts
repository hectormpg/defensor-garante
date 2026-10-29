import type { SourceId } from '../domain/identifiers';

export type LegalSourceKind = 'LAW' | 'REGULATION' | 'GUIDELINE' | 'CRITERION' | 'OTHER' | 'INSTITUTIONAL_PROCESS';
export type LegalSourceStatus = 'IN_FORCE' | 'HISTORICAL' | 'REPEALED' | 'UNKNOWN';

export interface TemporalScope {
  readonly effectiveFrom?: string;
  readonly effectiveTo?: string;
}

export interface LegalSourceInput {
  readonly sourceId: SourceId;
  readonly title: string;
  readonly jurisdiction: string;
  readonly issuer: string;
  readonly kind: LegalSourceKind;
  readonly status: LegalSourceStatus;
  readonly publicationDate?: string;
  readonly officialLocator: string;
  readonly alerts: readonly string[];
  readonly temporalScope: TemporalScope;
}

export interface LegalSource extends LegalSourceInput {}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function requireText(value: string, field: string): void {
  if (value.trim().length === 0) {
    throw new TypeError(`${field} must not be empty`);
  }
}

export function createLegalSource(input: LegalSourceInput): LegalSource {
  requireText(input.title, 'title');
  requireText(input.jurisdiction, 'jurisdiction');
  requireText(input.issuer, 'issuer');
  requireText(input.officialLocator, 'officialLocator');

  if (input.publicationDate !== undefined && !isCalendarDate(input.publicationDate)) {
    throw new TypeError('publicationDate must be an ISO calendar date');
  }

  const { effectiveFrom, effectiveTo } = input.temporalScope;
  if (effectiveFrom !== undefined && !isCalendarDate(effectiveFrom)) {
    throw new TypeError('effectiveFrom must be an ISO calendar date');
  }
  if (effectiveTo !== undefined && !isCalendarDate(effectiveTo)) {
    throw new TypeError('effectiveTo must be an ISO calendar date');
  }
  if (effectiveFrom !== undefined && effectiveTo !== undefined && effectiveTo < effectiveFrom) {
    throw new TypeError('effectiveTo cannot precede effectiveFrom');
  }

  return Object.freeze({
    ...input,
    alerts: Object.freeze([...input.alerts]),
    temporalScope: Object.freeze({ ...input.temporalScope }),
  });
}
