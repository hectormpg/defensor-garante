import type { DecisionValue } from '../../../domain/decisions';
import type { Mesa1EvaluationReview } from '../application/goldenEvaluationResult';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import '../styles/mesa1.css';

export interface ResultReviewProps {
  readonly review: Mesa1EvaluationReview | null;
  readonly onReviewStage?: (pointId: 'INBOX' | 'AREA_DIRECTORY' | 'ARCHIVE' | 'OUTPUT') => void;
}

const STAGES = Object.freeze([
  { decisionPointId: 'mesa1-request-triage', pointId: 'INBOX', label: 'Recepción' },
  { decisionPointId: 'mesa1-area-routing', pointId: 'AREA_DIRECTORY', label: 'Turnado' },
  { decisionPointId: 'mesa1-search-assessment', pointId: 'ARCHIVE', label: 'Búsqueda' },
  { decisionPointId: 'mesa1-response-outcome', pointId: 'OUTPUT', label: 'Salida' },
] as const);

function optionLabel(variant: Mesa1CaseVariant, group: keyof Mesa1CaseVariant['options'], id: unknown): string {
  const options = variant.options[group] as readonly { readonly id: string; readonly label: string }[];
  return options.find((option) => option.id === id)?.label ?? String(id);
}

function labelsForValue(variant: Mesa1CaseVariant, decisionPointId: string, selectedValue: DecisionValue): readonly string[] {
  if (typeof selectedValue !== 'object' || selectedValue === null || Array.isArray(selectedValue)) return [String(selectedValue)];
  const values = selectedValue as Readonly<Record<string, DecisionValue>>;
  if (decisionPointId === 'mesa1-request-triage') {
    return [
      ...((Array.isArray(values.requestedInformationIds) ? values.requestedInformationIds : []).map((id) =>
        variant.requestedInformationOptions.find((option) => option.id === id)?.label ?? String(id))),
      ...(typeof values.clarificationAssessment === 'string' ? [`Aclaración: ${optionLabel(variant, 'clarification', values.clarificationAssessment)}`] : []),
      ...(typeof values.competence === 'string' ? [`Competencia: ${optionLabel(variant, 'competence', values.competence)}`] : []),
      ...(typeof values.alreadyPublic === 'string' ? [`Publicación: ${optionLabel(variant, 'publication', values.alreadyPublic)}`] : []),
    ];
  }
  if (decisionPointId === 'mesa1-area-routing') {
    return (Array.isArray(values.selectedAreaIds) ? values.selectedAreaIds : []).map((id) => optionLabel(variant, 'areas', id));
  }
  if (decisionPointId === 'mesa1-search-assessment') {
    return [
      ...(typeof values.assessment === 'string' ? [optionLabel(variant, 'searchAssessments', values.assessment)] : []),
      ...((Array.isArray(values.searchGapIds) ? values.searchGapIds : []).map((id) => optionLabel(variant, 'searchGaps', id))),
      ...(typeof values.requestedAction === 'string' && values.requestedAction ? [optionLabel(variant, 'searchActions', values.requestedAction)] : []),
    ];
  }
  if (decisionPointId === 'mesa1-search-recovery') {
    return [optionLabel(variant, 'searchRecoveryActions', values.actionId)];
  }
  if (typeof values.outcome === 'string') return [optionLabel(variant, 'responseOutcomes', values.outcome)];
  return Object.entries(values).filter(([key]) => key !== 'requestSummary').map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
}

function expectedLabels(variant: Mesa1CaseVariant, decisionPointId: string, expectedOutcome: unknown): readonly string[] {
  if (typeof expectedOutcome !== 'object' || expectedOutcome === null || Array.isArray(expectedOutcome)) return [];
  return labelsForValue(variant, decisionPointId, expectedOutcome as DecisionValue);
}

function resultPurposeSummary(variant: Mesa1CaseVariant, accreditation: Mesa1EvaluationReview['accreditation']): React.JSX.Element {
  if (variant.purpose === 'INTRODUCTORY') {
    return <div><h2 id="mesa1-result-accreditation">Resultado formativo</h2><p>Este caso ayuda a conocer la dinámica de Mesa 1 y no acredita competencia profesional.</p></div>;
  }
  if (variant.purpose === 'FOUNDATIONAL') {
    return <div><h2 id="mesa1-result-accreditation">Resultado del caso</h2><p>{accreditation.accredited ? 'Umbral de este caso alcanzado' : 'Umbral de este caso no alcanzado'} · mínimo global {accreditation.globalMinimum}/100</p><p>Este resultado refleja únicamente este caso y no acredita por sí solo el dominio integral del programa.</p>{accreditation.failedCompetencyIds.length > 0 && <p>Competencias por reforzar: {accreditation.failedCompetencyIds.join(', ')}</p>}{accreditation.blockingRuleIds.length > 0 && <p>Errores críticos bloqueantes: {accreditation.blockingRuleIds.join(', ')}</p>}</div>;
  }
  return <div><h2 id="mesa1-result-accreditation">Acreditación</h2><p>{accreditation.accredited ? 'Nivel acreditado' : 'Nivel no acreditado'} · mínimo global {accreditation.globalMinimum}/100</p>{accreditation.failedCompetencyIds.length > 0 && <p>Competencias por reforzar: {accreditation.failedCompetencyIds.join(', ')}</p>}{accreditation.blockingRuleIds.length > 0 && <p>Errores críticos bloqueantes: {accreditation.blockingRuleIds.join(', ')}</p>}</div>;
}

