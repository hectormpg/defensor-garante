import type { ReactNode } from 'react';
import type { InteractionPointId } from '../domain/interactionGraph';
import '../styles/mesa1.css';

export interface TaskWorkspaceProps {
  readonly pointId: InteractionPointId;
  readonly title: string;
  readonly draft: unknown;
  readonly onReturnToOffice: () => void;
  readonly children: ReactNode;
}

export function TaskWorkspace({ pointId, title, onReturnToOffice, children }: TaskWorkspaceProps): React.JSX.Element {
  return (
    <section className="mesa1-task" data-point-id={pointId} aria-label={title}>
      <header className="mesa1-task__header">
        <div>
          <p className="mesa1-task__eyebrow">Unidad de Transparencia</p>
          <h1>{title}</h1>
        </div>
        <button type="button" className="mesa1-task__return" onClick={onReturnToOffice}>Volver al diorama</button>
      </header>
      {children}
    </section>
  );
}
