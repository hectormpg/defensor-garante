import { describe, expect, it } from 'vitest';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1EvaluationAttempt } from './goldenEvaluation';
import { createMesa1GoldenVariant } from '../content/caseVariants';
import { createMesa1Decision } from '../foundationAdapter';
import { createMesa1Attempt } from './createMesa1Attempt';
import { createMesa1Controller, serializeMesa1Controller } from './Mesa1Controller';
import { createMesa1AttemptStore } from '../../../persistence/mesa1-attempt-store';
import { persistActiveMesa1Attempt, restoreActiveMesa1Attempt } from './Mesa1AttemptPersistence';
import type { DecisionValue } from '../../../domain/decisions';

class MemoryStorage implements Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
}

function createGoldenController() {
  const bundle = createGoldenKnowledgeBundle();
  const variant = createMesa1GoldenVariant(bundle);
  const attempt = createMesa1Attempt({
    mode: 'EVALUATION', levelId: 'UT_FOUNDATIONS', seed: 42, bundle,
    profile: { profileId: 'golden', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] },
    caseVariants: [variant], startedAt: '2026-10-29T12:00:00.000Z',
  });
  const controller = createMesa1Controller(attempt);
  const reception = createMesa1Decision({
    decisionId: 'golden-reception', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
    selectedValue: { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' },
    timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE',
  });
  return { controller, variant, reception };
}

