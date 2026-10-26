import { createSeededRandom } from '../../engine/seed';
import { createCaseSnapshot } from '../case-snapshot';
import type { CaseDefinition } from '../case-definition';
import { createFoundationBundle } from '../../knowledge/fixtures/foundation-bundle';
import { createCaseId, createCompetencyId, createRuleId } from '../../domain/identifiers';
import { createSemanticVersion } from '../../domain/version';
import { createDecision } from '../../domain/decisions';
import { validateAndFreezeKnowledgeBundle } from '../../knowledge/validated-bundle';

export const FOUNDATION_GOLDEN_SEED = 4242;

export function createFoundationGoldenCase() {
  const bundle = validateAndFreezeKnowledgeBundle(createFoundationBundle());
  const caseDefinition: CaseDefinition = Object.freeze({
    caseId: createCaseId('foundation-golden-case'),
    version: createSemanticVersion(1, 0, 0),
    family: 'FOUNDATION_FIXTURE',
    difficulty: 'INTRODUCTORY',
    title: 'Caso golden abstracto de arquitectura',
    narrative: 'Fixture sintético sin hechos ni autoridades jurídicas reales.',
    syntheticActors: [],
    documents: [],
    facts: {},
    requiredBundleId: bundle.bundleId,
    requiredBundleVersion: bundle.version,
    decisions: [
      { decisionId: 'decision-correct', prompt: 'Seleccione el resultado', allowedValues: ['ALLOW', 'DENY'] },
      { decisionId: 'decision-incorrect', prompt: 'Seleccione el resultado', allowedValues: ['ALLOW', 'DENY'] },
    ],
    applicableRuleIds: [createRuleId('rule-golden-correct'), createRuleId('rule-golden-incorrect')],
    competencyIds: [createCompetencyId('C1'), createCompetencyId('C2')],
    practiceEligibility: true,
    evaluationEligibility: true,
  });
  const random = createSeededRandom(FOUNDATION_GOLDEN_SEED);
  const snapshot = createCaseSnapshot({
    caseDefinition,
    knowledgeBundle: bundle,
    seed: FOUNDATION_GOLDEN_SEED,
    startedAt: '2026-10-22T12:00:00.000Z',
    syntheticValues: { generatedFixtureValue: random.integer(1, 100) },
    decisionsSubmitted: [
      { decisionId: 'decision-correct', value: 'ALLOW' },
      { decisionId: 'decision-incorrect', value: 'DENY' },
    ],
  });
  const decisions = Object.freeze([
    createDecision({
      decisionId: 'decision-correct',
      caseId: caseDefinition.caseId,
      decisionPointId: 'decision-correct',
      decisionType: 'ROUTING',
      selectedValue: 'ALLOW',
      timestamp: '2026-10-22T12:01:00.000Z',
      submissionState: 'SUBMITTED',
    }),
    createDecision({
      decisionId: 'decision-incorrect',
      caseId: caseDefinition.caseId,
      decisionPointId: 'decision-incorrect',
      decisionType: 'ROUTING',
      selectedValue: 'DENY',
      timestamp: '2026-10-22T12:02:00.000Z',
      submissionState: 'SUBMITTED',
    }),
  ]);

  return Object.freeze({ bundle, caseDefinition, snapshot, decisions });
}
