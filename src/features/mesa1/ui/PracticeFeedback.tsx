import type { Mesa1DecisionEvaluation } from '../foundationAdapter';
import '../styles/mesa1.css';

export interface PracticeFeedbackProps {
  readonly result: Mesa1DecisionEvaluation;
  readonly seed: number;
  readonly onRevise: () => void;
  readonly onRetryEquivalent: (seed: number) => void;
}

export function PracticeFeedback({ result, seed, onRevise, onRetryEquivalent }: PracticeFeedbackProps): React.JSX.Element {
  const competencies = [...new Set(result.findings.flatMap(({ affectedCompetencies }) => affectedCompetencies))];
  return (
    <section className="mesa1-task" aria-label="Retroalimentación de Práctica">
      <header className="mesa1-task__header">
        <div><p className="mesa1-task__eyebrow">Práctica · retroalimentación formativa</p><h1>Revisa tu actuación</h1></div>
        <strong className="mesa1-result__score">{result.ruleEvaluations.length > 0 ? `${result.score.globalScore}/100` : 'Sin calificación'}</strong>
      </header>
      <section className="mesa1-task__case">
        <h2>Áreas para reforzar</h2>
        {result.ruleEvaluations.length === 0 ? <p>Este caso no tiene reglas Mesa 1 verificadas; no se emite una calificación automatizada.</p> : result.findings.length === 0 ? <p>No se detectaron brechas en las reglas evaluadas en este caso.</p> : (
          <ul>{result.findings.map((finding) => (
            <li key={`${finding.decisionId}:${finding.ruleId}`}>
              {finding.severity} · regla {finding.ruleId} · competencias {finding.affectedCompetencies.join(', ') || 'sin asignación'}
            </li>
          ))}</ul>
        )}
        {competencies.length > 0 && <p>Competencias observadas: {competencies.join(', ')}</p>}
        {result.trace.flatMap((trace) => trace.criteria.map((criterion) => (
          <article className="mesa1-task__document" key={`${trace.ruleId}:${criterion.criterionId}`}>
            <h3>{criterion.title}</h3><p>{criterion.historicalBasis}</p>
          </article>
        )))}
        {result.trace.flatMap((trace) => trace.references.map((reference) => (
          <p key={`${trace.ruleId}:${reference.referenceId}`}>Fuente de apoyo: {reference.source.title} · {reference.locator}</p>
        )))}
      </section>
      <div className="mesa1-task__actions">
        <button type="button" onClick={onRevise}>Revisar decisión</button>
        <button type="button" onClick={() => onRetryEquivalent(seed + 1)}>Intentar otro caso de práctica</button>
      </div>
    </section>
  );
}
