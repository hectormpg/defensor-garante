import type { ReactNode } from 'react';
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
  readonly statusBanner?: ReactNode;
  readonly footerActions?: ReactNode;
}

const STAGE_BADGES = [
  { num: '01', name: 'Recepción' },
  { num: '02', name: 'Turnado' },
  { num: '03', name: 'Búsqueda' },
  { num: '04', name: 'Salida' },
] as const;

export function PracticeFeedback({ result, seed, completedStages = 0, decisionCount = 0, appearance, onRevise, onReviewWalkthrough, onRetryEquivalent, statusBanner, footerActions }: PracticeFeedbackProps): React.JSX.Element {
  const competencies = [...new Set(result.findings.flatMap(({ affectedCompetencies }) => affectedCompetencies))];
  const hasApplicableRules = result.ruleEvaluations.some(({ applicable }) => applicable);
  const secondaryClass = appearance === 'DESK' ? 'desk-button desk-button--quiet' : 'mesa1-button mesa1-button--quiet';
  const primaryClass = appearance === 'DESK' ? 'desk-button desk-button--gold' : 'mesa1-button mesa1-button--primary';
  const isProcedureComplete = completedStages === 4;
  return (
    <section
      className={'mesa1-task mesa1-feedback-card' + (isProcedureComplete ? ' is-procedure-complete' : '')}
      aria-label={hasApplicableRules ? 'Retroalimentación de Práctica' : 'Registro de Práctica'}
    >
      <header className="mesa1-task__header mesa1-feedback-card__seal-head">
        <div className="mesa1-feedback-card__seal-title">
          <span className="mesa1-feedback-card__medal" aria-hidden="true">✓</span>
          <div>
            <p className="mesa1-feedback-card__seal-tag">
              {isProcedureComplete
                ? 'EXPEDIENTE COMPLETO SELLADO · MESA 1'
                : `EXPEDIENTE SELLADO Y REGISTRADO · ${hasApplicableRules ? 'PRÁCTICA CON ORIENTACIÓN' : 'PRÁCTICA'}`}
            </p>
            <h1>
              {isProcedureComplete
                ? '¡Procedimiento completado!'
                : hasApplicableRules
                  ? 'Revisa tu actuación'
                  : 'Decisión registrada'}
            </h1>
            <p className="mesa1-feedback-card__subtitle">
              {isProcedureComplete
                ? 'Has concluido las cuatro etapas de la Mesa 1 en la Unidad de Transparencia de la Universidad de Guanajuato.'
                : 'Constancia formativa asentada en el expediente de práctica.'}
            </p>
          </div>
        </div>
        <strong className="mesa1-result__score">{hasApplicableRules ? `${result.score.globalScore}/100` : 'Sin calificación'}</strong>
      </header>
      <div className="mesa1-feedback-card__body">
        {statusBanner}
        {completedStages === 4 && (
          <section className="mesa1-task__case mesa1-feedback-stages" aria-label="Práctica completada">
            <div className="mesa1-feedback-stages__head">
              <h2>Práctica completada</h2>
              <span>{completedStages} etapas realizadas · {decisionCount} decisiones registradas.</span>
            </div>
            <ol className="mesa1-feedback-stages__grid" aria-label="Etapas selladas del expediente">
              {STAGE_BADGES.map((stage) => (
                <li key={stage.num} className="mesa1-feedback-stages__item">
                  <span className="mesa1-feedback-stages__num">{stage.num}</span>
                  <strong>{stage.name}</strong>
                  <span className="mesa1-feedback-stages__seal">Sellado ✓</span>
                </li>
              ))}
            </ol>
            <p className="mesa1-feedback-stages__disclaimer">Completar el flujo no implica validación jurídica de tus decisiones.</p>
          </section>
        )}
        <section className="mesa1-task__case mesa1-feedback-summary">
          <h2>{hasApplicableRules ? 'Orientación de reglas verificadas' : 'Actuación asentada en el expediente'}</h2>
          {!hasApplicableRules ? (
            <p>Tu actuación quedó registrada correctamente en el expediente de práctica para tu consulta y seguimiento.</p>
          ) : (
            <>
              <p>La orientación formativa resume los criterios observados en tus decisiones y no sustituye una determinación jurídica formal.</p>
              {result.findings.length === 0 ? <p>No se detectaron brechas en las reglas evaluadas en este caso.</p> : (
                <ul>{result.findings.map((finding) => (
                  <li key={`${finding.decisionId}:${finding.ruleId}`}>
                    {finding.severity} · regla {finding.ruleId} · competencias {finding.affectedCompetencies.join(', ') || 'sin asignación'}
                  </li>
                ))}</ul>
              )}
            </>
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
        <div className="mesa1-task__actions mesa1-feedback-actions">
          <div className="mesa1-feedback-actions__left">
            {completedStages === 4
              ? <button type="button" className={secondaryClass} onClick={onReviewWalkthrough ?? onRevise}>Revisar recorrido</button>
              : <button type="button" className={secondaryClass} onClick={onRevise}>Revisar decisión</button>}
            <button type="button" className={primaryClass} onClick={() => onRetryEquivalent(seed + 1)}>{completedStages === 4 ? 'Iniciar otra práctica' : 'Intentar otro caso de práctica'}</button>
          </div>
          {footerActions && <div className="mesa1-feedback-actions__right">{footerActions}</div>}
        </div>
      </div>
    </section>
  );
}
