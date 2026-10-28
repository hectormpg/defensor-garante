import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import { createPracticeOnlyVariant } from './types';

export function createNominaVariants(bundle: Mesa1KnowledgeBundle) {
  return Object.freeze([
    createPracticeOnlyVariant(bundle, {
      familyId: 'NOMINA',
      variantId: 'NOMINA_DIRECT_ROUTING_V1',
      difficulty: 1,
      competencies: ['C1', 'C2'],
      title: 'Solicitud sobre remuneraciones institucionales',
      narrative: 'La persona solicitante pide los montos de remuneraciones pagadas durante un periodo identificado y señala que requiere los datos en formato electrónico.',
      facts: { topic: 'remuneraciones', periodSpecified: true, requestedFormat: 'electronic' },
      documentTitle: 'Solicitud recibida',
      documentContent: 'Registro sintético de la solicitud con periodo y modalidad indicados.',
      coverage: ['CLEAR_COMPETENCE_DIRECT_ROUTING'],
      expectedDecisionPath: ['UNDERSTAND_REQUEST', 'IDENTIFY_COMPETENT_AREA', 'ROUTE_REQUEST'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'NOMINA',
      variantId: 'NOMINA_PARTIAL_SCOPE_V1',
      difficulty: 2,
      competencies: ['C1', 'C2'],
      title: 'Solicitud con dos componentes de recursos humanos',
      narrative: 'El expediente agrupa información sobre remuneraciones y documentos de ingreso al servicio público, con referencias a periodos distintos.',
      facts: { topic: 'remunerations-and-appointments', periodSpecified: false, requestedComponents: 2 },
      documentTitle: 'Alcance de la solicitud',
      documentContent: 'Descripción sintética de dos componentes documentales y sus periodos.',
      coverage: ['PARTIAL_COMPETENCE'],
      expectedDecisionPath: ['SEPARATE_REQUESTED_COMPONENTS', 'MAP_EACH_COMPONENT_TO_AN_AREA', 'ROUTE_WITHIN_COMPETENCE'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'NOMINA',
      variantId: 'NOMINA_SEARCH_EVIDENCE_V1',
      difficulty: 3,
      competencies: ['C1', 'C3'],
      title: 'Respuesta de búsqueda sin constancia de metodología',
      narrative: 'Un área informa que no localizó archivos de pagos variables, pero el expediente no describe repositorios, periodo consultado ni unidades verificadas.',
      facts: { topic: 'variable-payments', searchMethodRecorded: false, repositoriesRecorded: 0 },
      documentTitle: 'Respuesta sintética del área',
      documentContent: 'Se reporta que no hubo resultados; no se adjuntan detalles de búsqueda.',
      coverage: ['MULTIPLE_COMPETENT_AREAS', 'INSUFFICIENT_SEARCH_EVIDENCE'],
      expectedDecisionPath: ['REVIEW_SEARCH_EVIDENCE', 'IDENTIFY_UNCHECKED_REPOSITORIES', 'REQUEST_ADDITIONAL_SEARCH'],
    }),
  ]);
}
