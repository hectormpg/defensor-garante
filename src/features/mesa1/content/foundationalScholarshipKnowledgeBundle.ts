import { createCompetencyId, createKnowledgeBundleId, createRuleId } from '../../../domain/identifiers';
import { createSemanticVersion } from '../../../domain/version';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { createRule } from '../../../knowledge/rules';
import { foundationalScholarshipCase as content, FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID, FOUNDATIONAL_SCHOLARSHIP_RULE_IDS } from './foundationalScholarshipCase';
import { createMesa1TransparencyLaw2026 } from './transparencyLaw2026';

/** A scholarship-specific bundle sharing only the current 2026 transparency source/references. */
export function createFoundationalScholarshipKnowledgeBundle(version: '1.0.0' | '1.1.0' = '1.1.0') {
  const { law, legalReferences: currentReferences } = createMesa1TransparencyLaw2026();
  const requiredArticles = new Set(['3', '4', '118', '124', '125', '126', '130']);
  const legalReferences = currentReferences.filter(({ locator }) => requiredArticles.has(locator.replace('Artículo ', '')));
  const source = law;
  if (!source || legalReferences.length !== requiredArticles.size) throw new Error('Current 2026 Guanajuato law references required by the Foundational case are unavailable');
  const ref = (article: string) => legalReferences.find(({ locator }) => locator === `Artículo ${article}`)!.referenceId;
  const requestedInformationIds = content.expected.requestedInformationIds.map((id) => `${content.variantId.toLowerCase().replaceAll('_', '-')}:${id}`).sort();
  const definitions = [
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[0], articles: ['124'], point: 'mesa1-request-triage', competencies: ['C1'], outcome: { requestedInformationIds } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[1], articles: ['118'], point: 'mesa1-request-triage', competencies: ['C1'], outcome: { clarificationAssessment: content.expected.clarification } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[2], articles: ['3', '4', '130'], point: 'mesa1-request-triage', competencies: ['C2'], outcome: { competence: content.expected.competence } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[3], articles: ['125'], point: 'mesa1-request-triage', competencies: ['C4'], outcome: { alreadyPublic: content.expected.publication } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[4], articles: ['126'], point: 'mesa1-area-routing', competencies: ['C2', 'C3'], outcome: { selectedAreaIds: [...content.expected.routing].sort() } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[5], articles: ['124', '126'], point: 'mesa1-search-assessment', competencies: ['C3', 'C4'], outcome: { assessment: content.expected.search, searchGapIds: [...content.expected.searchGaps], requestedAction: content.expected.searchAction } },
    { id: FOUNDATIONAL_SCHOLARSHIP_RULE_IDS[6], articles: ['125', '126'], point: 'mesa1-response-outcome', competencies: ['C1', 'C3', 'C4'], outcome: { outcome: content.expected.response, targetLevel: 'MESA1' } },
  ] as const;
  const rules = definitions.map(({ id, articles, point, competencies, outcome }) => createRule({
    ruleId: createRuleId(id),
    version: createSemanticVersion(1, 0, 0),
    status: 'APPROVED_FOR_EVALUATION',
    legalReferenceIds: articles.map(ref),
    criterionIds: [],
    competencyIds: competencies.map(createCompetencyId),
    severity: 'SIGNIFICANT',
    conditions: { decisionPointId: point },
    outcome,
  }));
  return createKnowledgeBundle({
    bundleId: createKnowledgeBundleId(FOUNDATIONAL_SCHOLARSHIP_BUNDLE_ID),
    version: createSemanticVersion(1, version === '1.1.0' ? 1 : 0, 0),
    ...(version === '1.0.0' ? {} : { crossStageRules: [
      {
        relationId: 'UNRESOLVED_SEARCH_GAP_TO_PREMATURE_RESPONSE',
        sourceStage: 'SEARCH' as const,
        targetStage: 'RESPONSE' as const,
        primaryRuleId: createRuleId('scholarship-search'),
        propagatedRuleId: createRuleId('scholarship-response'),
        penaltyGroupId: 'FOUNDATIONAL_SEARCH_COMPLETENESS',
        sourceCondition: { assessment: 'SUFFICIENT' as const },
        targetCondition: { outcomes: ['RESPOND_DIRECTLY', 'CONTINUE_TO_MESA2'] as const },
      },
    ] }),
    sources: [source],
    legalReferences,
    criteria: [],
    rules,
    status: 'FROZEN',
  });
}
