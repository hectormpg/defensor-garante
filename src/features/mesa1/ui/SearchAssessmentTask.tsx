import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { SearchRecoveryCapability } from '../../../knowledge/bundle';
import type { SearchActionId, SearchAssessmentId, SearchGapId } from '../content/caseVariants/structuredOptions';
import { orderMesa1CaseOptions } from '../content/caseVariants/structuredOptions';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import type { ReactNode } from 'react';
import type { EvidenceReaderState } from '../../documents/EvidenceReader';
import { SearchDocumentDesk } from './SearchDocumentDesk';
import { ExperimentalNominaSearchDesk, selectTurnedNominaDocuments } from './ExperimentalNominaSearchDesk';
import { NOMINA_FULL_PROCESS_PRACTICE_ID } from '../content/caseVariants/nominaFullProcessPractice';
import { CaseFacts } from './CaseFacts';
import { TaskWorkspace } from './TaskWorkspace';

export type SearchAssessment = '' | SearchAssessmentId;
export type SearchNextAction = '' | SearchActionId;
export interface SearchAssessmentDraft {
  readonly assessment: SearchAssessment;
  readonly searchGapIds: readonly SearchGapId[];
  readonly requestedAction: SearchNextAction;
  readonly recoveryActionId?: string;
}
export interface SearchAssessmentTaskProps {
  readonly documentary?: boolean; readonly receptionDecision?: Mesa1Decision; readonly routingDecision?: Mesa1Decision;
  readonly practiceFeedback?: ReactNode; readonly onPrepareNewAssessment?: () => void;
  readonly readerState?: EvidenceReaderState; readonly onReaderStateChange?: (state: EvidenceReaderState) => void;
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: SearchAssessmentDraft; readonly locked: boolean;
  readonly submitted?: boolean;
  readonly searchRecovery?: SearchRecoveryCapability;
  readonly recoverySubmitted?: boolean;
  readonly submittedRecoveryActionId?: string;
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
function ChoiceGroup<Id extends string>({ label, stepLabel, options, selected, disabled, onSelect }: { label: string; stepLabel?: string; options: readonly { readonly id: Id; readonly label: string }[]; selected: Id | ''; disabled: boolean; onSelect: (id: Id) => void }): React.JSX.Element {
  return <fieldset className="mesa1-task__choices" data-step={stepLabel}><legend>{label}</legend><div className="mesa1-choice-grid">{options.map(({ id, label: optionLabel }) => <button key={id} type="button" className={`mesa1-choice mesa1-choice--card${selected === id ? ' is-selected' : ''}`} aria-pressed={selected === id} disabled={disabled} onClick={() => onSelect(id)}><span className="mesa1-choice__indicator mesa1-choice__indicator--radio" aria-hidden="true" /><strong>{optionLabel}</strong></button>)}</div></fieldset>;
}
export function SearchAssessmentTask(props: SearchAssessmentTaskProps): React.JSX.Element {
  const { variant, draft, locked, onDraftChange, onSubmitDecision, onReturnToOffice, now } = props;
  const definition = variant.caseDefinition;
  const assessmentOptions = variant.options.searchAssessments;
  const actionOptions = variant.options.searchActions;
  const recoveryCapability = props.searchRecovery;
  const recoveryOptions = (variant.options.searchRecoveryActions ?? []).filter(({ id }) => recoveryCapability?.actionIds.includes(id));
  const recoveryIsRequired = props.submitted === true && draft.assessment === 'INSUFFICIENT' && recoveryCapability !== undefined;
  const recoveryActionSubmitted = props.recoverySubmitted === true;
  const recoveryIsValid = recoveryOptions.some(({ id }) => id === draft.recoveryActionId);
  const revealOnActionIds = new Map((recoveryCapability?.conditionalEvidence ?? []).map(({ documentId, revealOnActionId }) => [documentId, revealOnActionId]));
  const documents = definition.documents.filter((document) => {
    const requiredActionId = revealOnActionIds.get(document.documentId);
    return requiredActionId === undefined || (recoveryActionSubmitted && props.submittedRecoveryActionId === requiredActionId);
  });
  const submitAssessment = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault(); if (locked || props.submitted || !isSearchAssessmentDraftValid(draft)) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({ decisionId: `${definition.caseId}:search:${Date.parse(timestamp)}`, caseId: definition.caseId, decisionPointId: 'mesa1-search-assessment', decisionType: 'CLASSIFICATION', selectedValue: { assessment: draft.assessment, searchGapIds: [...new Set(draft.searchGapIds)].sort(), requestedAction: draft.requestedAction }, timestamp, submissionState: 'ACTIVE' }));
  };
  const submitRecovery = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault(); if (locked || !recoveryIsRequired || recoveryActionSubmitted || !recoveryIsValid || !recoveryCapability) return;
    const timestamp = (now ?? (() => new Date().toISOString()))();
    onSubmitDecision(createMesa1Decision({ decisionId: `${definition.caseId}:search-recovery:${Date.parse(timestamp)}`, caseId: definition.caseId, decisionPointId: recoveryCapability.decisionPointId, decisionType: 'CLASSIFICATION', selectedValue: { actionId: draft.recoveryActionId! }, timestamp, submissionState: 'ACTIVE' }));
  };
  const assessmentValid = !locked && isSearchAssessmentDraftValid(draft);
  const assessmentForm = (<form data-search-operation="assessment" className="mesa1-task__form" onSubmit={submitAssessment}>
      <ChoiceGroup label="Valoración de la respuesta del área" stepLabel="1. Valoración" options={assessmentOptions} selected={draft.assessment} disabled={locked || props.submitted === true} onSelect={(assessment) => onDraftChange({ ...draft, assessment, ...(assessment === 'SUFFICIENT' ? { searchGapIds: [], requestedAction: '' } : {}) })} />
      {draft.assessment !== '' && draft.assessment !== 'SUFFICIENT' && <fieldset className="mesa1-task__choices" data-step="2. Evidencia faltante"><legend>¿Qué evidencia falta o necesita aclaración?</legend><p className="mesa1-task__note">Selecciona todas las opciones que consideres aplicables.</p><div className="mesa1-choice-grid">{orderMesa1CaseOptions(variant.options.searchGaps, props.seed ?? 0, definition.caseId, 'search-gaps').map(({ id, label }) => {
        const pressed = draft.searchGapIds.includes(id);
        return <button key={id} type="button" className={`mesa1-choice mesa1-choice--card${pressed ? ' is-selected' : ''}`} aria-pressed={pressed} disabled={locked || props.submitted === true} onClick={() => onDraftChange({ ...draft, searchGapIds: pressed ? draft.searchGapIds.filter((item) => item !== id) : [...draft.searchGapIds, id] })}><span className="mesa1-choice__indicator mesa1-choice__indicator--check" aria-hidden="true" /><strong>{label}</strong></button>;
      })}</div></fieldset>}
      {draft.assessment !== '' && draft.assessment !== 'SUFFICIENT' && <ChoiceGroup label="Próxima actuación" stepLabel="3. Próxima actuación" options={actionOptions} selected={draft.requestedAction} disabled={locked || props.submitted === true} onSelect={(requestedAction) => onDraftChange({ ...draft, requestedAction })} />}
      <p className="mesa1-task__note">{props.documentary ? 'Las selecciones preparadas son un borrador. Revisa y confirma para registrar.' : 'Las tarjetas seleccionadas son un borrador; la valoración se registra solo al confirmar al final.'}</p>
      {props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" className={assessmentValid ? 'is-primary' : undefined} disabled={!assessmentValid}>Registrar valoración</button>}
    </form>);
  const recoveryForm = (recoveryIsRequired && <form data-search-operation="recovery" className="mesa1-task__form" onSubmit={submitRecovery}>
      <fieldset className="mesa1-task__choices" data-step="Recuperación"><legend>Recuperación de la búsqueda</legend><div className="mesa1-choice-grid">{orderMesa1CaseOptions(recoveryOptions, props.seed ?? 0, definition.caseId, 'search-recovery').map(({ id, label }) => <button key={id} type="button" className={`mesa1-choice mesa1-choice--card${draft.recoveryActionId === id ? ' is-selected' : ''}`} aria-pressed={draft.recoveryActionId === id} disabled={locked || recoveryActionSubmitted} onClick={() => onDraftChange({ ...draft, recoveryActionId: id })}><span className="mesa1-choice__indicator mesa1-choice__indicator--radio" aria-hidden="true" /><strong>{label}</strong></button>)}</div></fieldset>
      {recoveryActionSubmitted ? <p className="mesa1-task__note" role="status">Recuperación registrada</p> : <button type="submit" className={!locked && recoveryIsValid ? 'is-primary' : undefined} disabled={locked || !recoveryIsValid}>Registrar recuperación</button>}
    </form>);
  if (props.documentary && variant.variantId === NOMINA_FULL_PROCESS_PRACTICE_ID && props.mode === 'PRACTICE') {
    const selectedAreaIds = ((props.routingDecision?.selectedValue as { readonly selectedAreaIds?: readonly string[] } | undefined)?.selectedAreaIds ?? []);
    return <ExperimentalNominaSearchDesk {...props} documents={selectTurnedNominaDocuments(documents, selectedAreaIds)} canRegisterAssessment={!locked && !props.submitted && isSearchAssessmentDraftValid(draft)} canRegisterRecovery={false}>{[assessmentForm, recoveryForm]}</ExperimentalNominaSearchDesk>;
  }
  if (props.documentary) return <SearchDocumentDesk {...props} documents={documents} canRegisterAssessment={!locked && !props.submitted && isSearchAssessmentDraftValid(draft)} canRegisterRecovery={!locked && recoveryIsRequired && !recoveryActionSubmitted && recoveryIsValid}>{assessmentForm}{recoveryForm}</SearchDocumentDesk>;
  return <TaskWorkspace pointId="ARCHIVE" title="Valorar la búsqueda recibida" caseTitle={definition.title} caseContextLabel={props.mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={definition.caseId} draft={draft} onReturnToOffice={onReturnToOffice}>
    <article className="mesa1-task__case" aria-label="Respuesta del área y evidencia de búsqueda"><h2>{definition.title}</h2><p>{definition.narrative}</p>{documents.map((document) => <section key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}<CaseFacts facts={definition.facts} /></article>
    {assessmentForm}{recoveryForm}
  </TaskWorkspace>;
}
