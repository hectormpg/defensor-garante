import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../../cases/fixtures/foundation-golden-case';
import { MESA1_EVALUATION_PROFILE } from '../mesa1EvaluationProfile';
import { createMesa1CaseVariants } from './index';
import { buildPracticeRoster } from '../../domain/caseRoster';
import { createExperimentalNominaFullProcessAttempt } from '../../application/experimentalNominaPractice';
import { createNominaFullProcessPracticeVariant } from './nominaFullProcessPractice';

describe('NOMINA full process experimental Practice variant', () => {
  const { bundle } = createFoundationGoldenCase();
  const variants = createMesa1CaseVariants(bundle);
  const mission = createNominaFullProcessPracticeVariant(bundle);

  it('is Practice-only NOMINA 2/C2 with two synthetic search records and no expected answers', () => {
    expect(mission).toBeDefined();
    expect(mission).toMatchObject({
      familyId: 'NOMINA', difficulty: 2, evaluationEligible: false,
      competencyIds: expect.arrayContaining(['C2']), contentStatus: 'PRACTICE_ONLY',
    });
    expect(mission?.caseDefinition.practiceEligibility).toBe(true);
    expect(mission?.caseDefinition.evaluationEligibility).toBe(false);
    expect(mission?.expectedDecisions).toBeUndefined();
    expect(mission?.caseDefinition.documents.filter(({ documentId }) => documentId.startsWith('search-'))).toHaveLength(2);
  });

  it('fits the existing NOMINA 2/C2 Practice roster slot without changing its profile', () => {
    expect(MESA1_EVALUATION_PROFILE.slots).toContainEqual({
      familyId: 'NOMINA', difficulty: 2, competencyIds: ['C2'],
    });
    expect(variants.some(({ variantId }) => variantId === mission.variantId)).toBe(false);
    expect(variants).toHaveLength(9);
    expect(Array.from({ length: 100 }, (_, seed) => buildPracticeRoster(MESA1_EVALUATION_PROFILE, seed, variants)).every((roster) => !roster.some(({ variantId }) => variantId === mission.variantId))).toBe(true);
    const attempt = createExperimentalNominaFullProcessAttempt(bundle, MESA1_EVALUATION_PROFILE, 20251112, '2026-11-12T12:00:00.000Z', mission);
    expect(attempt.profile.caseCount).toBe(1);
    expect(attempt.profile.slots[0]).toEqual(MESA1_EVALUATION_PROFILE.slots.find(({ familyId, difficulty }) => familyId === 'NOMINA' && difficulty === 2));
    expect(attempt.roster.map(({ variantId }) => variantId)).toEqual(['NOMINA_FULL_PROCESS_PRACTICE_V1']);
  });

  it('keeps historical NOMINA variants unchanged', () => {
    expect(variants.find(({ variantId }) => variantId === 'NOMINA_DIRECT_ROUTING_V1')?.caseDefinition.title)
      .toBe('Solicitud sobre remuneraciones institucionales');
    expect(variants.find(({ variantId }) => variantId === 'NOMINA_SEARCH_EVIDENCE_V1')?.difficulty).toBe(3);
  });
});
