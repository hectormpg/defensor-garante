import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';

export type Mesa1CaseWorkflowState = 'SEARCH_IN_PROGRESS' | 'RESPONSE_READY' | 'SUBSTANTIVE_ANALYSIS_REQUIRED';
export type Mesa1ResponseOutcome = 'RESPOND_DIRECTLY' | 'REQUEST_ADDITIONAL_SEARCH' | 'CONTINUE_TO_MESA2';
export type ResponseOutcomeDraft = '' | Mesa1ResponseOutcome;

export interface ResponseDecisionDraft {
  readonly outcome: ResponseOutcomeDraft;
  readonly responseSummary: string;
  readonly rationale: string;
}

export interface ResponseDecisionTaskProps {
  readonly variant: Mesa1CaseVariant;
  readonly mode: Mesa1Mode;
  readonly caseState: Mesa1CaseWorkflowState;
  readonly draft: ResponseDecisionDraft;
  readonly locked: boolean;
  readonly onDraftChange: (draft: ResponseDecisionDraft) => void;
  readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void;
  readonly now?: () => string;
}

export function getAvailableMesa1ResponseOutcomes(state: Mesa1CaseWorkflowState): readonly Mesa1ResponseOutcome[] {
  if (state === 'SUBSTANTIVE_ANALYSIS_REQUIRED') return Object.freeze(['CONTINUE_TO_MESA2']);
  if (state === 'SEARCH_IN_PROGRESS') return Object.freeze(['REQUEST_ADDITIONAL_SEARCH', 'CONTINUE_TO_MESA2']);
  return Object.freeze(['RESPOND_DIRECTLY', 'CONTINUE_TO_MESA2']);
}

export function isResponseDecisionDraftValid(draft: ResponseDecisionDraft, state: Mesa1CaseWorkflowState): boolean {
  return getAvailableMesa1ResponseOutcomes(state).includes(draft.outcome as Mesa1ResponseOutcome) &&
    (draft.outcome !== 'RESPOND_DIRECTLY' || draft.responseSummary.trim().length > 0);
}

export function ResponseDecisionTask(props: ResponseDecisionTaskProps): React.JSX.Element {
  const { variant, mode, caseState, draft, locked, onDraftChange, onSubmitDecision, onReturnToOffice, now } = props;
  const definition = variant.caseDefinition;
  const availableOutcomes = getAvailableMesa1ResponseOutcomes(caseState);
  const update = (changes: Partial<ResponseDecisionDraft>): void => onDraftChange({ ...draft, ...changes });
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (locked || !isResponseDecisionDraftValid(draft, caseState)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({
      decisionId: `${definition.caseId}:outcome:${Date.parse(timestamp)}`,
      caseId: definition.caseId,
      decisionPointId: 'mesa1-response-outcome',
      decisionType: 'RESOLUTION',
      selectedValue: {
        outcome: draft.outcome,
        targetLevel: draft.outcome === 'CONTINUE_TO_MESA2' ? 'MESA2' : 'MESA1',
        responseSummary: draft.responseSummary.trim(),
        rationale: draft.rationale.trim(),
      },
      timestamp,
      submissionState: 'ACTIVE',
    }));
  };
  return (
    <TaskWorkspace pointId="OUTPUT" title="Preparar la salida del expediente" draft={draft} onReturnToOffice={onReturnToOffice}>
      <article className="mesa1-task__case" aria-label="Estado actual del expediente">
        <h2>{definition.title}</h2><p>{definition.narrative}</p>
        <p>Estado del flujo: {caseState === 'RESPONSE_READY' ? 'listo para preparar respuesta' : caseState === 'SEARCH_IN_PROGRESS' ? 'búsqueda en curso' : 'requiere análisis sustantivo'}</p>
      </article>
      <form className="mesa1-task__form" onSubmit={submit}>
        <label>
          Actuación de salida
          <select value={draft.outcome} disabled={locked} onChange={(event) => update({ outcome: event.target.value as ResponseOutcomeDraft })}>
            <option value="">Selecciona una actuación</option>
            {availableOutcomes.map((outcome) => (
              <option key={outcome} value={outcome}>
                {outcome === 'RESPOND_DIRECTLY' ? 'Preparar respuesta directa' : outcome === 'REQUEST_ADDITIONAL_SEARCH' ? 'Solicitar búsqueda adicional' : 'Continuar a análisis de Mesa 2'}
              </option>
            ))}
          </select>
        </label>
        {draft.outcome === 'RESPOND_DIRECTLY' && (
          <label>
            Síntesis de la respuesta que prepararías
            <textarea value={draft.responseSummary} disabled={locked} onChange={(event) => update({ responseSummary: event.target.value })} />
          </label>
        )}
        <label>
          Motivo de la actuación
          <textarea value={draft.rationale} disabled={locked} onChange={(event) => update({ rationale: event.target.value })} />
        </label>
        {mode === 'PRACTICE' && <p className="mesa1-task__note">La retroalimentación de Práctica permitirá revisar este borrador.</p>}
        <button type="submit" disabled={locked || !isResponseDecisionDraftValid(draft, caseState)}>Registrar salida</button>
      </form>
    </TaskWorkspace>
  );
}
