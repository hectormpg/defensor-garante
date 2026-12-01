import { createCompetencyId, createKnowledgeBundleId, createRuleId } from '../../../domain/identifiers';
import { createSemanticVersion } from '../../../domain/version';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { createRule } from '../../../knowledge/rules';
import type { CrossStageEvaluationRule } from '../../../knowledge/cross-stage-rules';
import { createGoldenKnowledgeBundle } from './goldenKnowledgeBundle';
import { triplexWorksCase, TRIPLEX_WORKS_BUNDLE_ID, TRIPLEX_WORKS_RULE_IDS } from './triplexWorksCase';

export function createTriplexWorksKnowledgeBundle(version: '1.2.0' | '1.3.0' | '1.4.0' = '1.4.0') {
  const base = createGoldenKnowledgeBundle();
  const articles = new Set(['3', '4', '118', '124', '125', '126', '130']);
  const legalReferences = base.legalReferences.filter(({ locator }) => articles.has(locator.replace('Artículo ', '')));
  const law = base.sources.find(({ kind }) => kind === 'LAW');
  if (!law || legalReferences.length !== articles.size) throw new Error('Current transparency law references required by Triplex are unavailable');
  const ref = (article: string) => legalReferences.find(({ locator }) => locator === `Artículo ${article}`)!.referenceId;
  const expected = triplexWorksCase.expected;
  const requestedInformationIds = expected.requestedInformationIds.map((id) => `${triplexWorksCase.variantId}:${id}`).sort();
  const definitions = [
    { id: TRIPLEX_WORKS_RULE_IDS[0], articles: ['124'], point: 'mesa1-request-triage', competencies: ['C1'], outcome: { requestedInformationIds } },
    { id: TRIPLEX_WORKS_RULE_IDS[1], articles: ['118'], point: 'mesa1-request-triage', competencies: ['C1'], outcome: { clarificationAssessment: expected.clarification } },
    { id: TRIPLEX_WORKS_RULE_IDS[2], articles: ['3', '4', '130'], point: 'mesa1-request-triage', competencies: ['C2'], outcome: { competence: expected.competence } },
    { id: TRIPLEX_WORKS_RULE_IDS[3], articles: ['125'], point: 'mesa1-request-triage', competencies: ['C4'], outcome: { alreadyPublic: expected.publication } },
    { id: TRIPLEX_WORKS_RULE_IDS[4], articles: ['126'], point: 'mesa1-area-routing', competencies: ['C2', 'C3'], outcome: { selectedAreaIds: [...expected.routing].sort() } },
    { id: TRIPLEX_WORKS_RULE_IDS[5], articles: ['124', '126'], point: 'mesa1-search-assessment', competencies: ['C3', 'C4'], outcome: { assessment: expected.search, searchGapIds: [...expected.searchGaps], requestedAction: expected.searchAction } },
    { id: TRIPLEX_WORKS_RULE_IDS[6], articles: ['124', '126'], point: 'mesa1-search-recovery', competencies: ['C3'], outcome: { actionId: expected.searchRecoveryAction } },
    { id: TRIPLEX_WORKS_RULE_IDS[7], articles: ['124', '126'], point: 'mesa1-response-outcome', competencies: ['C1', 'C3', 'C4'], outcome: { outcome: expected.response, targetLevel: 'MESA1' } },
  ] as const;
  const rules = definitions.map(({ id, articles: articleSet, point, competencies, outcome }) => createRule({
    ruleId: createRuleId(id), version: createSemanticVersion(1, id === TRIPLEX_WORKS_RULE_IDS[6] || id === TRIPLEX_WORKS_RULE_IDS[7] ? (version === '1.4.0' ? 1 : 0) : 0, 0), status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: articleSet.map(ref), criterionIds: [], competencyIds: competencies.map(createCompetencyId),
    severity: 'SIGNIFICANT', conditions: { decisionPointId: point }, outcome,
    ...(version === '1.4.0' && id === TRIPLEX_WORKS_RULE_IDS[6] ? { feedback: {
      correct: 'La revisión conjunta del contrato, la supervisión, las estimaciones y los pagos permitió detectar que la ejecución ya no coincidía completamente con las condiciones originales. La búsqueda adicional localizó el documento que explica el cambio.',
      incorrect: 'Reconociste que la búsqueda inicial aún no era suficiente, pero la nueva búsqueda no atendió la causa de la diferencia observada. Era necesario localizar documentación que explicara los cambios en el alcance y el monto.',
    } } : {}),
  }));
  const crossStageRules: readonly CrossStageEvaluationRule[] | undefined = version !== '1.2.0' ? Object.freeze([
    Object.freeze({
      relationId: 'TRIPLEX_UNRESOLVED_SEARCH_TO_RESPONSE', sourceStage: 'SEARCH', targetStage: 'RESPONSE',
      sourceDecisionPointId: 'mesa1-search-assessment', primaryRuleId: createRuleId(TRIPLEX_WORKS_RULE_IDS[5]),
      propagatedRuleId: createRuleId(TRIPLEX_WORKS_RULE_IDS[7]), penaltyGroupId: 'TRIPLEX_SEARCH_COMPLETENESS',
      sourceCondition: Object.freeze({ assessment: 'SUFFICIENT' }),
      targetCondition: Object.freeze({ outcomes: Object.freeze(['RESPOND_DIRECTLY'] as const) }),
      safeTargetCondition: Object.freeze({ outcomes: Object.freeze(['REQUEST_ADDITIONAL_SEARCH'] as const) }),
    }),
    Object.freeze({
      relationId: 'TRIPLEX_RECOVERY_TO_RESPONSE', sourceStage: 'SEARCH', targetStage: 'RESPONSE',
      sourceDecisionPointId: 'mesa1-search-recovery', primaryRuleId: createRuleId(TRIPLEX_WORKS_RULE_IDS[6]),
      propagatedRuleId: createRuleId(TRIPLEX_WORKS_RULE_IDS[7]), penaltyGroupId: 'TRIPLEX_RECOVERY_COMPLETENESS',
      sourceCondition: Object.freeze({ actionIdNot: expected.searchRecoveryAction }),
      targetCondition: Object.freeze({ outcomes: Object.freeze(['RESPOND_DIRECTLY'] as const) }),
      safeTargetCondition: Object.freeze({ outcomes: Object.freeze(['REQUEST_ADDITIONAL_SEARCH'] as const) }),
      ...(version === '1.4.0' ? { safeTargetFeedback: 'Como la recuperación aún no aclaraba la diferencia, mantener abierta la búsqueda evita cerrar el expediente antes de localizar la documentación pertinente.' } : {}),
    }),
  ]) : undefined;
  return createKnowledgeBundle({
    bundleId: createKnowledgeBundleId(TRIPLEX_WORKS_BUNDLE_ID), version: createSemanticVersion(1, Number(version.split('.')[1]), 0),
    searchRecovery: {
      decisionPointId: 'mesa1-search-recovery', actionIds: triplexWorksCase.recoveryActions.map(({ id }) => id),
      conditionalEvidence: [{ documentId: triplexWorksCase.recoveryEvidence.documentId, revealOnActionId: expected.searchRecoveryAction }],
    },
    sources: [law], legalReferences, criteria: [], rules, ...(crossStageRules === undefined ? {} : { crossStageRules }), status: 'FROZEN',
  });
}
