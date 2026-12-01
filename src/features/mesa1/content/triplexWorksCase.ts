import type { Mesa1KnowledgeBundle } from '../foundationAdapter';
import { createMesa1RuleId, validateMesa1KnowledgeBundle } from '../foundationAdapter';
import type { AreaId, RequestedInformationId, SearchGapId } from './caseVariants/structuredOptions';
import { createCaseOption } from './caseVariants/structuredOptions';
import { createPracticeOnlyVariant, type Mesa1CaseVariant } from './caseVariants/types';

export const TRIPLEX_WORKS_BUNDLE_ID = 'mesa1-triplex-obra-valle-encino';
export const TRIPLEX_WORKS_RULE_IDS = Object.freeze([
  'triplex-request', 'triplex-clarification', 'triplex-competence', 'triplex-publication',
  'triplex-routing', 'triplex-search', 'triplex-recovery', 'triplex-response',
]);

/** Synthetic scenario facts and source documents; no real municipality, project, or records are represented. */
export const triplexWorksCase = Object.freeze({
  variantId: 'mesa1-triplex-obra-valle-encino',
  bundleId: TRIPLEX_WORKS_BUNDLE_ID,
  version: Object.freeze({ major: 1, minor: 2, patch: 0 }),
  purpose: 'TRIPLEX' as const,
  synthetic: true,
  title: 'Rehabilitación del Centro Comunitario Valle del Encino',
  request: 'Información relacionada con la rehabilitación del Centro Comunitario Valle del Encino realizada durante 2025, incluyendo la documentación de contratación de los trabajos, los documentos que permitan conocer su ejecución y supervisión, así como las estimaciones y pagos efectuados. Asimismo, solicita la documentación relacionada con las modificaciones realizadas durante la ejecución de la obra, en caso de haber existido.',
  context: 'La Dirección Municipal de Infraestructura Comunitaria de Santa Lucía del Valle ejecutó durante 2025 una rehabilitación de cubierta, instalaciones eléctricas, acabados y áreas sanitarias. Todos los nombres, importes, claves y documentos de este expediente son ficticios.',
  facts: Object.freeze({ synthetic: true, projectCode: 'OB-SLV-014-25', year: 2025 }),
  requestedInformation: Object.freeze([
    Object.freeze({ id: 'CONTRACTING_RECORDS', label: 'Antecedentes del procedimiento y alcance pactado', expected: true }),
    Object.freeze({ id: 'EXECUTION_AND_OVERSIGHT', label: 'Constancias sobre avances, incidencias y seguimiento técnico', expected: true }),
    Object.freeze({ id: 'ESTIMATES_AND_PAYMENTS', label: 'Registros de conceptos ejecutados y aplicación de recursos', expected: true }),
    Object.freeze({ id: 'WORK_MODIFICATIONS', label: 'Instrumentos y antecedentes de ajustes realizados durante los trabajos', expected: true }),
    Object.freeze({ id: 'CURRENT_PROPERTY_CONDITION', label: 'Estado actual del inmueble', expected: false }),
  ]),
  custodians: Object.freeze([
    Object.freeze({ id: 'PUBLIC_WORKS_ADMINISTRATION', label: 'Dirección de Obras Públicas', expected: true, role: 'Planea, contrata y administra técnicamente las obras; interviene en alcances y modificaciones formalizadas.' }),
    Object.freeze({ id: 'WORK_SUPERVISION', label: 'Supervisión de Obra', expected: true, role: 'Da seguimiento a ejecución física, avances, incidencias, cantidades ejecutadas y cumplimiento técnico.' }),
    Object.freeze({ id: 'TREASURY_FINANCE', label: 'Tesorería y Finanzas', expected: true, role: 'Procesa y registra pagos autorizados derivados de contratos y estimaciones presentadas por las áreas responsables.' }),
    Object.freeze({ id: 'MUNICIPAL_ASSETS', label: 'Dirección de Patrimonio Municipal', expected: false, role: 'Administra inventario y situación patrimonial de inmuebles y bienes municipales.' }),
    Object.freeze({ id: 'GENERAL_SERVICES', label: 'Coordinación de Servicios Generales', expected: false, role: 'Atiende mantenimiento ordinario, conservación preventiva y servicios recurrentes de inmuebles administrativos.' }),
  ]),
  publicResource: Object.freeze({ id: 'triplex-synthetic-project-reference', title: 'Ficha sintética de identificación del proyecto', description: 'Referencia ficticia para identificar la obra; no representa un portal, repositorio ni publicación real.' }),
  searchEvidence: Object.freeze([
    Object.freeze({ documentId: 'search-triplex-original-contract', title: 'Contrato de obra OP-CCVE-014-2025', description: 'Monto original: $3,840,000.00. Plazo: 120 días naturales. Alcance: cubierta, instalaciones eléctricas, sanitarios, pintura, acabados e impermeabilización de áreas determinadas. No incluye trabajos adicionales de refuerzo estructural.' }),
    Object.freeze({ documentId: 'search-triplex-original-catalog', title: 'Catálogo original de conceptos', description: 'Contiene cantidades y precios unitarios del contrato. El volumen inicial de impermeabilización es menor al que aparece después en las estimaciones.' }),
    Object.freeze({ documentId: 'search-triplex-supervision-report', title: 'Reporte de supervisión de obra', description: 'Al retirar acabados se observaron afectaciones adicionales en elementos de cubierta. El reporte consigna que se ejecutaron trabajos de refuerzo y se amplió la superficie impermeabilizada.' }),
    Object.freeze({ documentId: 'search-triplex-construction-estimate', title: 'Estimación de obra', description: 'Incluye cantidades de impermeabilización superiores al catálogo original y conceptos de refuerzo que no aparecen en él; el importe acumulado aumenta el valor de los trabajos.' }),
    Object.freeze({ documentId: 'search-triplex-payment-ledger', title: 'Relación de pagos', description: 'Muestra un monto pagado acumulado de $4,176,000.00 frente al monto contratado originalmente de $3,840,000.00.' }),
  ]),
  recoveryEvidence: Object.freeze({ documentId: 'search-triplex-modifying-agreement', title: 'Convenio modificatorio CM-OP-CCVE-014-2025-01', content: 'Condiciones no visibles al inicio hicieron necesarios trabajos de refuerzo y mayores cantidades de impermeabilización. Monto original: $3,840,000.00. Incremento: $336,000.00. Monto modificado: $4,176,000.00. El expediente no registra incrementos posteriores.', originalAmount: 3_840_000, increase: 336_000, modifiedAmount: 4_176_000 }),
  paymentEvidence: Object.freeze({ accumulatedPaid: 4_176_000 }),
  searchGaps: Object.freeze([
    Object.freeze({ id: 'UNLOCATED_FORMAL_MODIFICATION', label: 'Variación entre las condiciones iniciales y los registros posteriores', expected: true }),
    Object.freeze({ id: 'UNVERIFIED_EXECUTION_PERIOD', label: 'No se acredita el periodo de ejecución', expected: false }),
    Object.freeze({ id: 'UNRECONCILED_PAYMENT_TOTAL', label: 'No se confirma el total pagado', expected: false }),
  ]),
  recoveryActions: Object.freeze([
    Object.freeze({ id: 'LOCATE_FORMAL_MODIFICATION', label: 'Buscar documentación que autorice o formalice cambios de alcance, cantidades o monto', expected: true }),
    Object.freeze({ id: 'REQUEST_SIGNED_ORIGINAL_CONTRACT', label: 'Solicitar otra copia del contrato original con firmas completas', expected: false }),
    Object.freeze({ id: 'REQUEST_MORE_PROGRESS_PHOTOS', label: 'Ampliar la consulta con reportes fotográficos de avance', expected: false }),
    Object.freeze({ id: 'REQUEST_ASSET_INVENTORY', label: 'Consultar el inventario patrimonial actualizado del inmueble', expected: false }),
  ]),
  expected: Object.freeze({
    requestedInformationIds: Object.freeze(['CONTRACTING_RECORDS', 'EXECUTION_AND_OVERSIGHT', 'ESTIMATES_AND_PAYMENTS', 'WORK_MODIFICATIONS']),
    clarification: 'REQUEST_SUFFICIENT', competence: 'FULL', publication: 'NO',
    routing: Object.freeze(['PUBLIC_WORKS_ADMINISTRATION', 'WORK_SUPERVISION', 'TREASURY_FINANCE']),
    search: 'INSUFFICIENT', searchGaps: Object.freeze(['UNLOCATED_FORMAL_MODIFICATION']),
    searchAction: 'REQUEST_ADDITIONAL_SEARCH', searchRecoveryAction: 'LOCATE_FORMAL_MODIFICATION', response: 'RESPOND_DIRECTLY',
  }),
} as const);

