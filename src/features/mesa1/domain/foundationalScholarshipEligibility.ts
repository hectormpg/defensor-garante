import { createDecision, type DecisionValue } from '../../../domain/decisions';
import { evaluateRule } from '../../../engine/rule-evaluator';
import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { validateMesa1CaseDefinition, validateMesa1KnowledgeBundle } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { supportsCrossStageSearchResponse } from '../../../engine/cross-stage-evaluation';

export type FoundationalContentBlocker =
  | 'CASE_NOT_FROZEN'
  | 'CASE_INVALID'
  | 'BUNDLE_NOT_FROZEN'
  | 'SEED_NOT_REPRODUCIBLE'
  | 'BUNDLE_MISMATCH'
  | 'EXPECTED_INCOMPLETE'
  | 'RULES_INCOMPLETE'
  | 'RULE_NOT_APPROVED'
  | 'REFERENCE_NOT_CURRENT'
  | 'SOURCE_NOT_IN_FORCE'
  | 'INVALID_BUNDLE'
  | 'EXPECTED_NOT_IN_CATALOG'
  | 'EXPECTED_RULE_MISMATCH';

export interface FoundationalScholarshipEligibility {
  readonly contentEligible: boolean;
  readonly contentBlockers: readonly FoundationalContentBlocker[];
  readonly evaluationReady: boolean;
  readonly evaluationBlockers: readonly string[];
}

function isDeepFrozen(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return true;
  return Object.isFrozen(value) && Object.values(value).every(isDeepFrozen);
}

