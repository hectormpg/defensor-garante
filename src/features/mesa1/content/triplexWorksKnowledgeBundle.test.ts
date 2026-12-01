import { describe, expect, it } from 'vitest';
import { calculateBundleFingerprint } from '../../../knowledge/bundle';
import { createTriplexWorksKnowledgeBundle } from './triplexWorksKnowledgeBundle';
import { createMesa1CaseVariants } from './caseVariants';
import { TRIPLEX_WORKS_BUNDLE_ID, TRIPLEX_WORKS_RULE_IDS } from './triplexWorksCase';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';

describe('Triplex frozen Knowledge Bundle', () => {
  const bundle = createTriplexWorksKnowledgeBundle();
  const variant = createMesa1CaseVariants(bundle).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;

  it('freezes successor version 1.4.0 with fingerprinted Recovery feedback and causality', () => {
    expect(bundle.bundleId).toBe(TRIPLEX_WORKS_BUNDLE_ID);
    expect(bundle.version).toEqual({ major: 1, minor: 4, patch: 0 });
    expect(bundle.status).toBe('FROZEN');
    expect(bundle.fingerprint).toBe(calculateBundleFingerprint(bundle));
    expect(bundle.searchRecovery?.decisionPointId).toBe('mesa1-search-recovery');
    expect(bundle.rules.map(({ ruleId }) => ruleId)).toEqual(TRIPLEX_WORKS_RULE_IDS);
  });

  it('uses only the current 2026 law as normative source and traces every approved Rule to it', () => {
    expect(bundle.sources).toHaveLength(1);
    expect(bundle.sources[0]?.kind).toBe('LAW');
    expect(bundle.sources[0]?.status).toBe('IN_FORCE');
    expect(bundle.sources.some(({ kind }) => kind === 'INSTITUTIONAL_PROCESS')).toBe(false);
    expect(bundle.rules.every(({ status, legalReferenceIds }) => status === 'APPROVED_FOR_EVALUATION' && legalReferenceIds.length > 0)).toBe(true);
    for (const rule of bundle.rules) {
      for (const id of rule.legalReferenceIds) {
        const reference = bundle.legalReferences.find(({ referenceId }) => referenceId === id)!;
        expect(reference.status).toBe('CURRENT');
        expect(bundle.sources.some(({ sourceId, status }) => sourceId === reference.sourceId && status === 'IN_FORCE')).toBe(true);
      }
    }
    expect(bundle.legalReferences.map(({ locator }) => locator)).not.toContain('Artículo 131');
    expect(bundle.legalReferences.map(({ locator }) => locator).sort()).toEqual([
      'Artículo 118', 'Artículo 124', 'Artículo 125', 'Artículo 126', 'Artículo 130', 'Artículo 3', 'Artículo 4',
    ].sort());
  });

  it('keeps semantic search/recovery/response outcomes linked and permits Evaluation only with both authored causal relations', () => {
    const search = bundle.rules.find(({ ruleId }) => ruleId === 'triplex-search')!;
    const recovery = bundle.rules.find(({ ruleId }) => ruleId === 'triplex-recovery')!;
    const response = bundle.rules.find(({ ruleId }) => ruleId === 'triplex-response')!;

    expect(search.conditions.decisionPointId).toBe('mesa1-search-assessment');
    expect(recovery.conditions.decisionPointId).toBe('mesa1-search-recovery');
    expect(recovery.outcome).toEqual({ actionId: 'LOCATE_FORMAL_MODIFICATION' });
    expect(response.conditions.decisionPointId).toBe('mesa1-response-outcome');
    expect(response.outcome).toMatchObject({ outcome: 'RESPOND_DIRECTLY' });
    expect(bundle.crossStageRules?.map(({ relationId, sourceDecisionPointId }) => [relationId, sourceDecisionPointId])).toEqual([
      ['TRIPLEX_UNRESOLVED_SEARCH_TO_RESPONSE', 'mesa1-search-assessment'],
      ['TRIPLEX_RECOVERY_TO_RESPONSE', 'mesa1-search-recovery'],
    ]);
    expect(recovery.feedback?.incorrect).toContain('la nueva búsqueda no atendió la causa de la diferencia observada');
    expect(bundle.crossStageRules?.find(({ relationId }) => relationId === 'TRIPLEX_RECOVERY_TO_RESPONSE')?.safeTargetFeedback).toContain('mantener abierta la búsqueda');
    expect(evaluateMesa1CaseEvaluationEligibility(variant, bundle, 104729)).toMatchObject({ eligible: true, blockers: [] });
    const historical = createTriplexWorksKnowledgeBundle('1.2.0');
    const historicalVariant = createMesa1CaseVariants(historical).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;
    const historicalEligibility = evaluateMesa1CaseEvaluationEligibility(historicalVariant, historical, 104729);
    expect(historicalEligibility.eligible).toBe(false);
    expect(historicalEligibility.blockers).toContain('REQUIRES_SEARCH_RECOVERY_EVALUATOR');
  });

  it('keeps frozen bundle 1.2.0 as a historical, pre-causality version', () => {
    const historical = createTriplexWorksKnowledgeBundle('1.2.0');
    expect(historical.status).toBe('FROZEN');
    expect(historical.crossStageRules).toBeUndefined();
    expect(historical.fingerprint).not.toBe(bundle.fingerprint);
  });

  it('preserves frozen 1.3.0 causality without adding successor feedback', () => {
    const historical = createTriplexWorksKnowledgeBundle('1.3.0');
    expect(historical.crossStageRules).toHaveLength(2);
    expect(historical.rules.find(({ ruleId }) => ruleId === 'triplex-recovery')?.feedback).toBeUndefined();
    expect(historical.crossStageRules?.find(({ relationId }) => relationId === 'TRIPLEX_RECOVERY_TO_RESPONSE')?.safeTargetFeedback).toBeUndefined();
    expect(historical.fingerprint).not.toBe(bundle.fingerprint);
  });
});
