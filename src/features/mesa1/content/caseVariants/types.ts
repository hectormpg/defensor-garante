import type { Mesa1CaseDefinition, Mesa1CompetencyId, Mesa1KnowledgeBundle } from '../../foundationAdapter';
import { createMesa1CaseId, createMesa1CompetencyId, createMesa1SemanticVersion } from '../../foundationAdapter';
import type { Mesa1CaseFamilyId, Mesa1CaseVariantRef, Mesa1Difficulty } from '../../domain/caseRoster';
import type { Mesa1StructuredCaseOptions } from './structuredOptions';

export type Mesa1CaseCoverage =
  | 'CLEAR_COMPETENCE_DIRECT_ROUTING'
  | 'PARTIAL_COMPETENCE'
  | 'INFORMATION_ALREADY_PUBLIC'
  | 'MULTIPLE_COMPETENT_AREAS'
  | 'INSUFFICIENT_SEARCH_EVIDENCE'
  | 'CONTINUE_TO_MESA2';

export interface Mesa1ExpectedDecisions {
  readonly requestedInformationIds?: readonly string[];
  readonly clarification?: string; readonly competence?: string; readonly publication?: string;
  readonly routing?: readonly string[]; readonly search?: string; readonly searchGaps?: readonly string[];
  readonly searchAction?: string; readonly searchRecoveryAction?: string; readonly response?: string;
}

export type Mesa1EvaluationReadinessRequirement = 'CROSS_STAGE_SEARCH_RESPONSE';

export interface Mesa1CaseVariant extends Mesa1CaseVariantRef {
  readonly caseDefinition: Mesa1CaseDefinition;
  readonly contentStatus: 'PRACTICE_ONLY' | 'CANDIDATE_FOR_EVALUATION' | 'APPROVED_FOR_EVALUATION';
  readonly coverage: readonly Mesa1CaseCoverage[];
  readonly eligibilityNote: string;
  readonly options: Mesa1StructuredCaseOptions;
  readonly requestedInformationOptions: Mesa1StructuredCaseOptions['requestedInformation'];
  readonly expectedDecisions?: Mesa1ExpectedDecisions;
  /** Enables one immutable follow-up decision inside Search after an insufficient assessment. */
  readonly searchRecoveryActionIds?: readonly string[];
  /** Authored capability gates; separate from content/normative eligibility. */
  readonly evaluationReadinessRequirements?: readonly Mesa1EvaluationReadinessRequirement[];
}

export interface Mesa1CaseVariantInput {
  readonly familyId: Mesa1CaseFamilyId;
  readonly variantId: string;
  readonly difficulty: Mesa1Difficulty;
  readonly competencies: readonly string[];
  readonly title: string;
  readonly narrative: string;
  readonly facts: Readonly<Record<string, string | number | boolean>>;
  readonly documentTitle: string;
  readonly documentContent: string;
  readonly coverage: readonly Mesa1CaseCoverage[];
  readonly requestedInformationOptions: readonly { readonly id: string; readonly label: string; readonly expected?: boolean }[];
}

