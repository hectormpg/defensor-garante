import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';

export interface RoutingDraft {
  readonly areaNames: string;
  readonly rationale: string;
}

export interface RoutingTaskProps {
  readonly variant: Mesa1CaseVariant;
  readonly mode: Mesa1Mode;
  readonly draft: RoutingDraft;
  readonly locked: boolean;
  readonly onDraftChange: (draft: RoutingDraft) => void;
  readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void;
  readonly now?: () => string;
}

export function isRoutingDraftValid(draft: RoutingDraft): boolean {
  return draft.areaNames.split(/\r?\n/u).some((area) => area.trim().length > 0);
}

export function RoutingTask(props: RoutingTaskProps): React.JSX.Element {
  const { variant, mode, draft, locked, onDraftChange, onSubmitDecision, now } = props;
  const update = (changes: Partial<RoutingDraft>): void => onDraftChange({ ...draft, ...changes });
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (locked || !isRoutingDraftValid(draft)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    const areas = draft.areaNames.split(/\r?\n/u).map((area) => area.trim()).filter(Boolean);
    onSubmitDecision(createMesa1Decision({
      decisionId: `${variant.caseDefinition.caseId}:routing:${Date.parse(timestamp)}`,
      caseId: variant.caseDefinition.caseId,
      decisionPointId: 'mesa1-area-routing',
      decisionType: 'ROUTING',
      selectedValue: { areas, rationale: draft.rationale.trim() },
      timestamp,
      submissionState: 'ACTIVE',
    }));
  };
  return (
    <TaskWorkspace pointId="AREA_DIRECTORY" title="Identificar áreas para turnado" draft={draft} onReturnToOffice={props.onReturnToOffice}>
      <article className="mesa1-task__case" aria-label="Hechos para valorar el turnado">
        <h2>{variant.caseDefinition.title}</h2>
        <p>{variant.caseDefinition.narrative}</p>
        {variant.caseDefinition.documents.map((document) => <p key={document.documentId}>{document.title}: {document.content}</p>)}
      </article>
      <form className="mesa1-task__form" onSubmit={submit}>
        <label>
          Áreas a las que turnarías la solicitud (una por línea)
          <textarea name="areaNames" value={draft.areaNames} disabled={locked} onChange={(event) => update({ areaNames: event.target.value })} />
        </label>
        <label>
          Motivo del turnado
          <textarea value={draft.rationale} disabled={locked} onChange={(event) => update({ rationale: event.target.value })} />
        </label>
        {mode === 'PRACTICE' && <p className="mesa1-task__note">Puedes revisar el borrador después de recibir retroalimentación.</p>}
        <button type="submit" disabled={locked || !isRoutingDraftValid(draft)}>Registrar turnado</button>
      </form>
    </TaskWorkspace>
  );
}
