import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createBecaApoyoVariants } from '../content/caseVariants/becaApoyo';
import { createNominaVariants } from '../content/caseVariants/nomina';
import { createServiciosProfesionalesVariants } from '../content/caseVariants/serviciosProfesionales';
import { createMesa1CaseId } from '../foundationAdapter';
import { createMesa1Controller } from "./Mesa1Controller";
import {
  createMesa1Attempt,
  restoreMesa1Attempt,
  serializeMesa1Attempt,
} from './createMesa1Attempt';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';

describe('Mesa 1 attempts', () => {
  const { bundle } = createFoundationGoldenCase();
  const practiceVariants: Mesa1CaseVariant[] = [
    ...createNominaVariants(bundle),
    ...createServiciosProfesionalesVariants(bundle),
    ...createBecaApoyoVariants(bundle),
  ];

  function evaluationVariants(): Mesa1CaseVariant[] {
    const approvedRuleId = bundle.rules[0].ruleId;
    return practiceVariants.map((variant) => ({
      ...variant,
      evaluationEligible: true,
      contentStatus: 'APPROVED_FOR_EVALUATION',
      ruleIds: [approvedRuleId],
      caseDefinition: Object.freeze({
        ...variant.caseDefinition,
        applicableRuleIds: [approvedRuleId],
        evaluationEligibility: true,
      }),
    }));
  }

  function practiceAlternatives(): Mesa1CaseVariant[] {
    return [
      ...practiceVariants,
      ...practiceVariants.map((variant) => ({
        ...variant,
        variantId: `${variant.variantId}_ALT`,
        caseDefinition: Object.freeze({
          ...variant.caseDefinition,
          caseId: createMesa1CaseId(`alternative-${variant.caseDefinition.caseId}`),
        }),
      })),
    ];
  }

  it('requires an explicit mode and freezes the evaluation roster and bundle identity', () => {
    const attempt = createMesa1Attempt({
      mode: 'EVALUATION',
      levelId: 'UT_FOUNDATIONS',
      seed: 12345,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: evaluationVariants(),
      startedAt: '2026-10-28T16:00:00.000Z',
    });

    expect(attempt.mode).toBe('EVALUATION');
    expect(attempt.roster).toHaveLength(MESA1_EVALUATION_PROFILE.caseCount);
    expect(attempt.bundleFingerprint).toBe(bundle.fingerprint);
    expect(Object.isFrozen(attempt)).toBe(true);
    expect(Object.isFrozen(attempt.roster)).toBe(true);
    expect(attempt.caseVersions).toEqual(attempt.roster.map(({ variantId, caseDefinition }) => ({
      variantId,
      caseId: caseDefinition.caseId,
      version: caseDefinition.version,
    })));

    if (false) {
      // @ts-expect-error mode must be explicit for every Mesa 1 attempt.
      createMesa1Attempt({ levelId: 'UT_FOUNDATIONS', seed: 12345, bundle, profile: MESA1_EVALUATION_PROFILE });
    }
  });

  it('restores the same evaluation order, versions, content and bundle fingerprint', () => {
    const attempt = createMesa1Attempt({
      mode: 'EVALUATION',
      levelId: 'UT_FOUNDATIONS',
      seed: 9876,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: evaluationVariants(),
      startedAt: '2026-10-28T16:01:00.000Z',
    });

    const restored = restoreMesa1Attempt(serializeMesa1Attempt(attempt));

    expect(restored.roster).toEqual(attempt.roster);
    expect(restored.caseVersions).toEqual(attempt.caseVersions);
    expect(restored.bundleFingerprint).toBe(attempt.bundleFingerprint);
    expect(restored.startedAt).toBe(attempt.startedAt);
  });

  it('omits expected decision paths from the learner attempt and serialized catalog', () => {
    const attempt = createMesa1Attempt({
      mode: 'PRACTICE',
      levelId: 'UT_FOUNDATIONS',
      seed: 404,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: practiceVariants,
      startedAt: '2026-10-28T16:01:30.000Z',
    });
    const serialized = JSON.parse(serializeMesa1Attempt(attempt)) as { caseCatalog: readonly Record<string, unknown>[] };

    expect(attempt.roster.every((variant) => !('expectedDecisionPath' in variant))).toBe(true);
    expect(serialized.caseCatalog.every((variant) => !('expectedDecisionPath' in variant))).toBe(true);
  });

  it('allows Practice to request an equivalent new variant while preserving the original attempt', () => {
    const attempt = createMesa1Attempt({
      mode: 'PRACTICE',
      levelId: 'UT_FOUNDATIONS',
      seed: 42,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: practiceAlternatives(),
      startedAt: '2026-10-28T16:02:00.000Z',
    });

    const retry = createMesa1Controller(attempt).requestEquivalentPracticeAttempt(43, '2026-10-28T16:03:00.000Z');

    expect(retry.mode).toBe('PRACTICE');
    expect(retry.seed).toBe(43);
    expect(retry.roster.map((variant) => variant.variantId)).not.toEqual(
      attempt.roster.map((variant) => variant.variantId),
    );
    expect(attempt.seed).toBe(42);
  });

  it('does not let Evaluation replace cases after the attempt starts', () => {
    const attempt = createMesa1Attempt({
      mode: 'EVALUATION',
      levelId: 'UT_FOUNDATIONS',
      seed: 111,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: evaluationVariants(),
      startedAt: '2026-10-28T16:04:00.000Z',
    });

    expect(() => createMesa1Controller(attempt).requestEquivalentPracticeAttempt(112)).toThrow(/evaluation.*immutable/i);
  });

  it('rejects Practice-only content even if its rule and eligibility flags are altered', () => {
    const practiceVariant = practiceVariants[0];
    const approvedRuleId = bundle.rules[0].ruleId;
    const inconsistentVariant: Mesa1CaseVariant = {
      ...practiceVariant,
      evaluationEligible: true,
      ruleIds: [approvedRuleId],
      caseDefinition: Object.freeze({
        ...practiceVariant.caseDefinition,
        applicableRuleIds: [approvedRuleId],
        evaluationEligibility: true,
      }),
    };

    expect(() => createMesa1Attempt({
      mode: 'EVALUATION',
      levelId: 'UT_FOUNDATIONS',
      seed: 202,
      bundle,
      profile: { profileId: 'one-case', caseCount: 1, slots: [MESA1_EVALUATION_PROFILE.slots[0]] },
      caseVariants: [inconsistentVariant],
      startedAt: '2026-10-28T16:07:00.000Z',
    })).toThrow(/content status/i);
  });

  it('keeps replay IDs stable but distinguishes separately created attempts', () => {
    const input = {
      mode: 'PRACTICE' as const,
      levelId: 'UT_FOUNDATIONS' as const,
      seed: 303,
      bundle,
      profile: MESA1_EVALUATION_PROFILE,
      caseVariants: practiceVariants,
      startedAt: '2026-10-28T16:08:00.000Z',
    };
    const original = createMesa1Attempt(input);
    const replay = restoreMesa1Attempt(serializeMesa1Attempt(original));
    const separate = createMesa1Attempt({ ...input, startedAt: '2026-10-28T16:09:00.000Z' });

    expect(replay.attemptId).toBe(original.attemptId);
    expect(separate.attemptId).not.toBe(original.attemptId);
  });
});
