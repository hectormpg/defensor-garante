import { describe, expect, it } from 'vitest';
import { createRuleId } from '../../src/domain/identifiers';
import { createSemanticVersion } from '../../src/domain/version';
import { canUseRuleInEvaluation, createRule, type RuleInput } from '../../src/knowledge/rules';

function ruleWithStatus(status: RuleInput['status']): RuleInput {
  return {
    ruleId: createRuleId('rule-test'),
    version: createSemanticVersion(1, 0, 0),
    status,
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: [],
    severity: 'SIGNIFICANT',
    conditions: { decision: 'SYNTHETIC_VALUE' },
    outcome: { result: 'SYNTHETIC_OUTCOME' },
  };
}

describe('evaluatable legal rules', () => {
  it('allows an approved rule to participate in evaluation', () => {
    const rule = createRule(ruleWithStatus('APPROVED_FOR_EVALUATION'));

    expect(canUseRuleInEvaluation(rule)).toBe(true);
  });

  it('keeps practice-only rules out of evaluation scoring', () => {
    const rule = createRule(ruleWithStatus('PRACTICE_ONLY'));

    expect(canUseRuleInEvaluation(rule)).toBe(false);
  });

  it('does not score a rule pending canonical verification', () => {
    const rule = createRule(ruleWithStatus('PENDING_CANONICAL_VERIFICATION'));

    expect(canUseRuleInEvaluation(rule)).toBe(false);
  });

  it('makes a conflicting rule ineligible for formal evaluation', () => {
    const rule = createRule(ruleWithStatus('CONFLICT'));

    expect(canUseRuleInEvaluation(rule)).toBe(false);
  });
});
