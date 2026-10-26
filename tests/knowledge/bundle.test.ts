import { describe, expect, it } from 'vitest';
import {
  createCompetencyId,
  createCriterionId,
  createKnowledgeBundleId,
  createRuleId,
  createSourceId,
} from '../../src/domain/identifiers';
import { createSemanticVersion } from '../../src/domain/version';
import { createInterpretiveCriterion } from '../../src/knowledge/criteria';
import { createLegalReference } from '../../src/knowledge/legal-references';
import { createRule } from '../../src/knowledge/rules';
import { createLegalSource } from '../../src/knowledge/sources';
import { createKnowledgeBundle, calculateBundleFingerprint } from '../../src/knowledge/bundle';
import type { KnowledgeBundleInput } from '../../src/knowledge/bundle';
import { validateKnowledgeBundle } from '../../src/knowledge/validate-bundle';

function makeBundleInput(overrides: Partial<KnowledgeBundleInput> = {}): KnowledgeBundleInput {
  const source = createLegalSource({
    sourceId: createSourceId('source-law'),
    title: 'Synthetic source',
    jurisdiction: 'MX-XX',
    issuer: 'Synthetic issuer',
    kind: 'LAW',
    status: 'IN_FORCE',
    officialLocator: 'https://example.invalid/source',
    alerts: [],
    temporalScope: { effectiveFrom: '2025-01-01' },
  });
  const legalReference = createLegalReference(
    {
      referenceId: 'reference-law-1',
      sourceId: source.sourceId,
      locator: 'Article 1',
      proposition: 'Synthetic proposition.',
      status: 'CURRENT',
    },
    [source],
  );
  const criterion = createInterpretiveCriterion({
    criterionId: createCriterionId('criterion-current'),
    title: 'Synthetic criterion',
    proposition: 'Synthetic criterion proposition.',
    issuedAt: '2025-01-01',
    status: 'CURRENT_CRITERION',
    historicalBasis: 'Synthetic historical basis.',
    laterCriterionRelations: [],
  });
  const rule = createRule({
    ruleId: createRuleId('rule-approved'),
    version: createSemanticVersion(1, 0, 0),
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: [legalReference.referenceId],
    criterionIds: [criterion.criterionId],
    competencyIds: [createCompetencyId('C1')],
    severity: 'MINOR',
    conditions: { decision: 'SYNTHETIC' },
    outcome: { result: 'SYNTHETIC' },
  });

  return {
    bundleId: createKnowledgeBundleId('bundle-test'),
    version: createSemanticVersion(1, 0, 0),
    sources: [source],
    legalReferences: [legalReference],
    criteria: [criterion],
    rules: [rule],
    status: 'DRAFT',
    ...overrides,
  };
}

describe('knowledge bundle', () => {
  it('validates a bundle with linked legal knowledge', () => {
    expect(validateKnowledgeBundle(createKnowledgeBundle(makeBundleInput())).valid).toBe(true);
  });

  it('rejects a legal reference whose source is missing', () => {
    const bundle = createKnowledgeBundle(makeBundleInput({ sources: [] }));

    expect(validateKnowledgeBundle(bundle).errors).toContain('Legal reference reference-law-1 points to missing source source-law');
  });

  it('rejects duplicate rule IDs', () => {
    const input = makeBundleInput();
    const bundle = createKnowledgeBundle({ ...input, rules: [input.rules[0], input.rules[0]] });

    expect(validateKnowledgeBundle(bundle).errors).toContain('Duplicate ruleId rule-approved');
  });

  it('rejects a rule that references a missing criterion', () => {
    const input = makeBundleInput();
    const rule = createRule({ ...input.rules[0], criterionIds: [createCriterionId('criterion-missing')] });
    const bundle = createKnowledgeBundle({ ...input, rules: [rule] });

    expect(validateKnowledgeBundle(bundle).errors).toContain('Rule rule-approved references missing criterion criterion-missing');
  });

  it('produces a stable fingerprint and changes it for substantive content changes', () => {
    const first = createKnowledgeBundle(makeBundleInput());
    const second = createKnowledgeBundle(makeBundleInput());
    const changedInput = makeBundleInput();
    const changedSource = createLegalSource({ ...changedInput.sources[0], title: 'Changed synthetic source' });
    const changed = createKnowledgeBundle({ ...changedInput, sources: [changedSource] });

    expect(calculateBundleFingerprint(first)).toBe(calculateBundleFingerprint(second));
    expect(changed.fingerprint).not.toBe(first.fingerprint);
  });
});
