import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { createMesa1CaseId, createMesa1CompetencyId, createMesa1CaseSnapshot, createMesa1Decision } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createNominaVariants } from '../content/caseVariants/nomina';
import { createMesa1Attempt } from './createMesa1Attempt';
import { createMesa1Controller } from './Mesa1Controller';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1GoldenVariant } from '../content/caseVariants';

describe('Mesa 1 controller', () => {
  it('enforces evaluation stage order, immutability and complete submission', () => {
    const bundle = createGoldenKnowledgeBundle();
    const variant = createMesa1GoldenVariant(bundle);
    const attempt = createMesa1Attempt({ mode: 'EVALUATION', levelId: 'UT_FOUNDATIONS', seed: 42, bundle, profile: { profileId: 'golden', caseCount: 1, slots: [{ familyId: variant.familyId, difficulty: variant.difficulty, competencyIds: variant.competencyIds }] }, caseVariants: [variant], startedAt: '2026-10-29T12:00:00.000Z' });
    const controller = createMesa1Controller(attempt);
    const decision = (point: string, id: string) => createMesa1Decision({ decisionId: id, caseId: variant.caseDefinition.caseId, decisionPointId: point, decisionType: 'CLASSIFICATION', selectedValue: 'choice', timestamp: '2026-10-29T12:01:00.000Z', submissionState: 'ACTIVE' });
    expect(() => controller.submitDecision(decision('mesa1-area-routing', 'early'), '2026-10-29T12:01:01.000Z')).toThrow();
    controller.submitDecision(decision('mesa1-request-triage', 'first'), '2026-10-29T12:01:01.000Z');
    expect(() => controller.submitDecision(decision('mesa1-request-triage', 'again'), '2026-10-29T12:01:02.000Z')).toThrow();
    expect(() => controller.submitEvaluation('2026-10-29T12:02:00.000Z')).toThrow();
    for (const [point, id] of [['mesa1-area-routing', 'routing'], ['mesa1-search-assessment', 'search'], ['mesa1-response-outcome', 'response']]) controller.submitDecision(decision(point, id), '2026-10-29T12:02:01.000Z');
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
