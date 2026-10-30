import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { TaskWorkspace } from './TaskWorkspace';

export type Mesa1CaseWorkflowState = 'SEARCH_IN_PROGRESS' | 'RESPONSE_READY' | 'SUBSTANTIVE_ANALYSIS_REQUIRED';
export type Mesa1ResponseOutcome = 'RESPOND_DIRECTLY' | 'REQUEST_ADDITIONAL_SEARCH' | 'CONTINUE_TO_MESA2';
export type ResponseOutcomeDraft = '' | Mesa1ResponseOutcome;
export interface ResponseDecisionDraft { readonly outcome: ResponseOutcomeDraft; }
export interface ResponseDecisionTaskProps {
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly caseState: Mesa1CaseWorkflowState; readonly draft: ResponseDecisionDraft; readonly locked: boolean;
  readonly submitted?: boolean;
  readonly searchRecoveryEnabled?: boolean;
  readonly onDraftChange: (draft: ResponseDecisionDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void; readonly now?: () => string;
}
export function getAvailableMesa1ResponseOutcomes(state: Mesa1CaseWorkflowState): readonly Mesa1ResponseOutcome[] {
  if (state === 'SUBSTANTIVE_ANALYSIS_REQUIRED') return Object.freeze(['CONTINUE_TO_MESA2']);
  if (state === 'SEARCH_IN_PROGRESS') return Object.freeze(['REQUEST_ADDITIONAL_SEARCH', 'CONTINUE_TO_MESA2']);
  return Object.freeze(['RESPOND_DIRECTLY', 'CONTINUE_TO_MESA2']);
}
export function isResponseDecisionDraftValid(draft: ResponseDecisionDraft, state: Mesa1CaseWorkflowState): boolean { return getAvailableMesa1ResponseOutcomes(state).includes(draft.outcome as Mesa1ResponseOutcome); }
export function ResponseDecisionTask(props: ResponseDecisionTaskProps): React.JSX.Element {
  const { variant, mode, caseState, draft, locked, onDraftChange, onSubmitDecision, onReturnToOffice, now } = props;
  const definition = variant.caseDefinition;
  const supportsCrossStageOutcomeRecovery = props.searchRecoveryEnabled === true || (variant.evaluationReadinessRequirements?.includes('CROSS_STAGE_SEARCH_RESPONSE') ?? false);
  const availableOutcomes = mode === 'EVALUATION' && supportsCrossStageOutcomeRecovery
    ? variant.options.responseOutcomes
    : variant.options.responseOutcomes.filter(({ id }) => getAvailableMesa1ResponseOutcomes(caseState).includes(id));
  const draftValid = mode === 'EVALUATION'
    ? availableOutcomes.some(({ id }) => id === draft.outcome)
    : isResponseDecisionDraftValid(draft, caseState);
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault(); if (locked || !draftValid || !availableOutcomes.some(({ id }) => id === draft.outcome)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({ decisionId: `${definition.caseId}:outcome:${Date.parse(timestamp)}`, caseId: definition.caseId, decisionPointId: 'mesa1-response-outcome', decisionType: 'RESOLUTION', selectedValue: { outcome: draft.outcome, targetLevel: draft.outcome === 'CONTINUE_TO_MESA2' ? 'MESA2' : 'MESA1' }, timestamp, submissionState: 'ACTIVE' }));
  };
  return <TaskWorkspace pointId="OUTPUT" title="Preparar la salida del expediente" caseTitle={definition.title} caseContextLabel={mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={definition.caseId} draft={draft} onReturnToOffice={onReturnToOffice}>
    <article className="mesa1-task__case" aria-label="Estado actual del expediente"><h2>{definition.title}</h2><p>{definition.narrative}</p>{mode === 'PRACTICE' && <p>Estado del flujo: {caseState === 'RESPONSE_READY' ? 'listo para preparar respuesta' : caseState === 'SEARCH_IN_PROGRESS' ? 'búsqueda en curso' : 'requiere análisis sustantivo'}</p>}</article>
    <form className="mesa1-task__form" onSubmit={submit}><fieldset className="mesa1-task__choices"><legend>Actuación de salida</legend><div className="mesa1-choice-grid">{availableOutcomes.map(({ id: outcome, label }) => <button key={outcome} type="button" className={`mesa1-choice${draft.outcome === outcome ? ' is-selected' : ''}`} aria-pressed={draft.outcome === outcome} disabled={locked} onClick={() => onDraftChange({ outcome })}><strong>{label}</strong></button>)}</div></fieldset>{props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={locked || !draftValid || !availableOutcomes.some(({ id }) => id === draft.outcome)}>Registrar salida</button>}</form>
  </TaskWorkspace>;
}
