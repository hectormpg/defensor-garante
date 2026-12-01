import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../cases/fixtures/foundation-golden-case';
import {
  createMesa1Random,
  evaluateMesa1Decision,
  validateMesa1KnowledgeBundle,
  type Mesa1Mode,
} from './foundationAdapter';

describe('Mesa 1 Foundation adapter', () => {
  it('validates and freezes the active Foundation Knowledge Bundle', () => {
    const { bundle } = createFoundationGoldenCase();

    const validated = validateMesa1KnowledgeBundle(bundle);

    expect(validated.fingerprint).toBe(bundle.fingerprint);
    expect(Object.isFrozen(validated)).toBe(true);
  });

  it('derives repeatable values from the supplied Foundation seed', () => {
    const first = createMesa1Random(314159);
    const replay = createMesa1Random(314159);

    expect([first.nextUint32(), first.nextUint32()]).toEqual([replay.nextUint32(), replay.nextUint32()]);
  });

  it('delegates evaluation and preserves the explicit Practice or Evaluation mode', () => {
    const { bundle, snapshot, decisions } = createFoundationGoldenCase();
    const practiceMode: Mesa1Mode = 'PRACTICE';

    const practice = evaluateMesa1Decision(snapshot, decisions[0], bundle, practiceMode);
    const evaluation = evaluateMesa1Decision(snapshot, decisions[0], bundle, 'EVALUATION');

    expect(practice.ruleEvaluations[0].trace.mode).toBe('PRACTICE');
    expect(evaluation.ruleEvaluations[0].trace.mode).toBe('EVALUATION');
  });

  it('requires callers to pass a mode explicitly', () => {
    const { bundle, snapshot, decisions } = createFoundationGoldenCase();

    if (false) {
      // @ts-expect-error Mesa 1 evaluation must not default to a mode.
      evaluateMesa1Decision(snapshot, decisions[0], bundle);
    }

    expect(decisions).toHaveLength(2);
  });
});
