import type { Mesa1CompetencyId, Mesa1KnowledgeBundle, Mesa1RuleId } from '../foundationAdapter';
import { createMesa1Random, validateMesa1KnowledgeBundle } from '../foundationAdapter';

export type Mesa1CaseFamilyId = 'NOMINA' | 'SERVICIOS_PROFESIONALES' | 'BECA_APOYO' | 'OBRA_PUBLICA';
export type Mesa1Difficulty = 1 | 2 | 3;
export type CasePurpose = 'INTRODUCTORY' | 'FOUNDATIONAL' | 'APPLIED' | 'INTEGRATED' | 'TRIPLEX';

export interface Mesa1CaseVariantRef {
  readonly familyId: Mesa1CaseFamilyId;
  readonly variantId: string;
  readonly difficulty: Mesa1Difficulty;
  readonly competencyIds: readonly Mesa1CompetencyId[];
  readonly evaluationEligible: boolean;
  readonly ruleIds: readonly Mesa1RuleId[];
  readonly purpose?: CasePurpose;
}

export interface Mesa1RosterSlot {
  readonly familyId: Mesa1CaseFamilyId;
  readonly difficulty: Mesa1Difficulty;
  readonly competencyIds: readonly Mesa1CompetencyId[];
}

export interface Mesa1EvaluationProfile {
  readonly profileId: string;
  readonly caseCount: number;
  readonly slots: readonly Mesa1RosterSlot[];
  readonly allowDuplicateVariants?: boolean;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export function validateEvaluationEligibility(
  variant: Mesa1CaseVariantRef,
  knowledgeBundle: Mesa1KnowledgeBundle,
): ValidationResult {
  const errors: string[] = [];
  try {
    validateMesa1KnowledgeBundle(knowledgeBundle);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Knowledge Bundle validation failed');
  }

  if (!variant.evaluationEligible) errors.push(`Variant ${variant.variantId} is not eligible for Evaluation`);
  if (variant.ruleIds.length === 0) errors.push(`Variant ${variant.variantId} has no normative rules`);

  const rulesById = new Map(knowledgeBundle.rules.map((rule) => [rule.ruleId, rule]));
  for (const ruleId of variant.ruleIds) {
    const rule = rulesById.get(ruleId);
    if (!rule) {
      errors.push(`Variant ${variant.variantId} references missing rule ${ruleId}`);
    } else if (rule.status !== 'APPROVED_FOR_EVALUATION') {
      errors.push(`Rule ${ruleId} is not approved for Evaluation`);
    }
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

function slotMatches(slot: Mesa1RosterSlot, variant: Mesa1CaseVariantRef): boolean {
  return slot.familyId === variant.familyId &&
    slot.difficulty === variant.difficulty &&
    slot.competencyIds.every((competencyId) => variant.competencyIds.includes(competencyId));
}

function variantKey(variant: Mesa1CaseVariantRef): string {
  return `${variant.familyId}:${variant.variantId}`;
}

function selectRoster(
  profile: Mesa1EvaluationProfile,
  seed: number,
  variants: readonly Mesa1CaseVariantRef[],
  isEligible: (variant: Mesa1CaseVariantRef) => boolean,
): readonly Mesa1CaseVariantRef[] {
  if (!Number.isSafeInteger(profile.caseCount) || profile.caseCount < 1 || profile.caseCount !== profile.slots.length) {
    throw new TypeError('Evaluation profile caseCount must match its non-empty slot matrix');
  }

  const random = createMesa1Random(seed);
  const chosen: Mesa1CaseVariantRef[] = [];
  const used = new Set<string>();

  profile.slots.forEach((slot, slotIndex) => {
    const candidates = variants.filter((variant) =>
      isEligible(variant) &&
      slotMatches(slot, variant) &&
      (profile.allowDuplicateVariants === true || !used.has(variantKey(variant))),
    );
    if (candidates.length === 0) {
      throw new Error(`Evaluation roster cannot satisfy slot ${slotIndex + 1} (${slot.familyId}, difficulty ${slot.difficulty})`);
    }

    const selected = random.pick(candidates);
    chosen.push(Object.freeze({
      ...selected,
      competencyIds: Object.freeze([...selected.competencyIds]),
      ruleIds: Object.freeze([...selected.ruleIds]),
    }));
    used.add(variantKey(selected));
  });

  return Object.freeze(chosen);
}

export function buildEvaluationRoster(
  profile: Mesa1EvaluationProfile,
  seed: number,
  eligibleVariants: readonly Mesa1CaseVariantRef[],
): readonly Mesa1CaseVariantRef[] {
  return selectRoster(profile, seed, eligibleVariants, (variant) => variant.evaluationEligible);
}

export function buildPracticeRoster(
  profile: Mesa1EvaluationProfile,
  seed: number,
  practiceVariants: readonly Mesa1CaseVariantRef[],
): readonly Mesa1CaseVariantRef[] {
  return selectRoster(profile, seed, practiceVariants, () => true);
}
