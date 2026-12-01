import { describe, expect, it } from 'vitest';
import { createFoundationGoldenCase } from '../../../cases/fixtures/foundation-golden-case';
import { MESA1_EVALUATION_PROFILE } from '../content/mesa1EvaluationProfile';
import { createMesa1IntroductoryPracticeAttempt } from './introductoryPractice';

describe('introductory Practice route', () => {
  it('uses only the existing introductory Practice case and keeps it outside Evaluation', () => {
    const { bundle } = createFoundationGoldenCase();
    const attempt = createMesa1IntroductoryPracticeAttempt(bundle, MESA1_EVALUATION_PROFILE, 4242, '2026-11-10T12:00:00.000Z');

    expect(attempt.mode).toBe('PRACTICE');
    expect(attempt.roster).toHaveLength(1);
    expect(attempt.roster[0].variantId).toBe('NOMINA_DIRECT_ROUTING_V1');
    expect(attempt.roster[0].caseDefinition.title).toBe('Solicitud sobre remuneraciones institucionales');
    expect(attempt.roster[0].caseDefinition.documents[0].content).toBe('Registro sintético de la solicitud con periodo y modalidad indicados.');
    expect(attempt.roster[0].evaluationEligible).toBe(false);
  });

  it('fails safely if the authored introductory Practice variant is not present', () => {
    const { bundle } = createFoundationGoldenCase();
    expect(() => createMesa1IntroductoryPracticeAttempt(bundle, MESA1_EVALUATION_PROFILE, 42, '2026-11-10T12:00:00.000Z', [])).toThrow(/introductory Practice case/i);
  });
});
