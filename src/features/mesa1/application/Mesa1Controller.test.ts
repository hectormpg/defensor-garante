import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { createMesa1CaseId, createMesa1CompetencyId, createMesa1CaseSnapshot, createMesa1Decision } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createNominaVariants } from '../content/caseVariants/nomina';
import { createMesa1Attempt } from './createMesa1Attempt';
import { createMesa1Controller, restoreMesa1Controller, serializeMesa1Controller } from './Mesa1Controller';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1GoldenVariant } from '../content/caseVariants';

describe('Mesa 1 controller', () => {
  function goldenEvaluationController(seed = 42) {
    const bundle = createGoldenKnowledgeBundle();
    const variant = createMesa1GoldenVariant(bundle);
    const attempt = createMesa1Attempt({ mode: 'EVALUATION', levelId: 'UT_FOUNDATIONS', seed, bundle, profile: { profileId: 'golden', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] }, caseVariants: [variant], startedAt: '2026-10-29T12:00:00.000Z' });
    return { controller: createMesa1Controller(attempt), variant };
  }

  function receptionDecision(variant: ReturnType<typeof createMesa1GoldenVariant>) {
    return createMesa1Decision({ decisionId: 'saved-triage', caseId: variant.caseDefinition.caseId, decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION', selectedValue: { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL', requestSummary: 'derivado de labels' }, timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE' });
  }

  it('restores submitted evaluation stages without making them editable', () => {
    const { controller, variant } = goldenEvaluationController();
    const triage = receptionDecision(variant);
    controller.submitDecision(triage, '2026-10-29T12:01:01.000Z');
    const serialized = serializeMesa1Controller(controller);
    expect(serialized).not.toContain('requestSummary');
    expect(serialized).not.toContain('expectedDecisions');
    expect(serialized).not.toContain('"label"');
    const restoredResult = restoreMesa1Controller(serialized);
    expect(restoredResult.ok).toBe(true);
    if (!restoredResult.ok) return;
    const restored = restoredResult.controller;
    expect(restored.getSnapshot().attempt.seed).toBe(42);
    expect(restored.getSnapshot().decisions).toHaveLength(1);
    expect(restored.getSnapshot().decisions[0].submissionState).toBe('SUBMITTED');
    expect((restored.getSnapshot().decisions[0].selectedValue as { requestSummary?: string }).requestSummary).toBeUndefined();
    expect(() => restored.submitDecision({ ...triage, decisionId: 'retry' as typeof triage.decisionId }, '2026-10-29T12:02:00.000Z')).toThrow();
    const routing = createMesa1Decision({ ...triage, decisionId: 'next', decisionPointId: 'mesa1-area-routing' });
    expect(() => restored.submitDecision(routing, '2026-10-29T12:03:00.000Z')).not.toThrow();
  });

  it.each([
    ['unknown requested-information ID', (checkpoint: any) => { checkpoint.decisions[0].selectedValue.requestedInformationIds[0] = 'UNKNOWN'; }],
    ['unknown routing AreaId', (checkpoint: any) => { checkpoint.decisions.push({ ...checkpoint.decisions[0], decisionId: 'bad-routing', decisionPointId: 'mesa1-area-routing', decisionType: 'ROUTING', selectedValue: { selectedAreaIds: ['UNKNOWN_AREA'] } }); checkpoint.unlockedStage = 'SEARCH'; }],
    ['wrong stage decision point', (checkpoint: any) => { checkpoint.decisions[0].decisionPointId = 'mesa1-area-routing'; }],
    ['impossible progression', (checkpoint: any) => { checkpoint.decisions.push({ ...checkpoint.decisions[0], decisionId: 'search-without-routing', decisionPointId: 'mesa1-search-assessment', selectedValue: { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' } }); }],
  ])('rejects a manipulated checkpoint with %s', (_label, mutate) => {
    const { controller, variant } = goldenEvaluationController();
    controller.submitDecision(receptionDecision(variant), '2026-10-29T12:01:01.000Z');
    const checkpoint = JSON.parse(serializeMesa1Controller(controller));
    mutate(checkpoint);

    const result = restoreMesa1Controller(JSON.stringify(checkpoint));

    expect(result).toMatchObject({ ok: false, reason: _label === 'impossible progression' ? 'INVALID_PROGRESSION' : 'INVALID_DECISION' });
  });

  it('distinguishes an unknown case from a changed frozen-case fingerprint', () => {
    const { controller, variant } = goldenEvaluationController();
    controller.submitDecision(receptionDecision(variant), '2026-10-29T12:01:01.000Z');
    const serialized = serializeMesa1Controller(controller);
    const unknownCase = JSON.parse(serialized);
    unknownCase.caseId = 'missing-case';
    expect(restoreMesa1Controller(JSON.stringify(unknownCase))).toMatchObject({ ok: false, reason: 'UNKNOWN_CASE' });
    const alteredFingerprint = JSON.parse(serialized);
    alteredFingerprint.caseFingerprint = 'fnv1a64:0000000000000000';
    expect(restoreMesa1Controller(JSON.stringify(alteredFingerprint))).toMatchObject({ ok: false, reason: 'INTEGRITY_MISMATCH' });
  });

  it('rejects an unsupported checkpoint schema with a typed reason', () => {
    const { controller, variant } = goldenEvaluationController();
    controller.submitDecision(receptionDecision(variant), '2026-10-29T12:01:01.000Z');
    const checkpoint = JSON.parse(serializeMesa1Controller(controller));
    checkpoint.schemaVersion = 99;

    expect(restoreMesa1Controller(JSON.stringify(checkpoint))).toMatchObject({ ok: false, reason: 'UNSUPPORTED_SCHEMA' });
  });
  it('enforces evaluation stage order, immutability and complete submission', () => {
    const bundle = createGoldenKnowledgeBundle();
    const variant = createMesa1GoldenVariant(bundle);
    const attempt = createMesa1Attempt({ mode: 'EVALUATION', levelId: 'UT_FOUNDATIONS', seed: 42, bundle, profile: { profileId: 'golden', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] }, caseVariants: [variant], startedAt: '2026-10-29T12:00:00.000Z' });
    const controller = createMesa1Controller(attempt);
    expect(controller.canFinalizeEvaluation()).toBe(false);
    const decision = (point: string, id: string) => createMesa1Decision({ decisionId: id, caseId: variant.caseDefinition.caseId, decisionPointId: point, decisionType: 'CLASSIFICATION', selectedValue: 'choice', timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE' });
    expect(() => controller.submitDecision(decision('mesa1-area-routing', 'early'), '2026-10-29T12:01:01.000Z')).toThrow();
    controller.submitDecision(decision('mesa1-request-triage', 'first'), '2026-10-29T12:01:01.000Z');
    expect(() => controller.submitDecision(decision('mesa1-request-triage', 'again'), '2026-10-29T12:01:02.000Z')).toThrow();
    expect(() => controller.submitEvaluation('2026-10-29T12:02:00.000Z')).toThrow();
    for (const [point, id] of [['mesa1-area-routing', 'routing'], ['mesa1-search-assessment', 'search'], ['mesa1-response-outcome', 'response']]) controller.submitDecision(decision(point, id), '2026-10-29T12:02:01.000Z');
    expect(controller.canFinalizeEvaluation()).toBe(true);
    controller.submitEvaluation('2026-10-29T12:03:00.000Z');
    expect(controller.getSnapshot().attempt.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(() => controller.submitDecision(decision('mesa1-request-triage', 'late'), '2026-10-29T12:04:00.000Z')).toThrow();
  });
  it('delegates decision submission, audit recording and evaluation to Foundation', () => {
    const { bundle } = createFoundationGoldenCase();
    const attempt = createMesa1Attempt({
      mode: 'PRACTICE',
      levelId: 'UT_FOUNDATIONS',
      seed: 101,
      bundle,
      profile: { profileId: 'one-case', caseCount: 1, slots: [MESA1_EVALUATION_PROFILE.slots[0]] },
      caseVariants: createNominaVariants(bundle),
      startedAt: '2026-10-28T16:05:00.000Z',
    });
    const selectedCase = attempt.roster[0].caseDefinition;
    const decision = createMesa1Decision({
      decisionId: 'mesa1-decision-1',
      caseId: selectedCase.caseId,
      decisionPointId: 'mesa1-next-step',
      decisionType: 'ROUTING',
      selectedValue: 'ROUTE_REQUEST',
      timestamp: '2026-10-28T16:06:00.000Z',
      submissionState: 'ACTIVE',
    });

    const controller = createMesa1Controller(attempt);
    const submitted = controller.submitDecision(decision, '2026-10-28T16:06:01.000Z');
    const snapshot = createMesa1CaseSnapshot({
      caseDefinition: selectedCase,
      knowledgeBundle: bundle,
      seed: attempt.seed,
      startedAt: attempt.startedAt,
      syntheticValues: {},
      decisionsSubmitted: [],
    });
    const evaluation = controller.evaluateDecision(snapshot, submitted);

    expect(submitted.submissionState).toBe('SUBMITTED');
    expect(controller.getSnapshot().auditTrail).toHaveLength(2);
    expect(controller.getSnapshot().auditTrail[1]).toMatchObject(
      { type: 'DECISION_SUBMITTED', payload: { decisionId: 'mesa1-decision-1' } },
    );
    expect(evaluation.ruleEvaluations).toEqual([]);
    expect(evaluation.score.globalScore).toBe(0);
  });
});

describe('Mesa 1 attempt immutability', () => {
  it('locks Evaluation after submission and rejects later controller mutations', () => {
    const { bundle, caseDefinition } = createFoundationGoldenCase();
    const evaluationCase = Object.freeze({
      ...caseDefinition,
      caseId: createMesa1CaseId('mesa1-controller-eval-case'),
      family: 'NOMINA',
      difficulty: 'INTRODUCTORY' as const,
      competencyIds: Object.freeze([createMesa1CompetencyId('C1')]),
    });
    const evaluationVariant: Mesa1CaseVariant = Object.freeze({
      familyId: 'NOMINA', variantId: 'NOMINA_EVAL_CONTROLLER_TEST', difficulty: 1,
      competencyIds: evaluationCase.competencyIds, evaluationEligible: true,
      ruleIds: evaluationCase.applicableRuleIds, caseDefinition: evaluationCase,
      contentStatus: 'APPROVED_FOR_EVALUATION', coverage: Object.freeze(['CLEAR_COMPETENCE_DIRECT_ROUTING'] as const),
      eligibilityNote: 'Approved synthetic Foundation fixture for controller test.',
      options: createNominaVariants(bundle)[0].options,
      requestedInformationOptions: createNominaVariants(bundle)[0].requestedInformationOptions,
    });
    const attempt = createMesa1Attempt({
      mode: 'EVALUATION', levelId: 'UT_FOUNDATIONS', seed: 111, bundle,
      profile: { profileId: 'one-evaluation-case', caseCount: 1, slots: [{ familyId: 'NOMINA', difficulty: 1, competencyIds: [createMesa1CompetencyId('C1')] }] },
      caseVariants: [evaluationVariant], startedAt: '2026-10-28T16:10:00.000Z',
    });
    const controller = createMesa1Controller(attempt);
    const decision = createMesa1Decision({
      decisionId: 'evaluation-decision-before-lock', caseId: evaluationCase.caseId,
      decisionPointId: 'decision-incorrect', decisionType: 'ROUTING', selectedValue: 'DENY',
      timestamp: '2026-10-28T16:11:00.000Z', submissionState: 'ACTIVE',
    });
    controller.submitDecision(decision, '2026-10-28T16:11:01.000Z');
    const evaluationSnapshot = createMesa1CaseSnapshot({
      caseDefinition: evaluationCase, knowledgeBundle: bundle, seed: attempt.seed,
      startedAt: attempt.startedAt, syntheticValues: {}, decisionsSubmitted: [],
    });
    const submittedDecision = controller.getSnapshot().decisions[0];
    expect(() => controller.evaluateDecision(evaluationSnapshot, submittedDecision)).toThrow(/after the attempt is submitted and locked/i);

    controller.submitEvaluation('2026-10-28T16:12:00.000Z');
    expect(controller.getSnapshot().attempt.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(controller.evaluateDecision(evaluationSnapshot, submittedDecision).findings.length).toBeGreaterThan(0);
    expect(() => controller.submitDecision(createMesa1Decision({
      decisionId: 'evaluation-decision-after-lock', caseId: evaluationCase.caseId,
      decisionPointId: 'decision-incorrect', decisionType: 'ROUTING', selectedValue: 'ALLOW',
      timestamp: '2026-10-28T16:12:01.000Z', submissionState: 'ACTIVE',
    }), '2026-10-28T16:12:02.000Z')).toThrow(/locked|editable/i);
  });

  it('keeps the original Practice snapshot when an equivalent attempt is requested', () => {
    const { bundle } = createFoundationGoldenCase();
    const attempt = createMesa1Attempt({
      mode: 'PRACTICE', levelId: 'UT_FOUNDATIONS', seed: 222, bundle,
      profile: { profileId: 'one-practice-case', caseCount: 1, slots: [MESA1_EVALUATION_PROFILE.slots[0]] },
      caseVariants: createNominaVariants(bundle), startedAt: '2026-10-28T16:15:00.000Z',
    });
    const controller = createMesa1Controller(attempt);
    const prior = controller.getSnapshot();
    const retry = controller.requestEquivalentPracticeAttempt(223, '2026-10-28T16:16:00.000Z');
    expect(controller.getSnapshot()).toBe(prior);
    expect(retry.seed).toBe(223);
    expect(retry.attemptId).not.toBe(attempt.attemptId);
  });
});
