import { getCurrentMesa1EvaluationBundles } from '../content/evaluationBundles';
import { createMesa1CaseVariants } from '../content/caseVariants';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';
import { createMesa1Controller } from './Mesa1Controller';
import { createMesa1Attempt } from './createMesa1Attempt';

export interface Mesa1EvaluationCaseCandidate {
  readonly variant: Mesa1CaseVariant;
  readonly bundle: Mesa1KnowledgeBundle;
}

export function getEligibleMesa1EvaluationCandidates(seed: number): readonly Mesa1EvaluationCaseCandidate[] {
  return Object.freeze(getCurrentMesa1EvaluationBundles().flatMap((bundle) =>
    createMesa1CaseVariants(bundle)
      .filter((variant) => evaluateMesa1CaseEvaluationEligibility(variant, bundle, seed).eligible)
      .map((variant) => Object.freeze({ variant, bundle })),
  ));
}

export function getEligibleMesa1EvaluationCases(seed: number): readonly Mesa1CaseVariant[] {
  return Object.freeze(getEligibleMesa1EvaluationCandidates(seed).map(({ variant }) => variant));
}

/** Rebuilds an eligible case against the exact frozen bundle retained by a historical record. */
export function createMesa1EvaluationAttemptForBundle(variantId: string, bundle: Mesa1KnowledgeBundle, seed: number, startedAt: string) {
  const variant = createMesa1CaseVariants(bundle).find((candidate) => candidate.variantId === variantId);
  if (!variant || !evaluateMesa1CaseEvaluationEligibility(variant, bundle, seed).eligible) {
    throw new Error('The selected Mesa 1 case is not eligible in its frozen bundle version');
  }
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

export function createMesa1EvaluationAttempt(variantId: string, seed: number, startedAt = new Date().toISOString()) {
  const candidate = getEligibleMesa1EvaluationCandidates(seed).find(({ variant }) => variant.variantId === variantId);
  if (!candidate) throw new Error('The selected Mesa 1 case is not currently eligible for Evaluation');
  return createMesa1EvaluationAttemptForBundle(variantId, candidate.bundle, seed, startedAt);
}

/** @deprecated Use createMesa1EvaluationAttempt for all eligible Mesa 1 cases. */
export const createGoldenEvaluationAttempt = createMesa1EvaluationAttempt;
