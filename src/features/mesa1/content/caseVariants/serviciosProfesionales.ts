import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import { createPracticeOnlyVariant } from './types';

export function createServiciosProfesionalesVariants(bundle: Mesa1KnowledgeBundle) {
  return Object.freeze([
    createPracticeOnlyVariant(bundle, {
      familyId: 'SERVICIOS_PROFESIONALES',
      variantId: 'SERVICIOS_CONTRATO_V1',
      difficulty: 1,
      competencies: ['C1', 'C2'],
      title: 'Solicitud de contrato de servicios',
      narrative: 'La persona solicitante identifica un contrato de servicios profesionales por área y año, y pide una copia electrónica.',
      facts: { topic: 'service-contract', yearSpecified: true, requestedFormat: 'electronic' },
      documentTitle: 'Solicitud de contrato',
      documentContent: 'Referencia sintética a un contrato identificado por ejercicio y área.',
      requestedInformationOptions: [
        { id: 'contrato-servicios', label: 'Contrato de servicios profesionales', expected: true },
        { id: 'formato-electronico', label: 'Formato electrónico' },
      ],
      coverage: ['CLEAR_COMPETENCE_DIRECT_ROUTING'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'SERVICIOS_PROFESIONALES',
      variantId: 'SERVICIOS_CONTRATO_PAGOS_V1',
      difficulty: 2,
      competencies: ['C1', 'C2'],
      title: 'Solicitud de contratos y pagos',
      narrative: 'Se solicitan contratos, entregables y registros de pago relacionados con servicios profesionales de dos unidades administrativas.',
      facts: { topic: 'contracts-deliverables-payments', requestedRecordGroups: 3, areaCount: 2 },
      documentTitle: 'Relación de documentos solicitados',
      documentContent: 'Listado sintético de contratos, entregables y pagos por unidad administrativa.',
      requestedInformationOptions: [
        { id: 'contratos', label: 'Contratos', expected: true },
        { id: 'entregables', label: 'Entregables', expected: true },
        { id: 'registros-pago', label: 'Registros de pago', expected: true },
      ],
      coverage: ['PARTIAL_COMPETENCE', 'MULTIPLE_COMPETENT_AREAS'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'SERVICIOS_PROFESIONALES',
      variantId: 'SERVICIOS_BUSQUEDA_INSUFICIENTE_V1',
      difficulty: 3,
      competencies: ['C1', 'C3'],
      title: 'Declaración de búsqueda sin evidencia suficiente',
      narrative: 'El área comunica que no encontró entregables, aunque el expediente muestra varios sistemas y dos periodos administrativos que no aparecen verificados.',
      facts: { topic: 'service-deliverables', systemsSpecified: 3, systemsVerified: 1 },
      documentTitle: 'Constancia de búsqueda',
      documentContent: 'Nota breve que comunica ausencia de resultados y enumera un repositorio consultado.',
      requestedInformationOptions: [
        { id: 'entregables-servicios', label: 'Entregables de servicios', expected: true },
      ],
      coverage: ['INSUFFICIENT_SEARCH_EVIDENCE'],
    }),
  ]);
}
