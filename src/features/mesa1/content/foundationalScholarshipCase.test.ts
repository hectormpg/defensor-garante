import { describe, expect, it } from 'vitest';
import { evaluateRule } from '../../../engine/rule-evaluator';
import { createDecision } from '../../../domain/decisions';
import { createMesa1CaseVariants, createMesa1GoldenVariant } from './caseVariants';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';
import { createFoundationalScholarshipKnowledgeBundle } from './foundationalScholarshipKnowledgeBundle';
import { foundationalScholarshipCase, createMesa1FoundationalScholarshipVariant } from './foundationalScholarshipCase';
import { evaluateFoundationalScholarshipEligibility } from '../domain/foundationalScholarshipEligibility';
import { validateEvaluationEligibility } from '../domain/caseRoster';
import { orderMesa1CaseOptions } from './caseVariants/structuredOptions';
import { createKnowledgeBundle } from '../../../knowledge/bundle';

describe('BECA_APOYO_FOUNDATIONAL_V1', () => {
  const bundle = createFoundationalScholarshipKnowledgeBundle('1.0.0');
  const variant = createMesa1FoundationalScholarshipVariant(bundle);

  it('materializes the approved synthetic content as a frozen, structured CaseVariant', () => {
    expect(variant.variantId).toBe('BECA_APOYO_FOUNDATIONAL_V1');
    expect(variant.caseDefinition.version).toEqual({ major: 1, minor: 0, patch: 0 });
    expect(variant.purpose).toBe('FOUNDATIONAL');
    expect(variant.evaluationEligible).toBe(false);
    expect(variant.caseDefinition.evaluationEligibility).toBe(false);
    expect(variant.evaluationReadinessRequirements).toEqual(['CROSS_STAGE_SEARCH_RESPONSE']);
    expect(variant.requestedInformationOptions.filter(({ expected }) => expected).map(({ id }) => id)).toEqual([
      'beca-apoyo-foundational-v1:PROGRAM_AUTHORIZATION_AND_CALLS',
      'beca-apoyo-foundational-v1:AGGREGATE_DELIVERY_EVIDENCE',
      'beca-apoyo-foundational-v1:PER_CYCLE_EXPENDITURE_TOTALS',
      'beca-apoyo-foundational-v1:REQUESTED_PERIODS',
    ]);
    expect(variant.options.areas.filter(({ expected }) => expected).map(({ id }) => id)).toEqual([
      'PROGRAM_DESIGN', 'SUPPORTS_OPERATIONS', 'FINANCE_RECONCILIATION',
    ]);
    expect(variant.options.areas.some(({ id, expected }) => id === 'PUBLICATION_SUPPORT' && !expected)).toBe(true);
    expect(variant.caseDefinition.documents.map(({ documentId }) => documentId)).toEqual(expect.arrayContaining([
      'foundational-search-program-design',
      'foundational-search-supports-operations',
      'foundational-search-finance-reconciliation',
    ]));
    expect(variant.expectedDecisions).toMatchObject({
      clarification: 'REQUEST_SUFFICIENT', competence: 'FULL', publication: 'PARTIAL',
      routing: ['PROGRAM_DESIGN', 'SUPPORTS_OPERATIONS', 'FINANCE_RECONCILIATION'],
      search: 'INSUFFICIENT', searchGaps: ['MISSING_METHOD', 'UNVERIFIED_PERIOD'],
      searchAction: 'REQUEST_ADDITIONAL_SEARCH', response: 'REQUEST_ADDITIONAL_SEARCH',
    });
    expect(variant.caseDefinition.narrative).not.toContain('AGGREGATE_DELIVERY_EVIDENCE');
    expect(variant.options.requestedInformation.every(({ label }) => !label.includes('montos globales ejercidos'))).toBe(true);
    expect(Object.isFrozen(variant) && Object.isFrozen(variant.options.areas)).toBe(true);
    expect(createMesa1FoundationalScholarshipVariant(bundle)).toEqual(variant);
  });

  it('keeps the evidence and custodial roles synthetic and factually distinct', () => {
    expect(foundationalScholarshipCase.synthetic).toBe(true);
    expect(foundationalScholarshipCase.custodians.map(({ id }) => id)).toEqual([
      'PROGRAM_DESIGN', 'SUPPORTS_OPERATIONS', 'FINANCE_RECONCILIATION', 'PUBLICATION_SUPPORT',
    ]);
    expect(variant.caseDefinition.documents.find(({ documentId }) => documentId === 'foundational-search-supports-operations')?.content)
      .toMatch(/ciclo vigente|ciclo anterior|cierre/i);
    expect(bundle.sources.map(({ sourceId }) => sourceId)).toEqual(['guanajuato-transparencia-2026']);
    expect(bundle.sources.some(({ sourceId }) => sourceId === 'ug-drh-contratos')).toBe(false);
    expect(orderMesa1CaseOptions(variant.options.areas, 381, variant.caseDefinition.caseId, 'areas'))
      .toEqual(orderMesa1CaseOptions(variant.options.areas, 381, variant.caseDefinition.caseId, 'areas'));
  });

  it('validates normative content while keeping full Evaluation blocked only by cross-stage evaluation', () => {
    expect(bundle.status).toBe('FROZEN');
    const eligibility = evaluateFoundationalScholarshipEligibility(variant, bundle, 381);
    expect(eligibility.contentEligible, JSON.stringify(eligibility)).toBe(true);
    expect(eligibility.contentBlockers).toEqual([]);
    expect(evaluateFoundationalScholarshipEligibility(variant, bundle, 381)).toMatchObject({
      evaluationReady: false,
      evaluationBlockers: ['REQUIRES_CROSS_STAGE_SEARCH_RESPONSE'],
    });
    expect(evaluateFoundationalScholarshipEligibility(variant, bundle, -1).contentBlockers).toContain('SEED_NOT_REPRODUCIBLE');
    expect(evaluateFoundationalScholarshipEligibility(variant, { ...bundle, status: 'DRAFT' }, 381).contentBlockers).toContain('BUNDLE_NOT_FROZEN');
  });

  it('fails closed when a bundle rule, legal reference, or normative source is no longer current', () => {
    const rebuild = (changes: Partial<typeof bundle>) => createKnowledgeBundle({ ...bundle, ...changes });
    const pendingRule = rebuild({ rules: bundle.rules.map((rule, index) => index === 0 ? { ...rule, status: 'PRACTICE_ONLY' as const } : rule) });
    const historicalReference = rebuild({ legalReferences: bundle.legalReferences.map((reference, index) => index === 0 ? { ...reference, status: 'HISTORICAL' as const } : reference) });
    const repealedLaw = rebuild({ sources: bundle.sources.map((source) => ({ ...source, status: 'REPEALED' as const })) });

    expect(evaluateFoundationalScholarshipEligibility(variant, pendingRule, 381).contentBlockers).toContain('RULE_NOT_APPROVED');
    expect(evaluateFoundationalScholarshipEligibility(variant, historicalReference, 381).contentBlockers).toContain('REFERENCE_NOT_CURRENT');
    expect(evaluateFoundationalScholarshipEligibility(variant, repealedLaw, 381).contentBlockers).toContain('SOURCE_NOT_IN_FORCE');
  });

  it('traces all expected decisions through approved rules to current references in the 2026 law', () => {
    const expectedPoints = new Set(bundle.rules.map(({ conditions }) => conditions.decisionPointId));
    expect(expectedPoints).toEqual(new Set([
      'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-response-outcome',
    ]));
    for (const rule of bundle.rules) {
      expect(rule.status).toBe('APPROVED_FOR_EVALUATION');
      expect(rule.legalReferenceIds.length).toBeGreaterThan(0);
      for (const id of rule.legalReferenceIds) {
        const reference = bundle.legalReferences.find((item) => item.referenceId === id);
        expect(reference?.status).toBe('CURRENT');
        expect(bundle.sources.find(({ sourceId }) => sourceId === reference?.sourceId)).toMatchObject({ kind: 'LAW', status: 'IN_FORCE' });
      }
    }
    const locators = bundle.rules.flatMap(({ legalReferenceIds }) => legalReferenceIds.map((id) => bundle.legalReferences.find(({ referenceId }) => referenceId === id)?.locator));
    expect(locators).toContain('Artículo 126');
    expect(locators).toContain('Artículo 125');
    expect(locators).toContain('Artículo 3');
    expect(locators).toContain('Artículo 4');
    expect(locators).toContain('Artículo 130');
    expect(new Set(locators)).not.toContain('Artículo 132');
    expect(variant.ruleIds).toEqual(bundle.rules.map(({ ruleId }) => ruleId));
    const publicationRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-publication')!;
    expect(publicationRule.outcome).toEqual({ alreadyPublic: 'PARTIAL' });
    expect(bundle.legalReferences.some(({ locator }) => locator === 'Artículo 131')).toBe(false);
  });

  it('distinguishes plausible wrong stage decisions without applying cross-stage penalties', () => {
    const requestRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-request')!;
    const publicationRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-publication')!;
    const routingRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-routing')!;
    const searchRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-search')!;
    const responseRule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-response')!;
    const evaluate = (rule: typeof routingRule, decisionPointId: string, selectedValue: object) => evaluateRule(
      rule,
      { decisionPointId },
      createDecision({ decisionId: `test-${decisionPointId}`, caseId: variant.caseDefinition.caseId, decisionPointId, decisionType: 'CLASSIFICATION', selectedValue: selectedValue as never, timestamp: '2026-10-30T12:00:00.000Z', submissionState: 'SUBMITTED' }),
      'EVALUATION',
    ).outcome;

    expect(evaluate(routingRule, 'mesa1-area-routing', { selectedAreaIds: ['PROGRAM_DESIGN', 'SUPPORTS_OPERATIONS'] })).toBe('INCORRECT');
    expect(evaluate(searchRule, 'mesa1-search-assessment', {
      assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '',
    })).toBe('INCORRECT');
    expect(evaluate(searchRule, 'mesa1-search-assessment', {
      assessment: 'INSUFFICIENT', searchGapIds: ['MISSING_METHOD', 'UNVERIFIED_PERIOD'], requestedAction: 'REQUEST_ADDITIONAL_SEARCH',
    })).toBe('CORRECT');
    expect(evaluate(responseRule, 'mesa1-response-outcome', { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' })).toBe('INCORRECT');
    expect(evaluate(responseRule, 'mesa1-response-outcome', { outcome: 'REQUEST_ADDITIONAL_SEARCH', targetLevel: 'MESA1' })).toBe('CORRECT');
    expect(evaluate(requestRule, 'mesa1-request-triage', {
      requestedInformationIds: variant.expectedDecisions!.requestedInformationIds!.filter((id) => !id.endsWith('AGGREGATE_DELIVERY_EVIDENCE')),
    })).toBe('INCORRECT');
    expect(evaluate(publicationRule, 'mesa1-request-triage', { alreadyPublic: 'YES' })).toBe('INCORRECT');
  });

  it('registers Foundational only with its ready successor bundle and preserves the legacy Practice catalog', () => {
    const goldenBundle = createGoldenKnowledgeBundle();
    const golden = createMesa1GoldenVariant(goldenBundle);
    const original = createMesa1CaseVariants(goldenBundle);
    expect(golden.purpose).toBe('INTRODUCTORY');
    expect(golden.evaluationEligible).toBe(true);
    expect(original).toHaveLength(10);
    expect(original.filter(({ variantId }) => variantId !== golden.variantId).every(({ purpose, contentStatus }) => purpose === undefined && contentStatus === 'PRACTICE_ONLY')).toBe(true);
    expect(original.some(({ variantId }) => variantId === variant.variantId)).toBe(false);
    expect(variant.purpose).toBe('FOUNDATIONAL');
    expect(variant.evaluationEligible).toBe(false);
    expect(validateEvaluationEligibility(variant, bundle).valid).toBe(false);
    const currentBundle = createFoundationalScholarshipKnowledgeBundle();
    const currentCatalog = createMesa1CaseVariants(currentBundle);
    expect(currentCatalog.filter(({ contentStatus }) => contentStatus === 'PRACTICE_ONLY')).toHaveLength(9);
    expect(currentCatalog.find(({ variantId }) => variantId === variant.variantId)).toMatchObject({
      purpose: 'FOUNDATIONAL', evaluationEligible: true, contentStatus: 'APPROVED_FOR_EVALUATION',
    });
    expect(createMesa1CaseVariants(bundle).find(({ variantId }) => variantId === variant.variantId)?.evaluationEligible).toBe(false);
  });

  it('keeps purpose independent from content eligibility and leaves rule scoring/status unchanged', () => {
    const rule = bundle.rules.find(({ ruleId }) => ruleId === 'scholarship-response')!;
    const selectedValue = { outcome: 'REQUEST_ADDITIONAL_SEARCH', targetLevel: 'MESA1' } as const;
    const decision = createDecision({ decisionId: 'purpose-check', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-response-outcome', decisionType: 'RESOLUTION', selectedValue, timestamp: '2026-10-30T12:00:00.000Z', submissionState: 'SUBMITTED' });
    const ruleEvaluation = evaluateRule(rule, { decisionPointId: 'mesa1-response-outcome' }, decision, 'EVALUATION');
    const classified = evaluateFoundationalScholarshipEligibility(variant, bundle, 381);
    const unclassified = evaluateFoundationalScholarshipEligibility(Object.freeze({ ...variant, purpose: undefined }), bundle, 381);
    expect(ruleEvaluation.outcome).toBe('CORRECT');
    expect(ruleEvaluation.scoreImpact).toBe(1);
    expect(rule.status).toBe('APPROVED_FOR_EVALUATION');
    expect(unclassified.contentEligible).toBe(classified.contentEligible);
    expect(unclassified.evaluationBlockers).toEqual(classified.evaluationBlockers);
  });

  it('marks the successor Foundational candidate eligible only when the authored cross-stage bundle is ready', async () => {
    const currentBundle = createFoundationalScholarshipKnowledgeBundle();
    const currentVariant = createMesa1FoundationalScholarshipVariant(currentBundle);
    const historicalBundle = createFoundationalScholarshipKnowledgeBundle('1.0.0');
    const historicalVariant = createMesa1FoundationalScholarshipVariant(historicalBundle);

    expect(evaluateFoundationalScholarshipEligibility(currentVariant, currentBundle, 381).evaluationReady).toBe(true);
    expect(currentVariant.evaluationEligible).toBe(true);
    expect(currentVariant.contentStatus).toBe('APPROVED_FOR_EVALUATION');
    expect(currentVariant.caseDefinition.evaluationEligibility).toBe(true);
    expect(historicalVariant.evaluationEligible).toBe(false);
    expect(historicalVariant.contentStatus).toBe('CANDIDATE_FOR_EVALUATION');
  });
});
