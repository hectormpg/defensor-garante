import { BASELINE_COMPETENCIES } from '../domain/competencies';
import type { KnowledgeBundle } from './bundle';
import { calculateBundleFingerprint } from './bundle';

export interface BundleValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

function duplicateValues(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) duplicates.add(value);
    seen.add(value);
  }
  return [...duplicates].sort();
}

export function validateKnowledgeBundle(bundle: KnowledgeBundle): BundleValidationResult {
  const errors: string[] = [];
  const sourceIds = new Set(bundle.sources.map((source) => source.sourceId));
  const referenceIds = new Set(bundle.legalReferences.map((reference) => reference.referenceId));
  const criterionIds = new Set(bundle.criteria.map((criterion) => criterion.criterionId));
  const competencyIds = new Set(BASELINE_COMPETENCIES.map((competency) => competency.id));

  for (const sourceId of duplicateValues(bundle.sources.map((source) => source.sourceId))) {
    errors.push(`Duplicate sourceId ${sourceId}`);
  }
  for (const referenceId of duplicateValues(bundle.legalReferences.map((reference) => reference.referenceId))) {
    errors.push(`Duplicate referenceId ${referenceId}`);
  }
  for (const criterionId of duplicateValues(bundle.criteria.map((criterion) => criterion.criterionId))) {
    errors.push(`Duplicate criterionId ${criterionId}`);
  }
  for (const ruleId of duplicateValues(bundle.rules.map((rule) => rule.ruleId))) {
    errors.push(`Duplicate ruleId ${ruleId}`);
  }

  for (const reference of bundle.legalReferences) {
    if (!sourceIds.has(reference.sourceId)) {
      errors.push(`Legal reference ${reference.referenceId} points to missing source ${reference.sourceId}`);
    }
  }

  for (const rule of bundle.rules) {
    for (const referenceId of rule.legalReferenceIds) {
      if (!referenceIds.has(referenceId)) {
        errors.push(`Rule ${rule.ruleId} references missing legal reference ${referenceId}`);
      }
    }
    for (const criterionId of rule.criterionIds) {
      if (!criterionIds.has(criterionId)) {
        errors.push(`Rule ${rule.ruleId} references missing criterion ${criterionId}`);
      }
    }
    for (const competencyId of rule.competencyIds) {
      if (!competencyIds.has(competencyId)) {
        errors.push(`Rule ${rule.ruleId} references missing competency ${competencyId}`);
      }
    }
  }

  if (bundle.fingerprint !== calculateBundleFingerprint(bundle)) {
    errors.push('Bundle fingerprint does not match its content');
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
