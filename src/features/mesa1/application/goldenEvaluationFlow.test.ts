import { describe, expect, it } from 'vitest';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createMesa1Decision } from '../foundationAdapter';
import type { DecisionValue } from '../../../domain/decisions';
import { createGoldenEvaluationAttempt, getEligibleMesa1EvaluationCases } from './goldenEvaluation';
import { projectMesa1EvaluationProgress } from './mesa1EvaluationProgress';

describe('Golden Evaluation application flow', () => {
  it('lists only eligible cases and keeps the nine Practice variants out of Evaluation', () => {
    const cases = getEligibleMesa1EvaluationCases(42);
    expect(cases.map(({ variantId }) => variantId)).toEqual([
      'SERVICIOS_CONTRATO_GOLDEN_V1',
      'BECA_APOYO_FOUNDATIONAL_V1',
      'mesa1-triplex-obra-valle-encino',
    ]);
    expect(cases.map(({ purpose }) => purpose)).toEqual(['INTRODUCTORY', 'FOUNDATIONAL', 'TRIPLEX']);
    expect(createMesa1CaseVariants(createGoldenKnowledgeBundle()).filter(({ contentStatus }) => contentStatus === 'PRACTICE_ONLY')).toHaveLength(9);
  });

  it('starts a normal Evaluation attempt with the chosen canonical case and seed', () => {
    const { attempt, controller } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 42, '2026-10-29T12:00:00.000Z');
    expect(attempt.mode).toBe('EVALUATION');
    expect(attempt.roster[0]?.variantId).toBe('SERVICIOS_CONTRATO_GOLDEN_V1');
    expect(controller.getSnapshot().attempt.attemptId).toBe(attempt.attemptId);
    expect(attempt.seed).toBe(42);
  });

  it('starts Foundational against its own frozen 1.1.0 bundle and canonical decisions', () => {
    const { attempt, controller } = createGoldenEvaluationAttempt('BECA_APOYO_FOUNDATIONAL_V1', 381, '2026-10-30T12:00:00.000Z');
    const variant = attempt.roster[0];

    expect(attempt.mode).toBe('EVALUATION');
    expect(variant?.purpose).toBe('FOUNDATIONAL');
    expect(variant?.variantId).toBe('BECA_APOYO_FOUNDATIONAL_V1');
    expect(attempt.bundle.bundleId).toBe('foundational-mesa1-scholarships-v1');
    expect(attempt.bundle.version).toEqual({ major: 1, minor: 1, patch: 0 });
    expect(attempt.bundle.crossStageRules?.[0]?.relationId).toBe('UNRESOLVED_SEARCH_GAP_TO_PREMATURE_RESPONSE');
    expect(attempt.seed).toBe(381);
    expect(controller.getSnapshot().decisions).toEqual([]);
  });

  it('projects unlocked, submitted and finalization state from controller decisions', () => {
    const { attempt, controller } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 42, '2026-10-29T12:00:00.000Z');
    const variant = attempt.roster[0]!;
    const point = (decisionPointId: string, decisionType: 'CLASSIFICATION' | 'ROUTING' | 'RESOLUTION', selectedValue: DecisionValue, decisionId: string) => createMesa1Decision({ caseId: variant.caseDefinition.caseId, decisionPointId, decisionType, selectedValue, decisionId, timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE' });
    const submit = (decision: ReturnType<typeof point>) => controller.submitDecision(decision, '2026-10-29T12:01:01.000Z');

    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'RECEPTION', availablePoints: ['INBOX'], canFinalize: false });
    submit(point('mesa1-request-triage', 'CLASSIFICATION', { requestedInformationIds: ['CONTRACT_COPY'], clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' }, 'reception'));
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'ROUTING', submittedPoints: ['INBOX'], availablePoints: ['INBOX', 'AREA_DIRECTORY'], canFinalize: false });
    submit(point('mesa1-area-routing', 'ROUTING', { selectedAreaIds: ['DRH_CONTRATOS', 'DEPENDENCIA_SOLICITANTE'] }, 'routing'));
    expect(projectMesa1EvaluationProgress(controller).availablePoints).toEqual(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE']);
    submit(point('mesa1-search-assessment', 'CLASSIFICATION', { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }, 'search'));
    expect(projectMesa1EvaluationProgress(controller).availablePoints).toEqual(['INBOX', 'AREA_DIRECTORY', 'ARCHIVE', 'OUTPUT']);
    submit(point('mesa1-response-outcome', 'RESOLUTION', { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' }, 'response'));
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'FINALIZE', submittedPoints: ['INBOX', 'AREA_DIRECTORY', 'ARCHIVE', 'OUTPUT'], canFinalize: true });
  });
});
