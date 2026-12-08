import { useRef } from 'react';
import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { deriveRequestSummary, orderMesa1CaseOptions, type ClarificationAssessment, type CompetenceAssessment, type PublicationAssessment, type RequestedInformationId } from '../content/caseVariants/structuredOptions';
import { CaseFacts } from './CaseFacts';
import { TaskWorkspace } from './TaskWorkspace';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import { DocumentAnnotations } from './DocumentAnnotations';
import { ReceptionEvidenceWorkbench, type ReceptionEvidenceItem, type ReceptionWorkbenchLevel } from './ReceptionEvidenceWorkbench';
import type { DocumentAnnotation } from '../../documents/DocumentAnnotations';
import { hasSyntheticPrefix, stripSyntheticPrefix } from './documentPresentation';

export type TriageCompetence = '' | CompetenceAssessment;
export type PublicInformationAssessment = '' | PublicationAssessment;
export interface RequestTriageDraft {
  readonly requestedInformationIds: readonly RequestedInformationId[];
  readonly clarificationAssessment: ClarificationAssessment | '';
  readonly competence: TriageCompetence;
  readonly alreadyPublic: PublicInformationAssessment;
}
export interface RequestTriageTaskProps {
  readonly pointId?: 'INBOX' | 'DESK';
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: RequestTriageDraft; readonly locked: boolean;
  readonly submitted?: boolean; readonly showSearchEvidence?: boolean;
  readonly onDraftChange: (draft: RequestTriageDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onRequestGuidance: () => void; readonly onReturnToOffice: () => void; readonly guidance?: string; readonly now?: () => string; readonly seed?: number;
  readonly documentary?: boolean;
  readonly registered?: boolean;
  readonly documentAnnotations?: readonly DocumentAnnotation[];
  readonly onDocumentAnnotationsChange?: (annotations: readonly DocumentAnnotation[]) => void;
  readonly introductoryCue?: 'FIRST_MISSION' | 'REGISTERED_NEXT';
  readonly experimentalWorkbench?: boolean;
  readonly receptionEvidence?: readonly ReceptionEvidenceItem[];
  readonly onReceptionEvidenceChange?: (items: readonly ReceptionEvidenceItem[]) => void;
  readonly receptionWorkbenchLevel?: ReceptionWorkbenchLevel;
  readonly onReceptionWorkbenchLevelChange?: (level: ReceptionWorkbenchLevel) => void;
}
export function isRequestTriageDraftValid(draft: RequestTriageDraft): boolean {
  return draft.requestedInformationIds.length > 0 && draft.clarificationAssessment !== '' && draft.competence !== '' && draft.alreadyPublic !== '';
}
function canonical(ids: readonly string[]): readonly string[] { return Object.freeze([...new Set(ids)].sort()); }
function CompletionStatus({ label, answered }: { readonly label: string; readonly answered: boolean }): React.JSX.Element {
  return <span className={`mesa1-task__completion${answered ? ' is-answered' : ' is-pending'}`} aria-label={`${label}: ${answered ? 'respondido' : 'pendiente'}`} aria-live="polite"><span aria-hidden="true">{answered ? '✓' : '○'}</span>{answered ? 'Respondido' : 'Pendiente'}</span>;
}
function createTriageDecision({ variant, draft, now }: RequestTriageTaskProps): Mesa1Decision {
  const timestamp = (now ?? (() => new Date().toISOString()))();
  return createMesa1Decision({
    decisionId: `${variant.caseDefinition.caseId}:triage:${Date.parse(timestamp)}`, caseId: variant.caseDefinition.caseId,
    decisionPointId: 'mesa1-request-triage', decisionType: 'CLASSIFICATION',
    selectedValue: {
      requestedInformationIds: canonical(draft.requestedInformationIds),
      requestSummary: deriveRequestSummary(draft.requestedInformationIds, variant.requestedInformationOptions),
      clarificationAssessment: draft.clarificationAssessment,
      clarificationNeeded: draft.clarificationAssessment === 'CLARIFICATION_NEEDED',
      competence: draft.competence, alreadyPublic: draft.alreadyPublic,
    }, timestamp, submissionState: 'ACTIVE',
  });
}
export function ChoiceGroup<Id extends string>({ label, options, value, multiple = false, disabled, onChange }: {
  label: string; options: readonly { readonly id: Id; readonly label: string; readonly description?: string }[];
  value: readonly Id[] | Id | ''; multiple?: boolean; disabled: boolean; onChange: (value: readonly Id[] | Id) => void;
}): React.JSX.Element {
  const selected = Array.isArray(value) ? value : [value].filter(Boolean);
  const answered = Array.isArray(value) ? value.length > 0 : value !== '';
  return <fieldset className="mesa1-task__choices"><legend>{label}<CompletionStatus label={label} answered={answered} /></legend>{multiple && <p className="mesa1-task__note">Selecciona todas las opciones que consideres aplicables.</p>}<div className="mesa1-choice-grid">
    {options.map((option) => {
      const pressed = selected.includes(option.id);
      return <button key={option.id} type="button" className={`mesa1-choice${pressed ? ' is-selected' : ''}`} aria-pressed={pressed} disabled={disabled} onClick={() => {
        if (multiple) { const current = value as readonly Id[]; onChange(pressed ? current.filter((id) => id !== option.id) : [...current, option.id]); }
        else onChange(option.id);
      }}><strong>{option.label}</strong>{option.description && <span>{option.description}</span>}</button>;
    })}
  </div></fieldset>;
}
function selectParagraphRange(paragraph: HTMLElement | null): void {
  if (!paragraph) return;
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  document.dispatchEvent(new Event('selectionchange'));
}

function RequestTriageDocument({
  variant,
  locked,
  submitted = false,
  showSearchEvidence,
  enableAnnotations,
  annotations,
  onAnnotationsChange,
}: {
  readonly variant: Mesa1CaseVariant;
  readonly locked: boolean;
  readonly submitted?: boolean;
  readonly showSearchEvidence: boolean;
  readonly enableAnnotations: boolean;
  readonly annotations?: readonly DocumentAnnotation[];
  readonly onAnnotationsChange?: (annotations: readonly DocumentAnnotation[]) => void;
}): React.JSX.Element {
  const documentRoot = useRef<HTMLElement>(null);
  const narrativeRef = useRef<HTMLParagraphElement>(null);
  return <article ref={documentRoot} className="mesa1-task__case ug-paper-sheet" aria-label="Solicitud y hechos del expediente">
    <span className="ug-paper-sheet__clip" aria-hidden="true" />
    <header className="ug-paper-sheet__header-row">
      <h2>{variant.caseDefinition.title}</h2>
      {hasSyntheticPrefix(variant.caseDefinition.narrative) && <span className="ug-paper-sheet__seal">MATERIAL FICTICIO DE PRÁCTICA<span className="sr-only"> · SIN VALIDEZ OFICIAL</span></span>}
    </header>
    <p ref={narrativeRef} className="reception-document__narrative">{stripSyntheticPrefix(variant.caseDefinition.narrative)}</p>
    <CaseFacts facts={variant.caseDefinition.facts} />
    {variant.caseDefinition.documents.filter((document) => showSearchEvidence || !isSearchEvidenceDocument(document.documentId)).map((document) => <section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><p>{stripSyntheticPrefix(document.content)}</p></section>)}
    {enableAnnotations && !locked && (
      <div className="mesa1-passage-footer">
        <button
          type="button"
          className="mesa1-passage-select"
          aria-label="Seleccionar párrafo de la solicitud"
          title="Seleccionar párrafo de la solicitud"
          onClick={() => selectParagraphRange(narrativeRef.current)}
        >
          <svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4.5h12" />
            <path d="M3 9h9" />
            <path d="M3 13.5h6" />
            <path d="M13 11.5l2.5 2.5L13 16.5" />
          </svg>
          <span>Citar texto en notas</span>
        </button>
      </div>
    )}
    {enableAnnotations && <DocumentAnnotations documentRoot={documentRoot} locked={locked} allowLocateWhenLocked={submitted} value={annotations} onChange={onAnnotationsChange} />}
  </article>;
}
function summarizeDecision(variant: Mesa1CaseVariant, draft: RequestTriageDraft) {
  return [
    { label: 'Información solicitada', values: variant.requestedInformationOptions.filter(({ id }) => draft.requestedInformationIds.includes(id)).map(({ label }) => label) },
    { label: 'Aclaración', values: variant.options.clarification.filter(({ id }) => id === draft.clarificationAssessment).map(({ label }) => label) },
    { label: 'Competencia', values: variant.options.competence.filter(({ id }) => id === draft.competence).map(({ label }) => label) },
    { label: 'Publicación', values: variant.options.publication.filter(({ id }) => id === draft.alreadyPublic).map(({ label }) => label) },
  ];
}

function submitTriageDecision(props: RequestTriageTaskProps, event: React.FormEvent<HTMLFormElement>): void {
  event.preventDefault();
  if (!props.locked && isRequestTriageDraftValid(props.draft)) props.onSubmitDecision(createTriageDecision(props));
}

export function RequestTriageTask(props: RequestTriageTaskProps): React.JSX.Element {
  const { variant, mode, draft, pointId = 'INBOX' } = props;
  const experimental = props.experimentalWorkbench === true;
  const summary = summarizeDecision(variant, draft);
  const form = <form className="mesa1-task__form" onSubmit={(event) => submitTriageDecision(props, event)}>
    <ChoiceGroup label="¿Qué información se solicita?" options={orderMesa1CaseOptions(variant.requestedInformationOptions, props.seed ?? 0, variant.caseDefinition.caseId, 'request')} value={draft.requestedInformationIds} multiple disabled={props.locked} onChange={(requestedInformationIds) => props.onDraftChange({ ...draft, requestedInformationIds: requestedInformationIds as readonly RequestedInformationId[] })} />
    <ChoiceGroup label="Valoración de aclaración" options={orderMesa1CaseOptions(variant.options.clarification, props.seed ?? 0, variant.caseDefinition.caseId, 'clarification')} value={draft.clarificationAssessment} disabled={props.locked} onChange={(clarificationAssessment) => props.onDraftChange({ ...draft, clarificationAssessment: clarificationAssessment as ClarificationAssessment })} />
    <ChoiceGroup label="Valoración de competencia" options={orderMesa1CaseOptions(variant.options.competence, props.seed ?? 0, variant.caseDefinition.caseId, 'competence')} value={draft.competence} disabled={props.locked} onChange={(competence) => props.onDraftChange({ ...draft, competence: competence as TriageCompetence })} />
    <ChoiceGroup label="¿La información ya está publicada?" options={orderMesa1CaseOptions(variant.options.publication, props.seed ?? 0, variant.caseDefinition.caseId, 'publication')} value={draft.alreadyPublic} disabled={props.locked} onChange={(alreadyPublic) => props.onDraftChange({ ...draft, alreadyPublic: alreadyPublic as PublicationAssessment })} />
    {pointId === 'DESK' && <p className="mesa1-task__note">Las tarjetas seleccionadas son un borrador; la decisión se registra solo al confirmar al final.</p>}
    {mode === 'PRACTICE' && !experimental && <div className="mesa1-task__guidance"><button type="button" disabled={props.locked} onClick={props.onRequestGuidance}>Solicitar pista</button>{props.guidance && <p role="status">{props.guidance}</p>}</div>}
    {(pointId === 'DESK' || experimental) && (props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={props.locked || !isRequestTriageDraftValid(draft)}>Registrar decisión</button>)}
  </form>;

  if (experimental) return <ReceptionEvidenceWorkbench registered={Boolean(props.registered)} variant={variant} summary={summary} canRegister={isRequestTriageDraftValid(draft)} locked={props.locked} evidence={props.receptionEvidence ?? []} onEvidenceChange={props.onReceptionEvidenceChange ?? (() => undefined)} level={props.receptionWorkbenchLevel ?? 'FAMILIARIZATION'} onLevelChange={props.onReceptionWorkbenchLevelChange ?? (() => undefined)} onReturnToOffice={props.onReturnToOffice}>{form}</ReceptionEvidenceWorkbench>;
  const enableAnnotations = pointId === 'INBOX' && (variant.variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1' || Boolean(props.documentary));
  const isSubmitted = Boolean(props.submitted || props.registered);
  return <TaskWorkspace
    pointId={pointId}
    title="Comprender la solicitud"
    caseTitle={variant.caseDefinition.title}
    caseContextLabel={mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente de evaluación'}
    caseId={variant.caseDefinition.caseId}
    decisionSummary={summary}
    mode={mode}
    submitted={isSubmitted}
    canRegister={isRequestTriageDraftValid(draft)}
    guidance={mode === 'PRACTICE' ? props.guidance : undefined}
    onRequestGuidance={mode === 'PRACTICE' ? props.onRequestGuidance : undefined}
    practiceOutcomeCue={props.introductoryCue === 'REGISTERED_NEXT' ? 'Actuación registrada en el expediente. Siguiente actividad disponible: Turnado.' : undefined}
    draft={draft}
    onReturnToOffice={props.onReturnToOffice}
  >
    <RequestTriageDocument
      variant={variant}
      locked={props.locked || isSubmitted}
      submitted={mode === 'PRACTICE' && isSubmitted}
      showSearchEvidence={props.showSearchEvidence !== false}
      enableAnnotations={enableAnnotations}
      annotations={mode === 'PRACTICE' ? props.documentAnnotations : undefined}
      onAnnotationsChange={mode === 'PRACTICE' ? props.onDocumentAnnotationsChange : undefined}
    />
    {form}
  </TaskWorkspace>;
}
