import type { Mesa1CaseDefinition, Mesa1CompetencyId, Mesa1KnowledgeBundle } from '../../foundationAdapter';
import { createMesa1CaseId, createMesa1CompetencyId, createMesa1SemanticVersion } from '../../foundationAdapter';
import type { Mesa1CaseFamilyId, Mesa1CaseVariantRef, Mesa1Difficulty } from '../../domain/caseRoster';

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
  readonly expectedDecisionPath: readonly string[];
  readonly eligibilityNote: string;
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
  readonly expectedDecisionPath: readonly string[];
}

const CASE_DIFFICULTY: Readonly<Record<Mesa1Difficulty, Mesa1CaseDefinition['difficulty']>> = Object.freeze({
  1: 'INTRODUCTORY',
  2: 'INTERMEDIATE',
  3: 'ADVANCED',
});

const DECISION_OPTIONS = Object.freeze([
  'ROUTE_REQUEST',
  'SEEK_CLARIFICATION',
  'CHECK_PUBLIC_SOURCE',
  'REQUEST_ADDITIONAL_SEARCH',
  'CONTINUE_TO_MESA2',
]);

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
        allowedValues: DECISION_OPTIONS,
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
    expectedDecisionPath: Object.freeze([...input.expectedDecisionPath]),
    eligibilityNote: 'Requires an approved Mesa 1 normative rule before this scenario can enter Evaluation.',
  });
}
