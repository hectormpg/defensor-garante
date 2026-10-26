import { describe, expect, it } from 'vitest';
import {
  createCaseId,
  createCompetencyId,
  createCriterionId,
  createKnowledgeBundleId,
  createRuleId,
  createSessionId,
  createSourceId,
} from '../../src/domain/identifiers';
import { isPlayerMode, PLAYER_MODES } from '../../src/domain/modes';

const identifierFactories = [
  createCaseId,
  createRuleId,
  createSourceId,
  createCriterionId,
  createCompetencyId,
  createSessionId,
  createKnowledgeBundleId,
];

describe('domain identifiers', () => {
  it.each(identifierFactories)('%s accepts a non-empty identifier', (createId) => {
    expect(createId('case-001')).toBe('case-001');
  });

  it.each(identifierFactories)('%s rejects empty or whitespace identifiers', (createId) => {
    expect(() => createId('')).toThrow();
    expect(() => createId('   ')).toThrow();
    expect(() => createId('case 001')).toThrow();
  });
});

describe('player modes', () => {
  it('contains only practice and evaluation modes', () => {
    expect(PLAYER_MODES).toEqual(['PRACTICE', 'EVALUATION']);
    expect(isPlayerMode('PRACTICE')).toBe(true);
    expect(isPlayerMode('EVALUATION')).toBe(true);
    expect(isPlayerMode('REVIEW')).toBe(false);
  });
});