describe('Mesa 1 active attempt persistence', () => {
  it('serializes Search recovery as an ordered subdecision without unlocking Response early', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:triplex-recovery:');
    const { controller: baseController, variant } = createGoldenController();
    const recoveryVariant = {
      ...variant,
      options: { ...variant.options, searchRecoveryActions: [{ id: 'LOCATE_FORMAL_MODIFICATION', label: 'Buscar formalización' }] },
      expectedDecisions: { ...variant.expectedDecisions, searchRecoveryAction: 'LOCATE_FORMAL_MODIFICATION' },
    };
    const attempt = { ...baseController.getSnapshot().attempt, roster: [recoveryVariant], caseCatalog: [recoveryVariant] };
    const controller = createMesa1Controller(attempt);
    const decision = (decisionId: string, decisionPointId: string, decisionType: 'CLASSIFICATION' | 'ROUTING', selectedValue: DecisionValue, timestamp: string) => createMesa1Decision({ decisionId, caseId: variant.caseDefinition.caseId, decisionPointId, decisionType, selectedValue, timestamp, submissionState: 'ACTIVE' });
    controller.submitDecision(decision('reception', 'mesa1-request-triage', 'CLASSIFICATION', {
      requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id),
      clarificationAssessment: variant.expectedDecisions!.clarification,
      clarificationNeeded: false,
      competence: variant.expectedDecisions!.competence,
      alreadyPublic: variant.expectedDecisions!.publication,
    }, '2026-10-29T12:01:00.000Z'), '2026-10-29T12:01:01.000Z');
    controller.submitDecision(decision('routing', 'mesa1-area-routing', 'ROUTING', { selectedAreaIds: variant.expectedDecisions!.routing }, '2026-10-29T12:02:00.000Z'), '2026-10-29T12:02:01.000Z');
    controller.submitDecision(decision('search', 'mesa1-search-assessment', 'CLASSIFICATION', {
      assessment: 'INSUFFICIENT', searchGapIds: [variant.options.searchGaps[0]!.id], requestedAction: 'REQUEST_ADDITIONAL_SEARCH',
    }, '2026-10-29T12:03:00.000Z'), '2026-10-29T12:03:01.000Z');

    const waitingForRecovery = JSON.parse(serializeMesa1Controller(controller));
    expect(waitingForRecovery.schemaVersion).toBe(2);
    expect(waitingForRecovery.unlockedStage).toBe('SEARCH');
    store.saveActive(JSON.stringify(waitingForRecovery));
    expect(store.loadActive()).toBe(JSON.stringify(waitingForRecovery));

    controller.submitDecision(decision('recovery', 'mesa1-search-recovery', 'CLASSIFICATION', { actionId: 'LOCATE_FORMAL_MODIFICATION' }, '2026-10-29T12:04:00.000Z'), '2026-10-29T12:04:01.000Z');
    const afterRecovery = JSON.parse(serializeMesa1Controller(controller));
    expect(afterRecovery.decisions.map((saved: { decisionPointId: string }) => saved.decisionPointId)).toEqual([
      'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-search-recovery',
    ]);
    expect(afterRecovery.unlockedStage).toBe('RESPONSE');
  });

  it('saves, reloads and restores Reception as locked with Routing next', () => {
    const storage = new MemoryStorage();
    const store = createMesa1AttemptStore(storage, 'test:active:');
    const { controller, variant, reception } = createGoldenController();
    controller.submitDecision(reception, '2026-10-29T12:01:01.000Z');

    persistActiveMesa1Attempt(controller, store);
    const restoredResult = restoreActiveMesa1Attempt(store);

    expect(restoredResult).toMatchObject({ ok: true });
    if (!restoredResult.ok || !restoredResult.controller) return;
    const snapshot = restoredResult.controller.getSnapshot();
    expect(snapshot.attempt.mode).toBe('EVALUATION');
    expect(snapshot.attempt.roster[0].caseDefinition.caseId).toBe(variant.caseDefinition.caseId);
    expect(snapshot.attempt.seed).toBe(controller.getSnapshot().attempt.seed);
    expect(snapshot.attempt.bundleFingerprint).toBe(controller.getSnapshot().attempt.bundleFingerprint);
    expect(snapshot.decisions[0].decisionPointId).toBe('mesa1-request-triage');
    expect(snapshot.decisions[0].submissionState).toBe('SUBMITTED');
    expect(() => restoredResult.controller!.submitDecision({ ...reception, decisionId: 'resend' as typeof reception.decisionId }, '2026-10-29T12:02:00.000Z')).toThrow();

    const routing = createMesa1Decision({ ...reception, decisionId: 'golden-routing', decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING', selectedValue: { selectedAreaIds: variant.options.areas.map(({ id }) => id) } });
    expect(() => restoredResult.controller!.submitDecision(routing, '2026-10-29T12:03:00.000Z')).not.toThrow();
    persistActiveMesa1Attempt(restoredResult.controller!, store);
    const afterRouting = restoreActiveMesa1Attempt(store);
    expect(afterRouting).toMatchObject({ ok: true });
    if (!afterRouting.ok || !afterRouting.controller) return;
    expect(afterRouting.controller.getSnapshot().decisions.map(({ decisionPointId }) => decisionPointId)).toEqual(['mesa1-request-triage', 'mesa1-area-routing']);
    const search = createMesa1Decision({ ...reception, decisionId: 'golden-search', decisionPointId: 'mesa1-search-assessment', selectedValue: { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' } });
    expect(() => afterRouting.controller!.submitDecision(search, '2026-10-29T12:04:00.000Z')).not.toThrow();
  });

  it('keeps the prior saved checkpoint when a new checkpoint is malformed', () => {
    const storage = new MemoryStorage();
    const store = createMesa1AttemptStore(storage, 'test:active:');
    const { controller, reception } = createGoldenController();
    controller.submitDecision(reception, '2026-10-29T12:01:01.000Z');
    persistActiveMesa1Attempt(controller, store);
    const before = store.loadActive();

    expect(() => store.saveActive('{}')).toThrow();
    expect(store.loadActive()).toBe(before);
    expect(restoreActiveMesa1Attempt(store).ok).toBe(true);
  });

  it('restores Foundational with its 1.1.0 bundle and the next stage still unlocked', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:foundational-active:');
    const { attempt, controller } = createMesa1EvaluationAttempt('BECA_APOYO_FOUNDATIONAL_V1', 381, '2026-10-30T12:00:00.000Z');
    const variant = attempt.roster[0]!;
    const expected = variant.expectedDecisions!;
    const reception = createMesa1Decision({
      decisionId: 'foundational-reception', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
      selectedValue: { requestedInformationIds: expected.requestedInformationIds!, clarificationAssessment: expected.clarification!, clarificationNeeded: false, competence: expected.competence!, alreadyPublic: expected.publication! },
      timestamp: '2026-10-30T12:01:00.000Z', submissionState: 'ACTIVE',
    });
    controller.submitDecision(reception, '2026-10-30T12:01:01.000Z');
    persistActiveMesa1Attempt(controller, store);

    const restored = restoreActiveMesa1Attempt(store);

    expect(restored).toMatchObject({ ok: true });
    if (!restored.ok || !restored.controller) return;
    const snapshot = restored.controller.getSnapshot();
    expect(snapshot.attempt.roster[0]?.variantId).toBe('BECA_APOYO_FOUNDATIONAL_V1');
    expect(snapshot.attempt.mode).toBe('EVALUATION');
    expect(snapshot.attempt.bundle.version).toEqual({ major: 1, minor: 1, patch: 0 });
    expect(snapshot.decisions[0]?.submissionState).toBe('SUBMITTED');
    expect(() => restored.controller!.submitDecision(reception, '2026-10-30T12:02:00.000Z')).toThrow();
  });

  it('supports replacing and clearing an active checkpoint', () => {
    const store = createMesa1AttemptStore(new MemoryStorage(), 'test:active:');
    const { controller, reception } = createGoldenController();
    controller.submitDecision(reception, '2026-10-29T12:01:01.000Z');
    persistActiveMesa1Attempt(controller, store);
    const first = store.loadActive();
    store.saveActive(first!);
    expect(store.loadActive()).toBe(first);
    store.clearActive();
    expect(store.loadActive()).toBeNull();
    expect(restoreActiveMesa1Attempt(store)).toMatchObject({ ok: true, controller: null });
  });
});
