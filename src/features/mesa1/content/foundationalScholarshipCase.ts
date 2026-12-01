import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { createMesa1RuleId, validateMesa1KnowledgeBundle } from '../foundationAdapter';
import type { AreaId, RequestedInformationId, SearchGapId } from './caseVariants/structuredOptions';
import { createCaseOption } from './caseVariants/structuredOptions';
import { createPracticeOnlyVariant, type Mesa1CaseVariant } from './caseVariants/types';
import { evaluateFoundationalScholarshipEligibility } from '../domain/foundationalScholarshipEligibility';

/** All actors, program identifiers, records, and search results below are synthetic case facts. */
export const foundationalScholarshipCase = Object.freeze({
  variantId: 'BECA_APOYO_FOUNDATIONAL_V1',
  bundleId: 'foundational-mesa1-scholarships-v1',
  version: Object.freeze({ major: 1, minor: 0, patch: 0 }),
  purpose: 'FOUNDATIONAL' as const,
  synthetic: true,
  title: 'Apoyos estudiantiles en dos ciclos',
  request: 'Para el Programa Sintético de Apoyo a la Continuidad Escolar, solicito conocer bajo qué instrumentos se realizaron las asignaciones durante los ciclos 2024–2025 y 2025–2026, cuántos apoyos llegaron a entregarse en cada periodo y cuál fue el monto total aplicado en cada uno.',
  context: 'El expediente se refiere exclusivamente a un programa, identificado en los documentos sintéticos como PACE-27. Una ficha pública sintética reúne los instrumentos y convocatorias de ambos ciclos; no contiene los cortes de operación ni las conciliaciones de recursos.',
  facts: Object.freeze({
    syntheticProgram: true,
    programCode: 'PACE-27',
    requestedCycles: '2024–2025 / 2025–2026',
    noPersonalRecordsRequested: true,
  }),
  requestedInformation: Object.freeze([
    Object.freeze({ id: 'PROGRAM_AUTHORIZATION_AND_CALLS', label: 'Instrumentos de aprobación y convocatorias de cada ciclo', expected: true }),
    Object.freeze({ id: 'AGGREGATE_DELIVERY_EVIDENCE', label: 'Cortes agregados de apoyos efectivamente entregados', expected: true }),
    Object.freeze({ id: 'PER_CYCLE_EXPENDITURE_TOTALS', label: 'Conciliación global de recursos aplicados', expected: true }),
    Object.freeze({ id: 'REQUESTED_PERIODS', label: 'Ciclos 2024–2025 y 2025–2026', expected: true }),
    Object.freeze({ id: 'GENERAL_PROGRAM_DESCRIPTION', label: 'Descripción general del programa', expected: false }),
  ]),
  custodians: Object.freeze([
    Object.freeze({ id: 'PROGRAM_DESIGN', label: 'Unidad de diseño del programa', expected: true,
      role: 'Define los instrumentos que ordenan cada ciclo y emite las convocatorias correspondientes.' }),
    Object.freeze({ id: 'SUPPORTS_OPERATIONS', label: 'Equipo de operación de apoyos', expected: true,
      role: 'Recibe lotes de asignación, registra su entrega y prepara cortes periódicos de operación.' }),
    Object.freeze({ id: 'FINANCE_RECONCILIATION', label: 'Unidad de conciliación financiera', expected: true,
      role: 'Concilia los lotes transferidos con el ejercicio de recursos por ciclo.' }),
    Object.freeze({ id: 'PUBLICATION_SUPPORT', label: 'Servicio de publicaciones', expected: false,
      role: 'Da formato a fichas públicas; no interviene en la operación de apoyos ni en la conciliación financiera.' }),
  ]),
  publicResource: Object.freeze({
    id: 'synthetic-public-program-reference',
    title: 'Referencia pública sintética del programa',
    description: 'Reúne los instrumentos de aprobación y convocatorias de ambos ciclos. No es un portal real ni contiene evidencia agregada de entregas o conciliaciones financieras.',
  }),
  searchEvidence: Object.freeze([
    Object.freeze({ custodianId: 'PROGRAM_DESIGN', documentId: 'foundational-search-program-design',
      title: 'Respuesta de la unidad que definió los instrumentos',
      description: 'La unidad revisó el registro sintético de instrumentos con el código PACE-27. La consulta incluyó los ciclos 2024–2025 y 2025–2026; se localizaron las aprobaciones y convocatorias emitidas para ambos.' }),
    Object.freeze({ custodianId: 'SUPPORTS_OPERATIONS', documentId: 'foundational-search-supports-operations',
      title: 'Respuesta del equipo que registra los lotes de apoyo',
      description: 'El equipo reportó que consultó la vista electrónica sintética de PACE-27 y no encontró registros para el ciclo vigente. La constancia no indica si se aplicó un filtro al ciclo 2024–2025. El procedimiento sintético describe que los lotes de ciclos cerrados pasan a paquetes de cierre; la constancia no documenta consulta de ese material.' }),
    Object.freeze({ custodianId: 'FINANCE_RECONCILIATION', documentId: 'foundational-search-finance-reconciliation',
      title: 'Respuesta de la unidad que concilia transferencias',
      description: 'La unidad consultó las conciliaciones sintéticas asociadas al código PACE-27 para ambos ciclos y localizó un total aplicado por periodo. El resumen no sustituye los cortes de entrega que corresponden a la operación del programa.' }),
  ]),
  searchGaps: Object.freeze([
    Object.freeze({ id: 'UNVERIFIED_PERIOD', label: 'No se acredita la revisión del ciclo anterior', expected: true }),
    Object.freeze({ id: 'MISSING_METHOD', label: 'No se documenta consulta de los paquetes de cierre', expected: true }),
    Object.freeze({ id: 'UNLISTED_REPOSITORY', label: 'No se identifica una fuente adicional concreta', expected: false }),
  ]),
  expected: Object.freeze({
    requestedInformationIds: Object.freeze(['PROGRAM_AUTHORIZATION_AND_CALLS', 'AGGREGATE_DELIVERY_EVIDENCE', 'PER_CYCLE_EXPENDITURE_TOTALS', 'REQUESTED_PERIODS']),
    clarification: 'REQUEST_SUFFICIENT',
    competence: 'FULL',
    publication: 'PARTIAL',
    routing: Object.freeze(['PROGRAM_DESIGN', 'SUPPORTS_OPERATIONS', 'FINANCE_RECONCILIATION']),
    search: 'INSUFFICIENT',
    searchGaps: Object.freeze(['MISSING_METHOD', 'UNVERIFIED_PERIOD']),
    searchAction: 'REQUEST_ADDITIONAL_SEARCH',
    response: 'REQUEST_ADDITIONAL_SEARCH',
  }),
} as const);