export function mesa1OptionsForCase(namespace: string, requestedInformationOptions: Mesa1CaseVariantInput['requestedInformationOptions']): Mesa1StructuredCaseOptions {
  const option = <Id extends string>(id: Id, label: string, expected = false) => Object.freeze({ id, label, expected });
  const requestedInformation = Object.freeze(requestedInformationOptions.map(({ id, label, expected = false }) => option(`${namespace}:${id}` as never, label, expected)));
  return Object.freeze({
    requestedInformation,
    clarification: Object.freeze([option('REQUEST_SUFFICIENT' as const, 'La solicitud permite continuar', true), option('CLARIFICATION_NEEDED' as const, 'Hace falta una aclaración')]),
    competence: Object.freeze([option('FULL' as const, 'Competencia completa', true), option('PARTIAL' as const, 'Competencia parcial'), option('NONE' as const, 'Sin competencia'), option('UNDETERMINED' as const, 'Aún no determinada')]),
    publication: Object.freeze([option('YES' as const, 'Toda la información ya está publicada'), option('PARTIAL' as const, 'Parte de la información ya está publicada', true), option('NO' as const, 'La información no está publicada'), option('UNCERTAIN' as const, 'Aún no puedo determinarlo')]),
    searchAssessments: Object.freeze([option('SUFFICIENT' as const, 'La evidencia permite continuar', true), option('INSUFFICIENT' as const, 'La búsqueda requiere ampliarse'), option('UNCLEAR' as const, 'La constancia requiere aclaración')]),
    searchActions: Object.freeze([option('REQUEST_ADDITIONAL_SEARCH' as const, 'Solicitar búsqueda adicional'), option('CLARIFY_SEARCH_RECORD' as const, 'Pedir aclaración sobre la búsqueda')]),
    areas: Object.freeze([option(`${namespace}:responsible-area` as never, 'Área responsable de la información', true), option(`${namespace}:archive-area` as never, 'Archivo institucional'), option(`${namespace}:finance-area` as never, 'Área de recursos financieros')]),
    searchGaps: Object.freeze([option(`${namespace}:unverified-period` as never, 'Periodo solicitado no verificado', true), option(`${namespace}:unlisted-repository` as never, 'Repositorio consultado no identificado', true), option(`${namespace}:missing-method` as never, 'Metodología de búsqueda no documentada', true)]),
    responseOutcomes: Object.freeze([option('RESPOND_DIRECTLY' as const, 'Preparar respuesta directa', true), option('REQUEST_ADDITIONAL_SEARCH' as const, 'Solicitar búsqueda adicional'), option('CONTINUE_TO_MESA2' as const, 'Continuar a análisis de Mesa 2')]),
  });
}
const CASE_DIFFICULTY: Readonly<Record<Mesa1Difficulty, Mesa1CaseDefinition['difficulty']>> = Object.freeze({
  1: 'INTRODUCTORY',
  2: 'INTERMEDIATE',
  3: 'ADVANCED',
});

export function createPracticeOnlyVariant(
  bundle: Mesa1KnowledgeBundle,
  input: Mesa1CaseVariantInput,
): Mesa1CaseVariant {
  const competencyIds: readonly Mesa1CompetencyId[] = Object.freeze(
    input.competencies.map((competencyId) => createMesa1CompetencyId(competencyId)),
  );
  const caseDefinition: Mesa1CaseDefinition = Object.freeze({
    caseId: createMesa1CaseId(input.variantId.toLowerCase().replaceAll('_', '-')),
    version: createMesa1SemanticVersion(1, 0, 0),
    family: input.familyId,
    difficulty: CASE_DIFFICULTY[input.difficulty],
    title: input.title,
    narrative: input.narrative,
    syntheticActors: Object.freeze([
      Object.freeze({ actorId: 'requester', displayName: 'Persona solicitante', role: 'Solicitante' }),
      Object.freeze({ actorId: 'liaison', displayName: 'Enlace de transparencia', role: 'Unidad de Transparencia' }),
    ]),
    documents: Object.freeze([
      Object.freeze({ documentId: `${input.variantId}-document`, title: input.documentTitle, content: input.documentContent }),
    ]),
    facts: Object.freeze({ ...input.facts }),
    requiredBundleId: bundle.bundleId,
    requiredBundleVersion: bundle.version,
    decisions: Object.freeze([
      Object.freeze({
        decisionId: 'mesa1-next-step',
        prompt: '\u00BFQu\u00E9 actuaci\u00F3n corresponde registrar para continuar el expediente?',
        allowedValues: Object.freeze([]),
      }),
    ]),
    applicableRuleIds: Object.freeze([]),
    competencyIds,
    practiceEligibility: true,
    evaluationEligibility: false,
  });

  const options = mesa1OptionsForCase(input.variantId.toLowerCase(), input.requestedInformationOptions);
  return Object.freeze({
    familyId: input.familyId,
    variantId: input.variantId,
    difficulty: input.difficulty,
    competencyIds,
    evaluationEligible: false,
    ruleIds: Object.freeze([]),
    caseDefinition,
    contentStatus: 'PRACTICE_ONLY',
    coverage: Object.freeze([...input.coverage]),
    eligibilityNote: 'Requires an approved Mesa 1 normative rule before this scenario can enter Evaluation.',
    options,
    requestedInformationOptions: options.requestedInformation,
  });
}
