import { describe, expect, it } from 'vitest';
import { createTriplexWorksKnowledgeBundle } from './triplexWorksKnowledgeBundle';
import { createMesa1CaseVariants } from './caseVariants';
import { triplexWorksCase, TRIPLEX_WORKS_BUNDLE_ID, createMesa1TriplexWorksVariant } from './triplexWorksCase';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';

describe('Triplex synthetic public-works case', () => {
  const bundle = createTriplexWorksKnowledgeBundle();
  const variant = createMesa1TriplexWorksVariant(bundle);

  it('registers one canonical frozen TRIPLEX case without changing prior roles', () => {
    const catalog = createMesa1CaseVariants(bundle);
    const repeatedCatalog = createMesa1CaseVariants(createTriplexWorksKnowledgeBundle());
    const resolved = catalog.find(({ caseDefinition }) => caseDefinition.caseId === 'mesa1-triplex-obra-valle-encino');
    const repeated = repeatedCatalog.find(({ caseDefinition }) => caseDefinition.caseId === 'mesa1-triplex-obra-valle-encino');

    expect(bundle.bundleId).toBe(TRIPLEX_WORKS_BUNDLE_ID);
    expect(bundle.version).toEqual({ major: 1, minor: 3, patch: 0 });
    expect(bundle.status).toBe('FROZEN');
    expect(triplexWorksCase.version).toEqual({ major: 1, minor: 2, patch: 0 });
    expect(variant.caseDefinition.version).toEqual(triplexWorksCase.version);
    expect(resolved).toEqual(variant);
    expect(repeated).toEqual(resolved);
    expect(resolved?.purpose).toBe('TRIPLEX');
    expect(createMesa1CaseVariants(createGoldenKnowledgeBundle()).find(({ variantId }) => variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1')?.purpose).toBe('INTRODUCTORY');
    expect(createMesa1CaseVariants(createTriplexWorksKnowledgeBundle()).filter(({ contentStatus }) => contentStatus === 'PRACTICE_ONLY')).toHaveLength(9);
  });

  it('requires semantic decomposition and routes by distinct documentary functions', () => {
    expect(variant.requestedInformationOptions.filter(({ expected }) => expected).every(({ label }) => !triplexWorksCase.request.includes(label))).toBe(true);
    expect(triplexWorksCase.request).not.toMatch(/CONTRACTING_RECORDS|EXECUTION_AND_OVERSIGHT|ESTIMATES_AND_PAYMENTS|WORK_MODIFICATIONS/u);
    expect(variant.requestedInformationOptions.filter(({ expected }) => expected)).toHaveLength(4);
    expect(variant.options.areas.filter(({ expected }) => expected).map(({ id }) => id)).toEqual([
      'PUBLIC_WORKS_ADMINISTRATION', 'WORK_SUPERVISION', 'TREASURY_FINANCE',
    ]);
    expect(variant.options.areas.filter(({ expected }) => !expected)).toHaveLength(2);
    expect(variant.options.areas.filter(({ expected }) => !expected).every(({ description }) => !/no interviene|no custodia|no participa/iu.test(description ?? ''))).toBe(true);
  });

  it('keeps the modifying agreement conditional on the authored semantic Recovery action', () => {
    const reveal = bundle.searchRecovery?.conditionalEvidence.find(({ documentId }) => documentId === 'search-triplex-modifying-agreement');
    expect(reveal).toMatchObject({ revealOnActionId: 'LOCATE_FORMAL_MODIFICATION' });
    expect(variant.caseDefinition.documents.some(({ documentId }) => documentId === reveal?.documentId)).toBe(true);
    expect(bundle.searchRecovery?.actionIds).toContain(reveal?.revealOnActionId);
  });

  it('does not name the missing instrument in the pre-decision gap label and describes current eligibility accurately', () => {
    const materialGap = variant.options.searchGaps.find(({ expected }) => expected)!;
    expect(materialGap.label).not.toMatch(/no aparece|documento faltante|instrumento que formaliza/iu);
    expect(variant.eligibilityNote).not.toMatch(/falta validar scoring causal/iu);
  });

  it('preserves the five initial evidence documents and reconciles the modification amounts', () => {
    const ids = triplexWorksCase.searchEvidence.map(({ documentId }) => documentId);
    expect(ids).toHaveLength(5);
    expect(variant.caseDefinition.documents.filter(({ documentId }) => new Set<string>(ids).has(documentId))).toHaveLength(5);
    expect(triplexWorksCase.recoveryEvidence.originalAmount).toBe(3_840_000);
    expect(triplexWorksCase.recoveryEvidence.increase).toBe(336_000);
    expect(triplexWorksCase.recoveryEvidence.modifiedAmount).toBe(4_176_000);
    expect(triplexWorksCase.recoveryEvidence.originalAmount + triplexWorksCase.recoveryEvidence.increase).toBe(triplexWorksCase.recoveryEvidence.modifiedAmount);
    expect(triplexWorksCase.recoveryEvidence.modifiedAmount).toBe(triplexWorksCase.paymentEvidence.accumulatedPaid);
  });

  it('has deterministic expected decisions and remains blocked until evaluator-v3 recovery causality is supported', () => {
    expect(variant.expectedDecisions).toMatchObject({
      clarification: 'REQUEST_SUFFICIENT', competence: 'FULL', publication: 'NO', search: 'INSUFFICIENT',
      searchRecoveryAction: 'LOCATE_FORMAL_MODIFICATION', response: 'RESPOND_DIRECTLY',
    });
    expect(bundle.rules.find(({ ruleId }) => ruleId === 'triplex-request')?.outcome).toEqual({ requestedInformationIds: variant.requestedInformationOptions.filter(({ expected }) => expected).map(({ id }) => id).sort() });
    expect(evaluateMesa1CaseEvaluationEligibility(variant, bundle, 104729).blockers).toEqual([]);
    expect(evaluateMesa1CaseEvaluationEligibility(variant, bundle, 104729).eligible).toBe(true);
  });
});
