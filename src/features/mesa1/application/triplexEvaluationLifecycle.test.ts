import { describe, expect, it } from 'vitest';
import { createKnowledgeBundle } from '../../../knowledge/bundle';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { evaluateMesa1CaseEvaluationEligibility } from '../domain/evaluationCaseEligibility';
import { createMesa1Decision } from '../foundationAdapter';
import { createMesa1AttemptStore } from '../../../persistence/mesa1-attempt-store';
import { createMesa1EvaluationAttempt, createMesa1EvaluationAttemptForBundle } from './goldenEvaluation';
import { finalizeMesa1Evaluation, restoreMesa1EvaluationReview } from './goldenEvaluationResult';
import { restoreActiveMesa1Attempt, persistActiveMesa1Attempt } from './Mesa1AttemptPersistence';
import { restoreMesa1Controller, serializeMesa1Controller } from './Mesa1Controller';
import { projectMesa1EvaluationProgress } from './mesa1EvaluationProgress';
import type { DecisionValue } from '../../../domain/decisions';

const SEED = 812;
const STARTED_AT = '2026-10-30T11:00:00.000Z';

class MemoryStorage implements Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
}

function createAttempt() {
  return createMesa1EvaluationAttempt('mesa1-triplex-obra-valle-encino', SEED, STARTED_AT);
}

function submission(controller: ReturnType<typeof createAttempt>['controller'], variant: ReturnType<typeof createAttempt>['attempt']['roster'][number], point: string, selectedValue: DecisionValue, atMinute: number, decisionId = point) {
  const decisionType = point === 'mesa1-area-routing' ? 'ROUTING' : point === 'mesa1-response-outcome' ? 'RESOLUTION' : 'CLASSIFICATION';
  return controller.submitDecision(createMesa1Decision({
    decisionId, caseId: variant.caseDefinition.caseId, decisionPointId: point,
    decisionType, selectedValue, timestamp: `2026-10-30T12:0${atMinute}:00.000Z`, submissionState: 'ACTIVE',
  }), `2026-10-30T12:0${atMinute}:01.000Z`);
}

function submitBeforeSearch(controller: ReturnType<typeof createAttempt>['controller'], variant: ReturnType<typeof createAttempt>['attempt']['roster'][number]) {
  const expected = variant.expectedDecisions!;
  submission(controller, variant, 'mesa1-request-triage', {
    requestedInformationIds: expected.requestedInformationIds!, clarificationAssessment: expected.clarification!,
    clarificationNeeded: false, competence: expected.competence!, alreadyPublic: expected.publication!,
  }, 1, 'triplex-reception');
  submission(controller, variant, 'mesa1-area-routing', { selectedAreaIds: expected.routing! }, 2, 'triplex-routing');
}

function submitSearchAssessment(controller: ReturnType<typeof createAttempt>['controller'], variant: ReturnType<typeof createAttempt>['attempt']['roster'][number]) {
  const expected = variant.expectedDecisions!;
  submission(controller, variant, 'mesa1-search-assessment', {
    assessment: expected.search!, searchGapIds: expected.searchGaps!, requestedAction: expected.searchAction!,
  }, 3, 'triplex-search');
}

function submitRecovery(controller: ReturnType<typeof createAttempt>['controller'], variant: ReturnType<typeof createAttempt>['attempt']['roster'][number], actionId = variant.expectedDecisions!.searchRecoveryAction!) {
  submission(controller, variant, 'mesa1-search-recovery', { actionId }, 4, 'triplex-recovery');
}

function submitResponse(controller: ReturnType<typeof createAttempt>['controller'], variant: ReturnType<typeof createAttempt>['attempt']['roster'][number], outcome = variant.expectedDecisions!.response!) {
  submission(controller, variant, 'mesa1-response-outcome', { outcome, targetLevel: 'MESA1' }, 5, 'triplex-response');
}

