import { describe, expect, it } from 'vitest';
import { createCriterionId } from '../../src/domain/identifiers';
import {
  canUseCriterionInEvaluation,
  createInterpretiveCriterion,
  CRITERION_STATUSES,
} from '../../src/knowledge/criteria';

describe('interpretive criterion lifecycle', () => {
  it('keeps an older criterion applicable when its status says it remains applicable', () => {
    const criterion = createInterpretiveCriterion({
      criterionId: createCriterionId('criterion-old-compatible'),
      title: 'Older compatible criterion',
      proposition: 'A synthetic proposition retained for contract testing.',
      issuedAt: '1990-01-01',
      status: 'LEGACY_CRITERION_STILL_APPLICABLE',
      historicalBasis: 'Original basis from 1990.',
      currentComplementaryBasis: 'Current legal basis supporting continued application.',
      laterCriterionRelations: [],
    });

    expect(canUseCriterionInEvaluation(criterion)).toBe(true);
    expect(criterion.issuedAt).toBe('1990-01-01');
    expect(criterion.historicalBasis).toBe('Original basis from 1990.');
    expect(criterion.currentComplementaryBasis).toContain('Current legal basis');
  });

  it('does not allow a superseded criterion to be used in evaluation', () => {
    const criterion = createInterpretiveCriterion({
      criterionId: createCriterionId('criterion-superseded'),
      title: 'Superseded criterion',
      proposition: 'A synthetic proposition retained for contract testing.',
      issuedAt: '2010-01-01',
      status: 'SUPERSEDED_CRITERION',
      historicalBasis: 'Original basis from 2010.',
      laterCriterionRelations: [
        { criterionId: createCriterionId('criterion-new'), relation: 'SUPERSEDED_BY' },
      ],
    });

    expect(canUseCriterionInEvaluation(criterion)).toBe(false);
    expect(criterion.laterCriterionRelations[0]).toEqual({
      criterionId: 'criterion-new',
      relation: 'SUPERSEDED_BY',
    });
  });

  it('supports the six canonical criterion statuses', () => {
    expect(CRITERION_STATUSES).toEqual([
      'CURRENT_CRITERION',
      'LEGACY_CRITERION_STILL_APPLICABLE',
      'LEGACY_CRITERION_REQUIRES_REVIEW',
      'SUPERSEDED_CRITERION',
      'CONFLICTING_CRITERION',
      'RETIRED_CRITERION',
    ]);
  });
});
