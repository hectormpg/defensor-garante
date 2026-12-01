import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import type { Mesa1Mode } from '../foundationAdapter';
import type { Mesa1EvaluationReview } from '../application/goldenEvaluationResult';
import './diegeticMissionOverlay.css';

export interface DiegeticMissionOverlayProps {
  readonly selectedMode: Mesa1Mode | null;
  readonly onSelectMode: (mode: Mesa1Mode) => void;
  readonly evaluationCases: readonly Mesa1CaseVariant[];
  readonly selectedEvaluationCase: string | null;
  readonly onSelectEvaluationCase: (variantId: string) => void;
  readonly activeEvaluationTitle: string | null;
  readonly restoreFailed: boolean;
  readonly finalizedReview: Mesa1EvaluationReview | null;
  readonly attemptStoreAvailable: boolean;
  readonly status: string;
  readonly onClearInvalidRestore: () => void;
  readonly onOpenFinalizedReview: () => void;
  readonly onResumeEvaluation: () => void;
  readonly onStartGuidedReception: () => void;
  readonly onStartEvidenceWorkbench: () => void;
  readonly onStartNominaCase: () => void;
  readonly onStartFreePractice: () => void;
  readonly onStartEvaluation: () => void;
}

function getEvaluationPurposeCopy(purpose: Mesa1CaseVariant['purpose']): string {
  if (purpose === 'INTRODUCTORY') return 'Caso introductorio · Conoce la dinámica de Mesa 1 y el flujo de evaluación.';
  if (purpose === 'FOUNDATIONAL') return 'Caso fundacional · Aplica criterios profesionales para interpretar, turnar, valorar una búsqueda y decidir la salida.';
  if (purpose === 'TRIPLEX') return 'Caso integral · Integra evidencia distribuida y decide si la búsqueda puede cerrarse o requiere recuperación.';
  return 'Expediente de evaluación en cuatro etapas procedimentales.';
}