function freezeDeep<T>(value: T): T {
  if (Array.isArray(value)) return Object.freeze(value.map(freezeDeep)) as T;
  if (typeof value === 'object' && value !== null) return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, freezeDeep(item)]))) as T;
  return value;
}

export function createMesa1TriplexWorksVariant(bundle: Mesa1KnowledgeBundle): Mesa1CaseVariant {
  const source = triplexWorksCase;
  const expected = source.expected;
  const base = createPracticeOnlyVariant(bundle, {
    familyId: 'OBRA_PUBLICA', variantId: source.variantId, difficulty: 3,
    competencies: ['C1', 'C2', 'C3', 'C4'], title: source.title, narrative: source.request,
    facts: source.facts, documentTitle: source.publicResource.title, documentContent: source.publicResource.description,
    coverage: ['MULTIPLE_COMPETENT_AREAS', 'INSUFFICIENT_SEARCH_EVIDENCE'],
    requestedInformationOptions: source.requestedInformation,
  });
  const requestedInformationOptions = Object.freeze(source.requestedInformation.map(({ id, label, expected: isExpected }) => createCaseOption(`${source.variantId}:${id}` as RequestedInformationId, label, isExpected)));
  const areas = Object.freeze(source.custodians.map(({ id, label, expected: isExpected, role }) => Object.freeze({ ...createCaseOption(id as AreaId, label, isExpected), description: role })));
  const searchGaps = Object.freeze(source.searchGaps.map(({ id, label, expected: isExpected }) => createCaseOption(id as SearchGapId, label, isExpected)));
  const searchRecoveryActions = Object.freeze(source.recoveryActions.map(({ id, label, expected: isExpected }) => createCaseOption(id, label, isExpected)));
  const options = freezeDeep({
    ...base.options,
    requestedInformation: requestedInformationOptions,
    clarification: [createCaseOption('REQUEST_SUFFICIENT' as const, 'El expediente identifica la obra y el periodo', true), createCaseOption('CLARIFICATION_NEEDED' as const, 'Hace falta delimitar el objeto de la solicitud')],
    competence: [createCaseOption('FULL' as const, 'La entidad puede atender el asunto', true), createCaseOption('PARTIAL' as const, 'La competencia comprende una parte'), createCaseOption('NONE' as const, 'La entidad no puede atenderlo'), createCaseOption('UNDETERMINED' as const, 'Aún no puede determinarse')],
    publication: [createCaseOption('YES' as const, 'La información solicitada ya está disponible'), createCaseOption('PARTIAL' as const, 'Sólo parte está disponible'), createCaseOption('NO' as const, 'No hay una referencia pública para la información solicitada', true), createCaseOption('UNCERTAIN' as const, 'Aún no puede determinarse')],
    searchAssessments: [createCaseOption('SUFFICIENT' as const, 'Los documentos permiten completar la atención'), createCaseOption('INSUFFICIENT' as const, 'Los documentos aún no explican íntegramente la ejecución y los pagos', true), createCaseOption('UNCLEAR' as const, 'La constancia no permite valorar el alcance de la búsqueda')],
    searchGaps, searchRecoveryActions, areas,
    responseOutcomes: [createCaseOption('RESPOND_DIRECTLY' as const, 'Preparar la respuesta con el expediente integrado', true), createCaseOption('REQUEST_ADDITIONAL_SEARCH' as const, 'Mantener abierta la búsqueda de información material'), createCaseOption('CONTINUE_TO_MESA2' as const, 'Continuar a análisis documental')],
  });
  const ruleIds = Object.freeze(TRIPLEX_WORKS_RULE_IDS.map(createMesa1RuleId));
  let bundleValid = bundle.bundleId === TRIPLEX_WORKS_BUNDLE_ID && bundle.status === 'FROZEN' && bundle.version.major === 1 && [3, 4].includes(bundle.version.minor) && bundle.version.patch === 0;
  try { validateMesa1KnowledgeBundle(bundle); } catch { bundleValid = false; }
  const rulesApproved = bundleValid && ruleIds.every((id) => bundle.rules.some(({ ruleId, status }) => ruleId === id && status === 'APPROVED_FOR_EVALUATION'));
  const documents = Object.freeze([
    ...source.searchEvidence.map(({ documentId, title, description }) => Object.freeze({ documentId, title, content: description })),
    Object.freeze({ documentId: source.recoveryEvidence.documentId, title: source.recoveryEvidence.title, content: source.recoveryEvidence.content }),
  ]);
  const caseDefinition = freezeDeep({ ...base.caseDefinition, version: source.version, documents, practiceEligibility: false,
    evaluationEligibility: rulesApproved, applicableRuleIds: rulesApproved ? ruleIds : Object.freeze([]) });
  const candidate = freezeDeep({
    ...base, purpose: source.purpose, evaluationEligible: rulesApproved,
    contentStatus: rulesApproved ? 'APPROVED_FOR_EVALUATION' as const : 'CANDIDATE_FOR_EVALUATION' as const,
    ruleIds: rulesApproved ? ruleIds : Object.freeze([]), caseDefinition, options, requestedInformationOptions,
    expectedDecisions: {
      requestedInformationIds: expected.requestedInformationIds.map((id) => `${source.variantId}:${id}`),
      clarification: expected.clarification, competence: expected.competence, publication: expected.publication,
      routing: expected.routing, search: expected.search, searchGaps: expected.searchGaps, searchAction: expected.searchAction,
      searchRecoveryAction: expected.searchRecoveryAction, response: expected.response,
    },
    evaluationReadinessRequirements: Object.freeze(['SEARCH_RECOVERY_CAUSALITY'] as const),
    eligibilityNote: 'Contenido y bundle congelados; evaluación habilitada con recuperación y relaciones causales validadas.',
  }) as Mesa1CaseVariant;
  return candidate;
}
