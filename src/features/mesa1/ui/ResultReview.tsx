import type { AccreditationDecision } from '../domain/accreditation';
import type { Mesa1DecisionEvaluation } from '../foundationAdapter';
import '../styles/mesa1.css';

export interface ResultReviewProps {
  readonly submitted: boolean;
  readonly result: Mesa1DecisionEvaluation | null;
  readonly accreditation: AccreditationDecision | null;
}

export function ResultReview({ submitted, result, accreditation }: ResultReviewProps): React.JSX.Element {
  if (!submitted || result === null || accreditation === null) {
    return (
      <section className="mesa1-task" aria-label="Revisión de evaluación">
        <h1>Resultado de Evaluación</h1>
        <p>La revisión y la retroalimentación estarán disponibles después de enviar la evaluación.</p>
      </section>
    );
  }

  return (
    <section className="mesa1-task" aria-label="Resultado de evaluación de solo lectura">
      <header className="mesa1-task__header">
        <div><p className="mesa1-task__eyebrow">Evaluación enviada</p><h1>Revisión del desempeño</h1></div>
        <strong className="mesa1-result__score">{result.score.globalScore}/100</strong>
      </header>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-accreditation">
        <h2 id="mesa1-result-accreditation">Acreditación</h2>
        <p>{accreditation.accredited ? 'Nivel acreditado' : 'Nivel no acreditado'} · mínimo global {accreditation.globalMinimum}/100</p>
        {accreditation.failedCompetencyIds.length > 0 && <p>Competencias críticas por reforzar: {accreditation.failedCompetencyIds.join(', ')}</p>}
        {accreditation.blockingRuleIds.length > 0 && <p>Errores críticos bloqueantes: {accreditation.blockingRuleIds.join(', ')}</p>}
      </section>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-competencies">
        <h2 id="mesa1-result-competencies">Perfil de competencias</h2>
        <ul>{result.score.competencyProfile.filter(({ score }) => score !== null).map(({ competencyId, score }) => (
          <li key={competencyId}>{competencyId}: {score}/100</li>
        ))}</ul>
      </section>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-findings">
        <h2 id="mesa1-result-findings">Hallazgos</h2>
        {result.findings.length === 0 ? <p>No se registraron hallazgos evaluables en este caso.</p> : (
          <ul>{result.findings.map((finding) => (
            <li key={`${finding.decisionId}:${finding.ruleId}`}>
              Regla {finding.ruleId} · severidad {finding.severity} · competencias {finding.affectedCompetencies.join(', ') || 'sin asignación'}
            </li>
          ))}</ul>
        )}
      </section>
      <section className="mesa1-task__case" aria-labelledby="mesa1-result-basis">
        <h2 id="mesa1-result-basis">Fundamento y fuentes de apoyo</h2>
        {result.trace.flatMap((trace) => trace.references.map((reference) => (
          <article className="mesa1-task__document" key={`${trace.ruleId}:${reference.referenceId}`}>
            <h3>{reference.source.title}</h3>
            <p>{reference.proposition}</p>
            <small>{reference.source.jurisdiction} · {reference.locator} · {reference.source.officialLocator}</small>
          </article>
        )))}
        {result.trace.flatMap((trace) => trace.criteria.map((criterion) => (
          <p key={`${trace.ruleId}:${criterion.criterionId}`}>Criterio: {criterion.title} · {criterion.historicalBasis}</p>
        )))}
      </section>
    </section>
  );
}
