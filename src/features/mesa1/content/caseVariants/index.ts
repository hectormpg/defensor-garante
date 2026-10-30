import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import type { Mesa1CaseVariant } from './types';
import { createBecaApoyoVariants } from './becaApoyo';
import { createNominaVariants } from './nomina';
import { createServiciosProfesionalesVariants } from './serviciosProfesionales';
import { createPracticeOnlyVariant } from './types';
import { goldenContractCase } from '../goldenContractCase';
import type { AreaId, RequestedInformationId } from './structuredOptions';
import { GOLDEN_RULE_IDS } from '../goldenKnowledgeBundle';
import { createMesa1RuleId, validateMesa1KnowledgeBundle } from '../../foundationAdapter';
import { evaluateGoldenEligibility } from '../../domain/goldenEligibility';
import { createMesa1FoundationalScholarshipVariant, FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID } from '../foundationalScholarshipCase';
import { createMesa1TriplexWorksVariant, TRIPLEX_WORKS_BUNDLE_ID } from '../triplexWorksCase';

/** A separate candidate; eligibility stays closed until a validated bundle supplies approved rules. */
export function createMesa1GoldenVariant(bundle: Mesa1KnowledgeBundle) {
  const source = goldenContractCase;
  const base = createPracticeOnlyVariant(bundle, {
    familyId: 'SERVICIOS_PROFESIONALES', variantId: source.variantId, difficulty: 1,
    competencies: ['C1', 'C2'], title: source.title, narrative: source.request,
    facts: { topic: 'service-contract', yearSpecified: true, requestedFormat: 'electronic' },
    documentTitle: 'Contexto sintético del expediente', documentContent: source.context,
    coverage: ['CLEAR_COMPETENCE_DIRECT_ROUTING', 'MULTIPLE_COMPETENT_AREAS'],
    requestedInformationOptions: source.requestedInformation,
  });
  const requestedInformation = Object.freeze(source.requestedInformation.map(({ id, label }) => Object.freeze({ id: id as RequestedInformationId, label })));
  const areas = Object.freeze([
    ...source.custodians.map(({ id, label, role }) => Object.freeze({ id: id as AreaId, label, description: role, expected: true })),
    ...source.routingDistractors.map(({ id, label, role }) => Object.freeze({ id: id as AreaId, label, description: role, expected: false })),
  ]);
  const documents = Object.freeze([...base.caseDefinition.documents, ...source.searchEvidence.map(({ custodianId, description }) => Object.freeze({ documentId: `search-${custodianId}`, title: `Búsqueda: ${custodianId}`, content: description }))]);
  const ruleIds = Object.freeze(GOLDEN_RULE_IDS.map(createMesa1RuleId));
  let approved = bundle.status === 'FROZEN' && ruleIds.every((id) => bundle.rules.some((rule) => rule.ruleId === id && rule.status === 'APPROVED_FOR_EVALUATION'));
  try { validateMesa1KnowledgeBundle(bundle); } catch { approved = false; }
  const candidate = Object.freeze({ ...base, evaluationEligible: approved, ruleIds: approved ? ruleIds : Object.freeze([]), contentStatus: approved ? 'APPROVED_FOR_EVALUATION' as const : 'CANDIDATE_FOR_EVALUATION' as const,
    purpose: source.purpose,
    caseDefinition: Object.freeze({ ...base.caseDefinition, evaluationEligibility: approved, applicableRuleIds: approved ? ruleIds : Object.freeze([]), practiceEligibility: false, documents }),
    options: Object.freeze({ ...base.options, requestedInformation, areas }),
    requestedInformationOptions: requestedInformation, expectedDecisions: source.expected,
  });
  if (!approved || evaluateGoldenEligibility(candidate, bundle, 0).eligible) return candidate;
  return Object.freeze({ ...candidate, evaluationEligible: false, contentStatus: 'CANDIDATE_FOR_EVALUATION' as const,
    ruleIds: Object.freeze([]), caseDefinition: Object.freeze({ ...candidate.caseDefinition, evaluationEligibility: false, applicableRuleIds: Object.freeze([]) }) });
}

export function createMesa1CaseVariants(bundle: Mesa1KnowledgeBundle): readonly Mesa1CaseVariant[] {
  const golden = createMesa1GoldenVariant(bundle);
  const foundational = bundle.bundleId === FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID
    ? createMesa1FoundationalScholarshipVariant(bundle)
    : null;
  const triplex = bundle.bundleId === TRIPLEX_WORKS_BUNDLE_ID
    ? createMesa1TriplexWorksVariant(bundle)
    : null;
  return Object.freeze([
    ...createNominaVariants(bundle),
    ...createServiciosProfesionalesVariants(bundle),
    ...createBecaApoyoVariants(bundle),
    ...(golden.evaluationEligible ? [golden] : []),
    ...(foundational ? [foundational] : []),
    ...(triplex ? [triplex] : []),
  ]);
}
