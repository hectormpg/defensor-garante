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

export interface Mesa1CaseVariant extends Mesa1CaseVariantRef {
  readonly caseDefinition: Mesa1CaseDefinition;
  readonly contentStatus: 'PRACTICE_ONLY' | 'APPROVED_FOR_EVALUATION';
  readonly coverage: readonly Mesa1CaseCoverage[];
  readonly eligibilityNote: string;
  readonly options: Mesa1StructuredCaseOptions;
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
  readonly options?: Mesa1StructuredCaseOptions;
}

export function mesa1OptionsForCase(namespace: string, facts: Readonly<Record<string, string | number | boolean>> = {}): Mesa1StructuredCaseOptions {
  const option = <Id extends string>(id: Id, label: string, expected = false) => Object.freeze({ id, label, expected });
  const topic = facts.topic;
  const specificInformation: readonly { readonly id: string; readonly label: string }[] = topic === 'scholarship-awards'
    ? [{ id: 'convocatorias', label: 'Convocatorias' }, { id: 'registros-entrega', label: 'Registros de entrega' }, { id: 'montos-agregados', label: 'Montos agregados' }]
    : topic === 'contracts-deliverables-payments'
      ? [{ id: 'contratos', label: 'Contratos' }, { id: 'entregables', label: 'Entregables' }, { id: 'registros-pago', label: 'Registros de pago' }]
      : topic === 'service-deliverables'
        ? [{ id: 'entregables', label: 'Entregables de servicios' }, { id: 'sistemas', label: 'Sistemas consultados' }]
        : topic === 'remunerations-and-appointments'
          ? [{ id: 'remuneraciones', label: 'Remuneraciones' }, { id: 'documentos-ingreso', label: 'Documentos de ingreso al servicio público' }]
          : topic === 'individual-scholarship-records'
            ? [{ id: 'asignaciones-individuales', label: 'Registros de asignaciones individuales' }]
            : [{ id: String(topic ?? 'documentos-principales'), label: topic === 'remuneraciones' ? 'Montos de remuneraciones pagadas' : topic === 'service-contract' ? 'Contrato de servicios profesionales' : topic === 'scholarship-program' ? 'Requisitos del programa de becas' : 'Documentos principales solicitados' }];
  const informationOptions = [
    ...specificInformation.map(({ id, label }) => option(`${namespace}:${id}` as never, label, true)),
  ];
  if (typeof facts.periodsRequested === 'number' || facts.periodSpecified === true || facts.yearSpecified === true || facts.periodSpecified === false) {
    informationOptions.push(option(`${namespace}:periodos` as never, typeof facts.periodsRequested === 'number' ? `Periodos solicitados (${facts.periodsRequested})` : 'Periodo solicitado'));
  }
  if (typeof facts.requestedFormat === 'string') informationOptions.push(option(`${namespace}:formato` as never, facts.requestedFormat === 'electronic' ? 'Formato electrónico' : 'Formato solicitado'));
  const componentCount = typeof facts.requestedComponents === 'number' ? facts.requestedComponents : typeof facts.requestedRecordGroups === 'number' ? facts.requestedRecordGroups : 0;
  if (componentCount > 1) informationOptions.push(option(`${namespace}:componentes` as never, `Componentes solicitados (${componentCount})`));
  return Object.freeze({
    requestedInformation: Object.freeze(informationOptions),
    clarification: Object.freeze([option('REQUEST_SUFFICIENT' as const, 'La solicitud permite continuar', true), option('CLARIFICATION_NEEDED' as const, 'Hace falta una aclaración')]),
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
        prompt: '¿Qué actuación corresponde registrar para continuar el expediente?',
        allowedValues: Object.freeze([]),
      }),
    ]),
    applicableRuleIds: Object.freeze([]),
    competencyIds,
    practiceEligibility: true,
    evaluationEligibility: false,
  });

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
    options: input.options ?? mesa1OptionsForCase(input.variantId.toLowerCase(), input.facts),
  });
}
