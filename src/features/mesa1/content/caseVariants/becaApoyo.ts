import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import { createPracticeOnlyVariant } from './types';

export function createBecaApoyoVariants(bundle: Mesa1KnowledgeBundle) {
  return Object.freeze([
    createPracticeOnlyVariant(bundle, {
      familyId: 'BECA_APOYO',
      variantId: 'BECA_REGLAS_PUBLICADAS_V1',
      difficulty: 1,
      competencies: ['C1', 'C2'],
      title: 'Solicitud sobre reglas de un programa de becas',
      narrative: 'La solicitud pide los requisitos y el calendario de un programa de becas que cuenta con una página institucional indicada en el expediente.',
      facts: { topic: 'scholarship-program', publicPageEvidence: true, sourceSpecified: false },
      documentTitle: 'Referencia de publicación',
      documentContent: 'Ficha sintética que indica que existe una página institucional del programa.',
      coverage: ['INFORMATION_ALREADY_PUBLIC'],
      expectedDecisionPath: ['VERIFY_PUBLIC_SOURCE', 'CONFIRM_REQUESTED_INFORMATION', 'PROVIDE_SPECIFIC_LOCATION_AND_ACCESS_METHOD'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'BECA_APOYO',
      variantId: 'BECA_SOLICITUD_MULTIAREA_V1',
      difficulty: 2,
      competencies: ['C1', 'C2', 'C3'],
      title: 'Solicitud sobre apoyos y transferencias',
      narrative: 'Se solicitan convocatorias, registros de entrega y montos agregados de dos periodos, con referencias a distintas áreas administrativas.',
      facts: { topic: 'scholarship-awards', periodsRequested: 2, areaCount: 3 },
      documentTitle: 'Alcance documental',
      documentContent: 'Resumen sintético de convocatorias, registros de entrega y montos agregados solicitados.',
      coverage: ['PARTIAL_COMPETENCE', 'MULTIPLE_COMPETENT_AREAS'],
      expectedDecisionPath: ['SEPARATE_REQUESTED_INFORMATION', 'MAP_INFORMATION_TO_AREAS', 'ROUTE_ALL_RELEVANT_PARTS'],
    }),
    createPracticeOnlyVariant(bundle, {
      familyId: 'BECA_APOYO',
      variantId: 'BECA_CONTINUA_ANALISIS_V1',
      difficulty: 3,
      competencies: ['C1', 'C3', 'C5'],
      title: 'Expediente con información para análisis sustantivo',
      narrative: 'Las áreas remiten archivos relacionados con asignaciones individuales y el expediente requiere análisis documental antes de preparar una respuesta.',
      facts: { topic: 'individual-scholarship-records', areaResponsesReceived: 2, substantiveAnalysisRequired: true },
      documentTitle: 'Archivos remitidos por las áreas',
      documentContent: 'Relación sintética de archivos remitidos para análisis posterior.',
      coverage: ['CONTINUE_TO_MESA2'],
      expectedDecisionPath: ['REGISTER_AREA_RESPONSES', 'PRESERVE_DOCUMENTS_FOR_ANALYSIS', 'CONTINUE_TO_MESA2'],
    }),
  ]);
}
