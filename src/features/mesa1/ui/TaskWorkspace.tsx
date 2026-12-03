import { Children, type ReactNode } from 'react';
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
          <p className="mesa1-task__eyebrow">Defensor Garante <span aria-hidden="true">/</span> Mesa 1</p>
          {stage && <p className="mesa1-task__stage">Etapa actual: <strong>{stage}</strong></p>}
          <h1>{title}</h1>
          {caseTitle && <p className="mesa1-task__case-context" data-case-id={caseId}>{resolvedContextLabel} <strong>{caseTitle}</strong></p>}
        </div>
        <span className="mesa1-task__unit-pill">Unidad de Transparencia</span>
      </header>
      {splitDeskColumns ? (
        <>
          <p className="mesa1-task__ribbon">
            Revisa el documento de solicitud a la izquierda y registra tu valoración por componente en la hoja derecha.
          </p>
          <div className="mesa1-task__desk-columns">
            <div className="mesa1-task__desk-document">{items[0]}</div>
            <div className="mesa1-task__desk-panel">
              <div className="mesa1-task__desk-panel-head">
                <span>HOJA DE ACTUACIÓN</span>
                <strong>Valoración del expediente</strong>
              </div>
              {items.slice(1)}
            </div>
          </div>
        </>
      ) : (
        children
      )}
    </section>
  );
}
