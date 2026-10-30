import { BASELINE_COMPETENCIES } from '../domain/competencies';
import type { KnowledgeBundle } from './bundle';
import { calculateBundleFingerprint } from './bundle';
import { canUseCriterionInEvaluation } from './criteria';

export interface BundleValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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
  const criteriaById = new Map(bundle.criteria.map((criterion) => [criterion.criterionId, criterion]));
  const referencesById = new Map(bundle.legalReferences.map((reference) => [reference.referenceId, reference]));
  const sourcesById = new Map(bundle.sources.map((source) => [source.sourceId, source]));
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

  if (bundle.searchRecovery) {
    const recovery: unknown = bundle.searchRecovery;
    if (!isRecord(recovery) || recovery.decisionPointId !== 'mesa1-search-recovery' || !Array.isArray(recovery.actionIds) ||
        recovery.actionIds.length === 0 || recovery.actionIds.some((id) => typeof id !== 'string' || !id.trim()) || !Array.isArray(recovery.conditionalEvidence)) {
      errors.push('Invalid Search Recovery decision capability');
    } else {
      const actionIds = recovery.actionIds as string[];
      const conditionalEvidence = recovery.conditionalEvidence;
      for (const id of duplicateValues(actionIds)) errors.push(`Duplicate Search Recovery actionId ${id}`);
      const documentIds = conditionalEvidence.filter(isRecord).map(({ documentId }) => documentId).filter((id): id is string => typeof id === 'string');
      for (const id of duplicateValues(documentIds)) errors.push(`Duplicate conditional evidence documentId ${id}`);
      for (const item of conditionalEvidence) {
        if (!isRecord(item) || typeof item.documentId !== 'string' || !item.documentId.trim() || typeof item.revealOnActionId !== 'string' || !actionIds.includes(item.revealOnActionId)) {
          errors.push('Invalid conditional evidence reveal action');
        }
      }
    }
  }

  for (const reference of bundle.legalReferences) {
    if (!sourceIds.has(reference.sourceId)) {
      errors.push(`Legal reference ${reference.referenceId} points to missing source ${reference.sourceId}`);
    }
  }

  for (const criterion of bundle.criteria) {
    for (const relation of criterion.laterCriterionRelations) {
      const target = criteriaById.get(relation.criterionId);
      if (!target) {
        errors.push(`Criterion ${criterion.criterionId} references missing criterion ${relation.criterionId}`);
        continue;
      }
      if (relation.relation === 'SUPERSEDED_BY' &&
        (criterion.status !== 'SUPERSEDED_CRITERION' || !canUseCriterionInEvaluation(target))) {
        errors.push(`Criterion ${criterion.criterionId} has an inconsistent SUPERSEDED_BY relation`);
      }
      if (relation.relation === 'SUPERSEDES' &&
        (!canUseCriterionInEvaluation(criterion) || target.status !== 'SUPERSEDED_CRITERION')) {
        errors.push(`Criterion ${criterion.criterionId} has an inconsistent SUPERSEDES relation`);
      }
      if (relation.relation === 'CONFLICTS_WITH' &&
        (criterion.status !== 'CONFLICTING_CRITERION' || target.status !== 'CONFLICTING_CRITERION')) {
        errors.push(`Criterion ${criterion.criterionId} has an inconsistent CONFLICTS_WITH relation to ${target.criterionId}`);
      }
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
    if (rule.status === 'APPROVED_FOR_EVALUATION') {
      for (const referenceId of rule.legalReferenceIds) {
        const reference = referencesById.get(referenceId);
        if (!reference) continue;
        if (reference.status !== 'CURRENT') {
          errors.push(`Approved rule ${rule.ruleId} cites legal reference ${referenceId} with ineligible status ${reference.status}`);
        }
        const source = sourcesById.get(reference.sourceId);
        if (source && source.status !== 'IN_FORCE') {
          errors.push(`Approved rule ${rule.ruleId} cites legal source ${source.sourceId} with ineligible status ${source.status}`);
        }
      }
      for (const criterionId of rule.criterionIds) {
        const criterion = criteriaById.get(criterionId);
        if (criterion && !canUseCriterionInEvaluation(criterion)) {
          errors.push(`Approved rule ${rule.ruleId} cites criterion ${criterionId} that is not eligible for evaluation (${criterion.status})`);
        }
      }
    }
  }

  if (bundle.fingerprint !== calculateBundleFingerprint(bundle)) {
    errors.push('Bundle fingerprint does not match its content');
  }

  const relations = bundle.crossStageRules ?? [];
  for (const id of duplicateValues(relations.map(({ relationId }) => relationId))) errors.push(`Duplicate cross-stage relation ${id}`);
  for (const relation of relations) {
    const primary = bundle.rules.find(({ ruleId }) => ruleId === relation.primaryRuleId);
    const propagated = bundle.rules.find(({ ruleId }) => ruleId === relation.propagatedRuleId);
    const sourceDecisionPointId = relation.sourceDecisionPointId ?? 'mesa1-search-assessment';
    const recoverySource = sourceDecisionPointId === 'mesa1-search-recovery';
    const hasAssessmentCondition = Object.hasOwn(relation.sourceCondition ?? {}, 'assessment');
    const hasRecoveryCondition = Object.hasOwn(relation.sourceCondition ?? {}, 'actionIdNot');
    if (!relation.relationId || !relation.penaltyGroupId || relation.sourceStage !== 'SEARCH' || relation.targetStage !== 'RESPONSE' ||
      (!hasAssessmentCondition && !hasRecoveryCondition) || (hasAssessmentCondition && hasRecoveryCondition) ||
      (recoverySource !== hasRecoveryCondition) || !relation.targetCondition?.outcomes.length ||
      relation.targetCondition.outcomes.some((value) => !['RESPOND_DIRECTLY', 'CONTINUE_TO_MESA2'].includes(value)) ||
      relation.safeTargetCondition?.outcomes.some((value) => value !== 'REQUEST_ADDITIONAL_SEARCH') ||
      (relation.safeTargetFeedback !== undefined && (typeof relation.safeTargetFeedback !== 'string' || !relation.safeTargetFeedback.trim())) ||
      primary?.conditions.decisionPointId !== sourceDecisionPointId || propagated?.conditions.decisionPointId !== 'mesa1-response-outcome' ||
      primary?.status !== 'APPROVED_FOR_EVALUATION' || propagated?.status !== 'APPROVED_FOR_EVALUATION' ||
      !primary.legalReferenceIds.length || !propagated.legalReferenceIds.length || primary.severity !== propagated.severity) errors.push(`Invalid cross-stage relation ${relation.relationId}`);
    const primaryOutcome = primary?.outcome;
    if (typeof primaryOutcome !== 'object' || primaryOutcome === null || Array.isArray(primaryOutcome) ||
      (hasAssessmentCondition && (!('assessment' in primaryOutcome) || primaryOutcome.assessment !== 'INSUFFICIENT')) ||
      (hasRecoveryCondition && (!('actionId' in primaryOutcome) || primaryOutcome.actionId !== (relation.sourceCondition as { readonly actionIdNot: string }).actionIdNot))) {
      errors.push(`Cross-stage relation ${relation.relationId} requires a canonical primary decision outcome`);
    }
  }

  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
