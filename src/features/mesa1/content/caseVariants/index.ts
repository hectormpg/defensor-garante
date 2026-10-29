import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import type { Mesa1CaseVariant } from './types';
import { createBecaApoyoVariants } from './becaApoyo';
import { createNominaVariants } from './nomina';
import { createServiciosProfesionalesVariants } from './serviciosProfesionales';
import { createPracticeOnlyVariant } from './types';
import { goldenContractCase } from '../goldenContractCase';
import type { AreaId, RequestedInformationId } from './structuredOptions';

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
  const areas = Object.freeze(source.custodians.map(({ id, label, role }) => Object.freeze({ id: id as AreaId, label, description: role })));
  const documents = Object.freeze([...base.caseDefinition.documents, ...source.searchEvidence.map(({ custodianId, description }) => Object.freeze({ documentId: `search-${custodianId}`, title: `Búsqueda: ${custodianId}`, content: description }))]);
  return Object.freeze({ ...base, contentStatus: 'CANDIDATE_FOR_EVALUATION' as const,
    caseDefinition: Object.freeze({ ...base.caseDefinition, practiceEligibility: false, documents }),
    options: Object.freeze({ ...base.options, requestedInformation, areas }),
    requestedInformationOptions: requestedInformation, expectedDecisions: source.expected,
  });
}

export function createMesa1CaseVariants(bundle: Mesa1KnowledgeBundle): readonly Mesa1CaseVariant[] {
  return Object.freeze([
    ...createNominaVariants(bundle),
    ...createServiciosProfesionalesVariants(bundle),
    ...createBecaApoyoVariants(bundle),
  ]);
}
