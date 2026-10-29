import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { SearchActionId, SearchAssessmentId, SearchGapId } from '../content/caseVariants/structuredOptions';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { CaseFacts } from './CaseFacts';
import { TaskWorkspace } from './TaskWorkspace';

export type SearchAssessment = '' | SearchAssessmentId;
export type SearchNextAction = '' | SearchActionId;
export interface SearchAssessmentDraft { readonly assessment: SearchAssessment; readonly searchGapIds: readonly SearchGapId[]; readonly requestedAction: SearchNextAction; }
export interface SearchAssessmentTaskProps {
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: SearchAssessmentDraft; readonly locked: boolean;
  readonly submitted?: boolean;
  readonly onDraftChange: (draft: SearchAssessmentDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onReturnToOffice: () => void; readonly now?: () => string; readonly seed?: number;
}
export function isSearchAssessmentDraftValid(draft: SearchAssessmentDraft): boolean {
  return assessments.some(({ id }) => id === draft.assessment) && (draft.assessment === 'SUFFICIENT' || (draft.searchGapIds.length > 0 && actions.some(({ id }) => id === draft.requestedAction)));
}
const assessments = [
  { id: 'SUFFICIENT', label: 'La evidencia permite continuar' },
  { id: 'INSUFFICIENT', label: 'La búsqueda requiere ampliarse' },
  { id: 'UNCLEAR', label: 'La constancia requiere aclaración' },
] as const;
const actions = [
  { id: 'REQUEST_ADDITIONAL_SEARCH', label: 'Solicitar búsqueda adicional' },
  { id: 'CLARIFY_SEARCH_RECORD', label: 'Pedir aclaración sobre la búsqueda' },
] as const;
function ChoiceGroup<Id extends string>({ label, options, selected, disabled, onSelect }: { label: string; options: readonly { readonly id: Id; readonly label: string }[]; selected: Id | ''; disabled: boolean; onSelect: (id: Id) => void }): React.JSX.Element {
  return <fieldset className="mesa1-task__choices"><legend>{label}</legend><div className="mesa1-choice-grid">{options.map(({ id, label: optionLabel }) => <button key={id} type="button" className={`mesa1-choice${selected === id ? ' is-selected' : ''}`} aria-pressed={selected === id} disabled={disabled} onClick={() => onSelect(id)}><strong>{optionLabel}</strong></button>)}</div></fieldset>;
}
export function SearchAssessmentTask(props: SearchAssessmentTaskProps): React.JSX.Element {
  const { variant, draft, locked, onDraftChange, onSubmitDecision, onReturnToOffice, now } = props;
  const definition = variant.caseDefinition;
  const assessmentOptions = variant.options.searchAssessments;
  const actionOptions = variant.options.searchActions;
  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault(); if (locked || !isSearchAssessmentDraftValid(draft)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({ decisionId: `${definition.caseId}:search:${Date.parse(timestamp)}`, caseId: definition.caseId, decisionPointId: 'mesa1-search-assessment', decisionType: 'CLASSIFICATION', selectedValue: { assessment: draft.assessment, searchGapIds: [...new Set(draft.searchGapIds)].sort(), requestedAction: draft.requestedAction }, timestamp, submissionState: 'ACTIVE' }));
  };
  return <TaskWorkspace pointId="ARCHIVE" title="Valorar la búsqueda recibida" caseTitle={definition.title} caseContextLabel={props.mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={definition.caseId} draft={draft} onReturnToOffice={onReturnToOffice}>
    <article className="mesa1-task__case" aria-label="Respuesta del área y evidencia de búsqueda"><h2>{definition.title}</h2><p>{definition.narrative}</p>{definition.documents.map((document) => <section key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}<CaseFacts facts={definition.facts} /></article>
    <form className="mesa1-task__form" onSubmit={submit}>
      <ChoiceGroup label="Valoración de la respuesta del área" options={assessmentOptions} selected={draft.assessment} disabled={locked} onSelect={(assessment) => onDraftChange({ ...draft, assessment, ...(assessment === 'SUFFICIENT' ? { searchGapIds: [], requestedAction: '' } : {}) })} />
      {draft.assessment !== '' && draft.assessment !== 'SUFFICIENT' && <fieldset className="mesa1-task__choices"><legend>¿Qué evidencia falta o necesita aclaración?</legend><div className="mesa1-choice-grid">{orderMesa1CaseOptions(variant.options.searchGaps, props.seed ?? 0, definition.caseId, 'search-gaps').map(({ id, label }) => {
        const pressed = draft.searchGapIds.includes(id);
        return <button key={id} type="button" className={`mesa1-choice${pressed ? ' is-selected' : ''}`} aria-pressed={pressed} disabled={locked} onClick={() => onDraftChange({ ...draft, searchGapIds: pressed ? draft.searchGapIds.filter((item) => item !== id) : [...draft.searchGapIds, id] })}><strong>{label}</strong></button>;
      })}</div></fieldset>}
      {draft.assessment !== '' && draft.assessment !== 'SUFFICIENT' && <ChoiceGroup label="Próxima actuación" options={actionOptions} selected={draft.requestedAction} disabled={locked} onSelect={(requestedAction) => onDraftChange({ ...draft, requestedAction })} />}
      {props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={locked || !isSearchAssessmentDraftValid(draft)}>Registrar valoración</button>}
    </form>
  </TaskWorkspace>;
}
