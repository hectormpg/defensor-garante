import type { CompetencyId, CriterionId, RuleId } from '../domain/identifiers';
import type { SemanticVersion } from '../domain/version';
import type { LegalReferenceId } from './legal-references';

export const RULE_STATUSES = [
  'APPROVED_FOR_EVALUATION',
  'PRACTICE_ONLY',
  'PENDING_CANONICAL_VERIFICATION',
  'CONFLICT',
] as const;

export type RuleStatus = (typeof RULE_STATUSES)[number];
export type RuleSeverity = 'MINOR' | 'SIGNIFICANT' | 'CRITICAL';

export type RuleData =
  | null
  | boolean
  | number
  | string
  | readonly RuleData[]
  | { readonly [key: string]: RuleData };

export interface RuleInput {
  readonly ruleId: RuleId;
  readonly version: SemanticVersion;
  readonly status: RuleStatus;
  readonly legalReferenceIds: readonly LegalReferenceId[];
  readonly criterionIds: readonly CriterionId[];
  readonly competencyIds: readonly CompetencyId[];
  readonly severity: RuleSeverity;
  readonly feedback?: { readonly correct?: string; readonly incorrect?: string };
  readonly conditions: { readonly [key: string]: RuleData };
  readonly outcome: RuleData;
}

export interface Rule extends RuleInput {}

function freezeRuleData(value: RuleData): RuleData {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => freezeRuleData(item)));
  }
  if (typeof value === 'object' && value !== null) {
    return Object.freeze(
      Object.fromEntries(Object.entries(value).map(([key, item]) => [key, freezeRuleData(item)])),
    );
  }
  return value;
}

export function createRule(input: RuleInput): Rule {
  return Object.freeze({
    ...input,
    ...(input.feedback === undefined ? {} : { feedback: Object.freeze({ ...input.feedback }) }),
    legalReferenceIds: Object.freeze([...input.legalReferenceIds]),
    criterionIds: Object.freeze([...input.criterionIds]),
    competencyIds: Object.freeze([...input.competencyIds]),
    conditions: freezeRuleData(input.conditions) as { readonly [key: string]: RuleData },
    outcome: freezeRuleData(input.outcome),
  });
}

export function canUseRuleInEvaluation(rule: Rule): boolean {
  return rule.status === 'APPROVED_FOR_EVALUATION';
}
