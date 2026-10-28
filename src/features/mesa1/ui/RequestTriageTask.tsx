import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';

export type TriageCompetence = '' | 'FULL' | 'PARTIAL' | 'NONE' | 'UNDETERMINED';
export type PublicInformationAssessment = '' | 'YES' | 'NO' | 'UNCERTAIN';

export interface RequestTriageDraft {
  readonly requestSummary: string;
  readonly clarificationNeeded: boolean;
  readonly clarificationQuestion: string;
  readonly competence: TriageCompetence;
  readonly alreadyPublic: PublicInformationAssessment;
  readonly rationale: string;
}

export interface RequestTriageTaskProps {
  readonly variant: Mesa1CaseVariant;
  readonly mode: Mesa1Mode;
  readonly draft: RequestTriageDraft;
  readonly locked: boolean;
  readonly onDraftChange: (draft: RequestTriageDraft) => void;
  readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onRequestGuidance: () => void;
  readonly onReturnToOffice: () => void;
  readonly guidance?: string;
  readonly now?: () => string;
}

export function isRequestTriageDraftValid(draft: RequestTriageDraft): boolean {
  return draft.requestSummary.trim().length > 0 &&
    draft.competence !== '' &&
    draft.alreadyPublic !== '' &&
    (!draft.clarificationNeeded || draft.clarificationQuestion.trim().length > 0);
}

function createTriageDecision(props: RequestTriageTaskProps): Mesa1Decision {
  const { variant, draft, now } = props;
  const timestamp = (now ?? (() => new Date().toISOString()))();
  return createMesa1Decision({
    decisionId: `${variant.caseDefinition.caseId}:triage:${Date.parse(timestamp)}`,
    caseId: variant.caseDefinition.caseId,
    decisionPointId: 'mesa1-request-triage',
    decisionType: 'CLASSIFICATION',
    selectedValue: {
      requestSummary: draft.requestSummary.trim(),
      clarificationNeeded: draft.clarificationNeeded,
      clarificationQuestion: draft.clarificationQuestion.trim(),
      competence: draft.competence,
      alreadyPublic: draft.alreadyPublic,
      rationale: draft.rationale.trim(),
    },
    timestamp,
    submissionState: 'ACTIVE',
  });
}

export function RequestTriageTask(props: RequestTriageTaskProps): React.JSX.Element {
  const { variant, mode, draft, locked, onDraftChange, onSubmitDecision, onRequestGuidance, guidance } = props;
  const definition = variant.caseDefinition;
  const update = (changes: Partial<RequestTriageDraft>): void => onDraftChange({ ...draft, ...changes });
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (locked || !isRequestTriageDraftValid(draft)) return;
    onSubmitDecision(createTriageDecision(props));
  };

  return (
    <TaskWorkspace pointId="INBOX" title="Comprender la solicitud" draft={draft} onReturnToOffice={props.onReturnToOffice}>
      <article className="mesa1-task__case" aria-label="Solicitud y hechos del expediente">
        <h2>{definition.title}</h2>
        <p>{definition.narrative}</p>
        <dl>
          {Object.entries(definition.facts).map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>
          ))}
        </dl>
        {definition.documents.map((document) => (
          <section className="mesa1-task__document" key={document.documentId}>
            <h3>{document.title}</h3><p>{document.content}</p>
          </section>
        ))}
      </article>

      <form className="mesa1-task__form" onSubmit={submit}>
        <label>
          ¿Qué información se solicita?
          <textarea name="requestSummary" value={draft.requestSummary} disabled={locked} onChange={(event) => update({ requestSummary: event.target.value })} />
        </label>
        <label className="mesa1-task__check">
          <input type="checkbox" checked={draft.clarificationNeeded} disabled={locked} onChange={(event) => update({ clarificationNeeded: event.target.checked })} />
          Considero que hace falta una aclaración
        </label>
        {draft.clarificationNeeded && (
          <label>
            ¿Qué dato solicitarías aclarar?
            <textarea value={draft.clarificationQuestion} disabled={locked} onChange={(event) => update({ clarificationQuestion: event.target.value })} />
          </label>
        )}
        <label>
          Valoración de competencia
          <select value={draft.competence} disabled={locked} onChange={(event) => update({ competence: event.target.value as TriageCompetence })}>
            <option value="">Selecciona una valoración</option>
            <option value="FULL">Competencia completa</option>
            <option value="PARTIAL">Competencia parcial</option>
            <option value="NONE">Sin competencia</option>
            <option value="UNDETERMINED">Aún no determinada</option>
          </select>
        </label>
        <label>
          ¿La información ya está publicada?
          <select value={draft.alreadyPublic} disabled={locked} onChange={(event) => update({ alreadyPublic: event.target.value as PublicInformationAssessment })}>
            <option value="">Selecciona una valoración</option>
            <option value="YES">Sí</option>
            <option value="NO">No</option>
            <option value="UNCERTAIN">No puedo determinarlo todavía</option>
          </select>
        </label>
        <label>
          Notas para el expediente
          <textarea value={draft.rationale} disabled={locked} onChange={(event) => update({ rationale: event.target.value })} />
        </label>
        {mode === 'PRACTICE' && (
          <div className="mesa1-task__guidance">
            <button type="button" disabled={locked} onClick={onRequestGuidance}>Solicitar pista</button>
            {guidance && <p role="status">{guidance}</p>}
          </div>
        )}
        <button type="submit" disabled={locked || !isRequestTriageDraftValid(draft)}>Registrar decisión</button>
      </form>
    </TaskWorkspace>
  );
}
