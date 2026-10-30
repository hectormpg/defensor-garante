import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { validateMesa1KnowledgeBundle } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';

type Expected = { readonly clarification?: string; readonly competence?: string; readonly publication?: string; readonly routing?: readonly string[]; readonly search?: string; readonly response?: string };
type EvaluableVariant = Mesa1CaseVariant & { readonly expectedDecisions?: Expected };

function isDeepFrozen(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return true;
  return Object.isFrozen(value) && Object.values(value).every(isDeepFrozen);
}

/** Fail-closed structural and normative gate, independent of presentation labels. */
export function evaluateGoldenEligibility(variant: EvaluableVariant, bundle: Mesa1KnowledgeBundle, seed: number): { readonly eligible: boolean; readonly blockers: readonly string[] } {
  const blockers: string[] = [];
  if (!Object.isFrozen(variant) || !isDeepFrozen(variant.caseDefinition) || !isDeepFrozen(variant.options) || !isDeepFrozen(variant.expectedDecisions)) blockers.push('CASE_NOT_FROZEN');
  if (bundle.status !== 'FROZEN' || !isDeepFrozen(bundle)) blockers.push('BUNDLE_NOT_FROZEN');
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) blockers.push('SEED_NOT_REPRODUCIBLE');
  if (!variant.evaluationEligible || !variant.caseDefinition.evaluationEligibility || variant.contentStatus !== 'APPROVED_FOR_EVALUATION') blockers.push('CASE_NOT_APPROVED');
  if (variant.caseDefinition.requiredBundleId !== bundle.bundleId || JSON.stringify(variant.caseDefinition.requiredBundleVersion) !== JSON.stringify(bundle.version)) blockers.push('BUNDLE_MISMATCH');
  const expected = variant.expectedDecisions;
  if (!expected || !expected.clarification || !expected.competence || !expected.publication || !expected.routing?.length || !expected.search || !expected.response || !variant.requestedInformationOptions.length) blockers.push('EXPECTED_INCOMPLETE');
  if (expected?.routing?.some((id) => !variant.options.areas.some((area) => area.id === id))) blockers.push('EXPECTED_AREA_NOT_IN_CATALOG');
  if (!variant.ruleIds.length || variant.ruleIds.length !== variant.caseDefinition.applicableRuleIds.length || variant.ruleIds.some((id, i) => id !== variant.caseDefinition.applicableRuleIds[i])) blockers.push('RULES_INCOMPLETE');
  try { validateMesa1KnowledgeBundle(bundle); } catch { blockers.push('INVALID_BUNDLE'); }
  for (const id of variant.ruleIds) {
    const rule = bundle.rules.find((item) => item.ruleId === id);
    if (!rule || rule.status !== 'APPROVED_FOR_EVALUATION') { blockers.push(`RULE_NOT_APPROVED:${id}`); continue; }
    if (!rule.legalReferenceIds.length) blockers.push(`RULE_WITHOUT_REFERENCE:${id}`);
    for (const referenceId of rule.legalReferenceIds) {
      const reference = bundle.legalReferences.find((item) => item.referenceId === referenceId);
      if (!reference || reference.status !== 'CURRENT') { blockers.push(`REFERENCE_NOT_CURRENT:${referenceId}`); continue; }
      const source = bundle.sources.find((item) => item.sourceId === reference.sourceId);
      if (!source || source.status !== 'IN_FORCE' || source.kind !== 'LAW') blockers.push(`SOURCE_NOT_IN_FORCE:${reference.sourceId}`);
    }
  }
  if (expected && expected.clarification && expected.competence && expected.publication && expected.routing?.length && expected.search && expected.response) {
    const required = [
      ['mesa1-request-triage', 'requestedInformationIds', expected.requestedInformationIds ?? variant.requestedInformationOptions.map((item) => item.id)],
      ['mesa1-request-triage', 'clarificationAssessment', expected.clarification],
      ['mesa1-request-triage', 'competence', expected.competence],
      ['mesa1-request-triage', 'alreadyPublic', expected.publication],
      ['mesa1-area-routing', 'selectedAreaIds', expected.routing],
      ['mesa1-search-assessment', 'assessment', expected.search],
      ['mesa1-response-outcome', 'outcome', expected.response],
    ] as const;
    for (const [point, key, value] of required) {
      const matches = variant.ruleIds.some((id) => {
        const rule = bundle.rules.find((item) => item.ruleId === id);
        if (!rule || rule.status !== 'APPROVED_FOR_EVALUATION' || rule.conditions.decisionPointId !== point || typeof rule.outcome !== 'object' || rule.outcome === null || Array.isArray(rule.outcome)) return false;
        const actual = (rule.outcome as Readonly<Record<string, unknown>>)[key];
        return Array.isArray(value) && Array.isArray(actual)
          ? value.length === actual.length && value.every((item) => actual.includes(item))
          : actual === value;
      });
      if (!matches) blockers.push(`EXPECTED_RULE_MISSING:${point}:${key}`);
    }
  }
  return Object.freeze({ eligible: blockers.length === 0, blockers: Object.freeze(blockers) });
}
