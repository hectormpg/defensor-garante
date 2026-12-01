import { describe, expect, it } from 'vitest';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';
import { createMesa1GoldenVariant, createMesa1CaseVariants } from './caseVariants';
import { evaluateGoldenEligibility } from '../domain/goldenEligibility';
import { createMesa1Attempt, restoreMesa1Attempt, serializeMesa1Attempt } from '../application/createMesa1Attempt';
import { evaluateRule } from '../../../engine/rule-evaluator';
import { createDecision } from '../../../domain/decisions';
import { createMesa1CaseSnapshot, evaluateMesa1Decision } from '../foundationAdapter';

describe('golden normative eligibility', () => {
  const bundle = createGoldenKnowledgeBundle();
  const variant = createMesa1GoldenVariant(bundle);
  it('permits the frozen golden only with a validated, traceable bundle', () => {
    expect(evaluateGoldenEligibility(variant, bundle, 42).eligible).toBe(true);
    expect(variant.expectedDecisions).toBeDefined();
    expect(createMesa1CaseVariants(bundle).find((item) => item.variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1')).toEqual(variant);
    const original = createMesa1CaseVariants(bundle).filter((item) => item.variantId !== variant.variantId);
    expect(original).toHaveLength(9);
    expect(original.every((item) => item.contentStatus === 'PRACTICE_ONLY' && !item.evaluationEligible)).toBe(true);
    for (const rule of bundle.rules) {
      expect(rule.status).toBe('APPROVED_FOR_EVALUATION');
      expect(rule.legalReferenceIds.length).toBeGreaterThan(0);
      for (const id of rule.legalReferenceIds) expect(bundle.legalReferences.some((ref) => ref.referenceId === id && ref.status === 'CURRENT')).toBe(true);
    }
  });
  it('keeps CasePurpose independent from eligibility, scoring, and Rule approval', () => {
    const introductory = Object.freeze({ ...variant, purpose: 'INTRODUCTORY' as const });
    const unclassified = Object.freeze({ ...variant, purpose: undefined });

    expect(evaluateGoldenEligibility(introductory, bundle, 42).eligible).toBe(true);
    expect(evaluateGoldenEligibility(unclassified, bundle, 42).eligible).toBe(true);
    expect(bundle.rules.every(({ status }) => status === 'APPROVED_FOR_EVALUATION')).toBe(true);

    const routingRule = bundle.rules.find(({ ruleId }) => ruleId === 'golden-routing')!;
    const route = createDecision({ decisionId: 'purpose-independent-route', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING', selectedValue: { selectedAreaIds: [...variant.expectedDecisions!.routing!] }, timestamp: '2026-10-29T12:00:00.000Z', submissionState: 'SUBMITTED' });
    const ruleEvaluation = evaluateRule(routingRule, { decisionPointId: 'mesa1-area-routing' }, route, 'EVALUATION');
    expect(ruleEvaluation.outcome).toBe('CORRECT');
    const scoreFor = (candidate: Pick<typeof variant, 'caseDefinition'>) => evaluateMesa1Decision(createMesa1CaseSnapshot({
      caseDefinition: candidate.caseDefinition,
      knowledgeBundle: bundle,
      seed: 42,
      startedAt: '2026-10-29T12:00:00.000Z',
      syntheticValues: {},
      decisionsSubmitted: [],
    }), route, bundle, 'EVALUATION').score;
    expect(scoreFor(introductory)).toEqual(scoreFor(unclassified));
  });
  it('fails closed for invalid lifecycle, references, sources, expected decisions and seed', () => {
    expect(evaluateGoldenEligibility({ ...variant, caseDefinition: { ...variant.caseDefinition } }, bundle, 42).eligible).toBe(false);
    expect(evaluateGoldenEligibility(variant, { ...bundle, status: 'DRAFT' }, 42).eligible).toBe(false);
    expect(evaluateGoldenEligibility(variant, { ...bundle, rules: bundle.rules.map((r, i) => i ? r : { ...r, status: 'PENDING_CANONICAL_VERIFICATION' }) }, 42).blockers).toContain(`RULE_NOT_APPROVED:${bundle.rules[0].ruleId}`);
    expect(evaluateGoldenEligibility(variant, { ...bundle, rules: bundle.rules.map((r, i) => i ? r : { ...r, status: 'PRACTICE_ONLY' }) }, 42).blockers).toContain(`RULE_NOT_APPROVED:${bundle.rules[0].ruleId}`);
    expect(evaluateGoldenEligibility(variant, { ...bundle, rules: bundle.rules.map((r, i) => i ? r : { ...r, legalReferenceIds: [] }) }, 42).blockers).toContain(`RULE_WITHOUT_REFERENCE:${bundle.rules[0].ruleId}`);
    expect(evaluateGoldenEligibility(variant, { ...bundle, legalReferences: bundle.legalReferences.map((r, i) => i ? r : { ...r, status: 'REQUIRES_REVIEW' }) }, 42).blockers).toContain(`REFERENCE_NOT_CURRENT:${bundle.legalReferences[0].referenceId}`);
    expect(evaluateGoldenEligibility(variant, { ...bundle, sources: bundle.sources.map((s, i) => i ? s : { ...s, status: 'REPEALED' }) }, 42).blockers).toContain(`SOURCE_NOT_IN_FORCE:${bundle.sources[0].sourceId}`);
    expect(evaluateGoldenEligibility({ ...variant, expectedDecisions: undefined }, bundle, 42).blockers).toContain('EXPECTED_INCOMPLETE');
    expect(evaluateGoldenEligibility(variant, bundle, -1).eligible).toBe(false);
  });
  it('enforces the gate when starting an evaluation attempt', () => {
    const profile = { profileId: 'golden', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] };
    const input = { mode: 'EVALUATION' as const, levelId: 'UT_FOUNDATIONS' as const, seed: 42, bundle, profile, startedAt: '2026-10-29T12:00:00.000Z' };
    const attempt = createMesa1Attempt({ ...input, caseVariants: [variant] });
    expect(attempt.roster[0].variantId).toBe(variant.variantId);
    expect(restoreMesa1Attempt(serializeMesa1Attempt(attempt)).roster).toEqual(attempt.roster);
    const altered = Object.freeze({ ...variant, caseDefinition: Object.freeze({ ...variant.caseDefinition, narrative: 'Alterado' }) });
    expect(() => createMesa1Attempt({ ...input, caseVariants: [altered] })).toThrow();
    const tampered = JSON.parse(serializeMesa1Attempt(attempt));
    tampered.caseCatalog[0].caseDefinition.narrative = 'Alterado';
    tampered.roster[0].caseDefinition.narrative = 'Alterado';
    expect(() => restoreMesa1Attempt(JSON.stringify(tampered))).toThrow();
    expect(() => createMesa1Attempt({ ...input, caseVariants: [{ ...variant, expectedDecisions: undefined }] })).toThrow();
  });
  it('traces search to the 2026 law and scores an omitted custodian differently', () => {
    const search = bundle.rules.find((rule) => rule.ruleId === 'golden-search')!;
    const reference = bundle.legalReferences.find((ref) => ref.referenceId === search.legalReferenceIds[0])!;
    expect(reference.locator).toBe('Artículo 126');
    expect(bundle.sources.find((source) => source.sourceId === reference.sourceId)?.kind).toBe('LAW');
    expect(bundle.sources.find((source) => source.sourceId === 'ug-drh-contratos')?.kind).toBe('INSTITUTIONAL_PROCESS');
    const routing = bundle.rules.find((rule) => rule.ruleId === 'golden-routing')!;
    const decision = (areas: string[]) => createDecision({ decisionId: 'route', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING', selectedValue: { selectedAreaIds: areas }, timestamp: '2026-10-29T12:00:00.000Z', submissionState: 'SUBMITTED' });
    const both = [...variant.expectedDecisions.routing].sort();
    expect(evaluateRule(routing, { decisionPointId: 'mesa1-area-routing' }, decision(both), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(routing, { decisionPointId: 'mesa1-area-routing' }, decision([...both].reverse()), 'EVALUATION').outcome).toBe('CORRECT');
    expect(evaluateRule(routing, { decisionPointId: 'mesa1-area-routing' }, decision([both[0]]), 'EVALUATION').outcome).toBe('INCORRECT');
  });
  it('traces Golden total competence through the obligated-subject definition and keeps Article 130 for incompetence handling', () => {
    const rule = bundle.rules.find((item) => item.ruleId === 'golden-competence')!;
    const references = rule.legalReferenceIds.map((id) => bundle.legalReferences.find((item) => item.referenceId === id)!);
    const locators = references.map(({ locator }) => locator);

    expect(variant.expectedDecisions?.competence).toBe('FULL');
    expect(locators).toContain('Artículo 3');
    expect(locators).toContain('Artículo 4');
    expect(locators).toContain('Artículo 130');
    expect(references.every(({ status, sourceId }) => status === 'CURRENT' && bundle.sources.find((source) => source.sourceId === sourceId)?.kind === 'LAW')).toBe(true);
    expect(references.find(({ locator }) => locator === 'Artículo 3')?.proposition).toMatch(/sujetos obligados/i);
    expect(references.find(({ locator }) => locator === 'Artículo 4')?.proposition).toMatch(/organismos autónomos|acceso a la información/i);
    expect(references.find(({ locator }) => locator === 'Artículo 130')?.proposition).toMatch(/incompetencia|competencia parcial/i);
    expect(rule.legalReferenceIds.some((id) => bundle.legalReferences.find(({ referenceId }) => referenceId === id)?.sourceId === 'ug-drh-contratos')).toBe(false);
  });
  it('evaluates each golden rule using its stage decision and keeps publication separate from testado', () => {
    const selectedValues: Record<string, Record<string, unknown>> = {
      'mesa1-request-triage': { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), clarificationAssessment: variant.expectedDecisions.clarification, competence: variant.expectedDecisions.competence, alreadyPublic: variant.expectedDecisions.publication },
      'mesa1-area-routing': { selectedAreaIds: [...variant.expectedDecisions.routing].sort() },
      'mesa1-search-assessment': { assessment: variant.expectedDecisions.search, searchGapIds: [], requestedAction: '' },
      'mesa1-response-outcome': { outcome: variant.expectedDecisions.response, targetLevel: 'MESA2' },
    };
    for (const rule of bundle.rules) {
      const point = rule.conditions.decisionPointId as string;
      const decision = createDecision({ decisionId: `check-${rule.ruleId}`, caseId: variant.caseDefinition.caseId, decisionPointId: point, decisionType: 'CLASSIFICATION', selectedValue: selectedValues[point] as never, timestamp: '2026-10-29T12:00:00.000Z', submissionState: 'SUBMITTED' });
      expect(evaluateRule(rule, { decisionPointId: point }, decision, 'EVALUATION').outcome).toBe('CORRECT');
    }
    const publication = bundle.rules.find((rule) => rule.ruleId === 'golden-publication')!;
    expect(publication.outcome).toEqual({ alreadyPublic: 'PARTIAL' });
    expect(bundle.legalReferences.find((ref) => ref.referenceId === publication.legalReferenceIds[0])?.locator).toBe('Artículo 125');
    expect(bundle.legalReferences.some((ref) => ref.locator === 'Artículo 131')).toBe(false);
  });
});
