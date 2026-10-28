import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { createRule } from '../../../knowledge/rules';
import { MESA1_EVALUATION_PROFILE } from "../content/mesa1EvaluationProfile";
import {
  buildEvaluationRoster,
  validateEvaluationEligibility,
  type Mesa1CaseVariantRef,
  type Mesa1EvaluationProfile,
} from './caseRoster';

describe('Mesa 1 evaluation roster', () => {
  const { bundle } = createFoundationGoldenCase();

  function variantsFor(profile: Mesa1EvaluationProfile): Mesa1CaseVariantRef[] {
    return profile.slots.flatMap((slot, slotIndex) =>
      ['a', 'b'].map((suffix) => ({
        familyId: slot.familyId,
        variantId: `slot-${slotIndex}-${suffix}`,
        difficulty: slot.difficulty,
        competencyIds: slot.competencyIds,
        evaluationEligible: true,
        ruleIds: [bundle.rules[0].ruleId],
      })),
    );
  }

  it('selects a reproducible roster with the configured balanced profile', () => {
    const candidates = variantsFor(MESA1_EVALUATION_PROFILE).filter(
      (variant) => validateEvaluationEligibility(variant, bundle).valid,
    );

    const first = buildEvaluationRoster(MESA1_EVALUATION_PROFILE, 314159, candidates);
    const replay = buildEvaluationRoster(MESA1_EVALUATION_PROFILE, 314159, candidates);

    expect(first).toEqual(replay);
    expect(first).toHaveLength(MESA1_EVALUATION_PROFILE.caseCount);
    expect(first.map((item) => item.familyId).sort()).toEqual([
      'BECA_APOYO', 'BECA_APOYO', 'NOMINA', 'NOMINA', 'SERVICIOS_PROFESIONALES', 'SERVICIOS_PROFESIONALES',
    ]);
    expect(first.map((item) => item.difficulty).sort()).toEqual([1, 1, 2, 2, 3, 3]);
    expect(first.map((item) => item.competencyIds[0]).sort()).toEqual(['C1', 'C1', 'C2', 'C2', 'C3', 'C3']);
    expect(new Set(first.map((item) => item.variantId)).size).toBe(first.length);
  });

  it('varies concrete variants with the seed while preserving slot constraints', () => {
    const candidates = variantsFor(MESA1_EVALUATION_PROFILE);

    const first = buildEvaluationRoster(MESA1_EVALUATION_PROFILE, 1, candidates);
    const second = buildEvaluationRoster(MESA1_EVALUATION_PROFILE, 2, candidates);

    expect(first.map((item) => item.variantId)).not.toEqual(second.map((item) => item.variantId));
  });

  it('does not reuse a variant unless the profile explicitly allows duplicates', () => {
    const slot = MESA1_EVALUATION_PROFILE.slots[0];
    const oneCandidate = variantsFor({ profileId: "single", caseCount: 1, slots: [slot] }).slice(0, 1);
    const repeatedSlotProfile: Mesa1EvaluationProfile = {
      profileId: "repeated",
      caseCount: 2,
      slots: [slot, slot],
    };

    expect(() => buildEvaluationRoster(repeatedSlotProfile, 42, oneCandidate)).toThrow(/cannot satisfy/i);
    expect(
      buildEvaluationRoster({ ...repeatedSlotProfile, allowDuplicateVariants: true }, 42, oneCandidate),
    ).toHaveLength(2);
  });

  it('rejects non-approved rules and fails clearly when they leave a slot unsatisfied', () => {
    const practiceOnlyRule = createRule({ ...bundle.rules[0], status: 'PRACTICE_ONLY' });
    const unapprovedBundle = createKnowledgeBundle({
      bundleId: bundle.bundleId,
      version: bundle.version,
      sources: bundle.sources,
      legalReferences: bundle.legalReferences,
      criteria: bundle.criteria,
      rules: [practiceOnlyRule, ...bundle.rules.slice(1)],
      status: bundle.status,
    });
    const slot = MESA1_EVALUATION_PROFILE.slots[0];
    const nonApprovedVariant: Mesa1CaseVariantRef = {
      familyId: slot.familyId,
      variantId: 'practice-only',
      difficulty: slot.difficulty,
      competencyIds: slot.competencyIds,
      evaluationEligible: true,
      ruleIds: [practiceOnlyRule.ruleId],
    };
    const validation = validateEvaluationEligibility(nonApprovedVariant, unapprovedBundle);
    const filtered = validation.valid ? [nonApprovedVariant] : [];

    expect(validation.valid).toBe(false);
    expect(validation.errors.join(' ')).toMatch(/not approved/i);
    expect(() =>
      buildEvaluationRoster({ profileId: "single", caseCount: 1, slots: [slot] }, 42, filtered),
    ).toThrow(/cannot satisfy/i);
  });
});
