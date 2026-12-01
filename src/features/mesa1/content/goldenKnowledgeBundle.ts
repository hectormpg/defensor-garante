import { createCompetencyId, createKnowledgeBundleId, createRuleId, createSourceId } from '../../../domain/identifiers';
import { createSemanticVersion } from '../../../domain/version';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { createLegalSource } from '../../../knowledge/sources';
import { createRule } from '../../../knowledge/rules';
import { goldenContractCase } from './goldenContractCase';
import { createMesa1TransparencyLaw2026 } from './transparencyLaw2026';

export const GOLDEN_RULE_IDS = Object.freeze(['golden-request', 'golden-clarification', 'golden-competence', 'golden-publication', 'golden-routing', 'golden-search', 'golden-response']);

export function createGoldenKnowledgeBundle() {
  const { law, legalReferences: references } = createMesa1TransparencyLaw2026();
  const institutional = createLegalSource({ sourceId: createSourceId('ug-drh-contratos'), title: 'DRH UG: trámite de contratos de servicios profesionales', jurisdiction: 'Universidad de Guanajuato', issuer: 'Dirección de Recursos Humanos', kind: 'INSTITUTIONAL_PROCESS', status: 'IN_FORCE', officialLocator: 'https://drh.ugto.mx/contratos.html', alerts: ['Contexto institucional, no fundamento normativo de transparencia.'], temporalScope: {} });
  const sources = [law, institutional];
  const ref = (article: string) => references.find((item) => item.locator === `Artículo ${article}`)!.referenceId;
  const expected = goldenContractCase.expected;
  const definitions = [
    { id: GOLDEN_RULE_IDS[0], articles: ['124'], point: 'mesa1-request-triage', outcome: { requestedInformationIds: goldenContractCase.requestedInformation.map(({ id }) => id) } },
    { id: GOLDEN_RULE_IDS[1], articles: ['118'], point: 'mesa1-request-triage', outcome: { clarificationAssessment: expected.clarification } },
    { id: GOLDEN_RULE_IDS[2], articles: ['3', '4', '130'], point: 'mesa1-request-triage', outcome: { competence: expected.competence } },
    { id: GOLDEN_RULE_IDS[3], articles: ['125'], point: 'mesa1-request-triage', outcome: { alreadyPublic: expected.publication } },
    { id: GOLDEN_RULE_IDS[4], articles: ['126'], point: 'mesa1-area-routing', outcome: { selectedAreaIds: [...expected.routing].sort() } },
    { id: GOLDEN_RULE_IDS[5], articles: ['126'], point: 'mesa1-search-assessment', outcome: { assessment: expected.search, searchGapIds: [], requestedAction: '' } },
    { id: GOLDEN_RULE_IDS[6], articles: ['124'], point: 'mesa1-response-outcome', outcome: { outcome: expected.response, targetLevel: 'MESA2' } },
  ] as const;
  const rules = definitions.map((item) => createRule({ ruleId: createRuleId(item.id), version: createSemanticVersion(1, 0, 0), status: 'APPROVED_FOR_EVALUATION', legalReferenceIds: item.articles.map(ref), criterionIds: [], competencyIds: [createCompetencyId('C1')], severity: 'SIGNIFICANT', conditions: { decisionPointId: item.point }, outcome: item.outcome }));
  return createKnowledgeBundle({ bundleId: createKnowledgeBundleId('golden-mesa1-contracts-v1'), version: createSemanticVersion(1, 1, 0), sources, legalReferences: references, criteria: [], rules, status: 'FROZEN' });
}
