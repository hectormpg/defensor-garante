import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import type { Mesa1EvaluationProfile } from '../domain/caseRoster';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import { createMesa1Attempt, type Mesa1Attempt } from './createMesa1Attempt';

/** Creates a reproducible, isolated Practice attempt using the ordinary roster constructor. */
export function createExperimentalNominaFullProcessAttempt(
  bundle: Mesa1KnowledgeBundle,
  habitualProfile: Mesa1EvaluationProfile,
  seed: number,
  startedAt: string,
  variant: Mesa1CaseVariant,
): Mesa1Attempt {
  if (variant.variantId !== NOMINA_FULL_PROCESS_PRACTICE_ID || !variant.caseDefinition.practiceEligibility || variant.evaluationEligible) {
    throw new Error('The NOMINA full-process case is not available as a Practice-only case');
  }

  const slot = habitualProfile.slots.find(({ familyId, difficulty, competencyIds }) =>
    familyId === variant.familyId && difficulty === variant.difficulty &&
    competencyIds.every((competencyId) => variant.competencyIds.includes(competencyId)),
  );
  if (!slot) throw new Error('The NOMINA full-process case has no matching habitual Practice slot');

  return createMesa1Attempt({
    mode: 'PRACTICE',
    levelId: 'UT_FOUNDATIONS',
    seed,
    bundle,
    profile: Object.freeze({
      profileId: `${habitualProfile.profileId}_EXPERIMENTAL_NOMINA_FULL_PROCESS`,
      caseCount: 1,
      slots: Object.freeze([slot]),
    }),
    caseVariants: Object.freeze([variant]),
    startedAt,
  });
}
