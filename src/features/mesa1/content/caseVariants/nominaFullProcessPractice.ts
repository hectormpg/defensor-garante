import type { Mesa1KnowledgeBundle } from '../../foundationAdapter';
import type { AreaId, SearchGapId, SearchAssessmentId } from './structuredOptions';
import { createPracticeOnlyVariant } from './types';

export const NOMINA_FULL_PROCESS_PRACTICE_ID = 'NOMINA_FULL_PROCESS_PRACTICE_V1';
export const NOMINA_FULL_PROCESS_AREA_IDS = Object.freeze({
  payments: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:payments-desk` as AreaId,
  archive: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:archive-desk` as AreaId,
  tracking: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:tracking-desk` as AreaId,
});

/** Local, view-only mapping. The case/controller contracts do not persist custodians. */
export const NOMINA_FULL_PROCESS_DOCUMENT_AREAS: Readonly<Record<string, AreaId>> = Object.freeze({
  'search-nomina-full-process-practice-v1-payments-report': NOMINA_FULL_PROCESS_AREA_IDS.payments,
  'search-nomina-full-process-practice-v1-archive-index': NOMINA_FULL_PROCESS_AREA_IDS.archive,
});

const syntheticRequest = `MATERIAL FICTICIO DE PRÁCTICA · SIN VALIDEZ OFICIAL

Al Municipio ficticio de Arroyo Claro:

Solicito un concentrado de los importes brutos de remuneración ordinaria pagados al personal adscrito a la Coordinación ficticia de Servicios Comunitarios, durante el periodo de pago del 1 de marzo al 30 de abril de 2025, desglosado por mes y por concepto general de pago. Prefiero recibirlo como archivo CSV mediante el portal simulado.

Para facilitar su organización, sugiero que el archivo se llame “Bimestre 2025”. La fecha en que un registro se captura puede ser posterior al periodo de pago.`;

const paymentsStatement = `MATERIAL FICTICIO DE PRÁCTICA · SIN VALIDEZ OFICIAL

Unidad simulada de Liquidación de Pagos
Fecha de la constancia: 12 de mayo de 2025
Referencia de ejercicio: PAGOS-ENSAYO-01

Para este ejercicio se consultó el sistema ficticio “Pagos-Ensayo” con el filtro de adscripción “Coordinación de Servicios Comunitarios” y el filtro de fecha de pago del 1 de marzo al 30 de abril de 2025.

El reporte generado presenta dos filas mensuales:
• Marzo de 2025: total bruto de remuneración ordinaria, $420,000.
• Abril de 2025: total bruto de remuneración ordinaria, $438,000.

El reporte muestra el total mensual y el número de pagos. La exportación consultada no desglosa los importes por concepto general. Esta constancia describe únicamente esa consulta y esa exportación; no informa que se hayan revisado otras fuentes del ejercicio.`;

const archiveStatement = `MATERIAL FICTICIO DE PRÁCTICA · SIN VALIDEZ OFICIAL

Archivo auxiliar simulado de Nómina
Fecha de la constancia: 15 de mayo de 2025
Referencia de ejercicio: ÍNDICE DE RESPALDOS DE PRÁCTICA

En el índice consultado aparece una entrada titulada “Desglose por concepto — marzo de 2025”, vinculada a la referencia de caja AR-03. El campo de ubicación señala “reubicación pendiente”.

La constancia registra que se consultó el índice. No incluye el contenido del documento referido ni acredita que la caja se haya revisado. En la ficha del índice aparece la fecha 02/04/2025 en el campo “Alta de ficha”; la constancia no define ese campo como fecha de pago ni como periodo cubierto.

La búsqueda descrita se limitó al índice señalado. No permite afirmar si el documento referido fue recuperado, si contiene el desglose solicitado o si hay información relacionada en otras ubicaciones.`;

export function createNominaFullProcessPracticeVariant(bundle: Mesa1KnowledgeBundle) {
  const base = createPracticeOnlyVariant(bundle, {
    familyId: 'NOMINA',
    variantId: NOMINA_FULL_PROCESS_PRACTICE_ID,
    difficulty: 2,
    competencies: ['C2'],
    title: 'Concentrado sintético de remuneraciones: fuentes con cobertura parcial',
    narrative: syntheticRequest,
    facts: { syntheticExercise: true, topic: 'ordinary-remuneration-concentrate', periodStart: '2025-03-01', periodEnd: '2025-04-30' },
    documentTitle: 'Solicitud ficticia de concentrado de remuneraciones',
    documentContent: syntheticRequest,
    coverage: ['MULTIPLE_COMPETENT_AREAS', 'INSUFFICIENT_SEARCH_EVIDENCE'],
    requestedInformationOptions: [
      { id: 'totales-mensuales', label: 'Importes brutos mensuales de remuneración ordinaria' },
      { id: 'desglose-concepto', label: 'Importes desglosados por concepto general de pago' },
    ],
  });

  const searchDocuments = Object.freeze([
    Object.freeze({ documentId: 'search-nomina-full-process-practice-v1-payments-report', title: 'Constancia ficticia · reporte de Liquidación de Pagos', content: paymentsStatement }),
    Object.freeze({ documentId: 'search-nomina-full-process-practice-v1-archive-index', title: 'Constancia ficticia · índice del Archivo auxiliar', content: archiveStatement }),
  ]);
  const areas = Object.freeze([
    Object.freeze({ id: NOMINA_FULL_PROCESS_AREA_IDS.payments, label: 'Mesa simulada de Liquidación de Pagos', description: 'En el material del ejercicio se describe un sistema simulado que genera reportes mensuales de pagos.' }),
    Object.freeze({ id: NOMINA_FULL_PROCESS_AREA_IDS.archive, label: 'Archivo auxiliar simulado de Nómina', description: 'En el material del ejercicio se describe un índice de respaldos y referencias de cajas.' }),
    Object.freeze({ id: NOMINA_FULL_PROCESS_AREA_IDS.tracking, label: 'Mesa simulada de Seguimiento Presupuestal', description: 'Carpeta institucional ficticia incluida para que decidas si el material disponible justifica turnarla.' }),
  ]);
  const searchAssessments = Object.freeze([
    Object.freeze({ id: 'SUFFICIENT' as SearchAssessmentId, label: 'La evidencia permite continuar', expected: false }),
    Object.freeze({ id: 'INSUFFICIENT' as SearchAssessmentId, label: 'La búsqueda requiere ampliarse', expected: false }),
    Object.freeze({ id: 'UNCLEAR' as SearchAssessmentId, label: 'La constancia requiere aclaración', expected: false }),
  ]);
  const searchGaps = Object.freeze([
    Object.freeze({ id: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:concept-breakdown` as SearchGapId, label: 'El reporte consultado no contiene el desglose por concepto general.', expected: false }),
    Object.freeze({ id: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:referenced-document` as SearchGapId, label: 'El índice menciona un documento cuya ubicación figura como pendiente; su contenido no está en la constancia.', expected: false }),
    Object.freeze({ id: `${NOMINA_FULL_PROCESS_PRACTICE_ID.toLowerCase()}:unturned-area` as SearchGapId, label: 'No se incorporó una constancia procedente de alguna de las áreas seleccionadas.', expected: false }),
  ]);
  const searchActions = Object.freeze(base.options.searchActions.map(({ id, label }) => Object.freeze({ id, label, expected: false })));
  const decisions = Object.freeze([
    Object.freeze({ ...base.caseDefinition.decisions[0], allowedValues: Object.freeze([]) }),
  ]);

  return Object.freeze({
    ...base,
    caseDefinition: Object.freeze({
      ...base.caseDefinition,
      documents: Object.freeze([...base.caseDefinition.documents, ...searchDocuments]),
      decisions,
    }),
    options: Object.freeze({ ...base.options, areas, searchAssessments, searchGaps, searchActions }),
    requestedInformationOptions: base.options.requestedInformation,
  });
}
