import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';

export type SearchAssessment = '' | 'SUFFICIENT' | 'INSUFFICIENT' | 'UNCLEAR';
export type SearchNextAction = '' | 'REQUEST_ADDITIONAL_SEARCH' | 'CLARIFY_SEARCH_RECORD';

export interface SearchAssessmentDraft {
  readonly assessment: SearchAssessment;
  readonly missingSteps: string;
  readonly requestedAction: SearchNextAction;
}

export interface SearchAssessmentTaskProps {
  readonly variant: Mesa1CaseVariant;
  readonly mode: Mesa1Mode;
  readonly draft: SearchAssessmentDraft;
  readonly locked: boolean;
  readonly onDraftChange: (draft: SearchAssessmentDraft) => void;
  readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void;
  readonly now?: () => string;
}

export function isSearchAssessmentDraftValid(draft: SearchAssessmentDraft): boolean {
  return draft.assessment !== '' &&
    (draft.assessment === 'SUFFICIENT' || (draft.missingSteps.trim().length > 0 && draft.requestedAction !== ''));
}

export function SearchAssessmentTask(props: SearchAssessmentTaskProps): React.JSX.Element {
  const { variant, mode, draft, locked, onDraftChange, onSubmitDecision, onReturnToOffice, now } = props;
  const definition = variant.caseDefinition;
  const update = (changes: Partial<SearchAssessmentDraft>): void => onDraftChange({ ...draft, ...changes });
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (locked || !isSearchAssessmentDraftValid(draft)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({
      decisionId: `${definition.caseId}:search:${Date.parse(timestamp)}`,
      caseId: definition.caseId,
      decisionPointId: 'mesa1-search-assessment',
      decisionType: 'CLASSIFICATION',
      selectedValue: {
        assessment: draft.assessment,
        missingSteps: draft.missingSteps.trim(),
        requestedAction: draft.requestedAction,
      },
      timestamp,
      submissionState: 'ACTIVE',
    }));
  };
  return (
    <TaskWorkspace pointId="ARCHIVE" title="Valorar la búsqueda recibida" draft={draft} onReturnToOffice={onReturnToOffice}>
      <article className="mesa1-task__case" aria-label="Respuesta del área y evidencia de búsqueda">
        <h2>{definition.title}</h2>
        <p>{definition.narrative}</p>
        {definition.documents.map((document) => <section key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}
        <dl>{Object.entries(definition.facts).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>
      </article>
      <form className="mesa1-task__form" onSubmit={submit}>
        <label>
          Valoración de la respuesta del área
          <select value={draft.assessment} disabled={locked} onChange={(event) => update({ assessment: event.target.value as SearchAssessment })}>
            <option value="">Selecciona una valoración</option>
            <option value="SUFFICIENT">La evidencia permite continuar</option>
            <option value="INSUFFICIENT">La búsqueda requiere ampliarse</option>
            <option value="UNCLEAR">La constancia requiere aclaración</option>
          </select>
        </label>
        <label>
          ¿Qué evidencia falta o necesita aclaración?
          <textarea value={draft.missingSteps} disabled={locked} onChange={(event) => update({ missingSteps: event.target.value })} />
        </label>
        <label>
          Próxima actuación
          <select value={draft.requestedAction} disabled={locked} onChange={(event) => update({ requestedAction: event.target.value as SearchNextAction })}>
            <option value="">Selecciona una actuación</option>
            <option value="REQUEST_ADDITIONAL_SEARCH">Solicitar búsqueda adicional</option>
            <option value="CLARIFY_SEARCH_RECORD">Pedir aclaración sobre la búsqueda</option>
          </select>
        </label>
        {mode === 'PRACTICE' && <p className="mesa1-task__note">Puedes revisar esta valoración después de recibir retroalimentación.</p>}
        <button type="submit" disabled={locked || !isSearchAssessmentDraftValid(draft)}>Registrar valoración</button>
      </form>
    </TaskWorkspace>
  );
}
