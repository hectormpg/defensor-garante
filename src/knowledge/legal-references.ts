import type { SourceId } from '../domain/identifiers';
import type { LegalSource } from './sources';

declare const legalReferenceIdBrand: unique symbol;

export type LegalReferenceId = string & { readonly [legalReferenceIdBrand]: 'LegalReferenceId' };
export type LegalReferenceStatus = 'CURRENT' | 'HISTORICAL' | 'REQUIRES_REVIEW' | 'SUPERSEDED' | 'RETIRED';

export interface LegalReferenceInput {
  readonly referenceId: string;
  readonly sourceId: SourceId;
  readonly locator: string;
  readonly proposition: string;
  readonly status: LegalReferenceStatus;
}

export interface LegalReference extends Omit<LegalReferenceInput, 'referenceId'> {
  readonly referenceId: LegalReferenceId;
}

export function createLegalReference(
  input: LegalReferenceInput,
  sources: readonly LegalSource[],
): LegalReference {
  if (input.referenceId.trim().length === 0) {
    throw new TypeError('referenceId must not be empty');
  }
  if (!sources.some((source) => source.sourceId === input.sourceId)) {
    throw new Error(`Legal reference ${input.referenceId} points to a missing source`);
  }
  if (input.locator.trim().length === 0 || input.proposition.trim().length === 0) {
    throw new TypeError('Legal reference locator and proposition must not be empty');
  }

  return Object.freeze({ ...input, referenceId: input.referenceId as LegalReferenceId });
}
