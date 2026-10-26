import { describe, expect, it } from 'vitest';
import {
  createCaseId,
  createCompetencyId,
  createCriterionId,
  createKnowledgeBundleId,
  createRuleId,
  createSourceId,
} from '../../src/domain/identifiers';
import { createDecision } from '../../src/domain/decisions';
import { createSemanticVersion } from '../../src/domain/version';
import { createCaseSnapshot } from '../../src/cases/case-snapshot';
import { createInterpretiveCriterion } from '../../src/knowledge/criteria';
import { createKnowledgeBundle } from '../../src/knowledge/bundle';
import { createLegalReference } from '../../src/knowledge/legal-references';
import { createRule } from '../../src/knowledge/rules';
import { createLegalSource } from '../../src/knowledge/sources';
import { evaluateDecision } from '../../src/engine/evaluate-decision';

function makeFixture(options: { includeCriterion?: boolean; criterionStatus?: 'CURRENT_CRITERION' | 'LEGACY_CRITERION_STILL_APPLICABLE'; includeReference?: boolean } = {}) {
  const bundleId = createKnowledgeBundleId('bundle-trace');
  const version = createSemanticVersion(1, 0, 0);
  const source = createLegalSource({
    sourceId: createSourceId('source-trace'),
    title: 'Synthetic legal source',
    jurisdiction: 'MX-XX',
    issuer: 'Synthetic issuer',
    kind: 'LAW',
    status: 'IN_FORCE',
    officialLocator: 'https://example.invalid/source',
    alerts: [],
    temporalScope: {},
  });
  const reference = createLegalReference(
    {
      referenceId: 'reference-trace',
      sourceId: source.sourceId,
      locator: 'Article 1',
      proposition: 'Synthetic proposition.',
      status: 'CURRENT',
    },
    [source],
  );
  const criterion = createInterpretiveCriterion({
    criterionId: createCriterionId('criterion-trace'),
    title: 'Synthetic interpretive criterion',
    proposition: 'Synthetic criterion proposition.',
    issuedAt: '1999-01-01',
    status: options.criterionStatus ?? 'CURRENT_CRITERION',
    historicalBasis: 'Original basis from 1999.',
    currentComplementaryBasis: 'Current complementary legal basis.',
    laterCriterionRelations: [],
  });
  const rule = createRule({
    ruleId: createRuleId('rule-trace'),
    version,
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: [reference.referenceId],
    criterionIds: options.includeCriterion === false ? [] : [criterion.criterionId],
    competencyIds: [createCompetencyId('C1')],
    severity: 'SIGNIFICANT',
    conditions: { phase: 'TEST' },
    outcome: 'ALLOW',
  });
  const bundle = createKnowledgeBundle({
    bundleId,
    version,
    sources: [source],
    legalReferences: options.includeReference === false ? [] : [reference],
    criteria: options.includeCriterion === false ? [] : [criterion],
    rules: [rule],
    status: 'PUBLISHED',
  });
  const caseDefinition = {
    caseId: createCaseId('case-trace'),
    version,
    family: 'synthetic-family',
    difficulty: 'INTRODUCTORY' as const,
    title: 'Synthetic trace case',
    narrative: 'Synthetic case for traceability tests.',
    syntheticActors: [],
    documents: [],
    facts: { phase: 'TEST' },
    requiredBundleId: bundleId,
    requiredBundleVersion: version,
    decisions: [],
    applicableRuleIds: [rule.ruleId],
    competencyIds: [createCompetencyId('C1')],
    practiceEligibility: true,
    evaluationEligibility: true,
  };
  const snapshot = createCaseSnapshot({
    caseDefinition,
    knowledgeBundle: bundle,
    seed: 1,
    startedAt: '2026-10-26T12:00:00.000Z',
    syntheticValues: {},
    decisionsSubmitted: [],
  });
  const decision = createDecision({
    decisionId: 'decision-trace',
    caseId: caseDefinition.caseId,
    decisionPointId: 'review-1',
    decisionType: 'REVIEW',
    selectedValue: 'ALLOW',
    timestamp: '2026-10-26T12:01:00.000Z',
    submissionState: 'SUBMITTED',
  });

  return { bundle, decision, snapshot };
}

describe('decision evaluation traceability', () => {
  it('traces a decision through its rule, criterion, reference, and source', () => {
    const fixture = makeFixture();
    const result = evaluateDecision(fixture.snapshot, fixture.decision, fixture.bundle);

    expect(result.ruleEvaluations[0].outcome).toBe('CORRECT');
    expect(result.trace[0].ruleId).toBe('rule-trace');
    expect(result.trace[0].criteria[0].criterionId).toBe('criterion-trace');
    expect(result.trace[0].references[0].referenceId).toBe('reference-trace');
    expect(result.trace[0].references[0].source.sourceId).toBe('source-trace');
  });

  it('traces a rule with no intermediate criterion', () => {
    const fixture = makeFixture({ includeCriterion: false });
    const result = evaluateDecision(fixture.snapshot, fixture.decision, fixture.bundle);

    expect(result.trace[0].criteria).toEqual([]);
    expect(result.trace[0].references[0].source.title).toBe('Synthetic legal source');
  });

  it('preserves a compatible historical criterion and its current basis in the trace', () => {
    const fixture = makeFixture({ criterionStatus: 'LEGACY_CRITERION_STILL_APPLICABLE' });
    const result = evaluateDecision(fixture.snapshot, fixture.decision, fixture.bundle);

    expect(result.trace[0].criteria[0].status).toBe('LEGACY_CRITERION_STILL_APPLICABLE');
    expect(result.trace[0].criteria[0].historicalBasis).toBe('Original basis from 1999.');
    expect(result.trace[0].criteria[0].currentComplementaryBasis).toBe('Current complementary legal basis.');
  });

  it('rejects a broken legal reference', () => {
    const fixture = makeFixture({ includeReference: false });

    expect(() => evaluateDecision(fixture.snapshot, fixture.decision, fixture.bundle)).toThrow(/missing legal reference/i);
  });
});
