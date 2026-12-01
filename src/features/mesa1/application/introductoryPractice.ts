import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { createMesa1CaseVariants } from '../content/caseVariants';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import type { Mesa1EvaluationProfile } from '../domain/caseRoster';
import { createMesa1Attempt } from './createMesa1Attempt';
import type { Mesa1Attempt } from './createMesa1Attempt';

export const INTRODUCTORY_PRACTICE_VARIANT_ID = 'NOMINA_DIRECT_ROUTING_V1';

export function createMesa1IntroductoryPracticeAttempt(
  bundle: Mesa1KnowledgeBundle,
  profile: Mesa1EvaluationProfile,
  seed: number,
  startedAt: string,
  authoredVariants: readonly Mesa1CaseVariant[] = createMesa1CaseVariants(bundle),
): Mesa1Attempt {
  const introductory = authoredVariants.find((variant) =>
    variant.variantId === INTRODUCTORY_PRACTICE_VARIANT_ID && variant.caseDefinition.practiceEligibility,
  );
  if (!introductory) throw new Error('The existing introductory Practice case is not available');
  const slot = profile.slots.find((candidate) =>
    candidate.familyId === introductory.familyId &&
    candidate.difficulty === introductory.difficulty &&
    candidate.competencyIds.every((competencyId) => introductory.competencyIds.includes(competencyId)),
  );
  if (!slot) throw new Error('The introductory Practice case has no matching roster slot');

  return createMesa1Attempt({
    mode: 'PRACTICE',
    levelId: 'UT_FOUNDATIONS',
    seed,
    bundle,
    profile: Object.freeze({
      profileId: `${profile.profileId}_INTRODUCTORY_PRACTICE`,
      caseCount: 1,
      slots: Object.freeze([slot]),
    }),
    caseVariants: [introductory],
    startedAt,
  });
}
