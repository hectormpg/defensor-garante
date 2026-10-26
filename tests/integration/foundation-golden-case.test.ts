import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../src/cases/fixtures/foundation-golden-case';
import { evaluateDecision } from '../../src/engine/evaluate-decision';

describe('foundation golden case', () => {
  it('produces the known result and the same output on replay', () => {
    const fixture = createFoundationGoldenCase();
    const first = fixture.decisions.map((decision) =>
      evaluateDecision(fixture.snapshot, decision, fixture.bundle, 'EVALUATION'),
    );
    const replay = fixture.decisions.map((decision) =>
      evaluateDecision(fixture.snapshot, decision, fixture.bundle, 'EVALUATION'),
    );

    expect(first).toEqual(replay);
    expect(first.map((result) => result.score.globalScore)).toEqual([100, 0]);
    expect(first.map((result) => result.findings.length)).toEqual([0, 1]);
    expect(first[1]?.ruleEvaluations.find((evaluation) => evaluation.trace.ruleId === 'rule-golden-incorrect'))
      .toMatchObject({ outcome: 'INCORRECT' });
    expect(first[1]?.trace.find((trace) => trace.ruleId === 'rule-golden-incorrect')).toMatchObject({
      ruleId: 'rule-golden-incorrect',
      criteria: [{ criterionId: 'criterion-golden', status: 'CURRENT_CRITERION' }],
      references: [{ referenceId: 'reference-golden', source: { sourceId: 'source-golden' } }],
    });
  });
});