export function DiegeticMissionOverlay({
  selectedMode,
  onSelectMode,
  evaluationCases,
  selectedEvaluationCase,
  onSelectEvaluationCase,
  activeEvaluationTitle,
  restoreFailed,
  finalizedReview,
  attemptStoreAvailable,
  status,
  onClearInvalidRestore,
  onOpenFinalizedReview,
  onResumeEvaluation,
  onStartGuidedReception,
  onStartEvidenceWorkbench,
  onStartNominaCase,
  onStartFreePractice,
  onStartEvaluation,
}: DiegeticMissionOverlayProps): React.JSX.Element {
  const hasActiveEvaluation = Boolean(activeEvaluationTitle);

  return (
    <div className="dg-mission-overlay" role="dialog" aria-modal="true" aria-labelledby="dg-mission-title" data-testid="diegetic-mission-overlay">
      <div className="dg-mission-folder">
        <div className="dg-mission-folder__tab-row">
          <span className="dg-mission-folder__tab">CARPETA DE MISIONES · MESA 1</span>
          <span className="dg-mission-folder__seal" aria-hidden="true">DG</span>
        </div>

        <header className="dg-mission-folder__head">
          <div>
            <p className="dg-mission-folder__eyebrow">Mesa 1 · Oficina virtual</p>
            <h1 id="dg-mission-title">Unidad de Transparencia</h1>
            <p className="dg-mission-folder__subtitle">Elige una modalidad y abre un expediente sobre el escritorio.</p>
          </div>

          {!hasActiveEvaluation && !restoreFailed && (
            <div className="dg-mode-switch" role="group" aria-label="Seleccionar modo">
              <button
                type="button"
                className={`dg-mode-switch__option${selectedMode === 'PRACTICE' ? ' is-selected' : ''}`}
                aria-pressed={selectedMode === 'PRACTICE'}
                onClick={() => onSelectMode('PRACTICE')}
              >
                Práctica
              </button>
              <button
                type="button"
                className={`dg-mode-switch__option${selectedMode === 'EVALUATION' ? ' is-selected' : ''}`}
                aria-pressed={selectedMode === 'EVALUATION'}
                onClick={() => onSelectMode('EVALUATION')}
              >
                Evaluación
              </button>
            </div>
          )}
        </header>

        <div className="dg-mission-folder__alerts">
          {restoreFailed && (
            <section className="dg-mission-banner dg-mission-banner--alert" role="alert">
              <div>
                <strong>No se pudo restaurar el expediente previo</strong>
                <p>El guardado local no está disponible. Puedes iniciar una misión limpia desde aquí.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--quiet" onClick={onClearInvalidRestore}>
                Volver al inicio seguro
              </button>
            </section>
          )}

          {hasActiveEvaluation && (
            <section className="dg-mission-banner dg-mission-banner--resume">
              <div>
                <span className="dg-mission-banner__label">Evaluación en curso</span>
                <strong>{activeEvaluationTitle}</strong>
                <p>Tu progreso está guardado y las actuaciones registradas permanecen bloqueadas.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--primary" onClick={onResumeEvaluation}>
                Continuar evaluación <span aria-hidden="true">→</span>
              </button>
            </section>
          )}

          {finalizedReview && !hasActiveEvaluation && (
            <section className="dg-mission-banner" aria-label="Evaluación finalizada disponible">
              <div>
                <span className="dg-mission-banner__label">Resultado guardado</span>
                <strong>Evaluación finalizada</strong>
                <p>El expediente está cerrado y puede consultarse en modo de revisión.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--primary" onClick={onOpenFinalizedReview}>
                Revisar resultado
              </button>
            </section>
          )}
        </div>

        {!hasActiveEvaluation && selectedMode === 'PRACTICE' && (
          <div className="dg-mission-grid" aria-label="Misiones de práctica">
            <article className="dg-mission-card dg-mission-card--featured" aria-label="Primera misión">
              <div className="dg-mission-card__body">
                <span className="dg-mission-card__tag">Misión 1 · Primer ingreso</span>
                <h2>Solicitud sobre remuneraciones institucionales</h2>
                <p>Abre la bandeja de entrada, revisa el escrito y prepara tu primera actuación paso a paso.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--primary" onClick={onStartGuidedReception}>
                Comenzar misión 1 <span aria-hidden="true">→</span>
              </button>
            </article>

            <article className="dg-mission-card" aria-label="Expediente de nómina">
              <div className="dg-mission-card__body">
                <span className="dg-mission-card__tag">Misión 2 · Trámite completo</span>
                <h2>Concentrado de remuneraciones y búsqueda en áreas</h2>
                <p>Recorre Recepción, Turnado y el contraste de constancias dentro del expediente.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--primary" onClick={onStartNominaCase}>
                Abrir expediente de nómina <span aria-hidden="true">→</span>
              </button>
            </article>

            <article className="dg-mission-card" aria-label="Mesa de evidencia documental">
              <div className="dg-mission-card__body">
                <span className="dg-mission-card__tag">Taller guiado · Evidencia</span>
                <h2>Lectura con extracción documental</h2>
                <p>Practica la identificación de hechos en el documento con apoyo paso a paso.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--quiet" onClick={onStartEvidenceWorkbench}>
                Abrir taller documental <span aria-hidden="true">→</span>
              </button>
            </article>

            <article className="dg-mission-card" aria-label="Práctica libre">
              <div className="dg-mission-card__body">
                <span className="dg-mission-card__tag">Práctica libre · Banco de casos</span>
                <h2>Explora casos del banco</h2>
                <p>Resuelve un expediente completo con pistas disponibles y retroalimentación inmediata.</p>
              </div>
              <button type="button" className="mesa1-button mesa1-button--quiet" onClick={onStartFreePractice}>
                Iniciar Práctica <span aria-hidden="true">→</span>
              </button>
            </article>
          </div>
        )}

        {!hasActiveEvaluation && selectedMode === 'EVALUATION' && (
          <section className="dg-eval-panel" aria-label="Evaluaciones disponibles">
            <div className="dg-eval-panel__head">
              <div>
                <span className="dg-mission-card__tag">Evaluación formal</span>
                <h2>Selecciona un expediente</h2>
              </div>
              <p>Cada actuación queda bloqueada al confirmarse; al finalizar obtendrás tu evaluación por competencias.</p>
            </div>

            {evaluationCases.length === 0 ? (
              <p className="dg-eval-panel__empty">No hay evaluaciones disponibles en este momento.</p>
            ) : (
              <div className="dg-eval-cards">
                {evaluationCases.map((candidate) => {
                  const selected = selectedEvaluationCase === candidate.variantId;
                  return (
                    <button
                      key={candidate.variantId}
                      type="button"
                      className={`dg-eval-card${selected ? ' is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => onSelectEvaluationCase(candidate.variantId)}
                    >
                      <strong>{candidate.caseDefinition.title}</strong>
                      <span>{getEvaluationPurposeCopy(candidate.purpose)}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="dg-eval-panel__actions">
              <button
                type="button"
                className="mesa1-button mesa1-button--primary dg-eval-start"
                disabled={!selectedEvaluationCase || !attemptStoreAvailable || hasActiveEvaluation}
                onClick={onStartEvaluation}
              >
                Iniciar evaluación <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>
        )}

        <footer className="dg-mission-folder__footer">
          <details className="dg-mission-info">
            <summary>
              <span className="dg-mission-info__badge" aria-hidden="true">ⓘ</span>
              <span>Notas de la simulación</span>
            </summary>
            <p>Los casos emplean información ficticia con fines formativos. En Práctica el progreso no se conserva si recargas la página; en Evaluación se guarda localmente y cada actuación confirmada es irreversible.</p>
          </details>
          {status && <p className="dg-mission-status" role="status">{status}</p>}
        </footer>
      </div>
    </div>
  );
}
