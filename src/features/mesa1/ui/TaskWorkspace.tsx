import { Children, useState, type ReactNode } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import '../styles/mesa1.css';
import { GoldenReceptionDesk, type ReceptionDecisionSummaryItem } from './GoldenReceptionDesk';

const WORKFLOW_STAGE_BY_POINT: Partial<Record<InteractionPointId, string>> = Object.freeze({
  INBOX: 'Recepción',
  AREA_DIRECTORY: 'Turnado',
  ARCHIVE: 'Búsqueda',
  OUTPUT: 'Salida',
});

export interface TaskWorkspaceProps {
  readonly pointId: InteractionPointId;
  readonly title: string;
  readonly caseTitle?: string;
  readonly caseContextLabel?: string;
  readonly caseId?: string;
  readonly decisionSummary?: readonly ReceptionDecisionSummaryItem[];
  readonly mode?: 'PRACTICE' | 'EVALUATION';
  readonly submitted?: boolean;
  readonly canRegister?: boolean;
  readonly guidance?: string;
  readonly onRequestGuidance?: () => void;
  readonly practiceOutcomeCue?: string;
  readonly draft: unknown;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}

export function TaskWorkspace({ pointId, title, caseTitle, caseContextLabel, caseId, decisionSummary = [], mode = 'PRACTICE', submitted = false, canRegister = false, guidance, onRequestGuidance, practiceOutcomeCue, onReturnToOffice, children }: TaskWorkspaceProps): React.JSX.Element {
  const [activeStep, setActiveStep] = useState<number>(() => {
    const firstPending = decisionSummary.findIndex((item) => item.values.length === 0);
    return firstPending >= 0 ? firstPending : 0;
  });

  if (pointId === 'INBOX') {
    const documentAndForm = Children.toArray(children);
    if (documentAndForm.length >= 2) {
      return <GoldenReceptionDesk
        caseLabel={caseTitle ?? title}
        caseContextLabel={caseContextLabel}
        caseId={caseId}
        documentContent={documentAndForm[0]}
        formContent={documentAndForm[1]}
        summary={decisionSummary}
        mode={mode}
        submitted={submitted}
        canRegister={canRegister}
        guidance={guidance}
        onRequestGuidance={onRequestGuidance}
        practiceOutcomeCue={practiceOutcomeCue}
        onReturnToOffice={onReturnToOffice}
      />;
    }
  }

  const stage = WORKFLOW_STAGE_BY_POINT[pointId];
  const resolvedContextLabel = caseContextLabel ?? 'Expediente activo';
  const items = Children.toArray(children);
  const splitDeskColumns = items.length >= 2;
  const progressiveSteps = splitDeskColumns && decisionSummary.length === 4;
  const safeStep = progressiveSteps ? Math.min(activeStep, decisionSummary.length - 1) : 0;
  const completedStepCount = decisionSummary.filter((item) => item.values.length > 0).length;

  return (
    <section
      className={`mesa1-task${splitDeskColumns ? ' mesa1-task--split' : ''}`}
      data-point-id={pointId}
      aria-label={title}
    >
      <header className="mesa1-task__header mesa1-task__header--unified">
        <button type="button" className="mesa1-task__return" onClick={onReturnToOffice}>
          <span aria-hidden="true">← </span>Volver a la oficina
        </button>
        <div className="mesa1-task__header-copy">
          <h1>{title}</h1>
          {stage && <p className="mesa1-task__stage">Etapa actual: <strong>{stage}</strong></p>}
          {caseTitle && <p className="mesa1-task__case-context" data-case-id={caseId}>{resolvedContextLabel} <strong>{caseTitle}</strong></p>}
        </div>
        <div className="mesa1-task__brand" aria-hidden="true">
          <span className="mesa1-task__brand-medal">DG</span>
          <div className="mesa1-task__brand-copy">
            <span>DEFENSOR GARANTE</span>
            <strong>Mesa 1 · Expediente</strong>
          </div>
        </div>
      </header>
      {splitDeskColumns ? (
        <>
          <p className="mesa1-task__ribbon">
            <span className="mesa1-task__ribbon-icon" aria-hidden="true">✦</span>
            <span>Revisa el documento de solicitud a la izquierda y registra tu valoración por componente en la hoja derecha.</span>
          </p>
          <div className="mesa1-task__desk-columns">
            <div className="mesa1-task__desk-document">{items[0]}</div>
            <div
              className="mesa1-task__desk-panel"
              data-progressive={progressiveSteps ? 'true' : undefined}
              data-can-register={canRegister ? 'true' : 'false'}
            >
              <div className="mesa1-task__desk-panel-head">
                <div>
                  <span>HOJA DE ACTUACIÓN</span>
                  <strong>Valoración del expediente</strong>
                </div>
                {progressiveSteps && (
                  <span className="mesa1-task__step-count">{completedStepCount} de 4 respondidas</span>
                )}
              </div>
              {progressiveSteps && (
                <ol className="mesa1-task__step-list" aria-label="Pasos de valoración del expediente">
                  {decisionSummary.map((item, index) => {
                    const answered = item.values.length > 0;
                    const current = index === safeStep;
                    return (
                      <li key={item.label} className={`${current ? 'is-current' : ''}${answered ? ' is-answered' : ''}`}>
                        <button
                          type="button"
                          aria-current={current ? 'step' : undefined}
                          onClick={() => setActiveStep(index)}
                        >
                          <span className="mesa1-task__step-badge" aria-hidden="true">{answered ? '✓' : index + 1}</span>
                          <span className="mesa1-task__step-copy">
                            <strong>{item.label}</strong>
                            <small>{answered ? item.values.join(' · ') : 'Pendiente'}</small>
                          </span>
                          <span className="mesa1-task__step-action" aria-hidden="true">{current ? 'Abierta' : answered ? 'Editar' : 'Abrir'}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
              <div
                className="mesa1-task__progressive-form"
                data-active-step={progressiveSteps ? safeStep : undefined}
              >
                {items.slice(1)}
              </div>
            </div>
          </div>
        </>
      ) : (
        children
      )}
    </section>
  );
}