describe('Triplex Evaluation lifecycle', () => {
  it('requires a frozen eligible successor bundle and keeps 1.2.0 blocked', () => {
    const current = createTriplexWorksKnowledgeBundle();
    const currentVariant = createMesa1CaseVariants(current).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;
    expect(evaluateMesa1CaseEvaluationEligibility(currentVariant, current, SEED)).toEqual({ eligible: true, blockers: [] });

    const historical = createTriplexWorksKnowledgeBundle('1.2.0');
    const historicalVariant = createMesa1CaseVariants(historical).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;
    expect(evaluateMesa1CaseEvaluationEligibility(historicalVariant, historical, SEED).eligible).toBe(false);

    const draftBundle = createKnowledgeBundle({ ...current, status: 'DRAFT' });
    const draftVariant = createMesa1CaseVariants(draftBundle).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;
    expect(evaluateMesa1CaseEvaluationEligibility(draftVariant, draftBundle, SEED).eligible).toBe(false);
  });

  it('keeps Response locked until Search Recovery and rejects duplicate Search decisions', () => {
    const { controller, attempt } = createAttempt();
    const variant = attempt.roster[0]!;
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'RECEPTION', searchState: 'ASSESSMENT_OPEN', canFinalize: false });
    submitBeforeSearch(controller, variant);
    submitSearchAssessment(controller, variant);
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'SEARCH', searchState: 'RECOVERY_REQUIRED', canFinalize: false });
    expect(projectMesa1EvaluationProgress(controller).availablePoints).not.toContain('OUTPUT');
    expect(() => submitResponse(controller, variant)).toThrow();
    expect(() => submitSearchAssessment(controller, variant)).toThrow();

    submitRecovery(controller, variant);
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'RESPONSE', searchState: 'RECOVERY_RESOLVED', canFinalize: false });
    expect(() => submitRecovery(controller, variant)).toThrow();
    submitResponse(controller, variant);
    expect(projectMesa1EvaluationProgress(controller)).toMatchObject({ nextStage: 'FINALIZE', canFinalize: true });
  });

  it.each([
    ['after Routing', 2, 'SEARCH', 'ASSESSMENT_OPEN', 'LOCATE_FORMAL_MODIFICATION'],
    ['after insufficient assessment', 3, 'SEARCH', 'RECOVERY_REQUIRED', 'LOCATE_FORMAL_MODIFICATION'],
    ['after Recovery, before Response', 4, 'RESPONSE', 'RECOVERY_RESOLVED', 'LOCATE_FORMAL_MODIFICATION'],
    ['after partial Recovery, before Response', 4, 'RESPONSE', 'RECOVERY_UNRESOLVED', 'REQUEST_ASSET_INVENTORY'],
  ] as const)('round-trips the canonical Triplex checkpoint %s', (_label, through, unlockedStage, searchState, recoveryActionId) => {
    const store = createMesa1AttemptStore(new MemoryStorage(), `test:triplex:${through}:`);
    const { controller, attempt } = createAttempt();
    const variant = attempt.roster[0]!;
    submitBeforeSearch(controller, variant);
    if (through >= 3) submitSearchAssessment(controller, variant);
    if (through >= 4) submitRecovery(controller, variant, recoveryActionId);
    const beforeRestore = JSON.parse(serializeMesa1Controller(controller));
    expect(beforeRestore.schemaVersion).toBe(2);
    persistActiveMesa1Attempt(controller, store);
    const restored = restoreActiveMesa1Attempt(store);
    expect(restored).toMatchObject({ ok: true });
    if (!restored.ok || !restored.controller) return;
    const restoredSnapshot = restored.controller.getSnapshot();
    expect(restoredSnapshot.attempt.mode).toBe('EVALUATION');
    expect(restoredSnapshot.attempt.roster[0]?.caseDefinition.caseId).toBe('mesa1-triplex-obra-valle-encino');
    expect(restoredSnapshot.attempt.bundle.version).toEqual({ major: 1, minor: 4, patch: 0 });
    expect(restoredSnapshot.attempt.seed).toBe(SEED);
    const afterRestore = JSON.parse(serializeMesa1Controller(restored.controller));
    expect(afterRestore.caseFingerprint).toBe(beforeRestore.caseFingerprint);
    expect(afterRestore.bundleFingerprint).toBe(beforeRestore.bundleFingerprint);
    expect(projectMesa1EvaluationProgress(restored.controller)).toMatchObject({ nextStage: unlockedStage, searchState, canFinalize: false });
    expect(restoredSnapshot.decisions).toEqual(controller.getSnapshot().decisions);
    if (through >= 3) expect(() => submitSearchAssessment(restored.controller, variant)).toThrow();
  });

  it('fails closed when a checkpoint claims Response is unlocked without the required Recovery decision', () => {
    const { controller, attempt } = createAttempt();
    const variant = attempt.roster[0]!;
    submitBeforeSearch(controller, variant);
    submitSearchAssessment(controller, variant);
    const checkpoint = JSON.parse(serializeMesa1Controller(controller));
    checkpoint.unlockedStage = 'RESPONSE';

    expect(restoreMesa1Controller(JSON.stringify(checkpoint))).toMatchObject({ ok: false, reason: 'INVALID_PROGRESSION' });
  });

  it('finalizes with v3 and restores a completed immutable review with the awarded result', () => {
    const { controller, attempt } = createAttempt();
    const variant = attempt.roster[0]!;
    submitBeforeSearch(controller, variant);
    submitSearchAssessment(controller, variant);
    submitRecovery(controller, variant);
    submitResponse(controller, variant);
    const finalized = finalizeMesa1Evaluation(controller, '2026-10-30T12:10:00.000Z');

    expect(finalized.record.evaluatorVersion).toBe('mesa1-evaluator-v3');
    expect(finalized.record.bundle.version).toEqual({ major: 1, minor: 4, patch: 0 });
    expect(finalized.evaluation.globalScore).toBe(100);
    expect(finalized.record.decisions.map(({ decisionPointId }) => decisionPointId)).toEqual([
      'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-search-recovery', 'mesa1-response-outcome',
    ]);
    const restored = restoreMesa1EvaluationReview(JSON.parse(JSON.stringify(finalized.record)));
    expect(restored.evaluation).toEqual(finalized.evaluation);
    expect(restored.controller.getSnapshot().attempt.session.attempts.at(-1)?.state).toBe('COMPLETED');
    expect(restored.controller.getSnapshot().decisions).toEqual(finalized.record.decisions);
    expect(() => submitRecovery(restored.controller, variant)).toThrow();
    expect(() => submitResponse(restored.controller, variant)).toThrow();
  });

  it('deduplicates a failed Recovery and the premature response while preserving both raw findings', () => {
    const { controller, attempt } = createAttempt();
    const variant = attempt.roster[0]!;
    submitBeforeSearch(controller, variant);
    submitSearchAssessment(controller, variant);
    submitRecovery(controller, variant, 'REQUEST_ASSET_INVENTORY');
    submitResponse(controller, variant);
    const finalized = finalizeMesa1Evaluation(controller, '2026-10-30T12:10:00.000Z');

    expect(finalized.evaluation.rawFindings?.map(({ ruleId }) => ruleId)).toEqual(expect.arrayContaining(['triplex-recovery', 'triplex-response']));
    expect(finalized.evaluation.effectiveFindings?.map(({ ruleId }) => ruleId)).toEqual(['triplex-recovery']);
    expect(finalized.evaluation.causalResolutions?.map(({ relationId }) => relationId)).toEqual(['TRIPLEX_RECOVERY_TO_RESPONSE']);
  });

  it('restores a completed 1.3.0 Triplex review against its historical bundle after 1.4.0 becomes current', () => {
    const historicalBundle = createTriplexWorksKnowledgeBundle('1.3.0');
    const historicalVariant = createMesa1CaseVariants(historicalBundle).find(({ variantId }) => variantId === 'mesa1-triplex-obra-valle-encino')!;
    const { controller } = createMesa1EvaluationAttemptForBundle(historicalVariant.variantId, historicalBundle, SEED, STARTED_AT);
    submitBeforeSearch(controller, historicalVariant);
    submitSearchAssessment(controller, historicalVariant);
    submitRecovery(controller, historicalVariant);
    submitResponse(controller, historicalVariant);
    const original = finalizeMesa1Evaluation(controller, '2026-10-30T12:10:00.000Z');
    const restored = restoreMesa1EvaluationReview(JSON.parse(JSON.stringify(original.record)));

    expect(original.record.bundle.version).toEqual({ major: 1, minor: 3, patch: 0 });
    expect(restored.record.bundle.fingerprint).toBe(original.record.bundle.fingerprint);
    expect(restored.evaluation).toEqual(original.evaluation);
  });
});
