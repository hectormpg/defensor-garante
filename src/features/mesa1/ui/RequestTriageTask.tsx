import { useRef } from 'react';
import { createMesa1Decision, type Mesa1Decision, type Mesa1Mode } from '../foundationAdapter';
import type { Mesa1CaseVariant } from '../content/caseVariants/types';
import { deriveRequestSummary, orderMesa1CaseOptions, type ClarificationAssessment, type CompetenceAssessment, type PublicationAssessment, type RequestedInformationId } from '../content/caseVariants/structuredOptions';
import { CaseFacts } from './CaseFacts';
import { TaskWorkspace } from './TaskWorkspace';
import { isSearchEvidenceDocument } from './isSearchEvidenceDocument';
import { DocumentAnnotations } from './DocumentAnnotations';
import { ReceptionDocumentDesk } from './ReceptionDocumentDesk';
import type { DocumentAnnotation } from '../../documents/DocumentAnnotations';

export type TriageCompetence = '' | CompetenceAssessment;
export type PublicInformationAssessment = '' | PublicationAssessment;
export interface RequestTriageDraft {
  readonly requestedInformationIds: readonly RequestedInformationId[];
  readonly clarificationAssessment: ClarificationAssessment | '';
  readonly competence: TriageCompetence;
  readonly alreadyPublic: PublicInformationAssessment;
}
export interface RequestTriageTaskProps {
  readonly variant: Mesa1CaseVariant; readonly mode: Mesa1Mode; readonly draft: RequestTriageDraft; readonly locked: boolean;
  readonly submitted?: boolean; readonly showSearchEvidence?: boolean;
  readonly onDraftChange: (draft: RequestTriageDraft) => void; readonly onSubmitDecision: (decision: Mesa1Decision) => void;
  readonly onRequestGuidance: () => void; readonly onReturnToOffice: () => void; readonly guidance?: string; readonly now?: () => string; readonly seed?: number;
  readonly documentary?: boolean;
  readonly registered?: boolean;
  readonly documentAnnotations?: readonly DocumentAnnotation[];
  readonly onDocumentAnnotationsChange?: (annotations: readonly DocumentAnnotation[]) => void;
  readonly introductoryCue?: 'FIRST_MISSION' | 'REGISTERED_NEXT';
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
function RequestTriageDocument({ variant, locked, showSearchEvidence }: { readonly variant: Mesa1CaseVariant; readonly locked: boolean; readonly showSearchEvidence: boolean }): React.JSX.Element {
  const documentRoot = useRef<HTMLElement>(null);
  return <article ref={documentRoot} className="mesa1-task__case" aria-label="Solicitud y hechos del expediente"><h2>{variant.caseDefinition.title}</h2><p>{variant.caseDefinition.narrative}</p><CaseFacts facts={variant.caseDefinition.facts} />{variant.caseDefinition.documents.filter((document) => showSearchEvidence || !isSearchEvidenceDocument(document.documentId)).map((document) => <section className="mesa1-task__document" key={document.documentId}><h3>{document.title}</h3><p>{document.content}</p></section>)}{variant.variantId === 'SERVICIOS_CONTRATO_GOLDEN_V1' && <DocumentAnnotations documentRoot={documentRoot} locked={locked} />}</article>;
}
export function RequestTriageTask(props: RequestTriageTaskProps): React.JSX.Element {
  const { variant, mode, draft, locked, onDraftChange, onSubmitDecision, onRequestGuidance, guidance } = props;
  const update = (changes: Partial<RequestTriageDraft>): void => onDraftChange({ ...draft, ...changes });
  const submit = (event: React.FormEvent<HTMLFormElement>): void => { event.preventDefault(); if (!locked && isRequestTriageDraftValid(draft)) onSubmitDecision(createTriageDecision(props)); };
  const decisionSummary = [
    { label: 'Información solicitada', values: variant.requestedInformationOptions.filter(({ id }) => draft.requestedInformationIds.includes(id)).map(({ label }) => label) },
    { label: 'Aclaración', values: variant.options.clarification.filter(({ id }) => id === draft.clarificationAssessment).map(({ label }) => label) },
    { label: 'Competencia', values: variant.options.competence.filter(({ id }) => id === draft.competence).map(({ label }) => label) },
    { label: 'Publicación', values: variant.options.publication.filter(({ id }) => id === draft.alreadyPublic).map(({ label }) => label) },
  ];
  const documentary = props.documentary && mode === 'PRACTICE' && variant.variantId === 'NOMINA_DIRECT_ROUTING_V1';
  const form = <form className="mesa1-task__form" onSubmit={submit}>
      <ChoiceGroup label="¿Qué información se solicita?" options={orderMesa1CaseOptions(variant.requestedInformationOptions, props.seed ?? 0, variant.caseDefinition.caseId, 'request')} value={draft.requestedInformationIds} multiple disabled={locked} onChange={(requestedInformationIds) => update({ requestedInformationIds: requestedInformationIds as readonly RequestedInformationId[] })} />
      <ChoiceGroup label="Valoración de aclaración" options={orderMesa1CaseOptions(variant.options.clarification, props.seed ?? 0, variant.caseDefinition.caseId, 'clarification')} value={draft.clarificationAssessment} disabled={locked} onChange={(clarificationAssessment) => update({ clarificationAssessment: clarificationAssessment as ClarificationAssessment })} />
      <ChoiceGroup label="Valoración de competencia" options={orderMesa1CaseOptions(variant.options.competence, props.seed ?? 0, variant.caseDefinition.caseId, 'competence')} value={draft.competence} disabled={locked} onChange={(competence) => update({ competence: competence as TriageCompetence })} />
      <ChoiceGroup label="¿La información ya está publicada?" options={orderMesa1CaseOptions(variant.options.publication, props.seed ?? 0, variant.caseDefinition.caseId, 'publication')} value={draft.alreadyPublic} disabled={locked} onChange={(alreadyPublic) => update({ alreadyPublic: alreadyPublic as PublicInformationAssessment })} />
      <p className="mesa1-task__note">{documentary ? 'Tus selecciones son un borrador; la decisión se registra solo al confirmar al final.' : 'Las tarjetas seleccionadas son un borrador; la decisión se registra solo al confirmar al final.'}</p>
      {mode === 'PRACTICE' && <div className="mesa1-task__guidance"><button type="button" disabled={locked} onClick={onRequestGuidance}>Solicitar pista</button>{guidance && <p role="status">{guidance}</p>}</div>}
      {props.submitted ? <p className="mesa1-task__note" role="status">Respuesta registrada</p> : <button type="submit" disabled={locked || !isRequestTriageDraftValid(draft)}>Registrar decisión</button>}
    </form>;
  if (documentary) return <ReceptionDocumentDesk registered={props.registered} introductoryCue={props.introductoryCue} variant={variant} summary={decisionSummary} canRegister={isRequestTriageDraftValid(draft)} locked={locked} annotations={props.documentAnnotations ?? []} onAnnotationsChange={props.onDocumentAnnotationsChange ?? (() => undefined)} onReturnToOffice={props.onReturnToOffice}>{form}</ReceptionDocumentDesk>;
  return <TaskWorkspace pointId="INBOX" title="Comprender la solicitud" caseTitle={variant.caseDefinition.title} caseContextLabel={mode === 'PRACTICE' ? 'Expediente de práctica' : 'Expediente activo'} caseId={variant.caseDefinition.caseId} decisionSummary={decisionSummary} mode={mode} submitted={props.submitted} canRegister={isRequestTriageDraftValid(draft)} draft={draft} onReturnToOffice={props.onReturnToOffice}>
    <RequestTriageDocument variant={variant} locked={locked} showSearchEvidence={props.showSearchEvidence !== false} />
    {form}
  </TaskWorkspace>;
}
