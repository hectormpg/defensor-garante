import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { createMesa1CaseSnapshot, createMesa1Decision } from '../foundationAdapter';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createNominaVariants } from '../content/caseVariants/nomina';
import { createMesa1Attempt } from './createMesa1Attempt';
import { createMesa1Controller } from "./Mesa1Controller";

describe('Mesa 1 controller', () => {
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