export const FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID = foundationalScholarshipCase.bundleId;

export const FOUNDATIONAL_SCHOLARSHIP_RULE_IDS = Object.freeze([
  'scholarship-request', 'scholarship-clarification', 'scholarship-competence', 'scholarship-publication',
  'scholarship-routing', 'scholarship-search', 'scholarship-response',
]);

export function createMesa1FoundationalScholarshipVariant(bundle: Mesa1KnowledgeBundle): Mesa1CaseVariant {
  const source = foundationalScholarshipCase;
  const base = createPracticeOnlyVariant(bundle, {
    familyId: 'BECA_APOYO', variantId: source.variantId, difficulty: 2,
    competencies: ['C1', 'C2', 'C3', 'C4'], title: source.title, narrative: source.request,
    facts: source.facts, documentTitle: source.publicResource.title, documentContent: source.publicResource.description,
    coverage: ['INFORMATION_ALREADY_PUBLIC', 'MULTIPLE_COMPETENT_AREAS', 'INSUFFICIENT_SEARCH_EVIDENCE'],
    requestedInformationOptions: source.requestedInformation,
  });
  const requestedInformationOptions = Object.freeze(source.requestedInformation.map(({ id, label }) => createCaseOption(
    `${source.variantId.toLowerCase().replaceAll('_', '-')}:${id}` as RequestedInformationId, label, source.expected.requestedInformationIds.includes(id as never),
  )));
  const areas = Object.freeze(source.custodians.map(({ id, label, expected }) => createCaseOption(id as AreaId, label, expected)).map((option, index) => Object.freeze({
    ...option,
    description: source.custodians[index].role,
  })));
  const searchGaps = Object.freeze(source.searchGaps.map(({ id, label, expected }) => createCaseOption(id as SearchGapId, label, expected)));
  const options = Object.freeze({
    ...base.options,
    requestedInformation: requestedInformationOptions,
    clarification: Object.freeze([
      createCaseOption('REQUEST_SUFFICIENT' as const, 'Los documentos y ciclos pueden identificarse', true),
      createCaseOption('CLARIFICATION_NEEDED' as const, 'Hace falta delimitar la solicitud'),
    ]),
    competence: Object.freeze([
      createCaseOption('FULL' as const, 'La institución puede atender la solicitud', true),
      createCaseOption('PARTIAL' as const, 'La competencia comprende sólo una parte'),
      createCaseOption('NONE' as const, 'La institución no es competente'),
      createCaseOption('UNDETERMINED' as const, 'Aún no puede determinarse'),
    ]),
    publication: Object.freeze([
      createCaseOption('YES' as const, 'La referencia disponible cubre toda la solicitud'),
      createCaseOption('PARTIAL' as const, 'La referencia cubre sólo una parte', true),
      createCaseOption('NO' as const, 'No hay información disponible públicamente'),
      createCaseOption('UNCERTAIN' as const, 'No puede determinarse con lo disponible'),
    ]),
    searchAssessments: Object.freeze([
      createCaseOption('SUFFICIENT' as const, 'La evidencia permite cerrar la búsqueda'),
      createCaseOption('INSUFFICIENT' as const, 'Falta acreditar una parte material de la búsqueda', true),
      createCaseOption('UNCLEAR' as const, 'La constancia no permite valorar el método'),
    ]),
    areas,
    searchGaps,
    responseOutcomes: Object.freeze([
      createCaseOption('RESPOND_DIRECTLY' as const, 'Preparar una respuesta con lo localizado'),
      createCaseOption('REQUEST_ADDITIONAL_SEARCH' as const, 'Mantener abierto el expediente y solicitar búsqueda adicional', true),
      createCaseOption('CONTINUE_TO_MESA2' as const, 'Continuar con análisis documental'),
    ]),
  });
  const ruleIds = Object.freeze(FOUNDATIONAL_SCHOLARSHIP_RULE_IDS.map(createMesa1RuleId));
  let bundleValid = bundle.bundleId === FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID && bundle.status === 'FROZEN';
  try { validateMesa1KnowledgeBundle(bundle); } catch { bundleValid = false; }
  const approvedRules = bundleValid && ruleIds.every((id) => bundle.rules.some(({ ruleId, status }) => ruleId === id && status === 'APPROVED_FOR_EVALUATION'));
  const documents = Object.freeze([
    ...base.caseDefinition.documents,
    ...source.searchEvidence.map(({ documentId, title, description }) => Object.freeze({ documentId, title, content: description })),
  ]);
  const candidate: Mesa1CaseVariant = Object.freeze({
    ...base,
    purpose: source.purpose,
    evaluationEligible: false,
    ruleIds: approvedRules ? ruleIds : Object.freeze([]),
    contentStatus: 'CANDIDATE_FOR_EVALUATION' as const,
    eligibilityNote: 'Normative content is validated; full Evaluation awaits cross-stage Search-to-Response evaluation.',
    evaluationReadinessRequirements: Object.freeze(['CROSS_STAGE_SEARCH_RESPONSE'] as const),
    options,
    requestedInformationOptions,
    expectedDecisions: Object.freeze({
      requestedInformationIds: Object.freeze(source.expected.requestedInformationIds.map((id) => `${source.variantId.toLowerCase().replaceAll('_', '-')}:${id}`)),
      clarification: source.expected.clarification,
      competence: source.expected.competence,
      publication: source.expected.publication,
      routing: source.expected.routing,
      search: source.expected.search,
      searchGaps: source.expected.searchGaps,
      searchAction: source.expected.searchAction,
      response: source.expected.response,
    }),
    caseDefinition: Object.freeze({
      ...base.caseDefinition,
      version: Object.freeze({ ...source.version }),
      documents,
      practiceEligibility: false,
      evaluationEligibility: false,
      applicableRuleIds: approvedRules ? ruleIds : Object.freeze([]),
    }),
  });
  const readiness = evaluateFoundationalScholarshipEligibility(candidate, bundle, 0);
  if (!readiness.evaluationReady) return candidate;
  return Object.freeze({
    ...candidate,
    evaluationEligible: true,
    contentStatus: 'APPROVED_FOR_EVALUATION',
    eligibilityNote: 'Frozen Foundational content and Search-to-Response evaluation are approved for Evaluation.',
    caseDefinition: Object.freeze({ ...candidate.caseDefinition, evaluationEligibility: true }),
  });
}
