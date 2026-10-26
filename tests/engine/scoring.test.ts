import { describe, expect, it } from 'vitest';
import { createCompetencyId, createRuleId, createCaseId } from '../../src/domain/identifiers';
import { createDecision } from '../../src/domain/decisions';
import { createRule, type RuleSeverity } from '../../src/knowledge/rules';
import { evaluateRule } from '../../src/engine/rule-evaluator';
import { calculateScore } from '../../src/engine/scoring';

function evaluate(
  decisionId: string,
  competencies: string[],
  severity: RuleSeverity,
  selectedValue: string,
) {
  const rule = createRule({
    ruleId: createRuleId(`rule-${decisionId}-${competencies.join('-')}-${severity}`),
    version: { major: 1, minor: 0, patch: 0 },
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: competencies.map(createCompetencyId),
    severity,
    conditions: { phase: 'TEST' },
    outcome: 'ALLOW',
  });
  const decision = createDecision({
    decisionId,
    caseId: createCaseId('case-scoring'),
    decisionPointId: 'decision-point',
    decisionType: 'REVIEW',
    selectedValue,
    timestamp: '2026-10-26T12:00:00.000Z',
    submissionState: 'SUBMITTED',
  });
  return evaluateRule(rule, { phase: 'TEST' }, decision, 'EVALUATION');
}

describe('competency scoring', () => {
  it('scores a correct single-competency decision at 100', () => {
    const result = calculateScore([evaluate('decision-1', ['C1'], 'MINOR', 'ALLOW')]);

    expect(result.globalScore).toBe(100);
    expect(result.competencyProfile.find(({ competencyId }) => competencyId === 'C1')?.score).toBe(100);
  });

  it('records a transversal effect in each affected competency', () => {
    const oneCompetency = calculateScore([evaluate('decision-one', ['C1'], 'SIGNIFICANT', 'DENY')]);
    const threeCompetencies = calculateScore([
      evaluate('decision-three', ['C1', 'C2', 'C3'], 'SIGNIFICANT', 'DENY'),
    ]);

    expect(threeCompetencies.globalScore).toBe(oneCompetency.globalScore);
    for (const id of ['C1', 'C2', 'C3']) {
      expect(threeCompetencies.competencyProfile.find(({ competencyId }) => competencyId === id)?.score).toBe(0);
    }
  });

  it('counts a decision only once globally when it affects multiple competencies/rules', () => {
    const result = calculateScore([
      evaluate('decision-shared', ['C1'], 'MINOR', 'DENY'),
      evaluate('decision-shared', ['C2'], 'SIGNIFICANT', 'ALLOW'),
      evaluate('decision-shared', ['C3'], 'SIGNIFICANT', 'ALLOW'),
    ]);

    expect(result.globalScore).toBe(67);
  });

  it('normalizes weighted results to the 0–100 range', () => {
    const result = calculateScore([
      evaluate('decision-correct', ['C1'], 'MINOR', 'ALLOW'),
      evaluate('decision-incorrect', ['C2'], 'CRITICAL', 'DENY'),
    ]);

    expect(result.globalScore).toBe(17);
    expect(result.globalScore).toBeGreaterThanOrEqual(0);
    expect(result.globalScore).toBeLessThanOrEqual(100);
    expect(result.version).toEqual({ major: 1, minor: 0, patch: 0 });
  });
});
