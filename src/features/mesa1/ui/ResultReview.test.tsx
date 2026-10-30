import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createMesa1Decision } from '../foundationAdapter';
import { createGoldenEvaluationAttempt } from '../application/goldenEvaluation';
import { finalizeMesa1Evaluation } from '../application/goldenEvaluationResult';
import { ResultReview } from './ResultReview';

function createReview(omitApplicantCustodian = false) {
  const { attempt, controller } = createGoldenEvaluationAttempt('SERVICIOS_CONTRATO_GOLDEN_V1', 717, '2026-10-29T15:00:00.000Z');
  const variant = attempt.roster[0];
  const submissions = [
    ['mesa1-request-triage', 'CLASSIFICATION', { requestedInformationIds: variant.requestedInformationOptions.map(({ id }) => id), clarificationAssessment: 'REQUEST_SUFFICIENT', clarificationNeeded: false, competence: 'FULL', alreadyPublic: 'PARTIAL' }],
    ['mesa1-area-routing', 'ROUTING', { selectedAreaIds: omitApplicantCustodian ? ['DRH_CONTRATOS'] : variant.expectedDecisions!.routing! }],
    ['mesa1-search-assessment', 'CLASSIFICATION', { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }],
    ['mesa1-response-outcome', 'RESOLUTION', { outcome: 'CONTINUE_TO_MESA2', targetLevel: 'MESA2' }],
  ] as const;
  submissions.forEach(([decisionPointId, decisionType, selectedValue], index) => {
    const timestamp = new Date(Date.parse('2026-10-29T15:01:00.000Z') + index * 60_000).toISOString();
    controller.submitDecision(createMesa1Decision({
      decisionId: `review-${index}`, caseId: variant.caseDefinition.caseId, decisionPointId, decisionType,
      selectedValue, timestamp, submissionState: 'ACTIVE',
    }), timestamp);
  });
  return finalizeMesa1Evaluation(controller, '2026-10-29T16:00:00.000Z');
}

describe('ResultReview', () => {
  it('reveals no score, correctness or legal feedback before a final result exists', () => {
    const markup = renderToStaticMarkup(createElement(ResultReview, { review: null }));

    expect(markup).toContain('La retroalimentación estará disponible después de finalizar la evaluación.');
    expect(markup).not.toMatch(/\b(?:correcta|incorrecta|\d+\/100|decisión esperada|fundamento)\b/i);
  });

  it('shows the introductory result and explains that it is not professional accreditation', () => {
    const review = createReview();
    const markup = renderToStaticMarkup(createElement(ResultReview, { review }));

    expect(review.evaluation.ruleEvaluations.map(({ trace }) => String(trace.ruleId))).toContain('golden-publication');
    expect(markup).toContain(`${review.evaluation.globalScore}/100`);
    expect(markup).toContain('Resultado formativo');
    expect(markup).toContain('no acredita competencia profesional');
    expect(markup).not.toContain('>Acreditación</h2>');
    expect(markup).toContain('Parte de la información ya está publicada');
    expect(markup).toContain('no toda la documentación de autorización y trámite');
    expect(markup).toContain('golden-publication');
    expect(markup).toContain('Decisión esperada');
    expect(markup).toContain('Dirección de Recursos Humanos · Contratos');
    expect(markup).toContain('Dependencia solicitante del servicio');
    expect(markup).toContain('Artículo 126');
    expect(markup).toContain('Ley de Transparencia y Acceso a la Información Pública para el Estado de Guanajuato');
    expect(markup).not.toContain('Artículo 131');
  });

  it('identifies the omitted custodian through the evaluator finding after submission', () => {
    const review = createReview(true);
    const markup = renderToStaticMarkup(createElement(ResultReview, { review }));

    expect(review.evaluation.globalScore).toBeLessThan(100);
    expect(markup).toContain('Resultado formativo');
    expect(markup).toContain('Turnado');
    expect(markup).toContain('Decisión esperada');
    expect(markup).toContain('Dependencia solicitante del servicio');
  });
});
