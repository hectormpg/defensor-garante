import type { CaseDefinition } from './case-definition';
import type { KnowledgeBundleId, RuleId } from '../domain/identifiers';
import type { SemanticVersion } from '../domain/version';
import { canUseRuleInEvaluation, type Rule } from '../knowledge/rules';

export interface CaseBundleContext {
  readonly bundleId: KnowledgeBundleId;
  readonly version: SemanticVersion;
  readonly rules: readonly Rule[];
}

export interface CaseValidationContext {
  readonly existingCases: readonly CaseDefinition[];
  readonly knowledgeBundles: readonly CaseBundleContext[];
}

export interface CaseValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

function sameVersion(left: SemanticVersion, right: SemanticVersion): boolean {
  return left.major === right.major && left.minor === right.minor && left.patch === right.patch;
}

function formatVersion(version: SemanticVersion): string {
  return `${version.major}.${version.minor}.${version.patch}`;
}

export function validateCaseDefinition(
  definition: CaseDefinition,
  context: CaseValidationContext,
): CaseValidationResult {
  const errors: string[] = [];
  const duplicate = context.existingCases.some(
    (existing) =>
      existing.caseId === definition.caseId && sameVersion(existing.version, definition.version),
  );
  if (duplicate) {
    errors.push(`Duplicate caseId/version ${definition.caseId}@${formatVersion(definition.version)}`);
  }

  const bundle = context.knowledgeBundles.find(
    (candidate) =>
      candidate.bundleId === definition.requiredBundleId &&
      sameVersion(candidate.version, definition.requiredBundleVersion),
  );
  if (!bundle) {
    errors.push(
      `Case ${definition.caseId} requires Knowledge Bundle ${definition.requiredBundleId}@${formatVersion(definition.requiredBundleVersion)}`,
    );
  } else {
    const rulesById = new Map<RuleId, Rule>(bundle.rules.map((rule) => [rule.ruleId, rule]));
    for (const ruleId of definition.applicableRuleIds) {
      const rule = rulesById.get(ruleId);
      if (!rule) {
        errors.push(`Case ${definition.caseId} references missing rule ${ruleId}`);
      } else if (definition.evaluationEligibility && !canUseRuleInEvaluation(rule)) {
        errors.push(
          `Case ${definition.caseId} cannot be evaluation-eligible while rule ${rule.ruleId} is ${rule.status}`,
        );
      }
    }
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
