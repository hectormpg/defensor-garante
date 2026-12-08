import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createMesa1Decision } from '../foundationAdapter';
import type { DecisionValue } from '../../../domain/decisions';
import { createGoldenEvaluationAttempt } from '../application/goldenEvaluation';
import { createMesa1EvaluationAttempt } from '../application/goldenEvaluation';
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

function createFoundationalReview(searchWrong: boolean, responseWrong: boolean) {
  const { attempt, controller } = createMesa1EvaluationAttempt('BECA_APOYO_FOUNDATIONAL_V1', 381, '2026-10-30T12:00:00.000Z');
  const variant = attempt.roster[0]!;
  const expected = variant.expectedDecisions!;
  const submissions = [
    ['mesa1-request-triage', 'CLASSIFICATION', { requestedInformationIds: expected.requestedInformationIds, clarificationAssessment: expected.clarification, clarificationNeeded: false, competence: expected.competence, alreadyPublic: expected.publication }],
    ['mesa1-area-routing', 'ROUTING', { selectedAreaIds: expected.routing }],
    ['mesa1-search-assessment', 'CLASSIFICATION', searchWrong ? { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' } : { assessment: expected.search, searchGapIds: expected.searchGaps, requestedAction: expected.searchAction }],
    ['mesa1-response-outcome', 'RESOLUTION', { outcome: responseWrong ? 'CONTINUE_TO_MESA2' : expected.response, targetLevel: responseWrong ? 'MESA2' : 'MESA1' }],
  ] as const;
  submissions.forEach(([decisionPointId, decisionType, selectedValue], index) => {
    const timestamp = new Date(Date.parse('2026-10-30T12:01:00.000Z') + index * 60_000).toISOString();
    controller.submitDecision(createMesa1Decision({ decisionId: `foundational-review-${index}`, caseId: variant.caseDefinition.caseId, decisionPointId, decisionType, selectedValue: selectedValue as DecisionValue, timestamp, submissionState: 'ACTIVE' }), timestamp);
  });
  return finalizeMesa1Evaluation(controller, '2026-10-30T13:00:00.000Z');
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
    expect(markup).toContain('SELLO INSTITUCIONAL · DICTAMEN DE EVALUACIÓN');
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
    expect(markup).toContain('Qué se resolvió correctamente');
    expect(markup).toContain('Error profesional principal');
    expect(markup).toContain('Qué aspecto conviene reforzar');
    expect(markup).toContain('<summary>Detalle de decisiones, fundamentos y auditoría</summary>');
    expect(markup.indexOf('Qué se resolvió correctamente')).toBeLessThan(markup.indexOf('Detalle de decisiones, fundamentos y auditoría'));
    expect(markup).toContain('C1 — Comprensión de la solicitud');
    expect(markup).not.toMatch(/Decisión alineada[^<]*severidad/);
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

  it('explains a propagated Response error as the consequence of the Search gap', () => {
    const review = createFoundationalReview(true, true);
    const markup = renderToStaticMarkup(createElement(ResultReview, { review }));

    expect(review.evaluation.causalResolutions).toHaveLength(1);
    expect(markup.indexOf('Error profesional principal')).toBeLessThan(markup.indexOf('Detalle de decisiones, fundamentos y auditoría'));
    expect(markup).toContain('Tu decisión final deriva de haber considerado suficiente una búsqueda que aún presentaba una brecha material.');
    expect(markup).toContain('Error principal');
    expect(markup).toContain('Consecuencia relacionada');
    expect(markup).toContain('C3 — Búsqueda y exhaustividad');
    expect(markup.match(/Área por reforzar/g) ?? []).toHaveLength(0);
    expect(markup).toContain('Este resultado refleja únicamente este caso y no acredita por sí solo el dominio integral del programa.');
  });

  it('recognizes a correct Response recovery after an incorrect Search assessment', () => {
    const review = createFoundationalReview(true, false);
    const markup = renderToStaticMarkup(createElement(ResultReview, { review }));
    const responseStart = markup.indexOf('<h3>Salida</h3>');
    const responseFeedback = markup.slice(responseStart);

    expect(review.evaluation.causalResolutions).toEqual([]);
    expect(responseFeedback).toContain('Decisión alineada');
    expect(responseFeedback).not.toContain('Consecuencia relacionada');
    expect(markup).toContain('Este resultado refleja únicamente este caso y no acredita por sí solo el dominio integral del programa.');
  });
});
