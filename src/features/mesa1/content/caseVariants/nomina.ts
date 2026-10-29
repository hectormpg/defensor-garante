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
      requestedInformationOptions: [
        { id: 'montos-remuneraciones', label: 'Montos de remuneraciones pagadas', expected: true },
        { id: 'periodo', label: 'Periodo solicitado' },
        { id: 'formato-electronico', label: 'Formato electrónico' },
      ],
      coverage: ['CLEAR_COMPETENCE_DIRECT_ROUTING'],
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
      requestedInformationOptions: [
        { id: 'remuneraciones', label: 'Información sobre remuneraciones', expected: true },
        { id: 'documentos-ingreso', label: 'Documentos de ingreso al servicio público', expected: true },
        { id: 'periodos', label: 'Periodos de referencia' },
      ],
      coverage: ['PARTIAL_COMPETENCE'],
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
      requestedInformationOptions: [
        { id: 'pagos-variables', label: 'Archivos de pagos variables', expected: true },
      ],
      coverage: ['MULTIPLE_COMPETENT_AREAS', 'INSUFFICIENT_SEARCH_EVIDENCE'],
    }),
  ]);
}
