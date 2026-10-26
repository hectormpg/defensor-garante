import { describe, expect, it } from 'vitest';
import {
  createCaseId,
  createKnowledgeBundleId,
  createSourceId,
} from '../../src/domain/identifiers';
import { createSemanticVersion } from '../../src/domain/version';
import { createKnowledgeBundle } from '../../src/knowledge/bundle';
import { createLegalSource } from '../../src/knowledge/sources';
import { createCaseSnapshot } from '../../src/cases/case-snapshot';

function makeBundle(title: string) {
  const source = createLegalSource({
    sourceId: createSourceId('snapshot-source'),
    title,
    jurisdiction: 'MX-XX',
    issuer: 'Synthetic issuer',
    kind: 'LAW',
    status: 'IN_FORCE',
    officialLocator: 'https://example.invalid/source',
    alerts: [],
    temporalScope: {},
  });
  return createKnowledgeBundle({
    bundleId: createKnowledgeBundleId('snapshot-bundle'),
    version: createSemanticVersion(1, 0, 0),
    sources: [source],
    legalReferences: [],
    criteria: [],
    rules: [],
    status: 'PUBLISHED',
  });
}

function makeCase() {
  return {
    caseId: createCaseId('snapshot-case'),
    version: createSemanticVersion(1, 0, 0),
    family: 'synthetic-family',
    difficulty: 'INTRODUCTORY' as const,
    title: 'Case before edit',
    narrative: 'Original synthetic narrative.',
    syntheticActors: [{ actorId: 'actor-1', displayName: 'Person A', role: 'requester' }],
    documents: [{ documentId: 'document-1', title: 'Original record', content: 'Original content.' }],
    facts: { amount: 100 },
    requiredBundleId: createKnowledgeBundleId('snapshot-bundle'),
    requiredBundleVersion: createSemanticVersion(1, 0, 0),
    decisions: [{ decisionId: 'decision-1', prompt: 'Original prompt', allowedValues: ['A', 'B'] }],
    applicableRuleIds: [],
    competencyIds: [],
    practiceEligibility: true,
    evaluationEligibility: true,
  };
}

describe('case snapshots', () => {
  it('does not change when the source CaseDefinition is edited later', () => {
    const caseDefinition = makeCase();
    const bundle = makeBundle('Original bundle source');
    const snapshot = createCaseSnapshot({
      caseDefinition,
      knowledgeBundle: bundle,
      seed: 42,
      startedAt: '2026-10-26T12:00:00.000Z',
      syntheticValues: { respondent: 'Person A' },
      optionOrder: { 'decision-1': ['A', 'B'] },
      decisionsSubmitted: [{ decisionId: 'decision-1', value: 'A' }],
    });

    caseDefinition.title = 'Case after edit';
    caseDefinition.syntheticActors[0].displayName = 'Person B';
    caseDefinition.documents[0].content = 'Changed content.';
    caseDefinition.decisions[0].allowedValues[0] = 'CHANGED';

    expect(snapshot.caseDefinition.title).toBe('Case before edit');
    expect(snapshot.caseDefinition.syntheticActors[0].displayName).toBe('Person A');
    expect(snapshot.caseDefinition.documents[0].content).toBe('Original content.');
    expect(snapshot.optionOrder?.['decision-1']).toEqual(['A', 'B']);
    expect(snapshot.decisionsSubmitted).toEqual([{ decisionId: 'decision-1', value: 'A' }]);
    expect(Object.isFrozen(snapshot.caseDefinition.documents[0])).toBe(true);
  });

  it('keeps the original bundle identity and fingerprint after a later bundle is created', () => {
    const caseDefinition = makeCase();
    const originalBundle = makeBundle('Original bundle source');
    const snapshot = createCaseSnapshot({
      caseDefinition,
      knowledgeBundle: originalBundle,
      seed: 42,
      startedAt: '2026-10-26T12:00:00.000Z',
      syntheticValues: {},
      decisionsSubmitted: [],
    });
    const updatedBundle = makeBundle('Updated bundle source');

    expect(updatedBundle.fingerprint).not.toBe(snapshot.bundleFingerprint);
    expect(snapshot.bundleId).toBe(originalBundle.bundleId);
    expect(snapshot.bundleFingerprint).toBe(originalBundle.fingerprint);
  });
});