/** Validates the authored content and normative bundle independently of cross-stage capability. */
export function evaluateFoundationalScholarshipEligibility(
  variant: Mesa1CaseVariant,
  bundle: Mesa1KnowledgeBundle,
  seed: number,
): FoundationalScholarshipEligibility {
  const blockers: FoundationalContentBlocker[] = [];
  if (!isDeepFrozen(variant) || !isDeepFrozen(variant.caseDefinition) || !isDeepFrozen(variant.options) || !isDeepFrozen(variant.expectedDecisions)) blockers.push('CASE_NOT_FROZEN');
  if (bundle.status !== 'FROZEN' || !isDeepFrozen(bundle)) blockers.push('BUNDLE_NOT_FROZEN');
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffff_ffff) blockers.push('SEED_NOT_REPRODUCIBLE');
  if (variant.caseDefinition.requiredBundleId !== bundle.bundleId || JSON.stringify(variant.caseDefinition.requiredBundleVersion) !== JSON.stringify(bundle.version)) blockers.push('BUNDLE_MISMATCH');
  const expected = variant.expectedDecisions;
  const requestedIds = variant.requestedInformationOptions.map(({ id }) => id);
  const requiredExpectedValues = [expected?.requestedInformationIds?.length, expected?.clarification, expected?.competence, expected?.publication, expected?.routing?.length, expected?.search, expected?.searchGaps?.length, expected?.searchAction, expected?.response];
  if (!requiredExpectedValues.every(Boolean) || requestedIds.length === 0 || new Set(requestedIds).size !== requestedIds.length) blockers.push('EXPECTED_INCOMPLETE');
  if (variant.ruleIds.length !== bundle.rules.length || variant.ruleIds.some((id, index) => id !== bundle.rules[index]?.ruleId) || variant.caseDefinition.applicableRuleIds.length !== variant.ruleIds.length) blockers.push('RULES_INCOMPLETE');
  try { validateMesa1KnowledgeBundle(bundle); } catch { blockers.push('INVALID_BUNDLE'); }
  if (!validateMesa1CaseDefinition(variant.caseDefinition, bundle).valid) blockers.push('CASE_INVALID');

  const expectedIdGroups = [
    [expected?.clarification, variant.options.clarification.map(({ id }) => id)],
    [expected?.competence, variant.options.competence.map(({ id }) => id)],
    [expected?.publication, variant.options.publication.map(({ id }) => id)],
    [expected?.search, variant.options.searchAssessments.map(({ id }) => id)],
    [expected?.searchAction, variant.options.searchActions.map(({ id }) => id)],
    [expected?.response, variant.options.responseOutcomes.map(({ id }) => id)],
  ] as const;
  if (expectedIdGroups.some(([expectedId, catalog]) => !expectedId || !catalog.includes(expectedId as never)) ||
      expected?.routing?.some((id) => !variant.options.areas.some((option) => option.id === id)) ||
      expected?.searchGaps?.some((id) => !variant.options.searchGaps.some((option) => option.id === id))) {
    blockers.push('EXPECTED_NOT_IN_CATALOG');
  }

  const referenceById = new Map(bundle.legalReferences.map((reference) => [reference.referenceId, reference]));
  const sourceById = new Map(bundle.sources.map((source) => [source.sourceId, source]));
  for (const rule of bundle.rules) {
    if (rule.status !== 'APPROVED_FOR_EVALUATION') blockers.push('RULE_NOT_APPROVED');
    for (const referenceId of rule.legalReferenceIds) {
      const reference = referenceById.get(referenceId);
      if (!reference || reference.status !== 'CURRENT') { blockers.push('REFERENCE_NOT_CURRENT'); continue; }
      const source = sourceById.get(reference.sourceId);
      if (!source || source.status !== 'IN_FORCE' || source.kind !== 'LAW') blockers.push('SOURCE_NOT_IN_FORCE');
    }
  }

  if (expected?.clarification && expected.competence && expected.publication && expected.routing?.length && expected.search && expected.searchGaps?.length && expected.searchAction && expected.response) {
    const requestIds = expected.requestedInformationIds ?? [];
    if (new Set(requestIds).size !== requestIds.length || requestIds.some((id) => !requestedIds.includes(id as never))) blockers.push('EXPECTED_RULE_MISMATCH');
    const decisionByPoint: Readonly<Record<string, Readonly<Record<string, DecisionValue>>>> = {
      'mesa1-request-triage': {
        requestedInformationIds: requestIds,
        clarificationAssessment: expected.clarification,
        competence: expected.competence,
        alreadyPublic: expected.publication,
      },
      'mesa1-area-routing': { selectedAreaIds: expected.routing },
      'mesa1-search-assessment': { assessment: expected.search, searchGapIds: expected.searchGaps, requestedAction: expected.searchAction },
      'mesa1-response-outcome': { outcome: expected.response, targetLevel: 'MESA1' },
    };
    const requiredOutcomeKeys = [
      ['mesa1-request-triage', 'requestedInformationIds'],
      ['mesa1-request-triage', 'clarificationAssessment'],
      ['mesa1-request-triage', 'competence'],
      ['mesa1-request-triage', 'alreadyPublic'],
      ['mesa1-area-routing', 'selectedAreaIds'],
      ['mesa1-search-assessment', 'assessment'],
      ['mesa1-search-assessment', 'searchGapIds'],
      ['mesa1-search-assessment', 'requestedAction'],
      ['mesa1-response-outcome', 'outcome'],
    ] as const;
    for (const [point, key] of requiredOutcomeKeys) {
      if (!bundle.rules.some((rule) => rule.conditions.decisionPointId === point && typeof rule.outcome === 'object' && rule.outcome !== null && !Array.isArray(rule.outcome) && Object.hasOwn(rule.outcome, key))) blockers.push('EXPECTED_RULE_MISMATCH');
    }
    const applicableExpectedRules = new Set<string>();
    for (const rule of bundle.rules) {
      const point = rule.conditions.decisionPointId;
      if (typeof point !== 'string' || !decisionByPoint[point]) { blockers.push('EXPECTED_RULE_MISMATCH'); continue; }
      const decision = createDecision({
        decisionId: `foundational-eligibility:${rule.ruleId}`,
        caseId: variant.caseDefinition.caseId,
        decisionPointId: point,
        decisionType: 'CLASSIFICATION',
        selectedValue: decisionByPoint[point],
        timestamp: '2026-10-30T00:00:00.000Z',
        submissionState: 'SUBMITTED',
      });
      const evaluation = evaluateRule(rule, { decisionPointId: point }, decision, 'EVALUATION');
      if (!evaluation.applicable || evaluation.outcome !== 'CORRECT') blockers.push('EXPECTED_RULE_MISMATCH');
      applicableExpectedRules.add(point);
    }
    if (!['mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-response-outcome'].every((point) => applicableExpectedRules.has(point))) blockers.push('EXPECTED_RULE_MISMATCH');
  } else {
    blockers.push('EXPECTED_RULE_MISMATCH');
  }

  const uniqueBlockers = Object.freeze([...new Set(blockers)]);
  const contentEligible = uniqueBlockers.length === 0;
  const hasSupportedRelation = contentEligible && supportsCrossStageSearchResponse(bundle, variant.ruleIds);
  const evaluationBlockers = Object.freeze([
    ...uniqueBlockers,
    ...(contentEligible ? variant.evaluationReadinessRequirements?.flatMap((requirement) => requirement === 'CROSS_STAGE_SEARCH_RESPONSE' ? hasSupportedRelation ? [] : ['REQUIRES_CROSS_STAGE_SEARCH_RESPONSE'] : ['UNSUPPORTED_EVALUATION_REQUIREMENT']) ?? ['READINESS_REQUIREMENT_MISSING'] : []),
  ]);
  return Object.freeze({
    contentEligible,
    contentBlockers: uniqueBlockers,
    evaluationReady: evaluationBlockers.length === 0,
    evaluationBlockers,
  });
}
