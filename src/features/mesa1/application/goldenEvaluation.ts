import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { evaluateGoldenEligibility } from '../domain/goldenEligibility';
import { createMesa1Controller } from './Mesa1Controller';
import { createMesa1Attempt } from './createMesa1Attempt';

export function getEligibleMesa1EvaluationCases(seed: number): readonly Mesa1CaseVariant[] {
  const bundle = createGoldenKnowledgeBundle();
  return Object.freeze(createMesa1CaseVariants(bundle).filter((variant) => evaluateGoldenEligibility(variant, bundle, seed).eligible));
}

export function createGoldenEvaluationAttempt(variantId: string, seed: number, startedAt = new Date().toISOString()) {
  const bundle = createGoldenKnowledgeBundle();
  const variant = getEligibleMesa1EvaluationCases(seed).find((candidate) => candidate.variantId === variantId);
  if (!variant) throw new Error('The selected Mesa 1 case is not currently eligible for Evaluation');
  const attempt = createMesa1Attempt({
    mode: 'EVALUATION',
    levelId: 'UT_FOUNDATIONS',
    seed,
    bundle,
    profile: {
      profileId: 'MESA1_SINGLE_CASE_EVALUATION_V1',
      caseCount: 1,
      slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }],
    },
    caseVariants: createMesa1CaseVariants(bundle),
    startedAt,
  });
  if (attempt.roster.length !== 1 || attempt.roster[0].variantId !== variantId) throw new Error('The selected Mesa 1 case could not be resolved into the evaluation roster');
  return Object.freeze({ attempt, controller: createMesa1Controller(attempt) });
}
