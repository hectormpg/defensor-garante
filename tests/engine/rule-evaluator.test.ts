import { describe, expect, it } from 'vitest';
import { createCaseId, createCompetencyId, createRuleId } from '../../src/domain/identifiers';
import { createDecision } from '../../src/domain/decisions';
import { createRule, type Rule } from '../../src/knowledge/rules';
import { evaluateRule } from '../../src/engine/rule-evaluator';

function makeRule(status: Rule['status'] = 'APPROVED_FOR_EVALUATION'): Rule {
  return createRule({
    ruleId: createRuleId('rule-evaluator'),
    version: { major: 1, minor: 0, patch: 0 },
    status,
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: [createCompetencyId('C1')],
    severity: 'SIGNIFICANT',
    conditions: { phase: 'TEST' },
    outcome: 'APPROVE',
  });
}

function makeDecision(selectedValue: string) {
  return createDecision({
    decisionId: 'decision-evaluator',
    caseId: createCaseId('case-evaluator'),
    decisionPointId: 'decision-point-1',
    decisionType: 'REVIEW',
    selectedValue,
    timestamp: '2026-10-26T12:00:00.000Z',
    submissionState: 'SUBMITTED',
  });
}

describe('rule evaluator', () => {
  it('scores partial publication only against the matching semantic value', () => {
    const rule = createRule({ ...makeRule(), outcome: { alreadyPublic: 'PARTIAL' } });
    const decide = (alreadyPublic: string, summary: string) => createDecision({
      decisionId: 'publication', caseId: createCaseId('case-evaluator'), decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
      selectedValue: { alreadyPublic, requestSummary: summary }, timestamp: '2026-10-26T12:00:00.000Z', submissionState: 'SUBMITTED',
    });
    expect(evaluateRule(rule, { phase: 'TEST' }, decide('PARTIAL', 'un label'), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(rule, { phase: 'TEST' }, decide('PARTIAL', 'otro label'), 'EVALUATION').outcome).toBe('CORRECT');
    for (const other of ['YES', 'NO', 'UNCERTAIN']) expect(evaluateRule(rule, { phase: 'TEST' }, decide(other, 'un label'), 'EVALUATION').outcome).toBe('INCORRECT');
  });
  it('evaluates combined reception outcomes without presentation text or ID order', () => {
    const expected = { requestedInformationIds: ['A', 'B'], clarificationAssessment: 'REQUEST_SUFFICIENT', competence: 'FULL', alreadyPublic: 'PARTIAL' };
    const rule = createRule({ ...makeRule(), outcome: expected });
    const decision = (ids: string[], summary: string, alreadyPublic = 'PARTIAL') => createDecision({ decisionId: 'combined', caseId: createCaseId('case-evaluator'), decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION', selectedValue: { ...expected, requestedInformationIds: ids, requestSummary: summary, alreadyPublic }, timestamp: '2026-10-26T12:00:00.000Z', submissionState: 'SUBMITTED' });
    expect(evaluateRule(rule, { phase: 'TEST' }, decision(['B', 'A'], 'other label'), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(rule, { phase: 'TEST' }, decision(['A', 'C'], 'other label'), 'EVALUATION').outcome).toBe('INCORRECT');
    for (const value of ['YES', 'NO', 'UNCERTAIN']) expect(evaluateRule(rule, { phase: 'TEST' }, decision(['A', 'B'], 'same', value), 'EVALUATION').outcome).toBe('INCORRECT');
  });
  it('evaluates request selections by IDs independent of labels, summaries and ordering', () => {
    const rule = createRule({ ...makeRule(), outcome: { requestedInformationIds: ['contract', 'amount'] } });
    const makeRequest = (ids: string[], summary: string) => createDecision({
      decisionId: 'request', caseId: createCaseId('case-evaluator'), decisionPointId: 'mesa1-request-triage',
      decisionType: 'CLASSIFICATION', selectedValue: { requestedInformationIds: ids, requestSummary: summary },
      timestamp: '2026-10-26T12:00:00.000Z', submissionState: 'SUBMITTED',
    });
    expect(evaluateRule(rule, { phase: 'TEST' }, makeRequest(['amount', 'contract'], 'Primer texto'), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(rule, { phase: 'TEST' }, makeRequest(['contract', 'amount'], 'Otro texto'), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(rule, { phase: 'TEST' }, makeRequest(['other', 'amount'], 'Primer texto'), 'EVALUATION').outcome).toBe('INCORRECT');
  });
  it('returns a neutral result when the rule conditions do not apply', () => {
    const result = evaluateRule(makeRule(), { phase: 'OTHER' }, makeDecision('APPROVE'), 'EVALUATION');

    expect(result.applicable).toBe(false);
    expect(result.outcome).toBe('NEUTRAL');
    expect(result.scoreImpact).toBe(0);
  });

  it('returns the approved outcome when the submitted decision is correct', () => {
    const result = evaluateRule(makeRule(), { phase: 'TEST' }, makeDecision('APPROVE'), 'EVALUATION');

    expect(result.applicable).toBe(true);
    expect(result.outcome).toBe('CORRECT');
    expect(result.affectedCompetencies).toEqual(['C1']);
    expect(result.severity).toBe('SIGNIFICANT');
    expect(result.scoreImpact).toBe(1);
    expect(result.trace.ruleId).toBe('rule-evaluator');
  });

  it('reports an incorrect approved decision as a finding', () => {
    const result = evaluateRule(makeRule(), { phase: 'TEST' }, makeDecision('DENY'), 'EVALUATION');

    expect(result.applicable).toBe(true);
    expect(result.outcome).toBe('INCORRECT');
    expect(result.scoreImpact).toBe(-1);
  });

  it('does not score a practice-only rule during evaluation', () => {
    const result = evaluateRule(makeRule('PRACTICE_ONLY'), { phase: 'TEST' }, makeDecision('APPROVE'), 'EVALUATION');

    expect(result.outcome).toBe('NOT_EVALUATED');
    expect(result.scoreImpact).toBe(0);
    expect(result.affectedCompetencies).toEqual([]);
  });

  it('does not score a rule pending canonical verification', () => {
    const result = evaluateRule(
      makeRule('PENDING_CANONICAL_VERIFICATION'),
      { phase: 'TEST' },
      makeDecision('APPROVE'),
      'EVALUATION',
    );

    expect(result.outcome).toBe('NOT_EVALUATED');
    expect(result.scoreImpact).toBe(0);
  });

  it('rejects formal evaluation when the rule is in conflict', () => {
    expect(() => evaluateRule(makeRule('CONFLICT'), { phase: 'TEST' }, makeDecision('APPROVE'), 'EVALUATION')).toThrow(
      /conflict/i,
    );
  });
});
