import { describe, expect, it } from 'vitest';
import { createCaseId } from '../../src/domain/identifiers';
import { createDecision, submitDecision } from '../../src/domain/decisions';

describe('structured player decisions', () => {
  it('creates a valid typed decision without UI-specific data', () => {
    const decision = createDecision({
      decisionId: 'decision-1',
      caseId: createCaseId('case-1'),
      decisionPointId: 'routing-1',
      decisionType: 'ROUTING',
      selectedValue: { areaIds: ['records-office'] },
      timestamp: '2026-10-26T12:00:00.000Z',
      submissionState: 'ACTIVE',
      metadata: { source: 'synthetic-case' },
    });

    expect(decision.decisionType).toBe('ROUTING');
    expect(decision.selectedValue).toEqual({ areaIds: ['records-office'] });
    expect(decision.submissionState).toBe('ACTIVE');
  });

  it('freezes a presented decision and its nested values', () => {
    const active = createDecision({
      decisionId: 'decision-2',
      caseId: createCaseId('case-1'),
      decisionPointId: 'classification-1',
      decisionType: 'CLASSIFICATION',
      selectedValue: { classification: 'PUBLIC' },
      timestamp: '2026-10-26T12:00:00.000Z',
      submissionState: 'ACTIVE',
      metadata: { rationale: { paragraph: 1 } },
    });
    const submitted = submitDecision(active, '2026-10-26T12:01:00.000Z');

    expect(submitted.submissionState).toBe('SUBMITTED');
    expect(Reflect.set(submitted, 'selectedValue', { classification: 'RESERVED' })).toBe(false);
    expect(Reflect.set(submitted.metadata!.rationale as object, 'paragraph', 9)).toBe(false);
    expect(submitted.selectedValue).toEqual({ classification: 'PUBLIC' });
    expect(() => submitDecision(submitted, '2026-10-26T12:02:00.000Z')).toThrow();
  });
});
