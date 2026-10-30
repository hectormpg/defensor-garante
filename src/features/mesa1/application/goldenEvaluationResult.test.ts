import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMesa1Decision } from '../foundationAdapter';
import * as foundationAdapter from '../foundationAdapter';
import { createGoldenEvaluationAttempt } from './goldenEvaluation';
import { finalizeMesa1Evaluation, restoreMesa1EvaluationReview } from './goldenEvaluationResult';
import { createEvaluationRecord } from '../../../persistence/evaluation-record';

const COMPLETED_AT = '2026-10-29T16:00:00.000Z';

afterEach(() => vi.restoreAllMocks());

function completeGoldenAttempt(options: { readonly omitApplicantCustodian?: boolean } = {}) {
  const { attempt, controller } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 314159, '2026-10-29T15:00:00.000Z');
  const variant = attempt.roster[0];
  const expected = variant.expectedDecisions!;
  const decisions = [
    ['mesa1-request-triage', 'CLASSIFICATION', {
      requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id),
      clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false,
      competence: 'FULL', alreadyPublic: 'PARTIAL',
    }],
    ['mesa1-area-routing', 'ROUTING', {
      selectedAreaIds: options.omitApplicantCustodian ? ['DRH_CONTRATOS'] : expected.routing!,
    }],
    ['mesa1-search-assessment', 'CLASSIFICATION', { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }],
    ['mesa1-response-outcome', 'RESOLUTION', { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' }],
  ] as const;

  decisions.forEach(([decisionPointId, decisionType, selectedValue], index) => {
    const timestamp = new Date(Date.parse('2026-10-29T15:01:00.000Z') + index * 60_000).toISOString();
    controller.submitDecision(createMesa1Decision({
      decisionId: `golden-${index + 1}`, caseId: variant.caseDefinition.caseId, decisionPointId,
      decisionType, selectedValue, timestamp, submissionState: 'ACTIVE',
    }), timestamp);
  });
  return { attempt, controller, variant };
}

describe('Golden Mesa 1 final evaluation result', () => {
  it('finalizes the exact submitted decisions through the shared evaluator and preserves their immutable record', () => {
    const { controller, variant } = completeGoldenAttempt();

    const finalized = finalizeMesa1Evaluation(controller, COMPLETED_AT);

    expect(finalized.record.snapshot.caseId).toBe(variant.caseDefinition.caseId);
    expect(finalized.record.snapshot.seed).toBe(314159);
    expect(finalized.record.decisions.map(({ decisionPointId }) => decisionPointId)).toEqual([
      'mesa1-request-triage', 'mesa1-area-routing', 'mesa1-search-assessment', 'mesa1-response-outcome',
    ]);
    expect(finalized.record.session.attempts.at(-1)?.state).toBe('LOCKED');
    expect(finalized.controller.getSnapshot().attempt.session.attempts.at(-1)?.state).toBe('COMPLETED');
    expect(finalized.evaluation.completedAt).toBe(COMPLETED_AT);
    expect(finalized.evaluation.globalScore).toBe(100);
    expect((finalized.record as typeof finalized.record & { evaluatorVersion?: string }).evaluatorVersion).toBe('mesa1-evaluator-v2');
    expect((finalized.record as typeof finalized.record & { awardedResult?: unknown }).awardedResult).toEqual(finalized.evaluation);
    expect((finalized.record as typeof finalized.record & { accreditationAward?: { policyVersion?: string } }).accreditationAward?.policyVersion).toBe('mesa1-accreditation-v1');
    expect(finalized.accreditation.accredited).toBe(true);
    expect(controller.canFinalizeEvaluation()).toBe(false);
    expect(() => controller.submitEvaluation(COMPLETED_AT)).toThrow();
  });

  it('scores an omitted custodial area differently from the complete expected routing decision', () => {
    const correct = finalizeMesa1Evaluation(completeGoldenAttempt().controller, COMPLETED_AT);
    const incomplete = finalizeMesa1Evaluation(completeGoldenAttempt({ omitApplicantCustodian: true }).controller, COMPLETED_AT);

    expect(incomplete.evaluation.globalScore).toBeLessThan(correct.evaluation.globalScore);
    expect(incomplete.evaluation.findings.some(({ ruleId }) => String(ruleId) === 'golden-routing')).toBe(true);
  });

  it('restores a stored final record as a locked review with the same decisions and reproducible result', () => {
    const original = finalizeMesa1Evaluation(completeGoldenAttempt().controller, COMPLETED_AT);

    const restored = restoreMesa1EvaluationReview(original.record);

    expect(restored.controller.getSnapshot().attempt.session.attempts.at(-1)?.state).toBe('COMPLETED');
    expect(restored.controller.getSnapshot().attempt.mode).toBe('EVALUATION');
    expect(restored.controller.getSnapshot().decisions).toEqual(original.record.decisions);
    expect(restored.evaluation).toEqual(original.evaluation);
    expect(() => restored.controller.submitDecision(original.record.decisions[0], COMPLETED_AT)).toThrow();
  });

  it('restores the awarded historical result without calling the current evaluator again', () => {
    const original = finalizeMesa1Evaluation(completeGoldenAttempt().controller, COMPLETED_AT);
    const { rawFindings: _raw, effectiveFindings: _effective, causalResolutions: _causal, rawCompetencyProfile: _rawProfile, ...legacyResult } = original.evaluation;
    const legacyRecord = createEvaluationRecord({ ...original.record, evaluatorVersion: 'mesa1-evaluator-v1', awardedResult: legacyResult });
    const evaluator = vi.spyOn(foundationAdapter, 'evaluateMesa1Session').mockImplementation(() => {
      throw new Error('current evaluator changed after the attempt was awarded');
    });

    const restored = restoreMesa1EvaluationReview(legacyRecord);

    expect(evaluator).not.toHaveBeenCalled();
    expect(restored.record.evaluatorVersion).toBe('mesa1-evaluator-v1');
    expect(restored.evaluation).toEqual(legacyResult);
    expect(restored.accreditation).toEqual(original.accreditation);
    evaluator.mockRestore();
  });

  it('provides rule and legal-source traces only from the frozen Golden Bundle', () => {
    const finalized = finalizeMesa1Evaluation(completeGoldenAttempt().controller, COMPLETED_AT);
    const traces = finalized.evaluation.trace;

    expect(traces.length).toBeGreaterThan(0);
    expect(traces.every((trace) => finalized.record.bundle.rules.some((rule) => rule.ruleId === trace.ruleId))).toBe(true);
    expect(traces.flatMap(({ references }) => references).every((reference) => reference.source.title.includes('Guanajuato'))).toBe(true);
    expect(finalized.record.bundle.rules.some(({ ruleId }) => traces.some((trace) => trace.ruleId === ruleId && trace.references.some(({ locator }) => locator === 'Artículo 131')))).toBe(false);
  });
});
