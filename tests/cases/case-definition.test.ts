import { describe, expect, it } from 'vitest';
import {
  createCaseId,
  createCompetencyId,
  createKnowledgeBundleId,
  createRuleId,
} from '../../src/domain/identifiers';
import { createSemanticVersion } from '../../src/domain/version';
import { createRule } from '../../src/knowledge/rules';
import { validateCaseDefinition } from '../../src/cases/validate-case';
import type { CaseDefinition } from '../../src/cases/case-definition';
import type { Rule } from '../../src/knowledge/rules';

function makeRule(status: Rule['status'] = 'APPROVED_FOR_EVALUATION'): Rule {
  return createRule({
    ruleId: createRuleId('rule-approved'),
    version: createSemanticVersion(1, 0, 0),
    status,
    legalReferenceIds: [],
    criterionIds: [],
    competencyIds: [createCompetencyId('C1')],
    severity: 'MINOR',
    conditions: {},
    outcome: { result: 'SYNTHETIC' },
  });
}

function makeCase(overrides: Partial<CaseDefinition> = {}): CaseDefinition {
  return {
    caseId: createCaseId('case-001'),
    version: createSemanticVersion(1, 0, 0),
    family: 'synthetic-access-request',
    difficulty: 'INTRODUCTORY',
    title: 'Synthetic access request',
    narrative: 'A synthetic case for contract testing only.',
    syntheticActors: [{ actorId: 'actor-1', displayName: 'Person A', role: 'requester' }],
    documents: [{ documentId: 'document-1', title: 'Synthetic record', content: 'Synthetic content.' }],
    facts: { recordCount: 1 },
    requiredBundleId: createKnowledgeBundleId('bundle-1'),
    requiredBundleVersion: createSemanticVersion(1, 0, 0),
    decisions: [{ decisionId: 'decision-1', prompt: 'Choose an action.', allowedValues: ['ACCEPT', 'REJECT'] }],
    applicableRuleIds: [createRuleId('rule-approved')],
    competencyIds: [createCompetencyId('C1')],
    practiceEligibility: true,
    evaluationEligibility: true,
    ...overrides,
  };
}

describe('case definition validation', () => {
  it('accepts a case with a matching bundle and approved rule', () => {
    const definition = makeCase();
    const result = validateCaseDefinition(definition, {
      existingCases: [],
      knowledgeBundles: [
        { bundleId: createKnowledgeBundleId('bundle-1'), version: createSemanticVersion(1, 0, 0), rules: [makeRule()] },
      ],
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects a duplicate caseId and version pair', () => {
    const definition = makeCase();
    const result = validateCaseDefinition(definition, {
      existingCases: [definition],
      knowledgeBundles: [],
    });

    expect(result.errors).toContain('Duplicate caseId/version case-001@1.0.0');
  });

  it('rejects an applicable rule that is missing from the required bundle', () => {
    const definition = makeCase({ applicableRuleIds: [createRuleId('rule-missing')] });
    const result = validateCaseDefinition(definition, {
      existingCases: [],
      knowledgeBundles: [
        { bundleId: definition.requiredBundleId, version: definition.requiredBundleVersion, rules: [makeRule()] },
      ],
    });

    expect(result.errors).toContain('Case case-001 references missing rule rule-missing');
  });

  it('rejects an incompatible Knowledge Bundle version', () => {
    const definition = makeCase({ requiredBundleVersion: createSemanticVersion(2, 0, 0) });
    const result = validateCaseDefinition(definition, {
      existingCases: [],
      knowledgeBundles: [
        { bundleId: definition.requiredBundleId, version: createSemanticVersion(1, 0, 0), rules: [makeRule()] },
      ],
    });

    expect(result.errors).toContain('Case case-001 requires Knowledge Bundle bundle-1@2.0.0');
  });

  it('prevents evaluation eligibility when an applicable rule is pending', () => {
    const pendingRule = makeRule('PENDING_CANONICAL_VERIFICATION');
    const definition = makeCase({ applicableRuleIds: [pendingRule.ruleId], evaluationEligibility: true });
    const context = {
      existingCases: [],
      knowledgeBundles: [
        { bundleId: definition.requiredBundleId, version: definition.requiredBundleVersion, rules: [pendingRule] },
      ],
    };

    expect(validateCaseDefinition(definition, context).errors).toContain(
      'Case case-001 cannot be evaluation-eligible while rule rule-approved is PENDING_CANONICAL_VERIFICATION',
    );
    expect(validateCaseDefinition({ ...definition, evaluationEligibility: false }, context).valid).toBe(true);
  });
});