export function ResultReview({ review, onReviewStage }: ResultReviewProps): React.JSX.Element {
  if (review === null) {
    return (
      <section className="mesa1-task" aria-label="Revisión de evaluación">
        <h1>Resultado de Evaluación</h1>
        <p>La retroalimentación estará disponible después de finalizar la evaluación.</p>
      </section>
    );
  }

  const variant = review.controller.getSnapshot().attempt.roster[0];
  const caseContext = variant.caseDefinition.documents.find((document) => document.documentId.endsWith('-document'));
  const orderedDecisions = STAGES.flatMap((stage) => {
    const decision = review.record.decisions.find((item) => item.decisionPointId === stage.decisionPointId);
    if (!decision) return [];
    const relatedDecisions = stage.pointId === 'ARCHIVE'
      ? review.record.decisions.filter((item) => item.decisionPointId === 'mesa1-search-recovery')
      : [];
    return [{ stage, decisions: [decision, ...relatedDecisions] }];
  });
  const resultSummary = resultPurposeSummary(variant, review.accreditation);

  return (
    <section className="mesa1-task" aria-label="Resultado de evaluación de solo lectura">
      <header className="mesa1-task__header">
        <div><p className="mesa1-task__eyebrow">Evaluación finalizada</p><h1>Resultado</h1></div>
        <strong className="mesa1-result__score">{review.evaluation.globalScore}/100</strong>
      </header>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-accreditation">
        {resultSummary}
        <p>Intento {review.record.session.sessionId} · semilla {review.record.snapshot.seed} · {review.record.submittedAt}</p>
      </section>
      {caseContext && <section className="mesa1-task__case" aria-labelledby="mesa1-result-context"><h2 id="mesa1-result-context">Hechos del expediente</h2><p>{caseContext.content}</p></section>}
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-decisions">
        <h2 id="mesa1-result-decisions">Decisiones y retroalimentación</h2>
        {orderedDecisions.map(({ stage, decisions }) => (
          <article className="mesa1-task__document" key={stage.pointId}>
            <h3>{stage.label}</h3>
            {decisions.map((decision) => {
              const isRecovery = decision.decisionPointId === 'mesa1-search-recovery';
              const ruleEvaluations = review.evaluation.ruleEvaluations.filter(({ trace }) => trace.decisionId === decision.decisionId);
              const applicable = ruleEvaluations.filter(({ applicable }) => applicable);
              const primaryResolution = review.evaluation.causalResolutions?.find(({ primaryDecisionId }) => primaryDecisionId === decision.decisionId);
              const propagatedResolution = review.evaluation.causalResolutions?.find(({ propagatedDecisionId }) => propagatedDecisionId === decision.decisionId);
              const traceByRule = new Map(review.evaluation.trace.filter(({ decisionId }) => decisionId === decision.decisionId).map((trace) => [trace.ruleId, trace]));
              return (
                <section className="mesa1-task__case" key={decision.decisionId}>
                  {isRecovery && <h4>Recuperación de búsqueda</h4>}
                  <p><strong>Tu decisión:</strong></p>
                  <ul>{labelsForValue(variant, decision.decisionPointId, decision.selectedValue).map((label) => <li key={label}>{label}</li>)}</ul>
                  {applicable.map((evaluation) => {
                    const trace = traceByRule.get(evaluation.trace.ruleId);
                    const references = trace?.references ?? [];
                    const expected = expectedLabels(variant, decision.decisionPointId, evaluation.expectedOutcome);
                    return (
                      <section className="mesa1-task__case" key={`${decision.decisionId}:${evaluation.trace.ruleId}`}>
                        <p><strong>Regla:</strong> {evaluation.trace.ruleId}</p>
                        <p><strong>{propagatedResolution ? 'Consecuencia relacionada' : primaryResolution && evaluation.outcome !== 'CORRECT' ? 'Error principal' : evaluation.outcome === 'CORRECT' ? 'Decisión alineada' : 'Área por reforzar'}</strong> · severidad {evaluation.severity ?? 'sin severidad'}</p>
                        {evaluation.feedback && <p>{evaluation.feedback}</p>}
                        {propagatedResolution && <p>Tu decisión final deriva de haber considerado suficiente una búsqueda que aún presentaba una brecha material.</p>}
                        {expected.length > 0 && <><p><strong>Decisión esperada:</strong></p><ul>{expected.map((label) => <li key={label}>{label}</li>)}</ul></>}
                        {evaluation.affectedCompetencies.length > 0 && <p>Competencias: {evaluation.affectedCompetencies.join(', ')}</p>}
                        {references.map((reference) => (
                          <p key={`${reference.referenceId}:${reference.locator}`}>
                            <strong>Fundamento:</strong> {reference.locator} · {reference.proposition}. {reference.source.title} ({reference.source.jurisdiction}). <a href={reference.source.officialLocator} target="_blank" rel="noreferrer">Fuente oficial</a>
                          </p>
                        ))}
                      </section>
                    );
                  })}
                </section>
              );
            })}
            {onReviewStage && <button type="button" className="mesa1-button mesa1-button--quiet" onClick={() => onReviewStage(stage.pointId)}>Revisar {stage.label.toLowerCase()}</button>}
          </article>
        ))}
      </section>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-competencies">
        <h2 id="mesa1-result-competencies">Perfil de competencias</h2>
        <ul>{review.evaluation.competencyProfile.filter(({ score }) => score !== null).map(({ competencyId, score }) => <li key={competencyId}>{competencyId}: {score}/100</li>)}</ul>
      </section>
      <p className="mesa1-task__note">El intento quedó bloqueado y esta revisión no permite cambiar decisiones.</p>
    </section>
  );
}
