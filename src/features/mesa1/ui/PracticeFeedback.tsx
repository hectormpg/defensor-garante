import type { Mesa1DecisionEvaluation } from '../foundationAdapter';
import '../styles/mesa1.css';

export interface PracticeFeedbackProps {
  readonly result: Mesa1DecisionEvaluation;
  readonly seed: number;
  readonly completedStages?: number;
  readonly decisionCount?: number;
  readonly appearance?: 'DESK';
  readonly onRevise: () => void;
  readonly onReviewWalkthrough?: () => void;
  readonly onRetryEquivalent: (seed: number) => void;
}

export function PracticeFeedback({ result, seed, completedStages = 0, decisionCount = 0, appearance, onRevise, onReviewWalkthrough, onRetryEquivalent }: PracticeFeedbackProps): React.JSX.Element {
  const competencies = [...new Set(result.findings.flatMap(({ affectedCompetencies }) => affectedCompetencies))];
  const hasApplicableRules = result.ruleEvaluations.some(({ applicable }) => applicable);
  return (
    <section className="mesa1-task" aria-label={hasApplicableRules ? 'Retroalimentación de Práctica' : 'Registro de Práctica'}>
      <header className="mesa1-task__header">
        <div><p className="mesa1-task__eyebrow">{hasApplicableRules ? 'Práctica · orientación formativa' : 'Práctica · registro de decisiones'}</p><h1>{hasApplicableRules ? 'Revisa tu actuación' : 'Decisión registrada'}</h1></div>
        <strong className="mesa1-result__score">{hasApplicableRules ? `${result.score.globalScore}/100` : 'Sin calificación'}</strong>
      </header>
      {completedStages === 4 && <section className="mesa1-task__case" aria-label="Práctica completada">
        <h2>Práctica completada</h2>
        <p>{completedStages} etapas realizadas · {decisionCount} decisiones registradas.</p>
        <p>Completar el flujo no implica validación jurídica de tus decisiones.</p>
      </section>}
      <section className="mesa1-task__case">
        <h2>{hasApplicableRules ? 'Orientación de reglas verificadas' : 'Registro de práctica'}</h2>
        <p>La orientación disponible se limita a las reglas Mesa 1 verificadas para este caso y no constituye validación jurídica general.</p>
        {!hasApplicableRules ? <p>Este caso no tiene reglas Mesa 1 verificadas aplicables; solo se confirma el registro de las decisiones.</p> : result.findings.length === 0 ? <p>No se detectaron brechas en las reglas evaluadas en este caso.</p> : (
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
        {completedStages === 4
          ? <button type="button" className={appearance === 'DESK' ? 'desk-button' : undefined} onClick={onReviewWalkthrough ?? onRevise}>Revisar recorrido</button>
          : <button type="button" className={appearance === 'DESK' ? 'desk-button' : undefined} onClick={onRevise}>Revisar decisión</button>}
        <button type="button" className={appearance === 'DESK' ? 'desk-button' : undefined} onClick={() => onRetryEquivalent(seed + 1)}>{completedStages === 4 ? 'Iniciar otra práctica' : 'Intentar otro caso de práctica'}</button>
      </div>
    </section>
  );
}
