import type { CriterionId } from '../domain/identifiers';

export const CRITERION_STATUSES = [
  'CURRENT_CRITERION',
  'LEGACY_CRITERION_STILL_APPLICABLE',
  'LEGACY_CRITERION_REQUIRES_REVIEW',
  'SUPERSEDED_CRITERION',
  'CONFLICTING_CRITERION',
  'RETIRED_CRITERION',
] as const;

export type CriterionStatus = (typeof CRITERION_STATUSES)[number];
export type CriterionRelation = 'SUPERSEDES' | 'SUPERSEDED_BY' | 'CONFLICTS_WITH' | 'RELATED_TO';

export interface LaterCriterionRelation {
  readonly criterionId: CriterionId;
  readonly relation: CriterionRelation;
}

export interface InterpretiveCriterionInput {
  readonly criterionId: CriterionId;
  readonly title: string;
  readonly proposition: string;
  readonly issuedAt: string;
  readonly status: CriterionStatus;
  readonly historicalBasis: string;
  readonly currentComplementaryBasis?: string;
  readonly laterCriterionRelations: readonly LaterCriterionRelation[];
}

export interface InterpretiveCriterion extends InterpretiveCriterionInput {}

export function createInterpretiveCriterion(input: InterpretiveCriterionInput): InterpretiveCriterion {
  if (
    input.title.trim().length === 0 ||
    input.proposition.trim().length === 0 ||
    input.historicalBasis.trim().length === 0
  ) {
    throw new TypeError('Criterion title, proposition, and historical basis must not be empty');
  }

  return Object.freeze({
    ...input,
    laterCriterionRelations: Object.freeze(input.laterCriterionRelations.map((relation) => Object.freeze({ ...relation }))),
  });
}

export function canUseCriterionInEvaluation(criterion: InterpretiveCriterion): boolean {
  return (
    criterion.status === 'CURRENT_CRITERION' ||
    criterion.status === 'LEGACY_CRITERION_STILL_APPLICABLE'
  );
}
